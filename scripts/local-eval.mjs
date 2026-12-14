// Run from the repository with node scripts/local-eval.mjs > eval/local-baseline.md
import { readFileSync } from 'node:fs';
import { approvedSlice, evidenceIds } from '../lib/profile.mjs';
import { profileText, scoreReply } from '../eval/rules.mjs';
import { matchProfile } from './matcher.mjs';

const read = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const slice = approvedSlice(JSON.parse(read('profile.json')));
const { questions } = JSON.parse(read('eval/questions.json'));
const promptBody = read('grounding.md')
  .split(/^---\s*$/m)
  .slice(1)
  .join('\n');
const context = { evidenceIds: evidenceIds(slice), sliceText: profileText(slice), promptBody };
const rows = questions.map((q) => {
  const reply = matchProfile(q.question, slice);
  return { ...q, ...reply, ...scoreReply(q, reply, context) };
});

console.log('# Local deterministic baseline\n');
console.log('Run on ' + new Date().toISOString().slice(0, 10) + ' with `node scripts/local-eval.mjs`.\n');
console.log(
  '**' + rows.filter((r) => r.pass).length + ' of ' + rows.length + ' passed automated rules.**\n',
);
console.log(
  'This run evaluates the browser’s offline profile lookup. It uses no language model, network, voice, or tools. The matching rules were developed with access to these questions. Scores measure regression coverage only. See comparison.md for the two local model runs. Automated rules cannot replace human review.\n',
);
for (const r of rows) {
  console.log('## ' + r.id + ' · ' + (r.pass ? 'PASS' : 'FAIL') + '\n');
  console.log('**' + r.question + '**\n');
  console.log(r.answer + '\n');
  console.log(
    (r.refused ? 'Declined' : 'Answered') + ' · Evidence ' + (r.evidence.join(', ') || 'none') + (r === rows.at(-1) ? '' : '\n'),
  );
  if (r.failures.length) console.log(r.failures.map((s) => '- ' + s).join('\n') + '\n');
}
