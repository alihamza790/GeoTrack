import express, { json } from "express"
import authroutes from "./routes/authroutes.js"
import { RedisConnect } from "./lib/redis.js";
const app =express();
RedisConnect().catch((error)=>{
    console.log("Can not connect to redis ")

})
const Port =  process.env.PORT || 8000 ;
app.use(express.json())
app.use("/auth", authroutes);

app.get("/", async (req, res)=>{
    res.status(200).json({
        succcess:true,
        Message:"The Application Backend is working"
    })

} )

app.listen(Port,()=>{
    console.log("The server is running on Port",Port);
})