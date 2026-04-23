import expres from 'express'
import cors from 'cors'

const app = expres()

app.use(expres.json())
app.use(cors())

app.get("/", (req, res)=>{
    res.json({message: 'OK'})
})

app.listen(4000, ()=>{
    console.log('Server is running on Port:4000')
})