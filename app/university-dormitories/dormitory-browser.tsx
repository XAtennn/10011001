"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SemesterCostCalculator } from "./semester-cost-calculator";

type PriceOption = { occupancy?: string; room_type?: string; price: number };
export type UniversityDorm = {
  id: string;
  name: string;
  gender: string;
  room_type: string;
  starting_price: number;
  price_period: string;
  price_options: PriceOption[];
  campus_area: string;
  description: string | null;
  source_url: string;
};

const money = (amount: number) => new Intl.NumberFormat("th-TH").format(amount);
const occupancySummary = (options: PriceOption[]) => {
  const counts = (options ?? []).map((option) => Number(option.occupancy?.match(/\d+/)?.[0])).filter(Number.isFinite);
  if (!counts.length) return "ไม่ระบุ";
  const min = Math.min(...counts);
  const max = Math.max(...counts);
  return min === max ? `${min} คน/ห้อง` : `${min}–${max} คน/ห้อง`;
};

export function DormitoryBrowser({ dormitories }: { dormitories: UniversityDorm[] }) {
  const [gender, setGender] = useState("ทั้งหมด");
  const [budget, setBudget] = useState("ไม่จำกัด");
  const [roomType, setRoomType] = useState("ทั้งหมด");
  const [area, setArea] = useState("ทั้งหมด");
  const [keyword, setKeyword] = useState("");
  const [mobilePreview, setMobilePreview] = useState<string | null>(null);

  const filtered = useMemo(() => dormitories.filter((dorm) => {
    const genderMatch = gender === "ทั้งหมด" || dorm.gender === gender || dorm.gender === "ชาย/หญิง";
    const budgetMatch = budget === "ไม่จำกัด" || dorm.starting_price <= Number(budget);
    const roomMatch = roomType === "ทั้งหมด" ||
      (roomType === "ห้องปรับอากาศ" && dorm.room_type.includes("ปรับอากาศ")) ||
      (roomType === "ห้องพัดลม" && dorm.room_type.includes("พัดลม"));
    const areaMatch = area === "ทั้งหมด" || dorm.campus_area === area;
    const keywordMatch = !keyword.trim() || dorm.name.toLowerCase().includes(keyword.trim().toLowerCase());
    return genderMatch && budgetMatch && roomMatch && areaMatch && keywordMatch;
  }), [dormitories, gender, budget, roomType, area, keyword]);

  const reset = () => { setGender("ทั้งหมด"); setBudget("ไม่จำกัด"); setRoomType("ทั้งหมด"); setArea("ทั้งหมด"); setKeyword(""); setMobilePreview(null); };

  return <section className="university-dorms-wrap">
    <div className="university-dorms-note">
      <strong>เลือกหอพักที่เหมาะกับคุณ</strong>
      <p>หน้ารวมแสดงเฉพาะข้อมูลสำคัญ ส่วนรายละเอียดทั้งหมดอยู่ในโปรไฟล์ของแต่ละหอพัก</p>
      <span>ราคาเป็นบาทต่อคนต่อภาคเรียน · มีข้อมูลหอพัก {dormitories.length} แห่ง</span>
    </div>
    <div className="dorm-filter-panel">
      <div className="dorm-filter-heading"><div><small>FIND YOUR DORM</small><h2>ค้นหาหอพัก</h2></div><button type="button" className="dorm-reset" onClick={reset}>ล้างตัวกรอง ↺</button></div>
      <div className="dorm-filter-grid">
        <label className="dorm-filter-field"><span>ค้นหาชื่อหอพัก</span><input value={keyword} onChange={e=>setKeyword(e.target.value)} placeholder="เช่น หอพักกันทรวิชัย" /></label>
        <label className="dorm-filter-field"><span>เพศ</span><select value={gender} onChange={e=>setGender(e.target.value)}><option>ทั้งหมด</option><option>ชาย</option><option>หญิง</option></select></label>
        <label className="dorm-filter-field"><span>งบประมาณสูงสุด (บาท/คน/เทอม)</span><select value={budget} onChange={e=>setBudget(e.target.value)}><option value="ไม่จำกัด">ไม่จำกัด</option><option value="5000">ไม่เกิน 5,000</option><option value="7500">ไม่เกิน 7,500</option><option value="10000">ไม่เกิน 10,000</option><option value="12500">ไม่เกิน 12,500</option><option value="15000">ไม่เกิน 15,000</option></select></label>
        <label className="dorm-filter-field"><span>ประเภทห้อง</span><select value={roomType} onChange={e=>setRoomType(e.target.value)}><option>ทั้งหมด</option><option>ห้องปรับอากาศ</option><option>ห้องพัดลม</option></select></label>
        <label className="dorm-filter-field"><span>เขตพื้นที่</span><select value={area} onChange={e=>setArea(e.target.value)}><option>ทั้งหมด</option><option>เขตพื้นที่ขามเรียง</option><option>เขตพื้นที่ในเมือง</option></select></label>
      </div>
      <div className="dorm-filter-result"><strong>พบ {filtered.length} จาก {dormitories.length} หอพัก</strong><span>เรียงตามราคาเริ่มต้นจากน้อยไปมาก</span></div>
    </div>
    {filtered.length === 0 ? <div className="university-dorms-empty"><strong>ไม่พบหอพักที่ตรงกับเงื่อนไข</strong><p>ลองเพิ่มงบประมาณหรือเปลี่ยนตัวกรองบางรายการ</p><button type="button" className="dorm-reset" onClick={reset}>แสดงหอพักทั้งหมด</button></div> :
      <div className="university-dorms-grid">{filtered.slice().sort((a,b)=>a.starting_price-b.starting_price).map(dorm=><article className="university-dorm-card" key={dorm.id}>
        <Link className="university-dorm-card-link" href={`/university-dormitories/${dorm.id}`} aria-label={`เปิดโปรไฟล์ ${dorm.name}`}>
          <div className="university-dorm-card-top"><span className="university-dorm-area">{dorm.campus_area}</span><span className="university-dorm-open-hint">ดูโปรไฟล์ ↗</span></div>
          <h2>{dorm.name}</h2>
          <div className="university-dorm-summary">
            <div><small>เขตพื้นที่</small><strong>{dorm.campus_area.replace("เขตพื้นที่", "").trim()}</strong></div>
            <div><small>อัตราค่าหอพักเริ่มต้น</small><strong>฿{money(dorm.starting_price)} <em>/ คน / เทอม</em></strong></div>
            <div><small>จำนวนผู้พักต่อห้อง</small><strong>{occupancySummary(dorm.price_options)}</strong></div>
          </div>
          <div className={`university-dorm-hover ${mobilePreview === dorm.id ? "is-open" : ""}`} aria-hidden="true">
            <b>ข้อมูลเบื้องต้น</b>
            <span>ประเภทห้อง: {dorm.room_type || "ไม่ระบุ"}</span>
            <span>รองรับ: {occupancySummary(dorm.price_options)}</span>
            <span>เพศ: {dorm.gender}</span>
            {dorm.price_options?.length > 0 && <span>มีอัตราค่าห้อง {dorm.price_options.length} รูปแบบ</span>}
            <strong>คลิกเพื่อดูรายละเอียดทั้งหมด →</strong>
          </div>
        </Link>
        <button type="button" className="university-dorm-mobile-preview" onClick={() => setMobilePreview(mobilePreview === dorm.id ? null : dorm.id)} aria-expanded={mobilePreview === dorm.id}>รายละเอียดด่วน {mobilePreview === dorm.id ? "−" : "+"}</button>
      </article>)}</div>}
    <SemesterCostCalculator dormitories={dormitories} />
    <aside className="university-dorm-contact"><div><small>OFFICIAL CONTACT</small><h2>สอบถามงานหอพักนิสิต มมส.</h2><p>พื้นที่ขามเรียง: 043-754418, 043-754305</p><p>พื้นที่ในเมือง: 043-970695</p><p>ช่องทางติดต่ออื่น ๆ ตรวจสอบได้จากเว็บไซต์ทางการ</p></div><a className="cta" href="https://dorm.msu.ac.th/" target="_blank" rel="noreferrer">เว็บไซต์งานหอพัก ↗</a></aside>
    <style>{`
      .university-dorms-wrap{padding:0 0 64px}.university-dorms-note{padding:22px 24px;margin:0 0 24px;background:#f3f6f2;border:1px solid #dfe8df;border-radius:16px}
      .university-dorms-note strong{font-size:18px}.university-dorms-note p{margin:7px 0;color:#536157}.university-dorms-note span{font-size:12px;color:#718075}
      .dorm-filter-panel{padding:22px;margin-bottom:22px;border:1px solid #e3e9e3;border-radius:18px;background:#fff}.dorm-filter-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px}.dorm-filter-heading small{font-size:10px;letter-spacing:.12em;color:#64806b}.dorm-filter-heading h2{font-size:20px;margin:4px 0 0}
      .dorm-filter-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}.dorm-filter-field{display:flex;flex-direction:column;gap:7px;font-size:13px;color:#526056}.dorm-filter-field input,.dorm-filter-field select{width:100%;min-height:44px;padding:10px 12px;border:1px solid #dce4dc;border-radius:10px;background:#fff;color:#24372a;font:inherit}
      .dorm-reset{border:1px solid #d5e1d7;background:#f5f8f5;color:#28583a;border-radius:9px;padding:9px 13px;cursor:pointer;font:inherit;font-size:12px}.dorm-filter-result{display:flex;justify-content:space-between;gap:12px;border-top:1px solid #edf0ed;margin-top:18px;padding-top:14px;font-size:12px;color:#637067}.dorm-filter-result strong{color:#245537}
      .university-dorms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}.university-dorm-card{position:relative;display:flex;flex-direction:column;padding:0;border:1px solid #e4e8e4;border-radius:16px;background:#fff;min-height:205px;transition:transform .18s,box-shadow .18s,border-color .18s}
      .university-dorm-card:hover,.university-dorm-card:focus-within{transform:translateY(-3px);border-color:#b9cdbd;box-shadow:0 14px 32px #183f2b12;z-index:2}
      .university-dorm-card-link{display:block;padding:20px;color:inherit;text-decoration:none;outline-offset:4px}
      .university-dorm-card-top{display:flex;justify-content:space-between;gap:8px;align-items:center}.university-dorm-area{font-size:11px;color:#79847c}.university-dorm-open-hint{font-size:10px;color:#315f43;font-weight:700}
      .university-dorm-card h2{font-size:19px;margin:13px 0 14px}.university-dorm-summary{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:8px;border-top:1px solid #edf0ed;padding-top:13px}
      .university-dorm-summary>div{display:flex;flex-direction:column;gap:5px;min-width:0}.university-dorm-summary small{font-size:10px;color:#7b877e}.university-dorm-summary strong{font-size:13px;color:#244c33;line-height:1.5}.university-dorm-summary em{font-style:normal;font-size:9px;color:#778278;font-weight:500}
      .university-dorm-hover{position:absolute;left:12px;right:12px;top:calc(100% - 4px);padding:15px 17px;background:#183f2b;color:white;border-radius:10px;box-shadow:0 14px 28px #122b1d35;display:flex;flex-direction:column;gap:7px;opacity:0;visibility:hidden;transform:translateY(-5px);transition:opacity .16s,transform .16s,visibility .16s;z-index:5;pointer-events:none;font-size:11px}
      .university-dorm-card:hover .university-dorm-hover,.university-dorm-card:focus-within .university-dorm-hover,.university-dorm-hover.is-open{opacity:1;visibility:visible;transform:translateY(0)}
      .university-dorm-hover b{font-size:13px;color:#e7d58e}.university-dorm-hover span{color:#e0eae3}.university-dorm-hover strong{color:#f5d86c;margin-top:3px}
      .university-dorm-mobile-preview{display:none}
      .university-dorm-contact{display:flex;justify-content:space-between;align-items:center;gap:24px;margin-top:28px;padding:26px;border-radius:18px;background:#183f2b;color:#fff}
      .university-dorm-contact small{font-size:11px;letter-spacing:.12em;color:#b9d4c1}.university-dorm-contact h2{font-size:21px;margin:8px 0}.university-dorm-contact p{font-size:13px;margin:4px 0;color:#d8e6dc}.university-dorm-contact .cta{background:#fff;color:#183f2b;white-space:nowrap}
      .university-dorms-empty{padding:36px;text-align:center;color:#68756c}.university-dorms-empty p{color:#718075}.university-dorms-empty .dorm-reset{margin-top:8px}
      @media(max-width:640px){.university-dorm-contact{align-items:flex-start;flex-direction:column}.university-dorms-note{padding:18px}.dorm-filter-panel{padding:16px}.dorm-filter-heading{align-items:flex-start}.dorm-filter-result{flex-direction:column;gap:4px}.university-dorms-grid{grid-template-columns:1fr}.university-dorm-card{min-height:0}.university-dorm-card-link{padding:17px}.university-dorm-summary{grid-template-columns:1fr 1.4fr 1fr;gap:5px}.university-dorm-summary strong{font-size:12px}.university-dorm-hover{position:static;margin:0 12px 10px;display:none;opacity:1;visibility:visible;transform:none;pointer-events:auto}.university-dorm-hover.is-open{display:flex}.university-dorm-mobile-preview{display:block;margin:0 17px 14px;align-self:flex-start;border:0;background:#edf4ee;color:#28583a;padding:7px 10px;border-radius:7px;font:inherit;font-size:11px}}
    `}</style>
  </section>;
}
