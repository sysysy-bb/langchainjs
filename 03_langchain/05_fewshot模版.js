import { ChatOpenAI } from "@langchain/openai";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
} from "@langchain/core/messages";
import { FewShotPromptTemplate, PromptTemplate } from "@langchain/core/prompts";
const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});
const exampleTem = new PromptTemplate({
  inputVariables: ["input", "output"],
  template: "单词: {input}\n反义词: {output}",
});
const example = [
  { input: "good", output: "bad" },
  { input: "大", output: "小" },
];
const fewShotPrompt = new FewShotPromptTemplate({
  examplePrompt: exampleTem,
  examples: example,
  prefix: "请给出单词的反义词,有以下示例:\n",
  suffix: "请给出单词的反义词,单词:{input}\n反义词:",
  inputVariables: ["input"],
});
async function run() {
  //   //1.
    // const prompt=await fewShotPrompt.format({input:"上"})
    // const res=await model.invoke(prompt)
//     // console.log(res.content);
//     //2.
//     const promptText = await fewShotPrompt.invoke({ input: "左" });
// //   console.log(promptText);
//     const res = await model.invoke(promptText);
//     console.log(res.content);
  //3.
  const chain = fewShotPrompt.pipe(model);
  const res = await chain.invoke({ input: "左" });
  console.log(res.content);
}

run();
