/**
 * ลงทะเบียนคำสั่ง /lotto เข้า Discord API (รันครั้งเดียวตอนติดตั้งหรือแก้ไขคำสั่ง)
 *
 * วิธีรัน (PowerShell):
 *   $env:DISCORD_APP_ID = "ใส่_APPLICATION_ID"
 *   $env:DISCORD_BOT_TOKEN = "ใส่_BOT_TOKEN"
 *   $env:DISCORD_GUILD_ID = "ใส่_GUILD_ID_ของกิลด์"   # (แนะนำ: ขึ้นคำสั่งทันทีใน 1 วินาที)
 *   node register-commands.js
 */

const APP_ID = process.env.DISCORD_APP_ID;
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID;

if (!APP_ID || !BOT_TOKEN) {
  console.error("กรุณาตั้งค่า DISCORD_APP_ID และ DISCORD_BOT_TOKEN ก่อนรัน");
  process.exit(1);
}

const commands = [
  {
    name: "lotto",
    description: "ระบบล็อตโต้กิลด์ Oriental (เชื่อมคลังกิลด์อัตโนมัติ)",
    options: [
      {
        type: 1,
        name: "open",
        description: "[แอดมิน] เปิดรอบล็อตโต้ใหม่",
        options: [
          { type: 3, name: "title", description: "ชื่อรอบ เช่น งวด 1 ม.ค.", required: true },
          { type: 4, name: "price", description: "ราคาต่อใบ (GILL) เช่น 100000", required: true },
          {
            type: 4,
            name: "digits",
            description: "จำนวนหลัก (ค่าเริ่มต้น 2 หลัก: 00-99)",
            required: false,
            choices: [
              { name: "2 ตัว (00-99)", value: 2 },
              { name: "3 ตัว (000-999)", value: 3 }
            ]
          },
          { type: 4, name: "base_jackpot", description: "เงินรางวัลตั้งต้นจากกองกลาง (GILL)", required: false },
          { type: 4, name: "jackpot_pct", description: "เปอร์เซ็นต์ยอดขายเข้าแจ็คพอต (ค่าเริ่มต้น 70%)", required: false },
          { type: 5, name: "allow_duplicate", description: "อนุญาตให้ซื้อเลขซ้ำกันได้หรือไม่ (ค่าเริ่มต้น ได้)", required: false }
        ]
      },
      {
        type: 1,
        name: "buy",
        description: "จองเลขล็อตโต้รอบปัจจุบัน (เว้นว่างให้บอทสุ่มเลขเด็ดให้)",
        options: [
          { type: 3, name: "number", description: "เลขที่ต้องการ เช่น 25 หรือพิมพ์ random เพื่อสุ่ม", required: false },
          { type: 4, name: "qty", description: "จำนวนใบ (ค่าเริ่มต้น 1)", required: false, min_value: 1, max_value: 50 }
        ]
      },
      {
        type: 1,
        name: "board",
        description: "ดูแผงเลขล็อตโต้และยอดแจ็คพอตสะสม"
      },
      {
        type: 1,
        name: "my",
        description: "ดูโพยเลขที่ตัวเองซื้อในรอบนี้ (เห็นเฉพาะตัวคุณ)"
      },
      {
        type: 1,
        name: "close",
        description: "[แอดมิน] ปิดรับแทงชั่วคราวก่อนออกรางวัล"
      },
      {
        type: 1,
        name: "draw",
        description: "[แอดมิน] สุ่มออกรางวัลและประกาศผล + โอนเข้าเช็คลิสต์แจกเงิน",
        options: [
          { type: 3, name: "winning_number", description: "(ไม่บังคับ) ระบุเลขที่ออกเอง เช่น อิงหวยรัฐบาล", required: false }
        ]
      }
    ]
  }
];

const endpoint = GUILD_ID
  ? `https://discord.com/api/v10/applications/${APP_ID}/guilds/${GUILD_ID}/commands`
  : `https://discord.com/api/v10/applications/${APP_ID}/commands`;

(async () => {
  const res = await fetch(endpoint, {
    method: "PUT",
    headers: {
      Authorization: `Bot ${BOT_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(commands)
  });

  const text = await res.text();
  if (!res.ok) {
    console.error(`ลงทะเบียนไม่สำเร็จ (HTTP ${res.status}):`, text);
    process.exit(1);
  }
  console.log("ลงทะเบียนคำสั่ง /lotto เรียบร้อยแล้ว!", GUILD_ID ? `(Guild ${GUILD_ID})` : "(Global)");
})();
