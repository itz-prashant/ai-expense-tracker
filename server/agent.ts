import { ChatGroq } from "@langchain/groq";
import { StateSchema, MessagesValue, type GraphNode } from "@langchain/langgraph";


const model = new ChatGroq({
model: "openai/gpt-oss-120b",
temperature: 0
});

const State = new StateSchema({
    messages: MessagesValue
})

const callModel: GraphNode<typeof State> = (state)=>{

    return state
}