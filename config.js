window.GUILD_CONFIG = {
  guildName: "Oriental",
  guildSubtitle: "12 Tails Online • Server Tailsx",
  treasurerName: "เหรัญญิกกิลด์",
  currencyUnit: "GILL",
  currencySymbol: "G",

  // ใส่ Google Sheet ID จาก URL: https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit
  googleSheetId: "1mYQFRWi-LGxXNpyEpYk0G6xtnLRSpGUcN1CHT6xvbSE",

  // URL ของ Google Apps Script Web App (ลงท้ายด้วย /exec) สำหรับบันทึกผล OCR ลงชีตและส่ง Discord
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbzORc3ArCZXNUvC4Z2hI7RNFWJVmlUZsZhrZeK9ZqVOCIEP83cPYo7q-y0JQWkAkCC5/exec",

  // รหัสผ่านสำหรับปลดล็อกเมนูเหรัญญิก (ค่าเริ่มต้น 1-9: "123456789")
  adminPasscode: "123456789",

  // จับคู่ชื่อภาษาไทยในชีตกับชื่อไอเทมในฐานข้อมูล 12 หาง (ไม่ต้องแก้ชื่อใน Google Sheets)
  itemAliases: {
    "น้ำผึ้ง": "Royal Honey",
    "แร่เนเม": "Meteorite",
    "แร่ไฟ": "Embrin Ore",
    "แร่ลม": "Suntide",
    "แร่น้ำ": "Blue Crystal",
    "แร่ดิน": "Sand Orb",
    "แร่มืด": "Dark Crystal",
    "แร่แสง": "Clear Crystal",
    "แร่เหล็ก": "Iron Ore",
    "แร่เงิน": "Silver Ore",
    "แร่ทอง": "Gold Ore",
    "แร่ทองแดง": "Copper Ore",
    "หินตีบวก": "Rune Stone"
  },

  sheets: {
    transactions: "Transactions",
    items: "Items",
    dues: "Dues",
    gxpRewards: "GXP_Rewards"
  },

  auditRules: [
    "ทุกรายการรับ-จ่ายต้องระบุวันที่ ผู้ทำรายการ และแนบภาพหลักฐานการเทรดหรือคลังในเกม",
    "สมาชิกกิลด์สามารถตรวจสอบข้อมูลดิบและประวัติการแก้ไขย้อนหลังผ่าน Google Sheets ได้ตลอดเวลา",
    "การเบิกเงินกองกลางเกิน 100,000 GILL ต้องได้รับการอนุมัติจากหัวหน้ากิลด์หรือรองหัวหน้ากิลด์",
    "สรุปยอดเงินคงเหลือและรายการไอเทมกองกลางเป็นประจำทุกสัปดาห์"
  ]
};
