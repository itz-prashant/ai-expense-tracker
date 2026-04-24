import expres from "express";
import cors from "cors";
import { agent } from "./agent.ts";
import { HumanMessage } from "@langchain/core/messages";

const app = expres();

app.use(expres.json());
app.use(cors());

app.get("/", (req, res) => {
  res.json({ message: "OK" });
});

app.post("/chat",async (req, res) => {
  // SSE
  // Add special header
  // Send data in special format

  const { query } = req.body;
//   console.log("query", query);

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
  });

  const response = await agent.stream(
    {
      messages: [
        new HumanMessage(query),
      ],
    },
    { streamMode: ["messages"], configurable: { thread_id: "1" } }
  );

  // console.log(JSON.stringify(response, null, 2))
  for await (const [eventType, chunk] of response) {
    // console.log("chunk", JSON.stringify(chunk[0].content, null, 2));
    let message = {
        type: 'ai',
        payload: chunk[0].content
    }
    res.write(`event: ${eventType}\n`)
    res.write(`data: ${JSON.stringify(message)}\n\n`)
  }

  res.end()

  // setInterval(()=>{
  //     res.write("event: ping\n")
  //     res.write(`data: ${query}\n\n`)
  // }, 1000)

  // res.json({})
});

app.listen(4000, () => {
  console.log("Server is running on Port:4000");
});
