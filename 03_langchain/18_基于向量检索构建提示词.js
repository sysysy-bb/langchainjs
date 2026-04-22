import { ChatOpenAI } from "@langchain/openai";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
} from "@langchain/core/messages";
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Document } from "@langchain/core/documents";
import { StringOutputParser } from "@langchain/core/output_parsers";
const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});
const parser = new StringOutputParser();
const chatPrompttext = ChatPromptTemplate.fromMessages([
  [
    "system",
    "以我提供的已知参考资料为主，简洁和专业的回答用户的问题。参考资料为：{context}",
  ],
  ["human", "问题：{input}"],
]);
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "text-embedding-v4", // 百炼官方向量模型
});
const vectorStore = new MemoryVectorStore(embeddings);

async function run() {
  // 添加文本
  const docs = [
    new Document({ pageContent: "减肥就是要少吃，多运动" }),
    new Document({ pageContent: "在减脂中，要避免吃糖，要吃健康食物，要运动" }),
    new Document({ pageContent: "跑步是很好的运动啊" }),
  ];

  await vectorStore.addDocuments(docs);
  let input = "怎么减肥？";
  const results = await vectorStore.similaritySearch(input, 2);
  //   console.log(results);
  let context = "[";
  results.forEach((item) => {
    context += item.pageContent + "，";
  });
  context += "]";
  const chain = chatPrompttext.pipe(model).pipe(parser);
  const res = await chain.invoke({ input, context });
  console.log(res);
}
run();
