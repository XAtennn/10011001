"use client";
import {useEffect} from "react";
import {getSupabase} from "@/lib/supabase";
export default function DormitoryViewTracker({dormitoryId}:{dormitoryId:string}){
 useEffect(()=>{const db=getSupabase();if(!db)return;let active=true;void(async()=>{const {data:{user}}=await db.auth.getUser();if(active&&user)await db.from("user_activity").insert({user_id:user.id,event_type:"dormitory_viewed",entity_type:"dormitory",entity_id:dormitoryId});})();return()=>{active=false;};},[dormitoryId]);
 return null;
}
