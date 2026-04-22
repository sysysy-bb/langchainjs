
// import fs from 'fs';
// import csv from 'csv-parser';

// // 读取 CSV 文件
// fs.createReadStream('./data/stu.csv')
//   .pipe(csv())
//   .on('data', (row) => {
//     console.log('一行数据：', row);
//   })
//   .on('end', () => {
//     console.log('✅ 读取完成！');
//   });

import { CSVLoader } from "@langchain/community/document_loaders/fs/csv";

async function run() {
  // ✅ 正确用法：直接传路径
  const loader = new CSVLoader("./data/stu.csv");

  const docs = await loader.load();
  console.log(docs);
}

run();