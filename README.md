# ระบบตรวจสอบคลังกิลด์ (12 Tails Online - Server Tailsx)

เว็บ Dashboard สำหรับเหรัญญิกและสมาชิกกิลด์ในเกม **12 หาง (Server Tailsx)** ใช้ **GitHub Pages** เป็นหน้าเว็บ และใช้ **Google Sheets** เป็นฐานข้อมูล ทำให้ตรวจสอบรายรับ-รายจ่าย คลังไอเทม ยอดบริจาค ค่าบำรุงกิลด์ และรูปหลักฐานได้ตลอด 24 ชั่วโมง พร้อมประวัติการแก้ไขย้อนหลัง (Version History) ใน Google Sheets

## ฟีเจอร์หลัก
- **Dashboard ภาพรวม:** แสดงยอดเงินคงเหลือปัจจุบัน, รายรับรวม, รายจ่ายรวม, จำนวนไอเทมในคลัง พร้อมกราฟรายเดือนและกราฟสัดส่วนตามหมวดหมู่
- **บัญชีรายรับ-รายจ่าย (Ledger):** คำนวณยอดคงเหลือสะสม (Running Balance) อัตโนมัติ, ค้นหา/กรองตามประเภท หมวดหมู่ เดือน หรือชื่อสมาชิก, กดดูรูปหลักฐานในหน้าต่าง Lightbox และส่งออกเป็นไฟล์ CSV (เปิดใน Excel ภาษาไทยได้ไม่เพี้ยน)
- **คลังไอเทมกองกลาง (Guild Vault):** บันทึกชื่อไอเทม จำนวน ผู้ถือครอง และสถานะ (`พร้อมใช้` / `ยืมอยู่` / `จองแล้ว`)
- **ยอดบริจาค & ค่าบำรุงกิลด์ (Members & Leaderboard):** สรุปอันดับผู้สนับสนุนกิลด์ (Top 3 Podium + ตารางรวม) และตารางเช็กสถานะค่าบำรุงรายเดือน
- **รองรับรูปหลักฐานจาก Google Drive อัตโนมัติ:** แปะลิงก์แชร์จาก Google Drive ลงในช่อง `ProofURL` หน้าเว็บจะแปลงเป็นภาพตัวอย่างให้ทันที

---

## วิธีติดตั้งและใช้งาน (ทำตาม 4 ขั้นตอน)

### ขั้นตอนที่ 1: สร้างฐานข้อมูลใน Google Sheets
1. เข้าไปที่ [Google Sheets](https://sheets.google.com) แล้วสร้างไฟล์สเปรดชีตใหม่ 1 ไฟล์ (เช่น ตั้งชื่อว่า `Tailsx Guild Treasury`)
2. สร้าง **3 แท็บ (Sheet Tabs)** ด้านล่างให้ชื่อตรงตามนี้:
   - `Transactions` (บันทึกรายรับ-รายจ่าย — **จำเป็นต้องมี**)
   - `Items` (คลังไอเทมกองกลาง — แนะนำ)
   - `Dues` (เช็กสถานะค่าบำรุงรายเดือน — แนะนำ)
3. นำเข้าไฟล์ตัวอย่างจากโฟลเดอร์ `templates/` ในโปรเจกต์นี้ (`Transactions.csv`, `Items.csv`, `Dues.csv`) โดยไปที่ **File (ไฟล์) → Import (นำเข้า) → Upload** แล้วเลือก **Replace current sheet** ในแต่ละแท็บ เพื่อให้ได้ชื่อหัวคอลัมน์ที่ถูกต้องทันที

#### โครงสร้างคอลัมน์ในแต่ละแท็บ
- **แท็บ `Transactions`:**
  `ID` | `Date` (รูปแบบ `YYYY-MM-DD` เช่น `2026-12-21`) | `Type` (`รายรับ`, `บริจาค`, `ค่าบำรุง`, `รายจ่าย`) | `Category` | `Member` | `Description` | `Amount` (ใส่เฉพาะตัวเลขบวก ระบบจะหักลบให้เองถ้า Type เป็น `รายจ่าย`) | `ProofURL` | `Recorder` | `Note`
- **แท็บ `Items`:**
  `ItemID` | `ItemName` | `Category` | `Quantity` | `Holder` | `Status` (`พร้อมใช้`, `ยืมอยู่`, `จองแล้ว`) | `UpdatedDate` | `ProofURL` | `Note`
- **แท็บ `Dues`:**
  `Member` | `Role` | `MonthlyTarget` | `PaidThisMonth` | `Status` (`จ่ายแล้ว`, `ค้างบางส่วน`, `ยังไม่จ่าย`) | `LastPaidDate` | `Note`

---

### ขั้นตอนที่ 2: เปิดสิทธิ์แชร์ Google Sheets (แบบอ่านอย่างเดียว)
1. กดปุ่ม **Share (แชร์)** มุมขวาบนของ Google Sheets
2. ในส่วน **General access (การเข้าถึงทั่วไป)** เปลี่ยนเป็น **Anyone with the link (ทุกคนที่มีลิงก์)**
3. ตั้งสิทธิ์เป็น **Viewer (ผู้มีสิทธิ์อ่าน)** เท่านั้น *(สมาชิกกิลด์จะดูข้อมูลและประวัติการแก้ไขได้ แต่แก้ตัวเลขไม่ได้)*
4. คัดลอก **Sheet ID** จาก URL ของ Google Sheets:
   ```text
   https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=0
                                          ^^^^^^^^^^^^^^^^^^^^^^^^^^
                                          ส่วนนี้คือ googleSheetId
   ```

---

### ขั้นตอนที่ 3: แก้ไขไฟล์ `config.js`
เปิดไฟล์ `config.js` แล้วแก้ไขข้อมูลกิลด์ของคุณ และวาง `googleSheetId` ที่คัดลอกมา:
```js
window.GUILD_CONFIG = {
  guildName: "ชื่อกิลด์ของคุณ",
  guildSubtitle: "12 Tails Online • Server Tailsx",
  treasurerName: "ชื่อตัวละครเหรัญญิก",
  currencyUnit: "GILL",
  googleSheetId: "วาง_SHEET_ID_ของคุณที่นี่",
  ...
};
```

---

### ขั้นตอนที่ 4: นำขึ้น GitHub Pages (ฟรี 100%)
1. สร้าง Repository ใหม่บน GitHub (ตั้งเป็น **Public**) เช่น `tailsx-guild-treasury`
2. อัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ขึ้น Repository (`index.html`, `styles.css`, `app.js`, `config.js`, `README.md`, `templates/`)
3. เข้าไปที่ **Settings → Pages** ใน Repository ของคุณ
4. ตรงหัวข้อ **Build and deployment → Branch** เลือก `main` และโฟลเดอร์ `/ (root)` แล้วกด **Save**
5. รอประมาณ 1-2 นาที GitHub จะให้ลิงก์เว็บไซต์ เช่น `https://<username>.github.io/tailsx-guild-treasury/` นำไปปักหมุดใน Discord กิลด์ได้เลย!

---

## วิธีแนบหลักฐานรูปภาพ (Screenshot ในเกม)
- **แนะนำ:** สร้างโฟลเดอร์ใน **Google Drive** (เช่น `Guild Proofs`) แล้วตั้งแชร์โฟลเดอร์นั้นเป็น **Anyone with the link → Viewer**
- เวลาเก็บรูปสกรีนช็อตเทรดหรือคลังในเกม ให้อัปโหลดรูปลงโฟลเดอร์นั้น → คลิกขวา **Copy link** → นำมาวางในคอลัมน์ `ProofURL` ของ Google Sheets ได้เลย หน้าเว็บจะแสดงรูปใน Modal ให้อัตโนมัติ

## วิธีทำงานประจำวันของเหรัญญิก
หลังจากตั้งค่าเสร็จแล้ว **คุณไม่ต้องแก้โค้ดบน GitHub อีกเลย!** แค่เพิ่มบรรทัดใหม่ใน Google Sheets เมื่อมีรายรับ-รายจ่าย หรืออัปเดตคลังไอเทม หน้าเว็บ GitHub Pages จะดึงข้อมูลล่าสุดมาแสดงให้สมาชิกกิลด์เห็นทันที
