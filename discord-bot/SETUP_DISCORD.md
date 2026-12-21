# คู่มือเชื่อม Discord ด้วย Google Apps Script (ฟรี 100%)

ใช้ **Google Apps Script ล้วนๆ** ผูกกับ Google Sheets ของกิลด์โดยตรง ไม่ต้องเช่าเซิร์ฟเวอร์ ไม่ต้องใช้ Cloudflare และไม่ต้องเปิดคอมทิ้งไว้

## วิธีติดตั้ง (3 ขั้นตอน)

### 1. สร้าง Webhook ในห้อง Discord กิลด์
1. เข้าห้องบัญชีใน Discord → กด **Edit Channel (รูปเฟือง)**
2. ไปที่ **Integrations → Webhooks → New Webhook**
3. ตั้งชื่อ (เช่น `Oriental Treasury`) → กด **Copy Webhook URL**

### 2. วางโค้ดใน Google Sheets
1. เปิดไฟล์ Google Sheets ของกิลด์ → เมนู **Extensions (ส่วนขยาย) → Apps Script**
2. ลบโค้ดเดิมทั้งหมด แล้ววางโค้ดจาก `discord-bot/google-apps-script/Code.gs`
3. นำลิงก์จากขั้นตอนที่ 1 มาวางแทนที่ `"วาง_DISCORD_WEBHOOK_URL_ที่นี่"` แล้วกด **Save**
4. รีเฟรชหน้า Google Sheets จะมีเมนู **`คลังกิลด์ Oriental`** เพิ่มขึ้นมาที่แถบด้านบนทันที สามารถกดส่งข้อมูลเข้า Discord ได้ในคลิกเดียว:
   - **ส่งรายการแถวที่เลือกเข้า Discord** (เลือกแถวในแท็บ `Transactions` หรือ `Items` แล้วกดส่ง)
   - **ส่งสรุปยอดคลังเข้า Discord**
   - **ส่งอันดับผู้บริจาค (Top 10) เข้า Discord**
   - **ส่งสถานะค่าบำรุงรายเดือนเข้า Discord**
   - **ส่งรายงานประจำสัปดาห์ (ยอดคลัง + Top 5)**

### 3. (ตัวเลือกเสริม) ตั้งแจ้งเตือนอัตโนมัติ
ไปที่หน้า Apps Script → เมนู **Triggers (รูปนาฬิกาด้านซ้าย) → Add Trigger**:
- **แจ้งเตือนทันทีที่แก้ชีต:** เลือกฟังก์ชัน `onSheetEditNotify` | Event source: `From spreadsheet` | Event type: `On edit`
- **ส่งสรุปอัตโนมัติรายสัปดาห์:** เลือกฟังก์ชัน `sendWeeklyReport` | Event source: `Time-driven` | เลือกวัน-เวลาที่ต้องการ (เช่น ทุกวันอาทิตย์ 20:00)
