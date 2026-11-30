import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEPARTMENT_PRESETS } from '../src/data/curriculumData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const terms = ['1학년 1학기', '1학년 2학기', '2학년 1학기', '2학년 2학기', '3학년 1학기', '3학년 2학기'];
const rows = [['학과명', '학기', '구분', '과목명', '학점']];

for (const preset of Object.values(DEPARTMENT_PRESETS)) {
  preset.semesters.forEach((term, idx) => {
    term.forEach((s) => rows.push([preset.name, terms[idx], s.type, s.name, String(s.credits)]));
    rows.push([preset.name, terms[idx], '창의적 체험활동', '자율·동아리·진로 활동', String(preset.creativePerTerm[idx])]);
  });
}

const csv =
  '\uFEFF' +
  rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');

const outPath = path.resolve(
  __dirname,
  '../public/downloads/마이스터고_3개년_교육과정_편제표_표준템플릿.csv'
);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, csv, 'utf8');
console.log('Generated CSV:', outPath, 'rows:', rows.length);
