import { OpenAI } from 'openai';

const openai = new OpenAI({
  baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
});

async function run() {
  const res = await openai.chat.completions.create({
    model: "qwen3-max",
    messages: [
      { role: "system", content: "你是一个ai助理，回答很简洁" },
      {role:"user", content: "小明有两只狗" },
      { role: "assistant", content: "好的" },
      { role: "user", content: "小红有三只猫" },
      { role: "assistant", content: "好的" },
      { role: "user", content: "总共有多少只动物？" },
    ],
    stream: true, // 先关掉，普通调用更稳定
  });

  for await (const chunk of res) {
    console.log(chunk.choices[0].delta.content);
  }
}

run();