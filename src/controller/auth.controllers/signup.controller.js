import {prisma} from "../../lib/prisma.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import { RegistrationSchema } from "../../schemas/auth.schema.js"

export const signup = async( req ,res)=>{
    try{
        const Result= RegistrationSchema.safeParse(req.body)
        if(!Result.success){
            return res.status(422).json({
                success:false,
                message:"Invaild Data Formate"
            })
        }
        const {name, email , password}=Result.data;

        const existingUser= await prisma.user.findUnique({
            where:{
                email
            },
            select:{
                id:true
            }
        })
        if(existingUser){
            console.log("User Already Exist");
            return res.status(409).json({
                success:false,
                message:"User Already Exist"
            })
        }
        const passwordHash =await bcrypt.hash(password, 12)
        const user= await prisma.user.create({
            data:{
                name,
                email,
                passwordHash
            },
            select:{
                id:true,
                name:true,
                email:true,
                role:true,
                isActive: true,
                createdAt: true
    
            }
        })

        const Accesstoken = jwt.sign({id:user.id}, process.env.JWT_SECRET, {expiresIn:"15m"})
        console.log("JWT created");
        res.status(201).json({
            success:true,
            message:"User Regirstered",
            Token:Accesstoken
        })



    }catch(error){
        console.log("Login Controller Error");
        console.log(error);
        console.log(error.message);
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"

        })
    }
}