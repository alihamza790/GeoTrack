import prisma from "../../lib/prisma.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import { RegistrationSchema } from "../../schemas/auth.schema.js"

export const login = async( rea ,res)=>{
    try{
        const Result= RegistrationSchema.safeParse(req.body())
        if(!Result.success){
            return res.status(422).json({
                success:false,
                message:"Invaild Data Formate"
            })
        }
        const {name, email , passwprd}=Result.data();
        

    }catch(error){
        console.log("Login Controller Error");
        console.log(error);
        console.log(error.message);
        return res.status(404).json({
            success:false,
            message:"Internal Server Error"

        })
    }
}