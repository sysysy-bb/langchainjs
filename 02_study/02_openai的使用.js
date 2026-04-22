import { OpenAI } from 'openai';

const openai = new OpenAI({
  baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
});

async function run() {
  const res = await openai.chat.completions.create({
    model: "qwen3-max",
    messages: [
      { role: "system", content: "你是一个专业的诗人，写简短易懂的诗句" },
      { role: "user", content: "写一首有关春天的诗" },
    ],
    stream: true, // 先关掉，普通调用更稳定
  });

  for await (const chunk of res) {
    console.log(chunk.choices[0].delta.content);
  }
}

run();