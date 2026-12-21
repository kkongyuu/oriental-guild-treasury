/**
 * Oriental Guild Treasury - Google Apps Script (Fantasy Discord Card Webhook)
 * ใช้งานผ่าน Google Sheets ล้วนๆ ไม่ต้องใช้ Server หรือ Cloudflare
 */

const CONFIG = {
  GUILD_NAME: "Oriental",
  CURRENCY: "GILL",
  SITE_URL: "https://kkongyuu.github.io/oriental-guild-treasury/",
  ASSETS_BASE: "https://kkongyuu.github.io/oriental-guild-treasury/assets/",

  // วาง Discord Webhook URL ของห้องบัญชีในกิลด์
  DISCORD_WEBHOOK_URL: "วาง_DISCORD_WEBHOOK_URL_ที่นี่",

  SHEETS: {
    TRANSACTIONS: "Transactions",
    ITEMS: "Items",
    DUES: "Dues"
  }
};

const ASSETS = {
  CREST: CONFIG.ASSETS_BASE + "oriental-crest.jpg",
  BANNER: CONFIG.ASSETS_BASE + "hero-banner.jpg",
  RABBIT_GUNNER: CONFIG.ASSETS_BASE + "rabbit-gunner.png",
  RABBIT_MERCHANT: CONFIG.ASSETS_BASE + "rabbit-merchant.jpg"
};

// ============================================================================
// 1. เมนูสั่งงานใน Google Sheets
// ============================================================================
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("คลังกิลด์ Oriental")
    .addItem("ส่งรายการแถวที่เลือกเข้า Discord", "sendSelectedRowToDiscord")
    .addSeparator()
    .addItem("ส่งการ์ดสรุปยอดคลังเข้า Discord", "sendBalanceSummaryToDiscord")
    .addItem("ส่งการ์ดอันดับผู้บริจาค (Top 10)", "sendTopDonorsToDiscord")
    .addItem("ส่งการ์ดสถานะค่าบำรุงรายเดือน", "sendDuesSummaryToDiscord")
    .addSeparator()
    .addItem("ส่งรายงานประจำสัปดาห์ (ยอดคลัง + Top 5)", "sendWeeklyReport")
    .addToUi();
}

// ============================================================================
// 2. แจ้งเตือนอัตโนมัติเมื่อมีการกรอก/แก้ไขแถวใน Google Sheets (Optional Trigger)
// ============================================================================
function onSheetEditNotify(e) {
  if (!e || !e.range || !isWebhookConfigured()) return;

  const sheet = e.range.getSheet();
  const sheetName = sheet.getName();
  const row = e.range.getRow();
  if (row <= 1) return;

  if (sheetName === CONFIG.SHEETS.TRANSACTIONS) {
    const values = sheet.getRange(row, 1, 1, 10).getValues()[0];
    const [, , type, , , desc, amountVal] = values;
    if (!type || !desc || !amountVal) return;

    const sig = `TX_${row}_${values.join("|")}`;
    if (isDuplicateSend(sig)) return;

    sendWebhook({ embeds: [buildTransactionEmbed(e.source, values)] });
  } else if (sheetName === CONFIG.SHEETS.ITEMS) {
    const values = sheet.getRange(row, 1, 1, 9).getValues()[0];
    const [, itemName, , qtyVal] = values;
    if (!itemName || qtyVal === "" || qtyVal === null) return;

    const sig = `IT_${row}_${values.join("|")}`;
    if (isDuplicateSend(sig)) return;

    sendWebhook({ embeds: [buildItemEmbed(values)] });
  }
}

// ============================================================================
// 3. คำสั่งส่งการ์ดจากเมนู
// ============================================================================
function sendSelectedRowToDiscord() {
  ensureWebhookConfigured();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  const sheetName = sheet.getName();
  const row = sheet.getActiveRange().getRow();

  if (row <= 1) {
    SpreadsheetApp.getUi().alert("กรุณาเลือกแถวข้อมูล (ตั้งแต่แถวที่ 2 ลงไป)");
    return;
  }

  if (sheetName === CONFIG.SHEETS.TRANSACTIONS) {
    const values = sheet.getRange(row, 1, 1, 10).getValues()[0];
    sendWebhook({ embeds: [buildTransactionEmbed(ss, values)] });
    ss.toast("ส่งการ์ดรายการบัญชีเข้า Discord เรียบร้อยแล้ว", CONFIG.GUILD_NAME, 3);
  } else if (sheetName === CONFIG.SHEETS.ITEMS) {
    const values = sheet.getRange(row, 1, 1, 9).getValues()[0];
    sendWebhook({ embeds: [buildItemEmbed(values)] });
    ss.toast("ส่งการ์ดรายการไอเทมเข้า Discord เรียบร้อยแล้ว", CONFIG.GUILD_NAME, 3);
  } else {
    SpreadsheetApp.getUi().alert(`คำสั่งนี้ใช้ได้เฉพาะในแท็บ ${CONFIG.SHEETS.TRANSACTIONS} หรือ ${CONFIG.SHEETS.ITEMS}`);
  }
}

function sendBalanceSummaryToDiscord() {
  ensureWebhookConfigured();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  sendWebhook({ embeds: [buildBalanceEmbed(ss)] });
  ss.toast("ส่งการ์ดสรุปยอดคลังเข้า Discord เรียบร้อยแล้ว", CONFIG.GUILD_NAME, 3);
}

function sendTopDonorsToDiscord() {
  ensureWebhookConfigured();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  sendWebhook({ embeds: [buildTopDonorsEmbed(ss, 10)] });
  ss.toast("ส่งการ์ดอันดับผู้บริจาคเข้า Discord เรียบร้อยแล้ว", CONFIG.GUILD_NAME, 3);
}

function sendDuesSummaryToDiscord() {
  ensureWebhookConfigured();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  sendWebhook({ embeds: [buildDuesEmbed(ss)] });
  ss.toast("ส่งการ์ดสถานะค่าบำรุงเข้า Discord เรียบร้อยแล้ว", CONFIG.GUILD_NAME, 3);
}

function sendWeeklyReport() {
  if (!isWebhookConfigured()) return;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  sendWebhook({
    embeds: [
      buildBalanceEmbed(ss),
      buildTopDonorsEmbed(ss, 5)
    ]
  });
}

// ============================================================================
// 4. FANTASY RPG CARD EMBED BUILDERS
// ============================================================================
function baseAuthor() {
  return {
    name: `ORIENTAL GUILD • 12 TAILS (TAILSX)`,
    url: CONFIG.SITE_URL,
    icon_url: ASSETS.CREST
  };
}

function baseFooter(label) {
  return {
    text: `${label || "Oriental Guild Treasury"} • ตรวจสอบข้อมูลทั้งหมดได้ที่หน้าเว็บ`,
    icon_url: ASSETS.CREST
  };
}

function buildTransactionEmbed(ss, values) {
  const [id, dateVal, type, category, member, desc, amountVal, proofUrl, recorder, note] = values;
  const amount = Math.abs(parseNum(amountVal));
  const isExpense = isExpenseType(type);
  const balance = computeCurrentBalance(ss);

  const color = isExpense ? 0xe11d48 : (String(type).trim() === "บริจาค" ? 0xf5b942 : 0x10b981);
  const sign = isExpense ? "-" : "+";
  const actionLabel = isExpense ? "เบิกจ่ายจากคลังกิลด์" : (String(type).trim() === "บริจาค" ? "รับบริจาคเข้าคลังกิลด์" : "บันทึกรายรับเข้าคลังกิลด์");

  const dateText = dateVal instanceof Date
    ? Utilities.formatDate(dateVal, "Asia/Bangkok", "yyyy-MM-dd")
    : String(dateVal || "-");

  const amountBox = isExpense
    ? `\`\`\`diff\n- ${formatNum(amount)} ${CONFIG.CURRENCY}\n\`\`\``
    : `\`\`\`diff\n+ ${formatNum(amount)} ${CONFIG.CURRENCY}\n\`\`\``;

  const embed = {
    author: baseAuthor(),
    title: `✦ ${actionLabel}  |  ${id || "NEW"}`,
    url: CONFIG.SITE_URL,
    description: `${amountBox}**รายละเอียด:** ${String(desc || "-")}\n──────────────────────────`,
    color: color,
    thumbnail: { url: ASSETS.RABBIT_GUNNER },
    fields: [
      { name: "ประเภท / หมวดหมู่", value: `\`${type || "-"}\` • ${category || "-"}`, inline: true },
      { name: "สมาชิก", value: `**${String(member || "-")}**`, inline: true },
      { name: "วันที่", value: `\`${dateText}\``, inline: true },
      { name: "ยอดกองกลางคงเหลือ", value: `**${formatNum(balance)} ${CONFIG.CURRENCY}**`, inline: true },
      { name: "ผู้บันทึก", value: String(recorder || "-"), inline: true },
      { name: "ดูบัญชีออนไลน์", value: `[เปิดเว็บคลังกิลด์](${CONFIG.SITE_URL})`, inline: true }
    ],
    footer: baseFooter("Oriental Treasury Ledger"),
    timestamp: new Date().toISOString()
  };

  if (note) {
    embed.fields.push({ name: "หมายเหตุ", value: String(note), inline: false });
  }
  if (proofUrl) {
    embed.image = { url: toDisplayImageUrl(proofUrl) };
  }

  return embed;
}

function buildItemEmbed(values) {
  const [itemId, itemName, category, qtyVal, holder, status, updatedDate, proofUrl, note] = values;
  const dateText = updatedDate instanceof Date
    ? Utilities.formatDate(updatedDate, "Asia/Bangkok", "yyyy-MM-dd")
    : String(updatedDate || "-");

  const statusText = String(status || "พร้อมใช้").trim();
  const color = statusText === "พร้อมใช้" ? 0x38bdf8 : (statusText === "ยืมอยู่" ? 0xf59e0b : 0xa78bfa);

  const embed = {
    author: baseAuthor(),
    title: `✦ อัปเดตคลังไอเทมกองกลาง  |  ${itemId || "ITEM"}`,
    url: CONFIG.SITE_URL,
    description: `**${String(itemName || "-")}**  × **${formatNum(parseNum(qtyVal))}**\n──────────────────────────`,
    color: color,
    thumbnail: { url: ASSETS.RABBIT_MERCHANT },
    fields: [
      { name: "สถานะ", value: `\`${statusText}\``, inline: true },
      { name: "หมวดหมู่", value: String(category || "-"), inline: true },
      { name: "ผู้ถือครอง", value: `**${String(holder || "-")}**`, inline: true },
      { name: "อัปเดตล่าสุด", value: `\`${dateText}\``, inline: true },
      { name: "คลังออนไลน์", value: `[เปิดดูคลังไอเทม](${CONFIG.SITE_URL})`, inline: true }
    ],
    footer: baseFooter("Oriental Guild Vault"),
    timestamp: new Date().toISOString()
  };

  if (note) {
    embed.fields.push({ name: "หมายเหตุ", value: String(note), inline: false });
  }
  if (proofUrl) {
    embed.image = { url: toDisplayImageUrl(proofUrl) };
  }

  return embed;
}

function buildBalanceEmbed(ss) {
  const txs = readSheetObjects(ss, CONFIG.SHEETS.TRANSACTIONS);
  const items = readSheetObjects(ss, CONFIG.SHEETS.ITEMS);

  let income = 0, expense = 0;
  txs.forEach((tx) => {
    const amt = Math.abs(parseNum(tx.Amount));
    if (isExpenseType(tx.Type)) expense += amt;
    else income += amt;
  });

  const balance = income - expense;
  const recent = txs.slice(-5).reverse().map((tx) => {
    const amt = Math.abs(parseNum(tx.Amount));
    const sign = isExpenseType(tx.Type) ? "-" : "+";
    const d = tx.Date instanceof Date ? Utilities.formatDate(tx.Date, "Asia/Bangkok", "yyyy-MM-dd") : String(tx.Date || "-");
    return `\`${d}\` **${tx.Type}** • ${tx.Description} (**${sign}${formatNum(amt)}**)`;
  }).join("\n") || "ยังไม่มีรายการบันทึก";

  return {
    author: baseAuthor(),
    title: `✦ สรุปสถานะคลังกิลด์ ${CONFIG.GUILD_NAME}`,
    url: CONFIG.SITE_URL,
    description: `\`\`\`fix\nยอดกองกลางคงเหลือ: ${formatNum(balance)} ${CONFIG.CURRENCY}\n\`\`\`──────────────────────────`,
    color: 0xf5b942,
    thumbnail: { url: ASSETS.RABBIT_MERCHANT },
    fields: [
      { name: "รายรับรวม", value: `**+${formatNum(income)} ${CONFIG.CURRENCY}**`, inline: true },
      { name: "รายจ่ายรวม", value: `**-${formatNum(expense)} ${CONFIG.CURRENCY}**`, inline: true },
      { name: "ไอเทมในคลัง", value: `**${items.length}** รายการ`, inline: true },
      { name: "ความเคลื่อนไหวล่าสุด (5 รายการ)", value: recent, inline: false }
    ],
    image: { url: ASSETS.BANNER },
    footer: baseFooter("Oriental Guild Treasury"),
    timestamp: new Date().toISOString()
  };
}

function buildTopDonorsEmbed(ss, limit) {
  const txs = readSheetObjects(ss, CONFIG.SHEETS.TRANSACTIONS);
  const map = {};

  txs.forEach((tx) => {
    const type = String(tx.Type || "").trim();
    if (type !== "บริจาค" && type !== "ค่าบำรุง") return;
    const member = String(tx.Member || "ไม่ระบุ").trim();
    if (!map[member]) map[member] = { member, total: 0, count: 0 };
    map[member].total += Math.abs(parseNum(tx.Amount));
    map[member].count += 1;
  });

  const sorted = Object.values(map).sort((a, b) => b.total - a.total).slice(0, limit || 10);
  const desc = sorted.length
    ? sorted.map((m, idx) => `\`#${String(idx + 1).padStart(2, "0")}\` **${m.member}** — **${formatNum(m.total)} ${CONFIG.CURRENCY}** (${m.count} ครั้ง)`).join("\n")
    : "ยังไม่มีข้อมูลการบริจาค";

  return {
    author: baseAuthor(),
    title: `✦ อันดับผู้สนับสนุนกิลด์ ${CONFIG.GUILD_NAME} (Top ${sorted.length || limit})`,
    url: CONFIG.SITE_URL,
    description: `${desc}\n──────────────────────────\n[ดูอันดับทั้งหมดบนหน้าเว็บ](${CONFIG.SITE_URL})`,
    color: 0xf5b942,
    thumbnail: { url: ASSETS.RABBIT_GUNNER },
    footer: baseFooter("Oriental Hall of Patrons"),
    timestamp: new Date().toISOString()
  };
}

function buildDuesEmbed(ss) {
  const dues = readSheetObjects(ss, CONFIG.SHEETS.DUES);
  if (!dues.length) {
    return {
      author: baseAuthor(),
      title: "✦ สถานะค่าบำรุงรายเดือน",
      description: "ยังไม่มีข้อมูลในแท็บ Dues",
      color: 0xa78bfa,
      thumbnail: { url: ASSETS.RABBIT_MERCHANT }
    };
  }

  const paid = dues.filter((d) => String(d.Status).trim() === "จ่ายแล้ว").length;
  const partial = dues.filter((d) => String(d.Status).trim() === "ค้างบางส่วน").length;
  const unpaid = dues.length - paid - partial;

  const lines = dues.slice(0, 25).map((d) => {
    const status = String(d.Status || "ยังไม่จ่าย").trim();
    const mark = status === "จ่ายแล้ว" ? "[✓]" : (status === "ค้างบางส่วน" ? "[~]" : "[ ]");
    return `\`${mark}\` **${d.Member}** — ${formatNum(parseNum(d.PaidThisMonth))}/${formatNum(parseNum(d.MonthlyTarget))} ${CONFIG.CURRENCY} (${status})`;
  });

  return {
    author: baseAuthor(),
    title: `✦ สถานะค่าบำรุงรายเดือน • ${CONFIG.GUILD_NAME}`,
    url: CONFIG.SITE_URL,
    description: `จ่ายแล้ว **${paid}**  |  ค้างบางส่วน **${partial}**  |  ยังไม่จ่าย **${unpaid}**\n──────────────────────────\n` + lines.join("\n"),
    color: 0xa78bfa,
    thumbnail: { url: ASSETS.RABBIT_MERCHANT },
    footer: baseFooter("Oriental Monthly Dues"),
    timestamp: new Date().toISOString()
  };
}

// ============================================================================
// 5. UTILITIES
// ============================================================================
function readSheetObjects(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0].map((h) => String(h).trim());
  return data.slice(1)
    .filter((row) => row.some((c) => c !== "" && c !== null))
    .map((row) => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i]; });
      return obj;
    });
}

function computeCurrentBalance(ss) {
  const txs = readSheetObjects(ss, CONFIG.SHEETS.TRANSACTIONS);
  return txs.reduce((sum, tx) => {
    const amt = Math.abs(parseNum(tx.Amount));
    return sum + (isExpenseType(tx.Type) ? -amt : amt);
  }, 0);
}

function isDuplicateSend(sig) {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty("LAST_SENT_SIG") === sig) return true;
  props.setProperty("LAST_SENT_SIG", sig);
  return false;
}

function isWebhookConfigured() {
  return Boolean(CONFIG.DISCORD_WEBHOOK_URL && !CONFIG.DISCORD_WEBHOOK_URL.includes("วาง_"));
}

function ensureWebhookConfigured() {
  if (!isWebhookConfigured()) {
    throw new Error("กรุณาใส่ DISCORD_WEBHOOK_URL ในไฟล์ Code.gs ก่อนใช้งาน");
  }
}

function isExpenseType(type) {
  const t = String(type || "").trim().toLowerCase();
  return t === "รายจ่าย" || t === "expense" || t === "ออก" || t === "เบิก";
}

function parseNum(v) {
  if (typeof v === "number") return isFinite(v) ? v : 0;
  const n = parseFloat(String(v || "").replace(/[^0-9.-]/g, ""));
  return isFinite(n) ? n : 0;
}

function formatNum(n) {
  return Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function toDisplayImageUrl(rawUrl) {
  const url = String(rawUrl || "").trim();
  const m1 = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if (m1) return `https://drive.google.com/thumbnail?id=${m1[1]}&sz=w1200`;
  const m2 = url.match(/drive\.google\.com\/(?:open|uc)\?.*[?&]?id=([^&#]+)/i);
  if (m2) return `https://drive.google.com/thumbnail?id=${m2[1]}&sz=w1200`;
  return url;
}

function sendWebhook(payload) {
  const body = Object.assign({
    username: `${CONFIG.GUILD_NAME} Guild Treasury`,
    avatar_url: ASSETS.CREST
  }, payload);

  UrlFetchApp.fetch(CONFIG.DISCORD_WEBHOOK_URL, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });
}
