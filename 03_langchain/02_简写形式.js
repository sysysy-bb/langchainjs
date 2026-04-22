import { ChatOpenAI } from "@langchain/openai";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
} from "@langchain/core/messages";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatPromptValue } from "@langchain/core/prompt_values";
const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});

async function run() {
  // 创建包含变量的模板
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "你是一个查看{city}的天气助手"],
    ["human", "今天天气怎么样？"],
    ["ai", "{previous_weather}"],
    ["human", "{new_city}天气呢？"],
  ]);

  // 填充变量
  const promptValue = await prompt.invoke({
    city: "北京",
    previous_weather: "北京气温27度，天气晴",
    new_city: "成都",
  });

  // 获取消息
  const messages = promptValue.messages;
  const res = await model.invoke(messages);
  console.log(res.content);
  
}

run();
