import expres from 'express'
import cors from 'cors'

const app = expres()

app.use(expres.json())
app.use(cors())

app.get("/", (req, res)=>{
    res.json({message: 'OK'})
})

app.post('/chat', (req,res)=>{
    // SSE
    // Add special header
    // Send data in special format

    const body = req.body
    console.log("query", body)

    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
    })

    setInterval(()=>{
        res.write("event: ping\n")
        res.write(`data: ${body?.query}\n\n`)
    }, 1000)

    // res.json({})
})

app.listen(4000, ()=>{
    console.log('Server is running on Port:4000')
})