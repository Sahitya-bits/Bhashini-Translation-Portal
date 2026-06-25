const mongoose = require('mongoose');

const ALLOWED_DOMAIN = (process.env.ALLOWED_EMAIL_DOMAIN || 'digitalindia.gov.in').toLowerCase();

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: function (value) {
          return value.toLowerCase().endsWith(`@${ALLOWED_DOMAIN}`);
        },
        message: (props) => `${props.value} is not a valid @${ALLOWED_DOMAIN} email address`,
      },
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['expert', 'admin'],
      default: 'expert',
    },
    // Top-level folder name under lang-experts/, derived from the expert's
    // full name (e.g. "Rahul Sharma" -> "Rahul_Sharma"). Assigned once at
    // creation time; if another expert already has the same name, a
    // numeric suffix is appended (see adminController.nextFolderName) so
    // every expert still gets their own folder.
    folderName: {
      type: String,
      unique: true,
      sparse: true,
    },
    designation: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    mustChangePassword: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
module.exports.ALLOWED_DOMAIN = ALLOWED_DOMAIN;
