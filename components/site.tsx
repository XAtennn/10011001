"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

type Profile = { full_name: string | null; username: string | null };

export function Header() {
  const [user, setUser] = useState<{ email?: string; id: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => {
    const db = getSupabase();
    if (!db) return;
    let alive = true;
    const load = async () => {
      const { data } = await db.auth.getUser();
      if (!alive) return;
      setUser(data.user ? { id: data.user.id, email: data.user.email } : null);
      if (data.user) {
        const { data: p } = await db.from("profiles").select("full_name,username").eq("id", data.user.id).maybeSingle();
        if (alive) setProfile(p);
      } else setProfile(null);
    };
    void load();
    const { data: listener } = db.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      const next = session?.user;
      setUser(next ? { id: next.id, email: next.email } : null);
      if (!next) setProfile(null);
      else window.setTimeout(() => {
        void db.from("profiles").select("full_name,username").eq("id", next.id).maybeSingle()
          .then(({ data }) => { if (alive) setProfile(data); });
      }, 0);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);
  const label = profile?.full_name || profile?.username || user?.email?.split("@")[0] || "บัญชีของฉัน";
  return <header className="site-header">
    <Link className="site-brand" href="/">SDF<span>.</span></Link>
    <nav aria-label="เมนูหลัก">
      <Link href="/">หน้าแรก</Link><Link href="/dormitories">ค้นหาหอพัก</Link><Link href="/map">แผนที่</Link><Link href="/compare">เปรียบเทียบ</Link><Link href="/reviews">รีวิว</Link>
    </nav>
    <div className="site-actions">
      <Link className="nav-secondary" href="/favorites">♡ รายการโปรด</Link>
      <Link className="nav-secondary" href="/owner">ลงประกาศ</Link>
      {user ? <Link className="nav-account" href="/profile"><span className="nav-avatar">{label.trim().charAt(0).toUpperCase()}</span><span className="nav-account-label">{label}</span><span>⌄</span></Link> : <Link className="nav-login" href="/login">เข้าสู่ระบบ <span>↗</span></Link>}
    </div>
  </header>;
}
export function Footer(){return <footer className="site-footer">SDF · Student Dorm Finder</footer>}
export function Frame({tag,title,desc,children}:{tag:string,title:string,desc:string,children:React.ReactNode}){return <><Header/><main className="page-main"><header className="page-intro"><small>{tag}</small><h1>{title}</h1><p>{desc}</p></header>{children}</main><Footer/></>}
export function Tile({href,no,title,desc}:{href:string,no:string,title:string,desc:string}){return <Link className="tile" href={href}><small>{no}</small><h2>{title} ↗</h2><p>{desc}</p></Link>}
