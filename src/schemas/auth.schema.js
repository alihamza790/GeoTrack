import { email, stringFormat } from "zod"
import z from "zod"

export const RegistrationSchema=z.object({
    name:z.stringFormat().min(3).max(50),
    email:z.email(),
    password:z.stringFormat().min(8).max(50)
}) 