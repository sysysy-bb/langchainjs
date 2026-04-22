import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import * as dotenv from "dotenv";
dotenv.config();
// 注意：这里直接暴露了 API Key，实际项目中应该使用环境变量
const model = new ChatOpenAI({
  // 注意：DeepSeek 可能需要不同的配置
  configuration: {
    baseURL: "https://api.deepseek.com/v1", // DeepSeek API 地址
  },
  model: "deepseek-chat", // 或者 "deepseek-coder"
  temperature: 0.7,
  timeout: 30000,
});

async function callAI() {
  try {
    console.log("🚀 正在发送请求到 DeepSeek...");
    
    // 正确的方式：传递消息数组
    //1.批量回复
    // const conversations = [
    //   [new HumanMessage("你好，介绍一下自己")],
    //   [new SystemMessage("你是一个诗人"), new HumanMessage("写一首关于春天的诗")],
    // ];
    
    // const res = await model.batch(conversations);
    // console.log("✅ DeepSeek 回复: ", res);

    // 2.流式使用
    // const messages = [
    //   new SystemMessage("你是一个故事讲述者"),
    //   new HumanMessage("讲一个关于人工智能的短故事"),
    // ];
    
    // console.log("故事开始：");
    // const stream = await model.stream(messages);
    
    // for await (const chunk of stream) {
    // //   process.stdout.write(chunk.content);
    // console.log(chunk?.content)
    // }
    // 3.invoke方法
     const messages = [
      new SystemMessage("你是一个有用的助手"),
      new HumanMessage("你好，今天成都天气怎么样？"),
    ];
    
    const res = await model.invoke(messages);
    console.log("✅ 响应结果: ", res.content);
  } catch (err) {
    console.error("❌ 错误详情: ");
    console.error("错误类型:", err.name);
    console.error("错误信息:", err.message);
    
  }
}

callAI();