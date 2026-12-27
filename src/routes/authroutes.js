import express from "express";
import { signup} from "../controller/auth.controllers/signup.controller.js";

const router = express.Router();

router.get("/health", async (req , res)=>{
    try{
        console.log("Auth Health Check");
        res.status(201).json({
            success:true,
            message:"Auth Route Working"
        })

    }catch(error){
        console.log(" Auth Route Health Error");
        console.log(error.message);
        console.log(error)
        res.status(404).json({
            success:false,
            message:"Internal Server Error"
        })
    }
})

router.post("/signup", signup);

export default router;