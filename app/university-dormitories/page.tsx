import { createClient } from "@supabase/supabase-js";
import { Frame } from "@/components/site";
import { DormitoryBrowser, type UniversityDorm } from "./dormitory-browser";

export const dynamic = "force-dynamic";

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

export default async function UniversityDormitoriesPage() {
  const dormitories = await getUniversityDormitories();
  return <Frame tag="MSU UNIVERSITY DORMITORIES" title="หอพักใน มมส." desc="ค้นหาและเปรียบเทียบหอพักนิสิตของมหาวิทยาลัยมหาสารคาม ตามเพศ งบประมาณ ประเภทห้อง และเขตพื้นที่">
    <DormitoryBrowser dormitories={dormitories} />
  </Frame>;
}
