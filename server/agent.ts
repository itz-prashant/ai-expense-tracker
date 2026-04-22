import { ChatGroq } from "@langchain/groq";
import { StateSchema, MessagesValue, type GraphNode } from "@langchain/langgraph";
import { initDb } from "./db.ts";
import { initTool } from "./tools.ts";
import { SystemMessage } from "@langchain/core/messages";
import { ToolNode } from "@langchain/langgraph/prebuilt";

const database = initDb("./expenses.db")

const tools = initTool(database)

const model = new ChatGroq({
model: "openai/gpt-oss-120b",
temperature: 0
});

const toolNode = new ToolNode(tools)

const State = new StateSchema({
    messages: MessagesValue
})

const callModel: GraphNode<typeof State> = async (state)=>{

    const llmWithTools = model.bindTools(tools)

    const response = llmWithTools.invoke([
        new SystemMessage(`You are a helpful expense tracking assistant. Current dateTime: ${new Date().toISOString()}.
        Call add_expense tool to add the expense to database.`),
        ...state.messages
    ])

    return {messages: [response]}
}