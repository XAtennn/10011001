"use client";
import { useEffect,useState } from "react";
import { Frame } from "@/components/site";
import { getSupabase } from "@/lib/supabase";
type Member={id:string;full_name:string|null;username:string|null;phone:string|null;role:"tenant"|"owner"|"admin";account_status:"active"|"suspended";created_at:string};
export default function AdminPage(){
 const [members,setMembers]=useState<Member[]>([]);const [ready,setReady]=useState(false);const [allowed,setAllowed]=useState(false);const [error,setError]=useState("");const [busy,setBusy]=useState("");
 async function load(){const db=getSupabase();if(!db)return;const {data:{user}}=await db.auth.getUser();if(!user){setReady(true);return;}const {data:me}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();if(me?.role!=="admin"){setReady(true);return;}setAllowed(true);const {data,error:e}=await db.from("profiles").select("id,full_name,username,phone,role,account_status,created_at").order("created_at",{ascending:false});if(e)setError(e.message);else setMembers((data??[]) as Member[]);setReady(true);}
 useEffect(()=>{void load();},[]);
 async function update(id:string,values:Partial<Pick<Member,"role"|"account_status">>){const db=getSupabase();if(!db)return;setBusy(id);setError("");const {error:e}=await db.from("profiles").update(values).eq("id",id);if(e)setError(e.message);else setMembers(old=>old.map(m=>m.id===id?{...m,...values}:m));setBusy("");}
 if(!ready)return <Frame tag="ADMIN CONSOLE" title="จัดการผู้ใช้งาน" desc="กำลังตรวจสอบสิทธิ์"><div className="empty-panel">กำลังโหลด...</div></Frame>;
 if(!allowed)return <Frame tag="ADMIN CONSOLE" title="ไม่มีสิทธิ์เข้าถึง" desc="หน้านี้สงวนไว้สำหรับผู้ดูแลระบบ"><div className="empty-panel">บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ</div></Frame>;
 return <Frame tag="ADMIN CONSOLE" title="จัดการผู้ใช้งาน" desc="กำหนดระดับสิทธิ์และสถานะบัญชีสมาชิก SDF">
  <section className="admin-panel"><div className="admin-heading"><div><h2>สมาชิกทั้งหมด</h2><p>{members.length} บัญชี</p></div><button className="profile-signout" onClick={()=>void load()}>รีเฟรชข้อมูล</button></div>
  {error&&<p className="auth-alert auth-error">{error}</p>}
  <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>สมาชิก</th><th>ระดับสิทธิ์</th><th>สถานะบัญชี</th><th>สมัครเมื่อ</th></tr></thead><tbody>{members.map(m=><tr key={m.id}><td><strong>{m.full_name||m.username||"สมาชิก SDF"}</strong><small>{m.username?("@"+m.username+" · "):""}{m.phone||m.id.slice(0,8)}</small></td><td><select aria-label="ระดับสิทธิ์" value={m.role} disabled={busy===m.id} onChange={e=>void update(m.id,{role:e.target.value as Member["role"]})}><option value="tenant">ผู้เช่า</option><option value="owner">เจ้าของหอพัก</option><option value="admin">ผู้ดูแลระบบ</option></select></td><td><select aria-label="สถานะบัญชี" value={m.account_status} disabled={busy===m.id} onChange={e=>void update(m.id,{account_status:e.target.value as Member["account_status"]})}><option value="active">ใช้งาน</option><option value="suspended">ระงับบัญชี</option></select></td><td>{new Date(m.created_at).toLocaleDateString("th-TH")}</td></tr>)}</tbody></table></div>
 </section>
 </Frame>;
}
