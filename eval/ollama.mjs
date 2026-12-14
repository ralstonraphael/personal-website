// Run explicitly with node eval/ollama.mjs. The public site never contacts Ollama.
import { runEval } from './run.mjs';

async function localChat(url, init) {
  if (url !== 'https://openrouter.ai/api/v1/chat/completions') throw new Error('Unexpected endpoint');
  const { model, messages, temperature, max_tokens } = JSON.parse(init.body);
  // Only the messages go to the local model. No auth headers, tools or external fetches.
  const reply = await fetch('http://127.0.0.1:11434/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    redirect: 'error',
    body: JSON.stringify({
      model, messages, stream: false, think: false, format: 'json',
      options: { temperature, seed: 415, num_ctx: 16384, num_predict: max_tokens },
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!reply.ok) throw new Error('Local model HTTP ' + reply.status);
  const { message, prompt_eval_count, eval_count } = await reply.json();
  return Response.json({
    choices: [{ message }],
    usage: { prompt_tokens: prompt_eval_count, completion_tokens: eval_count, cost: 0 },
  });
}

console.log('# Local model comparison\n');
console.log('Both models use the same 19 questions and grounding prompt through askCore. The adapter requests JSON locally with a 16,384-token context and a 600-token output limit. Tools are disabled. Cost counts provider charges only. These are automated evaluations of local candidates. Visitors use the separate browser matcher.\n');
for (const model of ['llama3.2:latest', 'qwen3.5:9b']) {
  // askCore checks for a nonempty value. The adapter discards the placeholder.
  const { rows, markdown } = await runEval({ model, fetch: localChat, env: { OPENROUTER_API_KEY: 'local-only' } });
  if (rows.every(row => row.status >= 500 && !row.usage.prompt_tokens)) throw new Error('Check local inference for ' + model);
  console.log(markdown + '\n');
}
