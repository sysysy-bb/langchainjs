import { OpenAIEmbeddings } from "@langchain/openai";
import { CSVLoader } from "@langchain/community/document_loaders/fs/csv";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  configuration:{
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "text-embedding-v1", // 百炼官方向量模型
});
const vectorStore = new MemoryVectorStore(embeddings);

async function fn(){
    const loader=new CSVLoader("./data/stu.csv",{column:"name"});
    const docs=await loader.load();

    // 给每个文档添加ID
    const docsWithIds = docs.map((doc, index) => ({
        ...doc,
        id: `student_${index}`
    }));

    // 向内存向量存储中添加文档
    await vectorStore.addDocuments(docsWithIds);
    console.log(`已添加 ${docsWithIds.length} 个文档`);

    // 显示所有文档ID
    console.log('文档IDs:', docsWithIds.map(d => d.id));

    // 搜索示例
    const res = await vectorStore.similaritySearch("马宇", 3);
    console.log('搜索结果:', res);

    // 通过ID删除文档（MemoryVectorStore没有delete方法，需要手动操作）
    const deleteId = 'student_0';
    if (vectorStore.memoryVectors) {
        const initialLength = vectorStore.memoryVectors.length;
        vectorStore.memoryVectors = vectorStore.memoryVectors.filter(v => v.id !== deleteId);
        console.log(`已删除ID为 ${deleteId} 的文档，剩余 ${vectorStore.memoryVectors.length} 个文档`);
    }
}
fn()