"use client";
import Link from "next/link";
import {useEffect,useMemo,useState} from "react";
import {getSupabase} from "@/lib/supabase";
type Dorm={id:string;name:string;address:string;area:string;monthly_price:number;distance_km:number|null;latitude:number|null;longitude:number|null;water_rate_per_unit:number|null;electricity_rate_per_unit:number|null;water_fixed_fee:number|null;electricity_fixed_fee:number|null;utility_note:string|null;phone:string|null};
const KEY="sdf-compare-dormitories";
const fmt=(n:number|null|undefined)=>n==null?"ยังไม่ระบุ":n.toLocaleString("th-TH",{maximumFractionDigits:2});
function distanceKm(a:number,b:number,c:number,d:number){const rad=(x:number)=>x*Math.PI/180;const x=rad(c-a),y=rad(d-b);const h=Math.sin(x/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(y/2)**2;return 6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
export default function DormitoryCompare(){
 const [ids,setIds]=useState<string[]>([]);const [items,setItems]=useState<Dorm[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 const [place,setPlace]=useState("มหาวิทยาลัยมหาสารคาม (ขามเรียง)");const [lat,setLat]=useState("16.2465");const [lng,setLng]=useState("103.2503");const [waterUnits,setWaterUnits]=useState("");const [electricUnits,setElectricUnits]=useState("");
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem(KEY)||"[]");if(Array.isArray(saved))setIds(saved.filter(x=>typeof x==="string").slice(0,3));}catch{setIds([]);}},[]);
 useEffect(()=>{let active=true;async function load(){if(!ids.length){setItems([]);setLoading(false);return;}setLoading(true);const db=getSupabase();if(!db){setError("ไม่พบการเชื่อมต่อฐานข้อมูล");setLoading(false);return;}const {data,error:queryError}=await db.from("dormitories").select("id,name,address,area,monthly_price,distance_km,latitude,longitude,water_rate_per_unit,electricity_rate_per_unit,water_fixed_fee,electricity_fixed_fee,utility_note,phone").in("id",ids).eq("status","published");if(!active)return;if(queryError){setError("โหลดข้อมูลเปรียบเทียบไม่สำเร็จ: "+queryError.message);setItems([]);}else{const rows=(data??[]) as Dorm[];setItems(ids.map(id=>rows.find(x=>x.id===id)).filter(Boolean) as Dorm[]);}setLoading(false);}void load();return()=>{active=false;};},[ids]);
 const water=waterUnits.trim()===""?null:Number(waterUnits);const electric=electricUnits.trim()===""?null:Number(electricUnits);
 const rows=useMemo(()=>items.map(d=>{const latN=Number(lat),lngN=Number(lng);const dist=Number.isFinite(latN)&&Number.isFinite(lngN)&&d.latitude!=null&&d.longitude!=null?distanceKm(latN,lngN,d.latitude,d.longitude):null;const waterCost=water!=null&&Number.isFinite(water)&&d.water_rate_per_unit!=null?water*d.water_rate_per_unit+(d.water_fixed_fee??0):null;const electricCost=electric!=null&&Number.isFinite(electric)&&d.electricity_rate_per_unit!=null?electric*d.electricity_rate_per_unit+(d.electricity_fixed_fee??0):null;return {...d,dist,waterCost,electricCost,total:waterCost!=null&&electricCost!=null?waterCost+electricCost:null};}),[items,lat,lng,water,electric]);
 function remove(id:string){const next=ids.filter(x=>x!==id);setIds(next);localStorage.setItem(KEY,JSON.stringify(next));}
 function clear(){setIds([]);setItems([]);localStorage.removeItem(KEY);}
 const bestPrice=rows.length?Math.min(...rows.map(x=>x.monthly_price)):null;
 return <section className="compare-workspace">
  <div className="compare-controls"><div><h2>กำหนดจุดหมายที่ต้องการ</h2><p>ระบบคำนวณระยะทางเส้นตรงจากพิกัดหอพักถึงจุดหมายโดยประมาณ ไม่ใช่ระยะทางตามถนน</p></div><div className="compare-destination"><label>ชื่อสถานที่<input value={place} onChange={e=>setPlace(e.target.value)} placeholder="เช่น คณะการบัญชีและการจัดการ"/></label><label>ละติจูด<input type="number" step="any" value={lat} onChange={e=>setLat(e.target.value)}/></label><label>ลองจิจูด<input type="number" step="any" value={lng} onChange={e=>setLng(e.target.value)}/></label></div>
  <div className="compare-usage"><label>ปริมาณน้ำที่ใช้ต่อเดือน (หน่วย/ลบ.ม.)<input type="number" min="0" value={waterUnits} onChange={e=>setWaterUnits(e.target.value)} placeholder="ระบุเพื่อคำนวณค่าน้ำ"/></label><label>ปริมาณไฟที่ใช้ต่อเดือน (หน่วย kWh)<input type="number" min="0" value={electricUnits} onChange={e=>setElectricUnits(e.target.value)} placeholder="ระบุเพื่อคำนวณค่าไฟ"/></label></div>
  <p className="compare-hint">ค่าใช้จ่ายสาธารณูปโภคเป็นการประมาณจากอัตราที่เจ้าของหอพักกรอกไว้ หากไม่มีข้อมูลจะแสดงว่า “ยังไม่ระบุ” และจะไม่คาดเดาราคา</p></div>
  {error&&<div className="notice-error">{error}</div>}
  {loading?<div className="empty-panel">กำลังโหลดข้อมูลหอพัก…</div>:rows.length===0?<div className="empty-panel"><div className="symbol">⇄</div><h2>ยังไม่มีหอพักสำหรับเปรียบเทียบ</h2><p>กลับไปหน้าค้นหา แล้วกด “+ เปรียบเทียบ” บนหอพักที่สนใจได้สูงสุด 3 แห่ง</p><Link className="cta" href="/dormitories">เลือกหอพัก ↗</Link></div>:<>
   <div className="compare-topline"><h2>ผลการเปรียบเทียบ <span>{rows.length}/3 แห่ง</span></h2><button type="button" onClick={clear}>ล้างรายการทั้งหมด</button></div>
   <div className="compare-grid" style={{gridTemplateColumns:`repeat(${rows.length},minmax(0,1fr))`}}>
    {rows.map(d=><article className="compare-card" key={d.id}><div className="compare-card-head"><small>{d.area}</small><button type="button" aria-label={"นำ "+d.name+" ออกจากรายการ"} onClick={()=>remove(d.id)}>×</button></div><h3>{d.name}</h3><p>{d.address}</p><div className="compare-price">฿{fmt(d.monthly_price)}<small>/ เดือน</small>{d.monthly_price===bestPrice&&<span>ราคาต่ำสุดในรายการ</span>}</div><Link href={"/dormitories/"+d.id}>ดูรายละเอียดหอพัก ↗</Link></article>)}
   </div>
   <div className="compare-matrix"><div className="compare-matrix-row header" style={{gridTemplateColumns:`minmax(155px,1.2fr) repeat(${rows.length},minmax(150px,1fr))`}}><b>เกณฑ์เปรียบเทียบ</b>{rows.map(d=><b key={d.id}>{d.name}</b>)}</div>
    <div className="compare-matrix-row" style={{gridTemplateColumns:`minmax(155px,1.2fr) repeat(${rows.length},minmax(150px,1fr))`}}><span>ค่าเช่าต่อเดือน</span>{rows.map(d=><strong key={d.id}>฿{fmt(d.monthly_price)}</strong>)}</div>
    <div className="compare-matrix-row"><span>ระยะทางถึง {place||"จุดหมาย"}</span>{rows.map(d=>{const row=rows.find(x=>x.id===d.id);return <strong key={d.id}>{fmt(row?.dist)}{row?.dist!=null?" กม.":""}</strong>})}</div>
    <div className="compare-matrix-row"><span>ค่าน้ำต่อหน่วย</span>{rows.map(d=><span key={d.id}>{d.water_rate_per_unit==null?"ยังไม่ระบุ":fmt(d.water_rate_per_unit)+" บาท/หน่วย"}</span>)}</div>
    <div className="compare-matrix-row"><span>ค่าไฟต่อหน่วย</span>{rows.map(d=><span key={d.id}>{d.electricity_rate_per_unit==null?"ยังไม่ระบุ":fmt(d.electricity_rate_per_unit)+" บาท/หน่วย"}</span>)}</div>
    <div className="compare-matrix-row"><span>ค่าบริการน้ำ/เดือน</span>{rows.map(d=><span key={d.id}>{d.water_fixed_fee==null?"ยังไม่ระบุ":"฿"+fmt(d.water_fixed_fee)}</span>)}</div>
    <div className="compare-matrix-row"><span>ค่าบริการไฟ/เดือน</span>{rows.map(d=><span key={d.id}>{d.electricity_fixed_fee==null?"ยังไม่ระบุ":"฿"+fmt(d.electricity_fixed_fee)}</span>)}</div>
    <div className="compare-matrix-row"><span>ค่าน้ำประมาณ/เดือน</span>{rows.map(d=>{const x=rows.find(r=>r.id===d.id);return <strong key={d.id}>{x?.waterCost==null?"กรอกปริมาณน้ำเพื่อคำนวณ":"฿"+fmt(x.waterCost)}</strong>})}</div>
    <div className="compare-matrix-row"><span>ค่าไฟประมาณ/เดือน</span>{rows.map(d=>{const x=rows.find(r=>r.id===d.id);return <strong key={d.id}>{x?.electricCost==null?"กรอกหน่วยไฟเพื่อคำนวณ":"฿"+fmt(x.electricCost)}</strong>})}</div>
    <div className="compare-matrix-row total" style={{gridTemplateColumns:`minmax(155px,1.2fr) repeat(${rows.length},minmax(150px,1fr))`}}><span>ค่าน้ำ + ค่าไฟประมาณ/เดือน</span>{rows.map(d=>{const x=rows.find(r=>r.id===d.id);return <strong key={d.id}>{x?.total==null?"ข้อมูลไม่ครบ":"฿"+fmt(x.total)}</strong>})}</div>
    <div className="compare-matrix-row"><span>หมายเหตุค่าน้ำค่าไฟ</span>{rows.map(d=><span key={d.id}>{d.utility_note||"ไม่มีหมายเหตุ"}</span>)}</div>
    <div className="compare-matrix-row"><span>เบอร์ติดต่อ</span>{rows.map(d=><span key={d.id}>{d.phone||"ยังไม่ระบุ"}</span>)}</div>
   </div>
   <p className="compare-disclaimer">หมายเหตุ: ระยะทางเป็นระยะทางเส้นตรงจากพิกัดที่ระบุ และจะแสดงได้เมื่อหอพักมีพิกัด GPS ในระบบเท่านั้น ค่าใช้จ่ายค่าน้ำค่าไฟเป็นการประมาณ ไม่รวมค่าใช้จ่ายอื่นหรือเงื่อนไขขั้นต่ำของแต่ละหอพัก</p>
  </>}
 </section>;
}
