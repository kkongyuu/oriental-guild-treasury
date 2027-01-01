# Oriental Guild Lotto Bot (`/lotto`)

บอทล็อตโต้กิลด์บน Discord (รันฟรี 24 ชม. บน Cloudflare Workers) เชื่อมตรงกับ Google Sheets คลังกิลด์ Oriental:
- เก็บข้อมูลรอบและโพยในแท็บ `Lotto_Rounds` และ `Lotto_Tickets`
- เหรัญญิกกดปุ่ม **ยืนยันรับเงิน** ใน Discord → บวกเงินเข้าแท็บ `Transactions` (`รายรับ • ล็อตโต้กิลด์`) อัตโนมัติ
- หัวกิลด์กด `/lotto draw` → นับถอยหลังลุ้นผล, แท็กผู้ถูกรางวัล และส่งรายชื่อเข้าแท็บ **`เช็คลิสต์แจกเงิน`** (`GXP_Rewards`) บนเว็บทันที

## วิธีติดตั้ง (ใช้เวลาประมาณ 5 นาที • ฟรี 100%)

### ขั้นที่ 1: อัปเดต Google Apps Script
1. คัดลอกไฟล์ `discord-bot/google-apps-script/Code.ready-to-paste.gs` ไปวางทับใน **Apps Script** → **Save**
2. กด **Deploy → Manage deployments → Edit → New version → Deploy**

### ขั้นที่ 2: สร้าง Discord Bot
1. เข้า https://discord.com/developers/applications → กด **New Application** ตั้งชื่อเช่น `Oriental Lotto`
2. ในหน้า **General Information** เก็บค่า **`APPLICATION ID`** และ **`PUBLIC KEY`**
3. ไปที่เมนู **Bot** → กด **Reset Token** แล้วเก็บค่า **`BOT TOKEN`**

### ขั้นที่ 3: Deploy บอทขึ้น Cloudflare Workers (ฟรี)
เปิด PowerShell ในโฟลเดอร์ `discord-bot/lotto-bot`:
```powershell
npx wrangler login
npx wrangler secret put DISCORD_PUBLIC_KEY
# (วาง PUBLIC KEY แล้วกด Enter)

# (ไม่บังคับ) ระบุ Discord User ID ของเหรัญญิก/หัวกิลด์ คั่นด้วยจุลภาค
npx wrangler secret put ADMIN_USER_IDS

npx wrangler deploy
```
เมื่อ Deploy เสร็จจะได้ URL เช่น `https://oriental-lotto-bot.<your-name>.workers.dev`

### ขั้นที่ 4: ผูก URL กับ Discord และลงทะเบียนคำสั่ง `/lotto`
1. กลับไปที่ Discord Developer Portal → **General Information** → ช่อง **Interactions Endpoint URL** วาง URL จากขั้นที่ 3 แล้วกด **Save Changes**
2. รันสคริปต์ลงทะเบียนคำสั่ง `/lotto`:
```powershell
$env:DISCORD_APP_ID = "ใส่_APPLICATION_ID"
$env:DISCORD_BOT_TOKEN = "ใส่_BOT_TOKEN"
$env:DISCORD_GUILD_ID = "ใส่_SERVER_ID_ของกิลด์"
node register-commands.js
```
3. เชิญบอทเข้า Server กิลด์ (เมนู **OAuth2 → URL Generator** → ติ๊ก `applications.commands` + `bot` → เปิดลิงก์แล้วส่งให้หัวกิลด์กดเชิญ)

## คำสั่งทั้งหมดใน Discord
| คำสั่ง | สิทธิ์ | หน้าที่ |
|---|---|---|
| `/lotto open` | หัวกิลด์/เหรัญญิก | เปิดรอบล็อตโต้ใหม่ (2 ตัว/3 ตัว, ราคา/ใบ, แจ็คพอตตั้งต้น, % สมทบ, ซื้อซ้ำได้/ไม่ได้) |
| `/lotto buy` | ทุกคน | จองเลขที่ชอบ หรือเว้นว่างเพื่อสุ่มเลขเด็ด พร้อมปุ่มให้เหรัญญิกกดยืนยันรับเงิน |
| `/lotto board` | ทุกคน | ดูแผงเลข 00–99 (ว่าง / รอยืนยัน / จ่ายแล้ว) และยอดแจ็คพอตสะสม |
| `/lotto my` | ทุกคน | ดูโพยที่ตัวเองซื้อในรอบนี้ (เห็นเฉพาะตัวคุณ) |
| `/lotto close` | หัวกิลด์/เหรัญญิก | ปิดรับแทงชั่วคราวก่อนออกรางวัล |
| `/lotto draw` | หัวกิลด์/เหรัญญิก | สุ่มออกรางวัล (หรือใส่เลขเอง) พร้อมนับถอยหลัง แท็กผู้โชคดี และส่งเข้าเช็คลิสต์แจกเงิน |
