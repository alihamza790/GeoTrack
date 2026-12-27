import { email, stringFormat } from "zod"
import z from "zod"

export const RegistrationSchema=z.object({
    name:z.stringFormat().min(3).max(50).trim(),
    email:z.email().trim().transform((email)=>email.toLowerCase()),
    password:z.stringFormat().min(8).max(50)
}) 