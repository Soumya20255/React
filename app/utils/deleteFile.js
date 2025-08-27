const fs = require('fs');

const deleteIfExists = (filepath) => {
  if (!filepath) return;
  try {
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  } catch (e) {
    console.error('Failed to delete file:', filepath, e.message);
  }
};

module.exports = { deleteIfExists };
