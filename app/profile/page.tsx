"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Frame } from "@/components/site";
import { getSupabase } from "@/lib/supabase";

type Profile = { id:string; full_name:string|null; username:string|null; phone:string|null; role:"tenant"|"owner"|"admin"; avatar_url:string|null; account_status:"active"|"suspended"; last_seen_at:string|null };
type Activity = { id:string; event_type:string; entity_type:string|null; created_at:string };
export default function ProfilePage() {
  const [profile,setProfile]=useState<Profile|null>(null);
  const [email,setEmail]=useState("");
  const [name,setName]=useState("");
  const [username,setUsername]=useState("");
  const [phone,setPhone]=useState("");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [activity,setActivity]=useState<Activity[]>([]);
  useEffect(()=>{let active=true;const db=getSupabase();if(!db){setError("ไม่พบการตั้งค่าเชื่อมต่อฐานข้อมูล");setLoading(false);return;}
    void (async()=>{const {data:{user},error:authError}=await db.auth.getUser();if(!active)return;if(authError||!user){setLoading(false);return;}setEmail(user.email??"");const {data,error:profileError}=await db.from("profiles").select("id,full_name,username,phone,role,avatar_url,account_status,last_seen_at").eq("id",user.id).maybeSingle();if(!active)return;if(profileError){setError(profileError.message);}else if(data){setProfile(data as Profile);setName(data.full_name??"");setUsername(data.username??"");setPhone(data.phone??"");const {data:events}=await db.from("user_activity").select("id,event_type,entity_type,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(12);if(active)setActivity((events??[]) as Activity[]);}else{setError("ไม่พบข้อมูลโปรไฟล์ กรุณาออกจากระบบแล้วเข้าสู่ระบบอีกครั้ง");}setLoading(false);})();return()=>{active=false;};},[]);
  async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const db=getSupabase();if(!db||!profile)return;setSaving(true);setMessage("");setError("");const {data,error:saveError}=await db.from("profiles").update({full_name:name.trim(),username:username.trim()||null,phone:phone.trim()||null,updated_at:new Date().toISOString()}).eq("id",profile.id).select("id,full_name,username,phone,role,avatar_url").single();if(saveError)setError(saveError.message);else{setProfile(data as Profile);await db.from("user_activity").insert({user_id:profile.id,event_type:"profile_updated",metadata:{fields:["full_name","username","phone"]}});setMessage("บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว");}setSaving(false);}
  async function signOut(){const db=getSupabase();if(!db||!profile)return;setSaving(true);await db.from("user_activity").insert({user_id:profile.id,event_type:"logout"});await db.auth.signOut();window.location.assign("/");}
  if(loading)return <Frame tag="MY ACCOUNT" title="บัญชีของฉัน" desc="กำลังโหลดข้อมูลบัญชี"><div className="empty-panel">กำลังตรวจสอบสถานะผู้ใช้งาน...</div></Frame>;
  if(!profile)return <Frame tag="MY ACCOUNT" title="เข้าสู่ระบบเพื่อใช้งานบัญชี" desc="ข้อมูลและบริการส่วนตัวจะแสดงหลังจากเข้าสู่ระบบ"><div className="empty-panel"><h2>ยังไม่ได้เข้าสู่ระบบ</h2><p>เข้าสู่ระบบเพื่อจัดการข้อมูลส่วนตัวและรายการที่บันทึกไว้</p><Link className="cta" href="/login">เข้าสู่ระบบ ↗</Link></div></Frame>;
  return <Frame tag="MY ACCOUNT" title="บัญชีของฉัน" desc="จัดการข้อมูลส่วนตัวและบริการที่เชื่อมโยงกับบัญชี SDF">
    <div className="profile-layout"><aside className="profile-summary"><div className="profile-avatar">{(name||username||email).charAt(0).toUpperCase()}</div><h2>{name||username||"สมาชิก SDF"}</h2><p>{email}</p><span className="profile-role">{profile.role==="admin"?"ผู้ดูแลระบบ":profile.role==="owner"?"เจ้าของหอพัก":"ผู้เช่า"}</span><button className="profile-signout" onClick={signOut} disabled={saving}>ออกจากระบบ ↗</button></aside>
    <section className="profile-content"><h2>ข้อมูลส่วนตัว</h2><p className="muted">ข้อมูลนี้จะถูกบันทึกไว้ในบัญชีของคุณและใช้แสดงผลในบริการของเว็บไซต์</p><form className="profile-form" onSubmit={save}>
      <label>ชื่อ-นามสกุล<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>ชื่อผู้ใช้<input maxLength={40} value={username} onChange={e=>setUsername(e.target.value)} placeholder="ตั้งชื่อผู้ใช้"/></label>
      <label>อีเมล<input value={email} disabled/></label>
      <label>เบอร์โทรศัพท์<input type="tel" maxLength={20} value={phone} onChange={e=>setPhone(e.target.value)} placeholder="08X-XXX-XXXX"/></label>
      {error&&<p className="auth-alert auth-error" role="alert">{error}</p>}{message&&<p className="auth-alert auth-success" role="status">{message}</p>}
      <button className="auth-submit" disabled={saving}>{saving?"กำลังบันทึก...":"บันทึกการเปลี่ยนแปลง ↗"}</button>
    </form></section></div>
    <div className="profile-shortcuts"><Link href="/favorites">♡ รายการโปรด <span>↗</span></Link><Link href="/reviews">✎ รีวิวของฉัน <span>↗</span></Link>{profile.role==="admin"&&<Link href="/admin">⚙ จัดการสมาชิก <span>↗</span></Link>}{(profile.role==="owner"||profile.role==="admin")&&<Link href="/owner">⌂ จัดการประกาศหอพัก <span>↗</span></Link>}</div>
    <section className="profile-content profile-activity"><h2>ประวัติการใช้งานล่าสุด</h2><p className="muted">รายการกิจกรรมที่บันทึกไว้ในบัญชีของคุณ</p>{activity.length===0?<p className="muted">ยังไม่มีประวัติการใช้งานเพิ่มเติม</p>:<ul>{activity.map(item=><li key={item.id}><span>{({login:"เข้าสู่ระบบ",logout:"ออกจากระบบ",profile_updated:"แก้ไขข้อมูลส่วนตัว",favorite_added:"เพิ่มรายการโปรด",favorite_removed:"นำรายการโปรดออก",review_created:"เขียนรีวิว",review_updated:"แก้ไขรีวิว",dormitory_viewed:"ดูรายละเอียดหอพัก",search_performed:"ค้นหาหอพัก",owner_listing_created:"สร้างประกาศหอพัก"} as Record<string,string>)[item.event_type]??item.event_type}</span><time>{new Date(item.created_at).toLocaleString("th-TH")}</time></li>)}</ul>}</section>
  </Frame>;
}
