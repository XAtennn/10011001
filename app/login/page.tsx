"use client";
import { useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { Header, Footer } from "@/components/site";

export default function Login() {
  const [mode, setMode] = useState<"signin"|"signup"|"reset">("signin");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMessage(""); setError("");
    const db = getSupabase();
    if (!db) { setError("ระบบบัญชียังไม่ได้ตั้งค่า กรุณาติดต่อผู้ดูแลเว็บไซต์"); return; }
    if (mode === "signup" && password !== confirm) { setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน"); return; }
    if (mode !== "reset" && password.length < 8) { setError("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"); return; }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: authError } = await db.auth.signUp({
          email: email.trim().toLowerCase(), password,
          options: { data: { full_name: fullName.trim(), username: username.trim() || null, phone: phone.trim() || null }, emailRedirectTo: `${window.location.origin}/login?verified=1` }
        });
        if (authError) throw authError;
        if (data.session) { await db.from("user_activity").insert({ user_id: data.user!.id, event_type: "login", metadata: { source: "signup" } }); window.location.assign("/"); return; }\n        setMessage("สมัครสมาชิกสำเร็จแล้ว กรุณาเปิดอีเมลเพื่อยืนยันบัญชีก่อนเข้าสู่ระบบ");
      } else if (mode === "reset") {
        const { error: authError } = await db.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/profile` });
        if (authError) throw authError;
        setMessage("ส่งลิงก์ตั้งรหัสผ่านใหม่ไปยังอีเมลแล้ว กรุณาตรวจสอบกล่องจดหมาย");
      } else {
        const { error: authError } = await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (authError) throw authError;
        window.location.assign("/profile");
      }
    } catch (err) { setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด กรุณาลองใหม่"); }
    finally { setLoading(false); }
  }
  const signup = mode === "signup";
  return <><Header/><main className="auth-page"><section className="auth-card auth-card-modern">
    <div className="auth-mark">SDF<span>.</span></div><small className="auth-eyebrow">STUDENT DORM FINDER · ACCOUNT</small>
    <h1>{signup ? "สร้างบัญชีใหม่" : mode === "reset" ? "ตั้งรหัสผ่านใหม่" : "ยินดีต้อนรับกลับ"}</h1>
    <p className="muted">{signup ? "เริ่มต้นบันทึกหอพักที่สนใจและจัดการข้อมูลของคุณ" : mode === "reset" ? "กรอกอีเมลเพื่อรับลิงก์ตั้งรหัสผ่านใหม่" : "เข้าสู่ระบบเพื่อใช้ฟังก์ชันส่วนตัวของ SDF"}</p>
    <form onSubmit={submit} className="auth-form">
      {signup && <><label>ชื่อ-นามสกุล<input required value={fullName} onChange={e=>setFullName(e.target.value)} autoComplete="name" placeholder="ชื่อที่ใช้แสดงบนเว็บไซต์"/></label><label>ชื่อผู้ใช้ <span className="muted">(ไม่บังคับ)</span><input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" placeholder="username"/></label><label>เบอร์โทรศัพท์ <span className="muted">(ไม่บังคับ)</span><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel" placeholder="08X-XXX-XXXX"/></label></>}
      <label>อีเมล<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com"/></label>
      {mode !== "reset" && <label>รหัสผ่าน<input required type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={signup?"new-password":"current-password"} placeholder="อย่างน้อย 8 ตัวอักษร"/></label>}
      {signup && <label>ยืนยันรหัสผ่าน<input required type="password" minLength={8} value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password" placeholder="กรอกรหัสผ่านอีกครั้ง"/></label>}
      {error && <p className="auth-alert auth-error" role="alert">{error}</p>}
      {message && <p className="auth-alert auth-success" role="status">{message}</p>}
      <button className="auth-submit" type="submit" disabled={loading}>{loading ? "กำลังดำเนินการ..." : signup ? "สร้างบัญชี ↗" : mode === "reset" ? "ส่งลิงก์ตั้งรหัสผ่าน ↗" : "เข้าสู่ระบบ ↗"}</button>
    </form>
    <div className="auth-switch">
      {mode === "signin" ? <><button type="button" onClick={()=>{setMode("signup");setError("");setMessage("");}}>ยังไม่มีบัญชี? สมัครสมาชิก</button><button type="button" onClick={()=>{setMode("reset");setError("");setMessage("");}}>ลืมรหัสผ่าน?</button></> : <button type="button" onClick={()=>{setMode("signin");setError("");setMessage("");}}>มีบัญชีแล้ว? เข้าสู่ระบบ</button>}
    </div>
    <Link className="auth-back" href="/">← กลับหน้าแรก</Link>
  </section></main><Footer/></>;
}
