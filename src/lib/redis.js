import {createClient} from "redis";

const redis=createClient({
    url:process.env.REDIS_URL
})

redis.on("error",(error)=>{
    console.log("Redis connenction Error");
    console.Console.log(error.message);
})
redis.on("ready",()=>{
    console.log("Redis coneection ready");
})
redis.on("reconnecting",()=>{
    console.log("Redis Reconnecting")
})

export async function RedisConnect(){
    try{
        if(!redis.isOpen){
            await redis.connect()
        }


    }catch(error){
        console.log(error.messsage);
        console.log("Redis Lib error")
    
    }


} 
export async function RedisClose(){
    try{
        if(redis.isOpen){
            await redis.quit();
        }

    }catch(error){
        console.log("Error in closing", error)

    }
}
export default redis;