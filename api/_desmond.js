// Reads desmond.md, the one file with everything Desmond knows. Read fresh each time, so a local edit shows up straight away.
const fs = require('node:fs'), path = require('node:path');

module.exports = () => {
  const text = fs.readFileSync(path.join(__dirname, '..', 'desmond.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const part = {};
  for (const s of text.split(/^## /m).slice(1)) { const i = s.indexOf('\n'); part[s.slice(0, i).trim().toLowerCase()] = s.slice(i + 1).trim(); }
  const answers = {};
  for (const s of (part['tapped answers'] || '').split(/^### /m).slice(1)) { const i = s.indexOf('\n'); answers[s.slice(0, i).trim()] = s.slice(i + 1).trim(); }
  const random = (part['random facts'] || '').split('\n').filter(l => /^[-*] /.test(l)).map(l => l.slice(2).trim());
  if (!part['about david']) throw new Error('desmond.md has no "## About David"');
  return { updates: part.updates || '', character: part['what desmond is like'] || '', about: part['about david'], answers, random };
};
