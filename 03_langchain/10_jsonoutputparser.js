import { StringOutputParser,JsonOutputParser } from "@langchain/core/output_parsers";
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
const str_parser=new StringOutputParser();
const json_parser=new JsonOutputParser();
const prompttem1=ChatPromptTemplate.fromTemplate('我的邻居是{name}，刚生了{gender} 的性别的孩子，请帮忙起个名字，只需要回复我一个姓名，其他无需回复，回复的格式要求为json格式，键为name，值为起名字。');
const prompttem2=ChatPromptTemplate.fromTemplate('姓名：{name},帮我解释一下这个姓名的深意，含义');
async function run() {
  const chain=prompttem1.pipe(model).pipe(json_parser).pipe(prompttem2).pipe(model)
   const res=await chain.invoke({name:'小王',gender:'女'})
  console.log(res.content);
  
}
run()
