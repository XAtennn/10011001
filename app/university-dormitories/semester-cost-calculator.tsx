"use client";

import { useMemo, useState } from "react";
import type { UniversityDorm } from "./dormitory-browser";

const money = (n: number) => new Intl.NumberFormat("th-TH", { maximumFractionDigits: 0 }).format(Math.max(0, n));
const numberValue = (value: string) => Math.max(0, Number(value) || 0);

export function SemesterCostCalculator({ dormitories }: { dormitories: UniversityDorm[] }) {
  const [dormId, setDormId] = useState(dormitories[0]?.id ?? "");
  const dorm = dormitories.find((item) => item.id === dormId) ?? dormitories[0];
  const [optionIndex, setOptionIndex] = useState("default");
  const [months, setMonths] = useState("4");
  const [water, setWater] = useState("100");
  const [electricUnits, setElectricUnits] = useState("80");
  const [electricRate, setElectricRate] = useState("5");
  const [otherMonthly, setOtherMonthly] = useState("0");
  const [entryFee, setEntryFee] = useState("0");
  const [deposit, setDeposit] = useState("0");

  const selectedOption = optionIndex === "default" ? undefined : dorm?.price_options?.[Number(optionIndex)];
  const rent = selectedOption?.price ?? dorm?.starting_price ?? 0;
  const monthCount = numberValue(months);
  const waterCost = numberValue(water);
  const electricityCost = numberValue(electricUnits) * numberValue(electricRate);
  const otherCost = numberValue(otherMonthly);
  const utilitiesPerMonth = waterCost + electricityCost + otherCost;
  const utilitiesTotal = utilitiesPerMonth * monthCount;
  const fee = numberValue(entryFee);
  const refundableDeposit = numberValue(deposit);
  const totalExpense = rent + utilitiesTotal + fee;
  const totalCashOut = totalExpense + refundableDeposit;
  const firstMonthCash = rent + utilitiesPerMonth + fee + refundableDeposit;
  const averagePerMonth = monthCount > 0 ? totalExpense / monthCount : 0;

  const optionLabel = selectedOption
    ? [selectedOption.room_type, selectedOption.occupancy].filter(Boolean).join(" · ")
    : "ราคาเริ่มต้น";
  const options = useMemo(() => dorm?.price_options ?? [], [dorm]);

  if (!dorm) return null;

  return (
    <section className="semester-calculator" id="semester-cost-calculator">
      <div className="semester-calc-heading">
        <div><small>SEMESTER COST PLANNER</small><h2>คำนวณค่าใช้จ่ายจริงตลอดภาคเรียน</h2>
          <p>ปรับตัวเลขตามอัตราที่หอพักแจ้งหรือพฤติกรรมการใช้งานของคุณ ระบบจะแสดงยอดประมาณการทันที</p>
        </div>
        <span className="semester-calc-tag">ปรับตัวเลขได้</span>
      </div>

      <div className="semester-calc-grid">
        <div className="semester-calc-inputs">
          <label className="semester-calc-field"><span>เลือกหอพัก</span>
            <select value={dorm.id} onChange={(e) => { setDormId(e.target.value); setOptionIndex("default"); }}>
              {dormitories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label className="semester-calc-field"><span>รูปแบบห้อง / จำนวนผู้พัก</span>
            <select value={optionIndex} onChange={(e) => setOptionIndex(e.target.value)}>
              <option value="default">ราคาเริ่มต้น · ฿{money(dorm.starting_price)} / เทอม</option>
              {options.map((option, index) => <option key={index} value={String(index)}>
                {[option.room_type, option.occupancy].filter(Boolean).join(" · ") || "ตัวเลือกห้อง"} · ฿{money(option.price)} / เทอม
              </option>)}
            </select>
          </label>
          <label className="semester-calc-field"><span>ระยะเวลาที่พัก (เดือน)</span>
            <input type="number" min="1" max="12" value={months} onChange={(e) => setMonths(e.target.value)} />
          </label>
          <div className="semester-calc-subtitle">ค่าใช้จ่ายรายเดือน</div>
          <div className="semester-calc-two">
            <label className="semester-calc-field"><span>ค่าน้ำ (บาท/เดือน)</span><input type="number" min="0" value={water} onChange={(e) => setWater(e.target.value)} /></label>
            <label className="semester-calc-field"><span>ใช้ไฟ (หน่วย/เดือน)</span><input type="number" min="0" value={electricUnits} onChange={(e) => setElectricUnits(e.target.value)} /></label>
            <label className="semester-calc-field"><span>ค่าไฟ (บาท/หน่วย)</span><input type="number" min="0" step="0.01" value={electricRate} onChange={(e) => setElectricRate(e.target.value)} /></label>
            <label className="semester-calc-field"><span>ค่าใช้จ่ายอื่น (บาท/เดือน)</span><input type="number" min="0" value={otherMonthly} onChange={(e) => setOtherMonthly(e.target.value)} /></label>
          </div>
          <div className="semester-calc-subtitle">ค่าใช้จ่ายวันเข้าอยู่</div>
          <div className="semester-calc-two">
            <label className="semester-calc-field"><span>ค่าแรกเข้า (บาท)</span><input type="number" min="0" value={entryFee} onChange={(e) => setEntryFee(e.target.value)} /></label>
            <label className="semester-calc-field"><span>เงินประกัน (บาท)</span><input type="number" min="0" value={deposit} onChange={(e) => setDeposit(e.target.value)} /></label>
          </div>
          <p className="semester-calc-hint">ค่าเช่าดึงจากฐานข้อมูลหอพักเป็นราคาต่อคนต่อภาคเรียน ส่วนค่าน้ำ ค่าไฟ ค่าแรกเข้า และเงินประกันเป็นค่าเริ่มต้นสำหรับให้คุณแก้ไขตามประกาศหรือใบแจ้งค่าใช้จ่ายจริง</p>
        </div>

        <aside className="semester-calc-summary">
          <small>ESTIMATED SEMESTER COST</small>
          <div className="semester-calc-total">฿{money(totalExpense)}</div>
          <span className="semester-calc-caption">ค่าใช้จ่ายสุทธิ ไม่รวมเงินประกันที่ขอคืนได้</span>
          <div className="semester-calc-lines">
            <div><span>ค่าเช่าห้อง · {optionLabel}</span><strong>฿{money(rent)}</strong></div>
            <div><span>ค่าน้ำตลอดภาคเรียน</span><strong>฿{money(waterCost * monthCount)}</strong></div>
            <div><span>ค่าไฟตลอดภาคเรียน</span><strong>฿{money(electricityCost * monthCount)}</strong></div>
            <div><span>ค่าใช้จ่ายอื่นตลอดภาคเรียน</span><strong>฿{money(otherCost * monthCount)}</strong></div>
            <div><span>ค่าแรกเข้า (จ่ายครั้งเดียว)</span><strong>฿{money(fee)}</strong></div>
            <div className="semester-calc-deposit"><span>เงินประกัน (อาจได้รับคืน)</span><strong>฿{money(refundableDeposit)}</strong></div>
          </div>
          <div className="semester-calc-result"><span>ยอดเงินที่ควรเตรียมวันเข้าอยู่*</span><strong>฿{money(firstMonthCash)}</strong></div>
          <div className="semester-calc-result"><span>ยอดเงินสดจ่ายรวมทั้งภาคเรียน**</span><strong>฿{money(totalCashOut)}</strong></div>
          <div className="semester-calc-average"><span>เฉลี่ยค่าใช้จ่ายสุทธิต่อเดือน</span><strong>฿{money(averagePerMonth)}</strong></div>
          <p>*สมมติว่าชำระค่าเช่าทั้งภาคเรียนล่วงหน้า พร้อมค่าน้ำ/ไฟเดือนแรกและค่าแรกเข้า/เงินประกัน</p>
          <p>**รวมเงินประกันไว้ในยอดเงินสดจ่ายรวม โดยยังไม่หักเงินคืนเมื่อสิ้นสุดสัญญา</p>
        </aside>
      </div>
    </section>
  );
}
