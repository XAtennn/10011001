"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";

type Dorm = {
  id: string;
  name: string;
  address: string;
  area: string;
  monthly_price: number;
  distance_km: number | null;
  phone?: string | null;
  image_url?: string | null;
  amenities: string[];
  room_type?: string | null;
  description?: string | null;
  rating?: number;
  review_count?: number;
  demo?: boolean;
};

const demoDorms: Dorm[] = [
  { id: "demo-1", name: "The Campus House", address: "ถนนหน้ามหาวิทยาลัย ต.ขามเรียง", area: "ขามเรียง", monthly_price: 3800, distance_km: 0.4, amenities: ["แอร์", "Wi-Fi", "ที่จอดรถ", "เฟอร์นิเจอร์"], room_type: "สตูดิโอ", rating: 4.8, review_count: 24, image_url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=85", demo: true, description: "ตัวอย่างข้อมูลสำหรับแสดงรูปแบบประกาศหอพัก" },
  { id: "demo-2", name: "Mellow Living", address: "ซอยข้าง มมส. ต.ขามเรียง", area: "ขามเรียง", monthly_price: 3200, distance_km: 0.8, amenities: ["แอร์", "Wi-Fi", "เครื่องทำน้ำอุ่น"], room_type: "ห้องมาตรฐาน", rating: 4.6, review_count: 18, image_url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900&q=85", demo: true, description: "ตัวอย่างข้อมูลสำหรับแสดงรูปแบบประกาศหอพัก" },
  { id: "demo-3", name: "North Gate Residence", address: "โซนประตูทางเข้า มมส. ต.ขามเรียง", area: "ขามเรียง", monthly_price: 4500, distance_km: 0.6, amenities: ["แอร์", "Wi-Fi", "ที่จอดรถ", "CCTV", "ฟิตเนส"], room_type: "ห้องพรีเมียม", rating: 4.9, review_count: 31, image_url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=85", demo: true, description: "ตัวอย่างข้อมูลสำหรับแสดงรูปแบบประกาศหอพัก" },
  { id: "demo-4", name: "Simple Stay", address: "ชุมชนขามเรียง ต.ขามเรียง", area: "ขามเรียง", monthly_price: 2600, distance_km: 1.2, amenities: ["Wi-Fi", "ที่จอดรถ", "เฟอร์นิเจอร์"], room_type: "ห้องประหยัด", rating: 4.4, review_count: 12, image_url: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=900&q=85", demo: true, description: "ตัวอย่างข้อมูลสำหรับแสดงรูปแบบประกาศหอพัก" },
];

const amenityOptions = ["แอร์", "Wi-Fi", "ที่จอดรถ", "เครื่องทำน้ำอุ่น", "CCTV", "เฟอร์นิเจอร์"];
const formatPrice = (value: number) => new Intl.NumberFormat("th-TH").format(value);

export default function Home() {
  const [dorms, setDorms] = useState<Dorm[]>(demoDorms);
  const [query, setQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState("6000");
  const [minPrice, setMinPrice] = useState("0");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState("recommended");
  const [compare, setCompare] = useState<string[]>([]);
  const [showMap, setShowMap] = useState(false);
  const [ownerMode, setOwnerMode] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [form, setForm] = useState({ name: "", address: "", price: "3500", phone: "", description: "" });

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase.from("dormitories").select("*").eq("status", "published").then(({ data }) => {
      if (data?.length) setDorms(data as Dorm[]);
    });
  }, []);

  const filtered = useMemo(() => {
    const result = dorms.filter((dorm) => {
      const text = (dorm.name + " " + dorm.address + " " + dorm.area).toLowerCase();
      return text.includes(query.toLowerCase())
        && dorm.monthly_price >= Number(minPrice || 0)
        && dorm.monthly_price <= Number(maxPrice || 999999)
        && selectedAmenities.every((amenity) => dorm.amenities?.includes(amenity));
    });
    if (sort === "price-low") result.sort((a, b) => a.monthly_price - b.monthly_price);
    if (sort === "price-high") result.sort((a, b) => b.monthly_price - a.monthly_price);
    if (sort === "distance") result.sort((a, b) => (a.distance_km ?? 99) - (b.distance_km ?? 99));
    return result;
  }, [dorms, query, minPrice, maxPrice, selectedAmenities, sort]);

  const selected = dorms.filter((d) => compare.includes(d.id));
  const supabaseReady = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  function toggleAmenity(value: string) {
    setSelectedAmenities((current) => current.includes(value) ? current.filter((x) => x !== value) : [...current, value]);
  }

  function toggleCompare(id: string) {
    setCompare((current) => current.includes(id) ? current.filter((x) => x !== id) : current.length < 3 ? [...current, id] : current);
  }

  async function signInOrUp(signUp: boolean) {
    const supabase = getSupabase();
    if (!supabase) { setAuthMessage("ยังไม่ได้ตั้งค่า Supabase ใน Environment Variables"); return; }
    const result = signUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setAuthMessage(result.error?.message ?? (signUp ? "สมัครสมาชิกสำเร็จ ตรวจสอบอีเมลเพื่อยืนยันบัญชี" : "เข้าสู่ระบบสำเร็จ"));
  }

  async function submitListing(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) { setFormMessage("ยังไม่ได้ตั้งค่า Supabase"); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setAuthOpen(true); setFormMessage("กรุณาเข้าสู่ระบบก่อนลงประกาศ"); return; }
    const { error } = await supabase.from("dormitories").insert({
      owner_id: user.id, name: form.name, address: form.address,
      monthly_price: Number(form.price), phone: form.phone, description: form.description,
      area: "ขามเรียง", status: "pending", amenities: [],
    });
    setFormMessage(error ? error.message : "ส่งประกาศเรียบร้อยแล้ว รอผู้ดูแลตรวจสอบก่อนเผยแพร่");
    if (!error) setForm({ name: "", address: "", price: "3500", phone: "", description: "" });
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#" aria-label="SDF home"><span className="brand-mark">S</span><span>SDF<span className="brand-dot">.</span></span></a>
        <nav className="main-nav">
          <a className="active" href="#explore">ค้นหาหอพัก</a>
          <a href="#how">วิธีใช้งาน</a>
          <a href="#about">เกี่ยวกับเรา</a>
        </nav>
        <div className="nav-actions">
          <button className="owner-link" onClick={() => { setOwnerMode(true); document.getElementById("owner")?.scrollIntoView({ behavior: "smooth" }); }}>สำหรับเจ้าของหอพัก ↗</button>
          <button className="login-btn" onClick={() => setAuthOpen(true)}>เข้าสู่ระบบ</button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> FIND YOUR SPACE, START YOUR STORY</div>
          <h1>หอพักที่ใช่<br />เริ่มต้นชีวิตมหาวิทยาลัย<span className="yellow-period">.</span></h1>
          <p>ค้นหาที่พักรอบ มมส. ได้ง่ายขึ้น เปรียบเทียบราคา ทำเล และสิ่งอำนวยความสะดวกในที่เดียว</p>
          <div className="hero-stats">
            <div><strong>01</strong><span>ค้นหาตามงบ</span></div>
            <div><strong>02</strong><span>เทียบทำเล</span></div>
            <div><strong>03</strong><span>เลือกอย่างมั่นใจ</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo" />
          <div className="photo-label"><span className="live-dot" /> NEAR MAHASARAKHAM UNIVERSITY <b>MSU</b></div>
          <div className="floating-note"><span className="note-icon">⌖</span><span><b>อยู่ใกล้ที่เรียน</b><small>ใช้ชีวิตได้สะดวกขึ้น</small></span></div>
          <div className="hero-index">SDF / 2026</div>
        </div>
      </section>

      <section className="search-panel" id="explore">
        <div className="search-heading"><div><span className="section-kicker">DORMITORY DISCOVERY</span><h2>ค้นหาหอพักรอบ มมส.</h2></div><span className="search-caption">เริ่มต้นจากสิ่งที่คุณต้องการ</span></div>
        <div className="search-grid">
          <label className="field search-field"><span>ค้นหาจากชื่อหรือทำเล</span><div className="input-wrap"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="เช่น ขามเรียง, ใกล้ประตู 1..." /></div></label>
          <label className="field"><span>ราคาต่ำสุด / เดือน</span><select value={minPrice} onChange={(e) => setMinPrice(e.target.value)}><option value="0">ไม่จำกัด</option><option value="2000">฿2,000</option><option value="3000">฿3,000</option><option value="4000">฿4,000</option></select></label>
          <label className="field"><span>ราคาสูงสุด / เดือน</span><select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}><option value="3000">฿3,000</option><option value="4000">฿4,000</option><option value="5000">฿5,000</option><option value="6000">฿6,000</option><option value="999999">ไม่จำกัด</option></select></label>
          <button className="search-button" onClick={() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" })}>ค้นหาหอพัก <span>↗</span></button>
        </div>
        <div className="filter-row"><span className="filter-title">สิ่งอำนวยความสะดวก</span>{amenityOptions.map((item) => <button key={item} className={selectedAmenities.includes(item) ? "chip selected" : "chip"} onClick={() => toggleAmenity(item)}>{selectedAmenities.includes(item) ? "✓" : "+"} {item}</button>)}<button className="clear-filter" onClick={() => { setSelectedAmenities([]); setMinPrice("0"); setMaxPrice("6000"); setQuery(""); }}>ล้างตัวกรอง</button></div>
      </section>

      <section className="results-section" id="results">
        <div className="results-head"><div><span className="section-kicker">YOUR NEXT PLACE</span><h2>หอพักแนะนำ <span className="result-count">{filtered.length.toString().padStart(2, "0")} แห่ง</span></h2></div><div className="result-tools"><button className={showMap ? "view-toggle active" : "view-toggle"} onClick={() => setShowMap(!showMap)}>⌖ {showMap ? "ซ่อนแผนที่" : "ดูแผนที่"}</button><label className="sort-label">เรียงตาม <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="recommended">แนะนำ</option><option value="price-low">ราคาต่ำไปสูง</option><option value="price-high">ราคาสูงไปต่ำ</option><option value="distance">ใกล้มหาวิทยาลัย</option></select></label></div></div>
        {showMap && <div className="map-panel"><div className="map-copy"><span className="section-kicker">LOCATION OVERVIEW</span><h3>สำรวจทำเลรอบมหาวิทยาลัย</h3><p>แผนที่แสดงบริเวณมหาวิทยาลัยมหาสารคามและพื้นที่ขามเรียง สามารถเปิดแผนที่เต็มเพื่อดูเส้นทางและค้นหาสถานที่ใกล้เคียง</p><a href="https://www.openstreetmap.org/search?query=Mahasarakham%20University%20Thailand" target="_blank" rel="noreferrer">เปิดแผนที่เต็ม ↗</a></div><iframe title="แผนที่มหาวิทยาลัยมหาสารคาม" src="https://www.openstreetmap.org/export/embed.html?bbox=103.235%2C16.225%2C103.265%2C16.255&layer=mapnik&marker=16.240%2C103.250" loading="lazy" /></div>}
        {filtered.length ? <div className="dorm-grid">{filtered.map((dorm, index) => <article className="dorm-card" key={dorm.id}>
          <div className="dorm-image" style={{ backgroundImage: `url("${dorm.image_url || demoDorms[index % demoDorms.length].image_url}")` }}><span className="image-tag">{index === 0 ? "POPULAR PICK" : "AROUND MSU"}</span><button className={compare.includes(dorm.id) ? "compare-check checked" : "compare-check"} onClick={() => toggleCompare(dorm.id)}>{compare.includes(dorm.id) ? "✓" : "+"}</button></div>
          <div className="dorm-info"><div className="dorm-meta"><span>⌖ {dorm.distance_km ? dorm.distance_km + " กม. จาก มมส." : dorm.area}</span><span className="rating">★ {dorm.rating?.toFixed(1) ?? "ใหม่"} <small>({dorm.review_count ?? 0})</small></span></div><h3>{dorm.name}</h3><p className="dorm-address">{dorm.address}</p><div className="amenity-list">{(dorm.amenities || []).slice(0, 4).map((a) => <span key={a}>{a}</span>)}</div><div className="card-bottom"><div><strong>฿{formatPrice(dorm.monthly_price)}</strong><small> / เดือน</small></div><button onClick={() => setAuthOpen(true)} aria-label="สอบถามหอพัก">ดูรายละเอียด ↗</button></div>{dorm.demo && <div className="demo-note">ข้อมูลตัวอย่างเพื่อสาธิตระบบ</div>}</div>
        </article>)}</div> : <div className="empty-state"><span>⌕</span><h3>ไม่พบหอพักที่ตรงกับเงื่อนไข</h3><p>ลองปรับช่วงราคาหรือลดตัวกรองบางรายการ</p><button onClick={() => { setSelectedAmenities([]); setMinPrice("0"); setMaxPrice("6000"); setQuery(""); }}>ล้างตัวกรองทั้งหมด</button></div>}
        {compare.length > 0 && <div className="compare-bar"><div><b>เลือกเปรียบเทียบแล้ว {compare.length}/3</b><span>เลือกได้สูงสุด 3 หอพัก</span></div><button onClick={() => document.getElementById("compare-table")?.scrollIntoView({ behavior: "smooth" })}>เปรียบเทียบตอนนี้ ↗</button><button className="compare-clear" onClick={() => setCompare([])}>ล้าง</button></div>}
        {selected.length > 0 && <div className="compare-table-wrap" id="compare-table"><div className="compare-title"><span className="section-kicker">SIDE BY SIDE</span><h3>เปรียบเทียบหอพัก</h3></div><div className="compare-table"><div className="compare-row compare-labels"><span>รายละเอียด</span>{selected.map((d) => <b key={d.id}>{d.name}</b>)}</div><div className="compare-row"><span>ราคา / เดือน</span>{selected.map((d) => <b key={d.id}>฿{formatPrice(d.monthly_price)}</b>)}</div><div className="compare-row"><span>ระยะทาง</span>{selected.map((d) => <b key={d.id}>{d.distance_km ? d.distance_km + " กม." : "ไม่ระบุ"}</b>)}</div><div className="compare-row"><span>สิ่งอำนวยความสะดวก</span>{selected.map((d) => <span key={d.id}>{d.amenities.join(" · ")}</span>)}</div></div></div>}
      </section>

      <section className="owner-section" id="owner">
        <div className="owner-copy"><span className="section-kicker">FOR DORM OWNERS</span><h2>มีหอพักดี ๆ<br />อยากให้คนค้นพบ?</h2><p>เพิ่มโอกาสให้ผู้เช่าที่กำลังมองหาที่พักเจอหอพักของคุณ จัดการประกาศและข้อมูลได้ในที่เดียว</p><div className="owner-points"><span>✓ ลงประกาศหอพักได้</span><span>✓ จัดการข้อมูลและราคา</span><span>✓ รับรีวิวจากผู้เช่า</span></div><button className="owner-cta" onClick={() => { setOwnerMode(!ownerMode); if (!ownerMode) document.getElementById("owner-form")?.scrollIntoView({ behavior: "smooth" }); }}>{ownerMode ? "ปิดแบบฟอร์ม" : "เริ่มลงประกาศ"} <span>↗</span></button></div>
        <div className="owner-art"><div className="owner-art-block"><span>SDF / PARTNER</span><b>GOOD SPACE.<br />GOOD START.</b><small>CONNECT WITH THE NEXT GENERATION</small></div><div className="owner-art-number">02—26</div></div>
        {ownerMode && <form className="listing-form" id="owner-form" onSubmit={submitListing}><div className="form-title"><span className="section-kicker">NEW LISTING</span><h3>ลงประกาศหอพัก</h3><p>ประกาศจะอยู่ในสถานะรอตรวจสอบก่อนแสดงบนเว็บไซต์</p></div><label>ชื่อหอพัก<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="ชื่อหอพัก" /></label><label>ที่อยู่ / ทำเล<input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="ที่อยู่ในเขตขามเรียง" /></label><div className="form-two"><label>ราคา / เดือน (บาท)<input required type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label><label>เบอร์ติดต่อ<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08X-XXX-XXXX" /></label></div><label>รายละเอียดเพิ่มเติม<textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="รายละเอียดห้องพักและสิ่งอำนวยความสะดวก" /></label><button className="search-button" type="submit">ส่งประกาศหอพัก ↗</button>{formMessage && <p className="form-message">{formMessage}</p>}</form>}
      </section>

      <section className="how-section" id="how"><span className="section-kicker">HOW SDF WORKS</span><h2>เลือกหอพักได้อย่างมั่นใจ ใน 3 ขั้นตอน</h2><div className="steps"><div><span>01</span><b>ค้นหา</b><p>ตั้งงบประมาณและเลือกสิ่งอำนวยความสะดวกที่ต้องการ</p></div><div><span>02</span><b>เปรียบเทียบ</b><p>ดูราคา ระยะทาง และทำเลของแต่ละหอพักในมุมเดียวกัน</p></div><div><span>03</span><b>ตัดสินใจ</b><p>ติดต่อหอพักและเลือกพื้นที่ที่เหมาะกับชีวิตของคุณ</p></div></div></section>

      <footer id="about"><a className="brand" href="#"><span className="brand-mark">S</span><span>SDF<span className="brand-dot">.</span></span></a><p>STUDENT DORM FINDER · MAHASARAKHAM UNIVERSITY</p><span>© 2026 SDF. Built for a better first step.</span></footer>

      {authOpen && <div className="modal-backdrop" onClick={() => setAuthOpen(false)}><div className="auth-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setAuthOpen(false)}>×</button><span className="section-kicker">WELCOME TO SDF</span><h2>เริ่มต้นใช้งาน</h2><p>เข้าสู่ระบบเพื่อบันทึกหอพัก รีวิว และจัดการประกาศของคุณ</p><label>อีเมล<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>รหัสผ่าน<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="อย่างน้อย 6 ตัวอักษร" /></label><button className="search-button" onClick={() => signInOrUp(false)}>เข้าสู่ระบบ</button><button className="signup-button" onClick={() => signInOrUp(true)}>สมัครสมาชิกใหม่</button>{authMessage && <p className="form-message">{authMessage}</p>}{!supabaseReady && <small className="config-note">ระบบตัวอย่าง: รอการตั้งค่า Supabase URL และ Publishable Key</small>}</div></div>}
    </main>
  );
}