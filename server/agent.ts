import { ChatGroq } from "@langchain/groq";
import { StateSchema, MessagesValue, type GraphNode, StateGraph, MessagesAnnotation, START, type ConditionalEdgeRouter, END, MemorySaver, type LangGraphRunnableConfig } from "@langchain/langgraph";
import { initDb } from "./db.ts";
import { initTool } from "./tools.ts";
import { AIMessage, HumanMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import type { StreamMessage } from "./types.ts";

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

    const response = await llmWithTools.invoke([
        new SystemMessage(`You are a helpful expense tracking assistant. Current dateTime: ${new Date().toISOString()}.
        Call add_expense tool to add the expense to database.
        Call get_expense tool to get the list of expenses given daterange.
        call generate_expense_cahrt tool only when user need to visualize the expenses.
        `),
        ...state.messages
    ])

    return {messages: [response]}
}

const shouldContinue:ConditionalEdgeRouter<typeof State>= (state, config:LangGraphRunnableConfig)=>{
    const lastMessage = state.messages.at(-1) as AIMessage

    if(lastMessage.tool_calls?.length){

        const customMessage: StreamMessage = {
            type: 'toolCall:start',
            payload:{
                name: lastMessage.tool_calls[0]?.name as string,
                args: lastMessage.tool_calls[0]?.args || {}
            }
        }
        config.writer!(customMessage)
        return 'tools'
    }

    return 'callModel'
}

const shouldCallModel:ConditionalEdgeRouter<typeof State>= (state)=>{
    const lastMessage = state.messages.at(-1) as ToolMessage

    const parsedMessage = JSON.parse(lastMessage.content as string)

    if(parsedMessage.type === 'chart'){
        return END
    }
    return 'callModel'
}

const graph = new StateGraph(State)
    .addNode('callModel', callModel)
    .addNode('tools', toolNode)
    .addEdge(START, 'callModel')
    .addConditionalEdges('callModel', shouldContinue,{
        tools: 'tools',
        callModel: 'callModel'
    })
    .addConditionalEdges('tools', shouldCallModel, {
        callModel: 'callModel',
        [END]: END
    })

export const agent = graph.compile({checkpointer: new MemorySaver()})

// async function main() {
//     const response = await agent.stream({
//         messages: [new HumanMessage('can you visualize how much i have spent this year group by date?')]
//     },{streamMode: ["updates", "custom"],configurable: {thread_id: '1'}})

//     // console.log(JSON.stringify(response, null, 2))
//     for await(const chunk of response){
//         console.log("chunk", chunk)
//     }
// }
// main()  