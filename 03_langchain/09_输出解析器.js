import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatOpenAI } from "@langchain/openai";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
} from "@langchain/core/messages";
import { ChatPromptTemplate } from "@langchain/core/prompts";
const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});
const parser=new StringOutputParser();
async function run() {
  let promptTem=ChatPromptTemplate.fromMessages([
    ["system", "你是一个ai诗人，主要写唐诗"],
    ["human", "请生成一个唐诗,简短优美一点"],
  ])
  const chain=promptTem.pipe(model).pipe(parser).pipe(model)
  const res=await chain.invoke()
  console.log(res);
}
run()
