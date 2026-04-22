import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

const model = new ChatOpenAI({
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});

async function run() {
  const promptTemplate = new PromptTemplate({
    template:
      "我的名字是：{name}，刚生了{gender}，你帮我起个名字,只回答一个名字",
    inputVariables: ["name", "gender"],
  });

  // 1.
  //   const prompt = await promptTemplate.format({
  //     name: "小王",
  //     gender: "男孩",
  //   });

  //   // 调用模型
  //   const res = await model.invoke(prompt);
  //   console.log(res.content);

  // 2.使用chain
  // 2. 创建链：模板 → 模型
  const chain = promptTemplate.pipe(model);

  // 3. 直接调用链，传入变量
  const res = await chain.invoke({
    name: "小王",
    gender: "男孩",
  });

  // 输出结果
  console.log(res.content);
}

run();
