import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";

const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});

async function run() {
    
  const res = await model.invoke([
    new SystemMessage({ content: "你是一个查看天气的助手" }),
    new HumanMessage({ content: "北京天气" }),
    new AIMessage({ content: "北京气温27度，天气晴" }),
    new HumanMessage({ content: "成都天气" }),

  ]);
  console.log(res.content);
}

run();