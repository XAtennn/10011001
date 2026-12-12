import { createClient } from "@supabase/supabase-js";
import { Frame } from "@/components/site";

export const dynamic = "force-dynamic";

type PriceOption = { occupancy?: string; room_type?: string; price: number };
type UniversityDorm = { id: string; name: string; gender: string; room_type: string; starting_price: number; price_period: string; price_options: PriceOption[]; campus_area: string; description: string | null; source_url: string };

async function getUniversityDormitories(): Promise<UniversityDorm[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  const db = createClient(url, key);
  const { data, error } = await db.from("university_dormitories")
    .select("id,name,gender,room_type,starting_price,price_period,price_options,campus_area,description,source_url")
    .order("starting_price", { ascending: true });
  if (error) { console.error("University dormitory query failed:", error.message); return []; }
  return (data ?? []) as UniversityDorm[];
}
const money = (amount: number) => new Intl.NumberFormat("th-TH").format(amount);

export default async function UniversityDormitoriesPage() {
  const dormitories = await getUniversityDormitories();
  return <Frame tag="MSU UNIVERSITY DORMITORIES" title="หอพักใน มมส." desc="รวมข้อมูลหอพักนิสิตของมหาวิทยาลัยมหาสารคาม พร้อมประเภทห้องและอัตราค่าหอพัก">
    <section className="university-dorms-wrap">
      <div className="university-dorms-note"><strong>ข้อมูลหอพักมหาวิทยาลัย</strong><p>อัตราค่าหอพักแสดงเป็นบาทต่อคนต่อภาคเรียน ตามข้อมูลจากเว็บไซต์งานหอพักนิสิต ไม่ใช่ค่าเช่ารายเดือน</p><span>ข้อมูลตรวจสอบล่าสุด 13 ธันวาคม 2569 · จำนวน {dormitories.length} แห่ง</span></div>
      {dormitories.length === 0 ? <p className="university-dorms-empty">ยังไม่สามารถโหลดข้อมูลหอพักได้ กรุณาลองใหม่ภายหลัง</p> : <div className="university-dorms-grid">
        {dormitories.map((dorm) => <article className="university-dorm-card" key={dorm.id}>
          <div className="university-dorm-card-top"><span className="university-dorm-gender">{dorm.gender}</span><span className="university-dorm-area">{dorm.campus_area}</span></div>
          <h2>{dorm.name}</h2><p className="university-dorm-room">{dorm.room_type}</p>
          <div className="university-dorm-price"><small>ราคาเริ่มต้น</small><strong>฿{money(dorm.starting_price)}</strong><span>{dorm.price_period}</span></div>
          {dorm.price_options?.length > 0 && <details className="university-dorm-prices"><summary>ดูอัตราค่าห้องตามจำนวนผู้พัก</summary><ul>{dorm.price_options.map((option, index) => <li key={index}><span>{option.room_type ? option.room_type + " · " : ""}{option.occupancy ?? "ราคา"}</span><strong>฿{money(option.price)} / คน / เทอม</strong></li>)}</ul></details>}
          <a className="university-dorm-source" href={dorm.source_url} target="_blank" rel="noreferrer">ตรวจสอบข้อมูลจากเว็บไซต์มหาวิทยาลัย ↗</a>
        </article>)}
      </div>}
      <aside className="university-dorm-contact"><div><small>OFFICIAL CONTACT</small><h2>สอบถามงานหอพักนิสิต มมส.</h2><p>พื้นที่ขามเรียง: 043-754418, 043-754305</p><p>พื้นที่ในเมือง: 043-970695</p><p>ช่องทางติดต่ออื่น ๆ ตรวจสอบได้จากเว็บไซต์ทางการ</p></div><a className="cta" href="https://dorm.msu.ac.th/" target="_blank" rel="noreferrer">เว็บไซต์งานหอพัก ↗</a></aside>
    </section>
    <style>{`
      .university-dorms-wrap{padding:0 0 64px}.university-dorms-note{padding:22px 24px;margin:0 0 24px;background:#f3f6f2;border:1px solid #dfe8df;border-radius:16px}
      .university-dorms-note strong{font-size:18px}.university-dorms-note p{margin:7px 0;color:#536157}.university-dorms-note span{font-size:12px;color:#718075}
      .university-dorms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}.university-dorm-card{display:flex;flex-direction:column;padding:22px;border:1px solid #e4e8e4;border-radius:18px;background:#fff;min-height:270px}
      .university-dorm-card-top{display:flex;justify-content:space-between;gap:8px;align-items:center}.university-dorm-gender{font-size:12px;padding:5px 10px;background:#edf4ee;border-radius:99px;color:#285c3c}.university-dorm-area{font-size:11px;color:#79847c;text-align:right}
      .university-dorm-card h2{font-size:20px;margin:18px 0 6px}.university-dorm-room{font-size:13px;color:#66736a;min-height:40px;margin:0}.university-dorm-price{margin-top:18px;padding-top:14px;border-top:1px solid #edf0ed;display:flex;align-items:baseline;gap:7px;flex-wrap:wrap}
      .university-dorm-price small{width:100%;font-size:11px;color:#758078}.university-dorm-price strong{font-size:27px;color:#174d32}.university-dorm-price span{font-size:12px;color:#758078}
      .university-dorm-prices{margin-top:14px;font-size:13px}.university-dorm-prices summary{cursor:pointer;color:#315f43;font-weight:600}.university-dorm-prices ul{padding:0;list-style:none;margin:10px 0 0}
      .university-dorm-prices li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid #eef1ee;font-size:12px}.university-dorm-prices li strong{text-align:right;white-space:nowrap}
      .university-dorm-source{margin-top:auto;padding-top:18px;font-size:12px;color:#315f43;text-decoration:none}.university-dorm-contact{display:flex;justify-content:space-between;align-items:center;gap:24px;margin-top:28px;padding:26px;border-radius:18px;background:#183f2b;color:#fff}
      .university-dorm-contact small{font-size:11px;letter-spacing:.12em;color:#b9d4c1}.university-dorm-contact h2{font-size:21px;margin:8px 0}.university-dorm-contact p{font-size:13px;margin:4px 0;color:#d8e6dc}.university-dorm-contact .cta{background:#fff;color:#183f2b;white-space:nowrap}
      .university-dorms-empty{padding:36px;text-align:center;color:#68756c}@media(max-width:640px){.university-dorm-contact{align-items:flex-start;flex-direction:column}.university-dorms-note{padding:18px}}
    `}</style>
  </Frame>;
}
