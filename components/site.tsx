"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

type Profile = { full_name:string|null; username:string|null; role:"tenant"|"owner"|"admin"; account_status:"active"|"suspended" };
export function Header() {
  const [user,setUser]=useState<{email?:string;id:string}|null>(null);
  const [profile,setProfile]=useState<Profile|null>(null);
  useEffect(()=>{
    const db=getSupabase();if(!db)return;let alive=true;
    const load=async()=>{
      const {data:{user:current}}=await db.auth.getUser();if(!alive)return;
      setUser(current?{id:current.id,email:current.email}:null);
      if(current){const {data}=await db.from("profiles").select("full_name,username,role,account_status").eq("id",current.id).maybeSingle();if(alive)setProfile(data as Profile|null);}else setProfile(null);
    };
    void load();
    const {data:listener}=db.auth.onAuthStateChange((_event,session)=>{
      if(!alive)return;const current=session?.user;
      setUser(current?{id:current.id,email:current.email}:null);
      if(!current){setProfile(null);return;}
      window.setTimeout(()=>{void db.from("profiles").select("full_name,username,role,account_status").eq("id",current.id).maybeSingle().then(({data})=>{if(alive)setProfile(data as Profile|null);});},0);
    });
    return()=>{alive=false;listener.subscription.unsubscribe();};
  },[]);
  const label=profile?.full_name||profile?.username||user?.email?.split("@")[0]||"บัญชีของฉัน";
  const roleLabel=profile?.role==="admin"?"ผู้ดูแลระบบ":profile?.role==="owner"?"เจ้าของหอพัก":"ผู้เช่า";
  return <header className="site-header">
    <Link className="site-brand" href="/">SDF<span>.</span></Link>
    <nav aria-label="เมนูหลัก"><Link href="/">หน้าแรก</Link><Link href="/dormitories">หอพักเอกชน</Link><Link href="/university-dormitories">หอใน มมส.</Link><Link href="/map">แผนที่</Link><Link href="/compare">เปรียบเทียบ</Link><Link href="/reviews">รีวิว</Link></nav>
    <div className="site-actions">
      {user?<><Link className="nav-secondary" href="/favorites">♡ รายการโปรด</Link>{profile?.role==="admin"&&<Link className="nav-secondary" href="/admin">จัดการสมาชิก</Link>}{(profile?.role==="owner"||profile?.role==="admin")&&<Link className="nav-secondary" href="/owner">จัดการหอพัก</Link>}
        <Link className="nav-account" href="/profile"><span className="nav-avatar">{label.trim().charAt(0).toUpperCase()}</span><span className="nav-account-stack"><span className="nav-account-label">{label}</span><small>{roleLabel}</small></span><span>⌄</span></Link>
      </>:<Link className="nav-login" href="/login">เข้าสู่ระบบ <span>↗</span></Link>}
    </div>
  </header>;
}
export function Footer(){return <footer className="site-footer">SDF · Student Dorm Finder</footer>}
export function Frame({tag,title,desc,children}:{tag:string,title:string,desc:string,children:React.ReactNode}){return <><Header/><main className="page-main"><header className="page-intro"><small>{tag}</small><h1>{title}</h1><p>{desc}</p></header>{children}</main><Footer/></>}
export function Tile({href,no,title,desc}:{href:string,no:string,title:string,desc:string}){return <Link className="tile" href={href}><small>{no}</small><h2>{title} ↗</h2><p>{desc}</p></Link>}
