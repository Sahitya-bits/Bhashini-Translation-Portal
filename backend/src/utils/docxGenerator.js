const { Document, Packer, Paragraph, TextRun, HeadingLevel } = require('docx');

/**
 * Builds a simple .docx for a task's source text - a title heading, the
 * instruction (if any) in italics, then the source text as one paragraph
 * per line. Intentionally plain: this is a working document for the
 * expert, not a styled deliverable.
 */
async function buildTaskDocx(task) {
  const children = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun(task.title)],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `${task.sourceLanguage.name} → ${task.targetLanguage.name}`,
          bold: true,
        }),
      ],
    }),
  ];

  if (task.instruction) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: task.instruction, italics: true })],
      })
    );
  }

  children.push(new Paragraph({ children: [] })); // spacer

  for (const line of task.sourceText.split('\n')) {
    children.push(new Paragraph({ children: [new TextRun(line)] }));
  }

  const doc = new Document({ sections: [{ children }] });
  return Packer.toBuffer(doc);
}

module.exports = { buildTaskDocx };
