"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

type Dormitory = {id:string;name:string;description:string|null;address:string;area:string;monthly_price:number;distance_km:number|null;phone:string|null;image_url:string|null;amenities:string[];room_type:string|null;latitude:number|null;longitude:number|null};
const amenityOptions=["เครื่องปรับอากาศ","Wi-Fi","ที่จอดรถ","เครื่องทำน้ำอุ่น","เฟอร์นิเจอร์","เครื่องซักผ้า"];
const COMPARE_KEY="sdf-compare-dormitories";
export default function DormitorySearch(){
 const [keyword,setKeyword]=useState("");const [min,setMin]=useState("");const [max,setMax]=useState("");const [amenities,setAmenities]=useState<string[]>([]);const [sort,setSort]=useState("price");const [items,setItems]=useState<Dormitory[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [page,setPage]=useState(0);const [compareIds,setCompareIds]=useState<string[]>([]);const [compareMessage,setCompareMessage]=useState("");const pageSize=12;
 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem(COMPARE_KEY)||"[]");if(Array.isArray(saved))setCompareIds(saved.filter(x=>typeof x==="string").slice(0,3));}catch{setCompareIds([]);}},[]);
 const load=useCallback(async()=>{setLoading(true);setError("");const db=getSupabase();if(!db){setItems([]);setError("ยังไม่ได้ตั้งค่าการเชื่อมต่อฐานข้อมูล");setLoading(false);return;}
 let query=db.from("dormitories").select("id,name,description,address,area,monthly_price,distance_km,phone,image_url,amenities,room_type,latitude,longitude",{count:"exact"}).eq("status","published");
 const term=keyword.trim().replace(/[(),.]/g," ");if(term)query=query.or("name.ilike.%"+term+"%,address.ilike.%"+term+"%,area.ilike.%"+term+"%");
 if(min.trim()&&Number.isFinite(Number(min)))query=query.gte("monthly_price",Number(min));
 if(max.trim()&&Number.isFinite(Number(max)))query=query.lte("monthly_price",Number(max));
 if(amenities.length)query=query.contains("amenities",amenities);
 if(sort==="price")query=query.order("monthly_price",{ascending:true});else if(sort==="price_desc")query=query.order("monthly_price",{ascending:false});else if(sort==="distance")query=query.order("distance_km",{ascending:true,nullsFirst:false});else query=query.order("created_at",{ascending:false});
 const {data,error:queryError}=await query.range(page*pageSize,(page+1)*pageSize-1);
 if(queryError){setError("ไม่สามารถโหลดข้อมูลหอพักได้: "+queryError.message);setItems([]);}else setItems((data??[]) as Dormitory[]);
 const hasSearch=keyword.trim().length>=3||!!min||!!max||amenities.length>0;
 if(!queryError&&hasSearch){const {data:{user}}=await db.auth.getUser();if(user)await db.from("user_activity").insert({user_id:user.id,event_type:"search_performed",metadata:{keyword:keyword.trim().slice(0,80),min_price:min||null,max_price:max||null,amenities,sort}});}
 setLoading(false);
 },[keyword,min,max,amenities,sort,page]);
 useEffect(()=>{void load();},[load]);
 function toggle(value:string){setPage(0);setAmenities(current=>current.includes(value)?current.filter(x=>x!==value):[...current,value]);}
 function reset(){setKeyword("");setMin("");setMax("");setAmenities([]);setSort("price");setPage(0);}
 function toggleCompare(id:string){setCompareMessage("");setCompareIds(current=>{const next=current.includes(id)?current.filter(x=>x!==id):current.length>=3?current:(()=>{const a=[...current,id];return a;})();if(!current.includes(id)&&current.length>=3){setCompareMessage("เปรียบเทียบได้สูงสุด 3 หอพัก");return current;}localStorage.setItem(COMPARE_KEY,JSON.stringify(next));return next;});}
 function clearCompare(){setCompareIds([]);localStorage.removeItem(COMPARE_KEY);setCompareMessage("");}
 return <><section className="filter-panel"><label>ชื่อหอพักหรือทำเล<input value={keyword} onChange={e=>{setKeyword(e.target.value);setPage(0)}} placeholder="ค้นหาชื่อหอพัก ถนน หรือพื้นที่ขามเรียง"/></label><label>ราคาต่ำสุด (บาท)<input type="number" min="0" value={min} onChange={e=>{setMin(e.target.value);setPage(0)}} placeholder="ไม่กำหนด"/></label><label>ราคาสูงสุด (บาท)<input type="number" min="0" value={max} onChange={e=>{setMax(e.target.value);setPage(0)}} placeholder="ไม่กำหนด"/></label><label>เรียงตาม<select value={sort} onChange={e=>setSort(e.target.value)}><option value="price">ราคาต่ำไปสูง</option><option value="price_desc">ราคาสูงไปต่ำ</option><option value="distance">ระยะทางใกล้ก่อน</option><option value="newest">ประกาศใหม่</option></select></label><div className="chips"><span>สิ่งอำนวยความสะดวก</span>{amenityOptions.map(x=><button type="button" aria-pressed={amenities.includes(x)} className={amenities.includes(x)?"chip-active":""} key={x} onClick={()=>toggle(x)}>{x}</button>)}<button type="button" onClick={reset}>ล้างตัวกรอง</button></div></section>
 <div className="results-heading"><div><h2>หอพักที่ตรงกับเงื่อนไข</h2><p className="muted">แสดงเฉพาะประกาศที่เผยแพร่แล้วจากฐานข้อมูล SDF</p></div><span>{loading?"กำลังโหลด…":items.length+" รายการในหน้านี้"}</span></div>
 {error&&<div className="notice-error">{error}</div>}
 {loading?<div className="empty-panel">กำลังค้นหาหอพัก…</div>:items.length===0?<div className="empty-panel"><div className="symbol">⌕</div><h2>ยังไม่พบหอพักที่ตรงกับเงื่อนไข</h2><p>ลองปรับช่วงราคา หรือล้างตัวกรองเพื่อค้นหาอีกครั้ง</p><button className="cta" onClick={reset}>ล้างตัวกรอง</button></div>:<div className="cards">{items.map(d=><article className="dorm-card" key={d.id}><Link href={"/dormitories/"+d.id} className="dorm-image-link">{d.image_url?<img className="dorm-real-image" src={d.image_url} alt={"ภาพ "+d.name}/>:<div className="dorm-photo"/>}</Link><div><small>{d.area} {d.distance_km!=null?"· "+d.distance_km+" กม. จาก มมส.":""}</small><h2><Link href={"/dormitories/"+d.id}>{d.name}</Link></h2><p>{d.address}</p><b>฿{d.monthly_price.toLocaleString("th-TH")} / เดือน</b><p className="amenity-summary">{(d.amenities??[]).slice(0,3).join(" · ")}</p><div className="dorm-card-actions"><Link href={"/dormitories/"+d.id}>ดูรายละเอียด ↗</Link><button type="button" className={compareIds.includes(d.id)?"compare-pick selected":"compare-pick"} aria-pressed={compareIds.includes(d.id)} onClick={()=>toggleCompare(d.id)}>{compareIds.includes(d.id)?"✓ เพิ่มแล้ว":"+ เปรียบเทียบ"}</button></div></div></article>)}</div>}
 <div className="pagination"><button disabled={page===0||loading} onClick={()=>setPage(p=>Math.max(0,p-1))}>← ก่อนหน้า</button><span>หน้า {page+1}</span><button disabled={items.length<pageSize||loading} onClick={()=>setPage(p=>p+1)}>ถัดไป →</button></div>
 {compareIds.length>0&&<div className="compare-bar"><div><b>เลือกเปรียบเทียบ {compareIds.length}/3 หอพัก</b><span>{compareMessage||"เปรียบเทียบราคา ทำเล และค่าน้ำค่าไฟในหน้าเดียว"}</span></div><button className="compare-clear" onClick={clearCompare}>ล้างรายการ</button><Link href="/compare" className="compare-go">เปรียบเทียบตอนนี้ ↗</Link></div>}
 </>;
}
