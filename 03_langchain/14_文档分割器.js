import fs from "fs";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

async function run() {
  // ======================
  // 1. 加载文档（最新版官方方式）
  // ======================
  const text = fs.readFileSync("./data/test.txt", "utf8");

  const doc = new Document({
    pageContent: text,
    metadata: { source: "test.txt" },
  });

//   console.log("原始文档长度:", doc.pageContent.length);

  // ======================
  // 2. 文档分割（最新版标准）
  // ======================
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 500,     // 每块大小
    chunkOverlap: 50,   // 重叠大小
    separators: ["\n\n", "\n", "。", "，"],
  });

  const splitDocs = await splitter.splitDocuments([doc]);

  console.log("分割后文档数量:", splitDocs.length);
  console.log("第一段内容:", splitDocs[0]?.pageContent);
}

run();