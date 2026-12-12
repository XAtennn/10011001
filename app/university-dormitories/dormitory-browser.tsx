"use client";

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

export function DormitoryBrowser({ dormitories }: { dormitories: UniversityDorm[] }) {
  const [gender, setGender] = useState("ทั้งหมด");
  const [budget, setBudget] = useState("ไม่จำกัด");
  const [roomType, setRoomType] = useState("ทั้งหมด");
  const [area, setArea] = useState("ทั้งหมด");
  const [keyword, setKeyword] = useState("");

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

  const reset = () => { setGender("ทั้งหมด"); setBudget("ไม่จำกัด"); setRoomType("ทั้งหมด"); setArea("ทั้งหมด"); setKeyword(""); };

  return <section className="university-dorms-wrap">
    <div className="university-dorms-note">
      <strong>ค้นหาหอพักที่เหมาะกับคุณ</strong>
      <p>เลือกตัวกรองเพื่อค้นหาหอพักตามเพศ งบประมาณ ประเภทห้อง และเขตพื้นที่</p>
      <span>ราคาที่แสดงเป็นบาทต่อคนต่อภาคเรียน ไม่ใช่ราคาต่อเดือน · ข้อมูลหอพัก {dormitories.length} แห่ง</span>
    </div>
    <div className="dorm-filter-panel">
      <div className="dorm-filter-heading"><div><small>FIND YOUR DORM</small><h2>ตัวกรองการค้นหา</h2></div><button type="button" className="dorm-reset" onClick={reset}>ล้างตัวกรอง ↺</button></div>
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
        <div className="university-dorm-card-top"><span className="university-dorm-gender">{dorm.gender}</span><span className="university-dorm-area">{dorm.campus_area}</span></div>
        <h2>{dorm.name}</h2><p className="university-dorm-room">{dorm.room_type}</p>
        <div className="university-dorm-price"><small>ราคาเริ่มต้น</small><strong>฿{money(dorm.starting_price)}</strong><span>{dorm.price_period}</span></div>
        {dorm.price_options?.length>0&&<details className="university-dorm-prices"><summary>ดูอัตราค่าห้องตามจำนวนผู้พัก</summary><ul>{dorm.price_options.map((option,index)=><li key={index}><span>{option.room_type?option.room_type+" · ":""}{option.occupancy??"ราคา"}</span><strong>฿{money(option.price)} / คน / เทอม</strong></li>)}</ul></details>}
        <a className="university-dorm-source" href={dorm.source_url} target="_blank" rel="noreferrer">ตรวจสอบข้อมูลจากเว็บไซต์มหาวิทยาลัย ↗</a>
      </article>)}</div>}
    <SemesterCostCalculator dormitories={dormitories} />
    <aside className="university-dorm-contact"><div><small>OFFICIAL CONTACT</small><h2>สอบถามงานหอพักนิสิต มมส.</h2><p>พื้นที่ขามเรียง: 043-754418, 043-754305</p><p>พื้นที่ในเมือง: 043-970695</p><p>ช่องทางติดต่ออื่น ๆ ตรวจสอบได้จากเว็บไซต์ทางการ</p></div><a className="cta" href="https://dorm.msu.ac.th/" target="_blank" rel="noreferrer">เว็บไซต์งานหอพัก ↗</a></aside>
    <style>{`
      .university-dorms-wrap{padding:0 0 64px}.university-dorms-note{padding:22px 24px;margin:0 0 24px;background:#f3f6f2;border:1px solid #dfe8df;border-radius:16px}
      .university-dorms-note strong{font-size:18px}.university-dorms-note p{margin:7px 0;color:#536157}.university-dorms-note span{font-size:12px;color:#718075}
      .dorm-filter-panel{padding:22px;margin-bottom:22px;border:1px solid #e3e9e3;border-radius:18px;background:#fff}.dorm-filter-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px}.dorm-filter-heading small{font-size:10px;letter-spacing:.12em;color:#64806b}.dorm-filter-heading h2{font-size:20px;margin:4px 0 0}
      .dorm-filter-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px}.dorm-filter-field{display:flex;flex-direction:column;gap:7px;font-size:13px;color:#526056}.dorm-filter-field input,.dorm-filter-field select{width:100%;min-height:44px;padding:10px 12px;border:1px solid #dce4dc;border-radius:10px;background:#fff;color:#24372a;font:inherit}
      .dorm-reset{border:1px solid #d5e1d7;background:#f5f8f5;color:#28583a;border-radius:9px;padding:9px 13px;cursor:pointer;font:inherit;font-size:12px}.dorm-filter-result{display:flex;justify-content:space-between;gap:12px;border-top:1px solid #edf0ed;margin-top:18px;padding-top:14px;font-size:12px;color:#637067}.dorm-filter-result strong{color:#245537}
      .university-dorms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}.university-dorm-card{display:flex;flex-direction:column;padding:22px;border:1px solid #e4e8e4;border-radius:18px;background:#fff;min-height:270px}
      .university-dorm-card-top{display:flex;justify-content:space-between;gap:8px;align-items:center}.university-dorm-gender{font-size:12px;padding:5px 10px;background:#edf4ee;border-radius:99px;color:#285c3c}.university-dorm-area{font-size:11px;color:#79847c;text-align:right}
      .university-dorm-card h2{font-size:20px;margin:18px 0 6px}.university-dorm-room{font-size:13px;color:#66736a;min-height:40px;margin:0}.university-dorm-price{margin-top:18px;padding-top:14px;border-top:1px solid #edf0ed;display:flex;align-items:baseline;gap:7px;flex-wrap:wrap}
      .university-dorm-price small{width:100%;font-size:11px;color:#758078}.university-dorm-price strong{font-size:27px;color:#174d32}.university-dorm-price span{font-size:12px;color:#758078}
      .university-dorm-prices{margin-top:14px;font-size:13px}.university-dorm-prices summary{cursor:pointer;color:#315f43;font-weight:600}.university-dorm-prices ul{padding:0;list-style:none;margin:10px 0 0}
      .university-dorm-prices li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid #eef1ee;font-size:12px}.university-dorm-prices li strong{text-align:right;white-space:nowrap}
      .university-dorm-source{margin-top:auto;padding-top:18px;font-size:12px;color:#315f43;text-decoration:none}.university-dorm-contact{display:flex;justify-content:space-between;align-items:center;gap:24px;margin-top:28px;padding:26px;border-radius:18px;background:#183f2b;color:#fff}
      .university-dorm-contact small{font-size:11px;letter-spacing:.12em;color:#b9d4c1}.university-dorm-contact h2{font-size:21px;margin:8px 0}.university-dorm-contact p{font-size:13px;margin:4px 0;color:#d8e6dc}.university-dorm-contact .cta{background:#fff;color:#183f2b;white-space:nowrap}
      .university-dorms-empty{padding:36px;text-align:center;color:#68756c}.university-dorms-empty p{color:#718075}.university-dorms-empty .dorm-reset{margin-top:8px}
      @media(max-width:640px){.university-dorm-contact{align-items:flex-start;flex-direction:column}.university-dorms-note{padding:18px}.dorm-filter-panel{padding:16px}.dorm-filter-heading{align-items:flex-start}.dorm-filter-result{flex-direction:column;gap:4px}}

      .semester-calculator{margin:34px 0;padding:26px;border:1px solid #e1e8e1;border-radius:18px;background:#f8faf7;color:#24372a}
      .semester-calc-heading{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;margin-bottom:22px}
      .semester-calc-heading small,.semester-calc-summary>small{font-size:10px;letter-spacing:.13em;color:#64806b;font-weight:700}
      .semester-calc-heading h2{font-size:23px;margin:7px 0}.semester-calc-heading p{font-size:12px;color:#68756c;line-height:1.7;margin:0}
      .semester-calc-tag{font-size:11px;padding:7px 11px;border-radius:20px;background:#e8f1e9;color:#28583a;white-space:nowrap}
      .semester-calc-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(280px,.85fr);gap:22px;align-items:start}
      .semester-calc-inputs{padding:20px;border:1px solid #e5ebe5;border-radius:13px;background:#fff}
      .semester-calc-field{display:flex;flex-direction:column;gap:7px;font-size:12px;color:#526056}
      .semester-calc-field input,.semester-calc-field select{width:100%;min-height:42px;padding:9px 11px;border:1px solid #dce4dc;border-radius:8px;background:#fff;color:#24372a;font:inherit}
      .semester-calc-inputs>.semester-calc-field{margin-bottom:13px}
      .semester-calc-subtitle{font-size:12px;font-weight:700;color:#315f43;margin:19px 0 11px;padding-top:14px;border-top:1px solid #edf0ed}
      .semester-calc-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .semester-calc-hint{font-size:11px;line-height:1.7;color:#7a857d;background:#f5f8f5;padding:11px;border-radius:8px;margin:18px 0 0}
      .semester-calc-summary{background:#183f2b;color:#fff;border-radius:14px;padding:22px}
      .semester-calc-summary>small{color:#b9d4c1}.semester-calc-total{font-size:36px;font-weight:800;letter-spacing:-1px;margin:8px 0 0}
      .semester-calc-caption{font-size:11px;color:#c9d9ce}.semester-calc-lines{margin-top:18px;border-top:1px solid #ffffff25}
      .semester-calc-lines>div{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #ffffff20;font-size:11px;color:#e0eae3}
      .semester-calc-lines strong{white-space:nowrap;color:#fff}.semester-calc-lines .semester-calc-deposit{color:#d8d0a0}
      .semester-calc-result{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid #ffffff25;font-size:11px;color:#dce8df}
      .semester-calc-result strong{font-size:16px;color:#fff;white-space:nowrap}.semester-calc-average{display:flex;justify-content:space-between;gap:10px;margin-top:14px;padding:12px;background:#ffffff14;border-radius:8px;font-size:11px}
      .semester-calc-average strong{font-size:15px;white-space:nowrap}.semester-calc-summary>p{font-size:9px;line-height:1.6;color:#c4d5c9;margin:12px 0 0}
      @media(max-width:760px){.semester-calc-grid{grid-template-columns:1fr}.semester-calculator{padding:17px}.semester-calc-heading{flex-direction:column}.semester-calc-total{font-size:32px}}
      @media(max-width:420px){.semester-calc-two{grid-template-columns:1fr}.semester-calc-lines>div,.semester-calc-result{font-size:10px}.semester-calc-result strong{font-size:14px}}
    `}</style>
  </section>;
}
