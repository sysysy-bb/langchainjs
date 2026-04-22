import { OpenAIEmbeddings } from "@langchain/openai";

const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  configuration:{
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "text-embedding-v1", // 百炼官方向量模型
});
async function fn() {
    const res = await embeddings.embedQuery("我喜欢你");
    console.log(res);
}
fn();