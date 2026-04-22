import { ChatOpenAI } from "@langchain/openai";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
} from "@langchain/core/messages";
import { FewShotPromptTemplate, PromptTemplate, ChatPromptTemplate } from "@langchain/core/prompts";
const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});

async function run() {
  // 简写模板
  const temp1 = PromptTemplate.fromTemplate("我的姓名是{name}");

  const prompt1 = await temp1.format({ name: "小王" });
  console.log(prompt1,typeof prompt1);
  const prompt2 = await temp1.invoke({ name: "小王" });
  console.log(prompt2,typeof prompt2);

//   const res1 = await model.invoke(prompt1);
//   console.log(res1.content);
}
run()
