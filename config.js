window.GUILD_CONFIG = {
  guildName: "Oriental",
  guildSubtitle: "12 Tails Online • Server Tailsx",
  treasurerName: "เหรัญญิกกิลด์",
  currencyUnit: "Jill",
  currencySymbol: "J",

  // ใส่ Google Sheet ID จาก URL: https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit
  googleSheetId: "",

  sheets: {
    transactions: "Transactions",
    items: "Items",
    dues: "Dues"
  },

  auditRules: [
    "ทุกรายการรับ-จ่ายต้องระบุวันที่ ผู้ทำรายการ และแนบภาพหลักฐานการเทรดหรือคลังในเกม",
    "สมาชิกกิลด์สามารถตรวจสอบข้อมูลดิบและประวัติการแก้ไขย้อนหลังผ่าน Google Sheets ได้ตลอดเวลา",
    "การเบิกเงินกองกลางเกิน 100,000 Jill ต้องได้รับการอนุมัติจากหัวหน้ากิลด์หรือรองหัวหน้ากิลด์",
    "สรุปยอดเงินคงเหลือและรายการไอเทมกองกลางเป็นประจำทุกสัปดาห์"
  ]
};
