import fs from "fs";
import { Document } from "@langchain/core/documents";

// 读取文件
const jsonData = JSON.parse(fs.readFileSync("./data/stu.json", "utf8"));

console.log(jsonData);
    const docs = [new Document({ pageContent: JSON.stringify(jsonData) })];

console.log(docs);