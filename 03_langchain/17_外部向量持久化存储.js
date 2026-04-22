import { OpenAIEmbeddings } from "@langchain/openai";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { CSVLoader } from "@langchain/community/document_loaders/fs/csv";

// 初始化
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "text-embedding-v1",
});

const vectorStore = new Chroma(embeddings, {
  collectionName: "students",
  url: "http://localhost:8000",
});

async function main() {
  try {
    // 加载CSV
    const loader = new CSVLoader("./data/stu.csv");
    const docs = await loader.load();
    console.log(`加载了 ${docs.length} 个文档`);

    // 添加元数据
    const enhancedDocs = docs.map((doc, index) => ({
      ...doc,
      metadata: { ...doc.metadata, docId: `student_${index}` }
    }));

    // 添加到Chroma
    const documentIds = await vectorStore.addDocuments(enhancedDocs);
    console.log(`已添加 ${documentIds.length} 个文档`);

    // 等待索引
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 搜索
    const results = await vectorStore.similaritySearch("马宇", 3);
    console.log(`搜索到 ${results.length} 个结果`);

    // 删除第一个文档
    if (documentIds.length > 0) {
      await vectorStore.delete({ ids: [documentIds[0]] });
      console.log(`已删除文档 ID: ${documentIds[0]}`);
    }

  } catch (error) {
    console.error("错误:", error.message);
  }
}

main();