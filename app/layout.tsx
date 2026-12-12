import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SDF — Student Dorm Finder",
  description: "ค้นหาหอพักรอบมหาวิทยาลัยมหาสารคาม เปรียบเทียบราคา ทำเล และสิ่งอำนวยความสะดวก",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}