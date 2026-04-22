import { ChatOpenAI } from "@langchain/openai";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
} from "@langchain/core/messages";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});

async function run() {
  let promptTem=ChatPromptTemplate.fromMessages([
    ["system", "你是一个ai诗人，主要写唐诗"],
    new MessagesPlaceholder("history"),
    ["human", "请再生成一个唐诗"],
  ])
  let historyData = [
    new HumanMessage("你写一首唐诗"),
    new AIMessage("白日依山尽，黄河入海流。欲穷千里目，更上一层楼。"),
    new HumanMessage("请继续"),
    new AIMessage("床前明月光，疑是地上霜。举头望明月，低头思故乡。"),
  ];
  const prompt=await promptTem.invoke({history:historyData})
//   console.log(prompt);
 const res = await model.invoke(prompt);
 console.log(res.content);
}
run()
