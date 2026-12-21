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

  sheets: {
    transactions: "Transactions",
    items: "Items",
    dues: "Dues"
  },

  auditRules: [
    "ทุกรายการรับ-จ่ายต้องระบุวันที่ ผู้ทำรายการ และแนบภาพหลักฐานการเทรดหรือคลังในเกม",
    "สมาชิกกิลด์สามารถตรวจสอบข้อมูลดิบและประวัติการแก้ไขย้อนหลังผ่าน Google Sheets ได้ตลอดเวลา",
    "การเบิกเงินกองกลางเกิน 100,000 GILL ต้องได้รับการอนุมัติจากหัวหน้ากิลด์หรือรองหัวหน้ากิลด์",
    "สรุปยอดเงินคงเหลือและรายการไอเทมกองกลางเป็นประจำทุกสัปดาห์"
  ]
};
