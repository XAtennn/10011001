import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { Frame } from "@/components/site";

type PriceOption = { occupancy?: string; room_type?: string; price: number };
type UniversityDorm = {
  id: string; name: string; gender: string; room_type: string; starting_price: number;
  price_period: string; price_options: PriceOption[]; campus_area: string;
  description: string | null; source_url: string; source_checked_at: string; room_amenities: string[]; security_features: string[]; nearby_places: string[]; items_to_bring: string[]; official_detail_url: string;
};

async function getDormitory(id: string): Promise<UniversityDorm | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const db = createClient(url, key);
  const { data, error } = await db.from("university_dormitories")
    .select("id,name,gender,room_type,starting_price,price_period,price_options,campus_area,description,source_url,source_checked_at,room_amenities,security_features,nearby_places,items_to_bring,official_detail_url")
    .eq("id", id).maybeSingle();
  if (error) { console.error("University dormitory detail query failed:", error.message); return null; }
  return data as UniversityDorm | null;
}

const money = (amount: number) => new Intl.NumberFormat("th-TH").format(amount);

export default async function UniversityDormitoryProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dorm = await getDormitory(id);
  if (!dorm) notFound();

  return <Frame tag="MSU UNIVERSITY DORMITORY PROFILE" title={dorm.name} desc={`${dorm.campus_area} · โปรไฟล์หอพักนิสิต`}>
    <main className="university-profile">
      <Link className="university-profile-back" href="/university-dormitories">← กลับไปหน้ารวมหอใน</Link>
      <section className="university-profile-hero">
        <div><small>UNIVERSITY DORMITORY</small><h2>{dorm.name}</h2><p>{dorm.campus_area} · รองรับผู้พัก: {dorm.price_options?.length ? [...new Set(dorm.price_options.map(x=>x.occupancy).filter(Boolean))].join(" / ") : "ไม่มีข้อมูลจำนวนผู้พัก"}</p></div>
        <div className="university-profile-price"><small>อัตราค่าหอพักเริ่มต้น</small><strong>฿{money(dorm.starting_price)}</strong><span>{dorm.price_period}</span></div>
      </section>
      <div className="university-profile-grid">
        <section className="university-profile-panel">
          <small className="university-profile-kicker">DORMITORY INFORMATION</small><h3>ข้อมูลทั่วไป</h3>
          <dl><div><dt>ชื่อหอพัก</dt><dd>{dorm.name}</dd></div><div><dt>เขตพื้นที่</dt><dd>{dorm.campus_area}</dd></div><div><dt>เพศผู้เข้าพัก</dt><dd>{dorm.gender}</dd></div><div><dt>ประเภทห้อง</dt><dd>{dorm.room_type || "ไม่ระบุ"}</dd></div></dl>
          <h3>รายละเอียดเพิ่มเติม</h3><p className="university-profile-description">{dorm.description || "ยังไม่มีรายละเอียดเพิ่มเติม"}</p>
        </section>
        <section className="university-profile-panel">
          <small className="university-profile-kicker">ROOM & SEMESTER PRICE</small><h3>อัตราค่าห้องตามจำนวนผู้พัก</h3>
          {dorm.price_options?.length ? <div className="university-profile-prices">{dorm.price_options.map((option,index)=><div key={index}><span><b>{option.occupancy || "ไม่ระบุจำนวนผู้พัก"}</b><small>{option.room_type || dorm.room_type}</small></span><strong>฿{money(option.price)}<small>บาท/คน/เทอม</small></strong></div>)}</div> : <p className="university-profile-description">มหาวิทยาลัยยังไม่ได้เผยแพร่อัตราแยกตามจำนวนผู้พักสำหรับหอนี้</p>}
          <div className="university-profile-source"><span>ตรวจสอบข้อมูลล่าสุด: {dorm.source_checked_at ? new Date(dorm.source_checked_at).toLocaleDateString("th-TH") : "ไม่ระบุ"}</span><a href={dorm.source_url} target="_blank" rel="noreferrer">ดูแหล่งข้อมูลมหาวิทยาลัย ↗</a></div>
        </section>
      </div>
      <div className="university-profile-extra-grid">
        <section className="university-profile-panel"><small className="university-profile-kicker">IN-ROOM AMENITIES</small><h3>สิ่งอำนวยความสะดวกภายในห้องพัก</h3>{dorm.room_amenities?.length ? <ul>{dorm.room_amenities.map((item,index)=><li key={index}>{item}</li>)}</ul> : <p className="university-profile-description">ยังไม่มีข้อมูล</p>}</section>
        <section className="university-profile-panel"><small className="university-profile-kicker">SAFETY & CLEANLINESS</small><h3>การรักษาความปลอดภัยและความสะอาด</h3>{dorm.security_features?.length ? <ul>{dorm.security_features.map((item,index)=><li key={index}>{item}</li>)}</ul> : <p className="university-profile-description">ยังไม่มีข้อมูล</p>}</section>
        <section className="university-profile-panel"><small className="university-profile-kicker">NEARBY & TRANSPORT</small><h3>การเดินทางและสถานที่ใกล้เคียง</h3>{dorm.nearby_places?.length ? <ul>{dorm.nearby_places.map((item,index)=><li key={index}>{item}</li>)}</ul> : <p className="university-profile-description">ยังไม่มีข้อมูล</p>}</section>
        <section className="university-profile-panel"><small className="university-profile-kicker">PREPARATION</small><h3>สิ่งของที่นิสิตควรเตรียมมา</h3>{dorm.items_to_bring?.length ? <ul>{dorm.items_to_bring.map((item,index)=><li key={index}>{item}</li>)}</ul> : <p className="university-profile-description">ยังไม่มีข้อมูล</p>}</section>
      </div>
      <aside className="university-profile-contact"><div><small>OFFICIAL CONTACT</small><h3>สอบถามงานหอพักนิสิต มมส.</h3><p>พื้นที่ขามเรียง: 043-754418, 043-754305</p><p>พื้นที่ในเมือง: 043-970695</p></div><a href="https://dorm.msu.ac.th/" target="_blank" rel="noreferrer">เว็บไซต์งานหอพัก ↗</a></aside>
    </main>
    <style>{`
      .university-profile{padding:0 0 65px}.university-profile-back{display:inline-block;margin:0 0 18px;color:#315f43;font-size:12px;text-decoration:none}
      .university-profile-hero{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:30px;background:#183f2b;color:white;border-radius:16px}
      .university-profile-hero small,.university-profile-kicker{font-size:10px;letter-spacing:.13em;color:#b9d4c1;font-weight:700}.university-profile-hero h2{font-size:30px;margin:9px 0}.university-profile-hero p{font-size:12px;color:#d7e5db;margin:0}
      .university-profile-price{min-width:205px;padding:16px 20px;background:#ffffff12;border:1px solid #ffffff25;border-radius:12px;display:flex;flex-direction:column}.university-profile-price small{color:#d2e1d6}.university-profile-price strong{font-size:30px;color:#f5d86c}.university-profile-price span{font-size:11px;color:#d7e5db}
      .university-profile-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:20px}.university-profile-extra-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:18px}.university-profile-panel ul{margin:0;padding-left:20px;color:#536157;font-size:13px;line-height:2}.university-profile-panel{padding:24px;border:1px solid #e4e8e4;border-radius:14px;background:#fff}
      .university-profile-kicker{color:#64806b}.university-profile-panel h3{font-size:18px;margin:8px 0 18px}.university-profile-panel dl{margin:0}.university-profile-panel dl div{display:flex;justify-content:space-between;gap:15px;padding:12px 0;border-bottom:1px solid #edf0ed;font-size:12px}.university-profile-panel dt{color:#718075}.university-profile-panel dd{margin:0;text-align:right;font-weight:600;color:#244c33}.university-profile-description{font-size:13px;line-height:1.9;color:#657168}
      .university-profile-prices{display:grid;gap:9px}.university-profile-prices>div{display:flex;justify-content:space-between;align-items:center;gap:15px;padding:13px;background:#f5f8f5;border-radius:9px}.university-profile-prices span,.university-profile-prices strong{display:flex;flex-direction:column;gap:4px}.university-profile-prices b{font-size:12px;color:#244c33}.university-profile-prices small{font-size:10px;color:#718075;font-weight:400}.university-profile-prices strong{text-align:right;font-size:16px;color:#174d32;white-space:nowrap}
      .university-profile-source{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:18px;padding-top:14px;border-top:1px solid #edf0ed;font-size:10px;color:#7b877e}.university-profile-source a{color:#315f43;font-weight:700}
      .university-profile-contact{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-top:18px;padding:22px 25px;background:#f3f6f2;border:1px solid #dfe8df;border-radius:14px}.university-profile-contact small{font-size:10px;letter-spacing:.12em;color:#64806b}.university-profile-contact h3{font-size:17px;margin:6px 0}.university-profile-contact p{font-size:12px;color:#617066;margin:4px 0}.university-profile-contact>a{background:#183f2b;color:white;padding:12px 15px;border-radius:8px;font-size:11px;white-space:nowrap}
      @media(max-width:700px){.university-profile-extra-grid{grid-template-columns:1fr}.university-profile-hero{align-items:flex-start;flex-direction:column;padding:22px}.university-profile-hero h2{font-size:25px}.university-profile-price{width:100%;min-width:0}.university-profile-grid{grid-template-columns:1fr}.university-profile-panel{padding:19px}.university-profile-contact{align-items:flex-start;flex-direction:column}}
    `}</style>
  </Frame>;
}
