const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const DatasetParams = require('../models/DatasetParams');
const DatasetRecord = require('../models/DatasetRecord');

const ALLOWED_DOMAIN = (process.env.ALLOWED_EMAIL_DOMAIN || 'digitalindia.gov.in').toLowerCase();

function slugifyName(name) {
  return String(name)
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '') // drop anything that isn't a letter/combining mark/number/space/dash/underscore
    .replace(/\s+/g, '_');
}

async function nextFolderName(name) {
  // lang-experts/<FolderName>/ - derived from the expert's full name, e.g.
  // "Rahul Sharma" -> "Rahul_Sharma". If that folder name is already taken
  // by a different expert, append _2, _3, ... so every expert still gets
  // their own folder.
  const base = slugifyName(name) || 'Expert';

  const existing = await User.find({ folderName: { $regex: `^${base}(_\\d+)?$` } })
    .select('folderName')
    .lean();
  const taken = new Set(existing.map((e) => e.folderName));

  if (!taken.has(base)) return base;

  let n = 2;
  while (taken.has(`${base}_${n}`)) n += 1;
  return `${base}_${n}`;
}

function generateTempPassword() {
  return crypto.randomBytes(9).toString('base64url'); // 12-char URL-safe temp password
}

async function createExpert(req, res) {
  const { name, email, designation, password } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required.' });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  if (!normalizedEmail.endsWith(`@${ALLOWED_DOMAIN}`)) {
    return res.status(400).json({ message: `Expert email must end with @${ALLOWED_DOMAIN}.` });
  }

  const tempPassword = password && String(password).length >= 8 ? password : generateTempPassword();
  const passwordHash = await bcrypt.hash(tempPassword, 10);
  const folderName = await nextFolderName(name);

  const user = await User.create({
    name,
    email: normalizedEmail,
    designation: designation || '',
    passwordHash,
    role: 'expert',
    folderName,
    mustChangePassword: true,
  });

  res.status(201).json({
    user,
    // Returned once, only to the admin who created the account, so it can
    // be shared with the expert out-of-band. It is never stored or logged.
    temporaryPassword: tempPassword,
  });
}

async function listExperts(req, res) {
  const experts = await User.find({ role: 'expert' })
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean();

  const folderNames = experts.map((e) => e.folderName).filter(Boolean);
  const paramsAgg = await DatasetParams.aggregate([
    { $match: { folderName: { $in: folderNames } } },
    {
      $group: {
        _id: '$folderName',
        pairCount: { $sum: 1 },
        submissionCount: { $sum: '$recordCount' },
      },
    },
  ]);
  const statsByFolder = Object.fromEntries(paramsAgg.map((p) => [p._id, p]));

  const result = experts.map((e) => ({
    ...e,
    stats: statsByFolder[e.folderName] || { pairCount: 0, submissionCount: 0 },
  }));

  res.json({ experts: result });
}

async function updateExpert(req, res) {
  const { id } = req.params;
  const { isActive, name, designation } = req.body;

  const user = await User.findOne({ _id: id, role: 'expert' });
  if (!user) return res.status(404).json({ message: 'Expert not found.' });

  if (typeof isActive === 'boolean') user.isActive = isActive;
  if (typeof name === 'string' && name.trim()) user.name = name.trim();
  if (typeof designation === 'string') user.designation = designation;

  await user.save();
  res.json({ user });
}

async function resetExpertPassword(req, res) {
  const { id } = req.params;
  const user = await User.findOne({ _id: id, role: 'expert' });
  if (!user) return res.status(404).json({ message: 'Expert not found.' });

  const tempPassword = generateTempPassword();
  user.passwordHash = await bcrypt.hash(tempPassword, 10);
  user.mustChangePassword = true;
  await user.save();

  res.json({ message: 'Password reset.', temporaryPassword: tempPassword });
}

async function deleteExpert(req, res) {
  const { id } = req.params;
  const user = await User.findOne({ _id: id, role: 'expert' });
  if (!user) return res.status(404).json({ message: 'Expert not found.' });

  // Soft-delete: deactivate rather than destroy, so historical submissions
  // (which downstream NLP pipelines may already be using) remain intact and
  // attributable.
  user.isActive = false;
  await user.save();

  res.json({ message: 'Expert deactivated. Their submitted datasets are preserved.' });
}

async function overview(req, res) {
  const [expertCount, activeExpertCount, pairCount, submissionCount, byLanguagePair] = await Promise.all([
    User.countDocuments({ role: 'expert' }),
    User.countDocuments({ role: 'expert', isActive: true }),
    DatasetParams.countDocuments(),
    DatasetRecord.countDocuments(),
    DatasetParams.aggregate([
      {
        $group: {
          _id: { source: '$sourceLanguage.code', target: '$targetLanguage.code' },
          sourceName: { $first: '$sourceLanguage.name' },
          targetName: { $first: '$targetLanguage.name' },
          experts: { $addToSet: '$folderName' },
          submissions: { $sum: '$recordCount' },
        },
      },
      { $sort: { submissions: -1 } },
    ]),
  ]);

  res.json({
    expertCount,
    activeExpertCount,
    pairCount,
    submissionCount,
    byLanguagePair: byLanguagePair.map((p) => ({
      source: p._id.source,
      target: p._id.target,
      sourceName: p.sourceName,
      targetName: p.targetName,
      expertCount: p.experts.length,
      submissions: p.submissions,
    })),
  });
}

module.exports = {
  createExpert,
  listExperts,
  updateExpert,
  resetExpertPassword,
  deleteExpert,
  overview,
};
