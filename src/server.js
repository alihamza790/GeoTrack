import express from "express"

const app =express();

const Port =  process.env.PORT || 8000 ;

app.get("/", async (req, res)=>{
    res.status(200).json({
        succcess:true,
        Message:"The Application Backend is working"
    })

} )

app.listen(Port,()=>{
    console.log("The server is running on Port",Port);
})