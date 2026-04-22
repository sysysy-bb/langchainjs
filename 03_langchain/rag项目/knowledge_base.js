import fs from "fs";
import crypto from "crypto";

import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Chroma } from "@langchain/community/vectorstores/chroma";
// md5 记录文件路径
const MD5_FILE = "./md5.txt";

// 1. 生成字符串的 MD5
function getStringMd5(str) {
  return crypto.createHash("md5").update(str).digest("hex");
}

// 2. 检查 MD5 是否已存在
function checkMd5(md5) {
  if (!fs.existsSync(MD5_FILE)) return false;
  const lines = fs.readFileSync(MD5_FILE, "utf8").split("\n").filter(Boolean);
  return lines.includes(md5);
}

// 3. 保存 MD5 到文件
function saveMd5(md5) {
  fs.appendFileSync(MD5_FILE, md5 + "\n");
}

export class KnowledgeBaseService {
  constructor() {
    // 向量库实例（对应 self.chroma）
    this.chroma = null;
    // 文本分割器（对应 self.spliter）
    this.splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 50,
      separators: ["\n\n", "\n", "。", "！", " ", "？"],
      lengthFunction: (text) => text.length,
    });
    // 嵌入模型（用阿里云 DashScope 兼容 OpenAI）
    this.embeddings = new OpenAIEmbeddings({
      apiKey: process.env.OPENAI_API_KEY,
      configuration: {
        baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      },
      model: "text-embedding-v4",
      batchSize: 10
    });
  }

  // 初始化向量库
  // 初始化向量库（正确！）
  async initChroma() {
    this.chroma = await Chroma.fromExistingCollection(
      this.embeddings, // 嵌入模型
      {
        collectionName: "rag", // 集合名
        url: "http://127.0.0.1:8000", // Chroma 地址
        // host、port 老版本用法，新版本统一用 url
      },
    );
  }

  // 核心：上传文本到向量库（对应 upload_by_str）
  async uploadByStr(data, filename) {
    // 1. 生成文件 MD5
    const fileMd5 = getStringMd5(data);

    // 2. 检查是否已上传过
    if (checkMd5(fileMd5)) {
      console.log(`文件 ${filename} 已上传过，跳过`);
      return `文件 ${filename} 已上传过，跳过`
    }
    

    // 3. 分割文本
    const docs = await this.splitter.createDocuments(
      [data],
      [
        {
          source: filename,
          md5: fileMd5,
          created_at: new Date().toISOString(),
          operator: "system",
        },
      ],
    );

    // 4. 存入向量库
    if (!this.chroma) await this.initChroma();
    await this.chroma.addDocuments(docs);

    // 5. 保存 MD5
    saveMd5(fileMd5);
    console.log(`✅ 文件 ${filename} 上传完成，MD5: ${fileMd5}`);
    return `文件 ${filename} 上传完成`
  }
}
