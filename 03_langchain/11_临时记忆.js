import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate,ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { RunnableWithMessageHistory } from "@langchain/core/runnables";
import { InMemoryChatMessageHistory } from "@langchain/core/chat_history";

const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  },
  model: "qwen3-max",
});

const parser = new StringOutputParser();
const chatHistoryStore = new Map();

function getHistory(sessionId) {
  if (!chatHistoryStore.has(sessionId)) {
    chatHistoryStore.set(sessionId, new InMemoryChatMessageHistory());
  }
  return chatHistoryStore.get(sessionId);
}
function printHistory(sessionId) {
  const history = getHistory(sessionId);
  console.log("\n======================================");
  console.log(`当前会话 ${sessionId} 的历史记录：`);
  console.log(history.messages); // 打印所有对话
  console.log("======================================\n");
}

const promptTemplate = PromptTemplate.fromTemplate(`
你需要根据对话历史回应用户问题。对话历史：{chat_history}。用户当前输入：{input}，请给出回应
`);
const chatpromptTemplate= ChatPromptTemplate.fromMessages([
  ["system", "你需要根据对话历史回应用户问题对话历史如下"],
  new MessagesPlaceholder("chat_history"),
  ["human", "请回答问题：{input}"],
]);
const baseChain = chatpromptTemplate.pipe(model).pipe(parser);

// 关键修复：在 getMessageHistory 里给 config.configurable 加容错处理
const memochain = new RunnableWithMessageHistory({
  runnable: baseChain,
  getMessageHistory: (config) => {
    // 防止 config.configurable 为 undefined
    const sessionId = config?.configurable?.sessionId || "default_session";
    return getHistory(sessionId);
  },
  inputMessagesKey: "input",
  historyMessagesKey: "chat_history", 
});

const sessionConfig = { configurable: { sessionId: "user_001" } };

async function run() {
  const res = await memochain.invoke({ input: "小明有2个猫" }, sessionConfig);
  console.log(res);
  const res2=await memochain.invoke({ input: "小红有2个猫" }, sessionConfig);
  console.log(res2);
  const res3=await memochain.invoke({ input: "一共有几只宠物" }, sessionConfig);
  console.log(res3);

  printHistory(sessionConfig.configurable.sessionId);
}

run();