import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import * as dotenv from "dotenv";
import { StringOutputParser } from "@langchain/core/output_parsers";
dotenv.config();

const model = new ChatOpenAI({
  // 注意：DeepSeek 可能需要不同的配置
  configuration: {
    baseURL: "https://api.deepseek.com/v1", // DeepSeek API 地址
  },
  model: "deepseek-chat", // 或者 "deepseek-coder"
  temperature: 0.7,
  timeout: 30000,
});

// const prompt = ChatPromptTemplate.fromTemplate('你是一个喜剧演员，你需要根据下面的一个词语来生成一个笑话，请用中文回答：{input}');

// //创建链
// const chain = prompt.pipe(model);

// const res = await chain.invoke({ input: "小猫" });
// console.log(res.content);
async function callStringoutput() {
  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      "你是一个笑话生成器，你需要根据下面的一个词语来生成一个笑话，请用中文回答：{input}",
    ],
    ["human", "{input}"],
  ]);
  const parser = new StringOutputParser();
  const chain = prompt.pipe(model).pipe(parser);

  return await chain.invoke({ input: "小猫" });
}
const res=await callStringoutput()
console.log(res);
