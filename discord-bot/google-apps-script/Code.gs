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
    DUES: "Dues",
    GXP_REWARDS: "GXP_Rewards",
    LOTTO_ROUNDS: "Lotto_Rounds",
    LOTTO_TICKETS: "Lotto_Tickets"
  }
};

const ASSETS = {
  CREST: CONFIG.ASSETS_BASE + "oriental-crest.jpg",
  RABBIT_GUNNER: CONFIG.ASSETS_BASE + "rabbit-gunner.png",
  RABBIT_MERCHANT: CONFIG.ASSETS_BASE + "rabbit-merchant-hd.jpg"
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
    .addItem("ส่งตารางสรุปคลังไอเทมเข้า Discord", "sendVaultSummaryToDiscord")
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
    const values = sheet.getRange(row, 1, 1, 11).getValues()[0];
    const [, itemName, , qtyVal] = values;
    if (!itemName || qtyVal === "" || qtyVal === null) return;

    const sig = `IT_${row}_${values.join("|")}`;
    if (isDuplicateSend(sig)) return;

    sendWebhook({ embeds: [buildVaultSummaryEmbed(e.source, null, false)] });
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
    sendWebhook({ embeds: [buildVaultSummaryEmbed(ss, null, false)] });
    ss.toast("ส่งตารางสรุปคลังไอเทมเข้า Discord เรียบร้อยแล้ว", CONFIG.GUILD_NAME, 3);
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

function sendVaultSummaryToDiscord() {
  ensureWebhookConfigured();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  sendWebhook({ embeds: [buildVaultSummaryEmbed(ss)] });
  ss.toast("ส่งตารางสรุปคลังไอเทมเข้า Discord เรียบร้อยแล้ว", CONFIG.GUILD_NAME, 3);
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
    icon_url: ASSETS.CREST
  };
}

function baseFooter(label) {
  return {
    text: `${label || "Oriental Guild Treasury"} • 12 Tails (Server Tailsx)`,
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
    description: `${amountBox}**รายละเอียด:** ${String(desc || "-")}\n──────────────────────────`,
    color: color,
    thumbnail: { url: ASSETS.RABBIT_GUNNER },
    fields: [
      { name: "ประเภท / หมวดหมู่", value: `\`${type || "-"}\` • ${category || "-"}`, inline: true },
      { name: "สมาชิก", value: `**${String(member || "-")}**`, inline: true },
      { name: "วันที่", value: `\`${dateText}\``, inline: true },
      { name: "ยอดกองกลางคงเหลือ", value: `**${formatNum(balance)} ${CONFIG.CURRENCY}**`, inline: true },
      { name: "ผู้บันทึก", value: String(recorder || "-"), inline: true }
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

function buildVaultSummaryEmbed(ss, recentUpdates, hasImageAttachment) {
  const rows = readSheetObjects(ss, CONFIG.SHEETS.ITEMS);
  const map = {};

  rows.forEach((r) => {
    const name = String(r.ItemName || "").trim();
    if (!name || name === "-") return;
    const key = name.toLowerCase().replace(/\s+/g, " ");
    if (!map[key]) {
      map[key] = { name, received: 0, sold: 0, borrowed: 0, reserved: 0, buyPrice: 0, sellPrice: 0 };
    }
    const agg = map[key];
    const qty = Math.abs(parseNum(r.Quantity));
    const st = String(r.Status || "พร้อมใช้").trim();
    if (st === "ขายแล้ว" || st === "ขายออก") agg.sold += qty;
    else if (st === "ยืมอยู่") agg.borrowed += qty;
    else if (st === "จองแล้ว") agg.reserved += qty;
    else agg.received += qty;

    const bp = parseNum(r.BuyPrice);
    const sp = parseNum(r.SellPrice);
    if (bp > 0) agg.buyPrice = bp;
    if (sp > 0) agg.sellPrice = sp;
  });

  const list = Object.values(map).map((a) => {
    a.remaining = Math.max(0, a.received - a.sold - a.borrowed - a.reserved);
    return a;
  }).sort((a, b) => (b.remaining > 0 ? 1 : 0) - (a.remaining > 0 ? 1 : 0) || b.remaining - a.remaining);

  const totalRem = list.reduce((s, a) => s + a.remaining, 0);
  const totalSold = list.reduce((s, a) => s + a.sold, 0);
  const currentBalance = computeCurrentBalance(ss);

  let desc = `\`\`\`fix\nเงินสะสมกองกลาง: ${formatNum(currentBalance)} ${CONFIG.CURRENCY}\n\`\`\``;

  if (Array.isArray(recentUpdates) && recentUpdates.length) {
    const updText = recentUpdates.map((u) => {
      const isOut = u.status === "ขายแล้ว" || u.status === "ยืมอยู่" || u.status === "จองแล้ว";
      const donorPart = u.donor ? ` — ผู้บริจาค: **${u.donor}**` : "";
      const salePart = u.convertedMoney > 0 ? ` → แปลงเป็นเงิน **+${formatNum(u.convertedMoney)} ${CONFIG.CURRENCY}**` : "";
      return `${isOut ? "▫" : "▪"} **${u.itemName}** (${isOut ? "-" : "+"}${formatNum(u.quantity)} • ${u.status})${salePart}${donorPart}`;
    }).join("\n");
    desc += `**อัปเดตล่าสุด:**\n${updText}`;
  } else if (!hasImageAttachment) {
    const lines = list.slice(0, 20).map((a, idx) =>
      `\`${String(idx + 1).padStart(2, "0")}\` **${a.name}** — คงเหลือ **${formatNum(a.remaining)}** • ขายแล้ว **${formatNum(a.sold)}**`
    );
    desc += lines.length ? lines.join("\n") : "ยังไม่มีรายการไอเทมในคลัง";
  }

  return {
    author: baseAuthor(),
    title: `✦ คลังไอเทมกองกลางกิลด์ ${CONFIG.GUILD_NAME}`,
    description: desc,
    color: 0xf5b942,
    thumbnail: { url: ASSETS.RABBIT_MERCHANT },
    fields: [
      { name: "รายการสินค้า", value: `**${list.length}** รายการ`, inline: true },
      { name: "คงเหลือรวม", value: `**${formatNum(totalRem)}** ชิ้น`, inline: true },
      { name: "ขายแล้วรวม", value: `**${formatNum(totalSold)}** ชิ้น`, inline: true }
    ],
    footer: baseFooter("Oriental Guild Vault"),
    timestamp: new Date().toISOString()
  };
}

function buildItemEmbed(values) {
  const [itemId, itemName, category, qtyVal, holder, status, updatedDate, proofUrl, note, buyPriceVal, sellPriceVal] = values;
  const dateText = updatedDate instanceof Date
    ? Utilities.formatDate(updatedDate, "Asia/Bangkok", "yyyy-MM-dd")
    : String(updatedDate || "-");

  const statusText = String(status || "พร้อมใช้").trim();
  const color = statusText === "พร้อมใช้" ? 0x38bdf8 : (statusText === "ยืมอยู่" ? 0xf59e0b : 0xa78bfa);
  const buyPrice = parseNum(buyPriceVal);
  const sellPrice = parseNum(sellPriceVal);

  const fields = [
    { name: "สถานะ", value: `\`${statusText}\``, inline: true },
    { name: "หมวดหมู่", value: String(category || "-"), inline: true },
    { name: "ผู้ถือครอง", value: `**${String(holder || "-")}**`, inline: true },
    { name: "อัปเดตล่าสุด", value: `\`${dateText}\``, inline: true }
  ];
  if (buyPrice > 0) fields.push({ name: "ราคารับซื้อ", value: `**${formatNum(buyPrice)} ${CONFIG.CURRENCY}**`, inline: true });
  if (sellPrice > 0) fields.push({ name: "ราคาขาย", value: `**${formatNum(sellPrice)} ${CONFIG.CURRENCY}**`, inline: true });

  const embed = {
    author: baseAuthor(),
    title: `✦ อัปเดตคลังไอเทมกองกลาง  |  ${itemId || "ITEM"}`,
    description: `**${String(itemName || "-")}**  × **${formatNum(parseNum(qtyVal))}**\n──────────────────────────`,
    color: color,
    thumbnail: { url: ASSETS.RABBIT_MERCHANT },
    fields: fields,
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

function buildVaultSummaryEmbed(ss, recentUpdates, hasImageAttachment) {
  const rows = readSheetObjects(ss, CONFIG.SHEETS.ITEMS);
  const map = {};

  rows.forEach((r) => {
    const name = String(r.ItemName || "").trim();
    if (!name || name === "-") return;
    const key = name.toLowerCase().replace(/\s+/g, " ");
    if (!map[key]) {
      map[key] = { name, received: 0, sold: 0, borrowed: 0, reserved: 0, buyPrice: 0, sellPrice: 0 };
    }
    const agg = map[key];
    const qty = Math.abs(parseNum(r.Quantity));
    const st = String(r.Status || "พร้อมใช้").trim();
    if (st === "ขายแล้ว" || st === "ขายออก") agg.sold += qty;
    else if (st === "ยืมอยู่") agg.borrowed += qty;
    else if (st === "จองแล้ว") agg.reserved += qty;
    else agg.received += qty;

    const bp = parseNum(r.BuyPrice);
    const sp = parseNum(r.SellPrice);
    if (bp > 0) agg.buyPrice = bp;
    if (sp > 0) agg.sellPrice = sp;
  });

  const list = Object.values(map).map((a) => {
    a.remaining = Math.max(0, a.received - a.sold - a.borrowed - a.reserved);
    return a;
  }).sort((a, b) => (b.remaining > 0 ? 1 : 0) - (a.remaining > 0 ? 1 : 0) || b.remaining - a.remaining);

  const totalRem = list.reduce((s, a) => s + a.remaining, 0);
  const totalSold = list.reduce((s, a) => s + a.sold, 0);
  const currentBalance = computeCurrentBalance(ss);

  let desc = `\`\`\`fix\nเงินสะสมกองกลาง: ${formatNum(currentBalance)} ${CONFIG.CURRENCY}\n\`\`\``;

  if (Array.isArray(recentUpdates) && recentUpdates.length) {
    const updText = recentUpdates.map((u) => {
      const isOut = u.status === "ขายแล้ว" || u.status === "ยืมอยู่" || u.status === "จองแล้ว";
      const donorPart = u.donor ? ` — ผู้บริจาค: **${u.donor}**` : "";
      const salePart = u.convertedMoney > 0 ? ` → แปลงเป็นเงิน **+${formatNum(u.convertedMoney)} ${CONFIG.CURRENCY}**` : "";
      return `${isOut ? "▫" : "▪"} **${u.itemName}** (${isOut ? "-" : "+"}${formatNum(u.quantity)} • ${u.status})${salePart}${donorPart}`;
    }).join("\n");
    desc += `**อัปเดตล่าสุด:**\n${updText}`;
  } else if (!hasImageAttachment) {
    const lines = list.slice(0, 20).map((a, idx) =>
      `\`${String(idx + 1).padStart(2, "0")}\` **${a.name}** — คงเหลือ **${formatNum(a.remaining)}** • ขายแล้ว **${formatNum(a.sold)}**`
    );
    desc += lines.length ? lines.join("\n") : "ยังไม่มีรายการไอเทมในคลัง";
  }

  return {
    author: baseAuthor(),
    title: `✦ คลังไอเทมกองกลางกิลด์ ${CONFIG.GUILD_NAME}`,
    description: desc,
    color: 0xf5b942,
    thumbnail: { url: ASSETS.RABBIT_MERCHANT },
    fields: [
      { name: "รายการสินค้า", value: `**${list.length}** รายการ`, inline: true },
      { name: "คงเหลือรวม", value: `**${formatNum(totalRem)}** ชิ้น`, inline: true },
      { name: "ขายแล้วรวม", value: `**${formatNum(totalSold)}** ชิ้น`, inline: true }
    ],
    footer: baseFooter("Oriental Guild Vault"),
    timestamp: new Date().toISOString()
  };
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
    description: `\`\`\`fix\nยอดกองกลางคงเหลือ: ${formatNum(balance)} ${CONFIG.CURRENCY}\n\`\`\`──────────────────────────`,
    color: 0xf5b942,
    thumbnail: { url: ASSETS.RABBIT_MERCHANT },
    fields: [
      { name: "รายรับรวม", value: `**+${formatNum(income)} ${CONFIG.CURRENCY}**`, inline: true },
      { name: "รายจ่ายรวม", value: `**-${formatNum(expense)} ${CONFIG.CURRENCY}**`, inline: true },
      { name: "ไอเทมในคลัง", value: `**${items.length}** รายการ`, inline: true },
      { name: "ความเคลื่อนไหวล่าสุด (5 รายการ)", value: recent, inline: false }
    ],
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
    description: desc,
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

function postToDiscordWebhook(fetchOptionsBuilder) {
  const baseUrl = CONFIG.DISCORD_WEBHOOK_URL;
  const candidates = [
    baseUrl,
    baseUrl.replace("https://discord.com/", "https://ptb.discord.com/"),
    baseUrl.replace("https://discord.com/", "https://canary.discord.com/")
  ].filter((u, idx, arr) => u && arr.indexOf(u) === idx);

  let lastCode = 0;
  let lastText = "";
  for (let i = 0; i < candidates.length; i++) {
    if (i > 0) Utilities.sleep(1200 * i);
    const res = UrlFetchApp.fetch(candidates[i], fetchOptionsBuilder());
    lastCode = res.getResponseCode();
    lastText = res.getContentText();
    if (lastCode < 300) return { ok: true, code: lastCode };
    if (lastCode !== 429) break;
  }
  return { ok: false, code: lastCode, error: `Discord HTTP ${lastCode}: ${String(lastText || "").slice(0, 140)}` };
}

function sendWebhook(payload) {
  const body = Object.assign({
    username: `${CONFIG.GUILD_NAME} Guild Treasury`,
    avatar_url: ASSETS.CREST
  }, payload);

  const result = postToDiscordWebhook(() => ({
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  }));
  if (!result.ok) {
    throw new Error(result.error);
  }
  return result;
}

// ============================================================================
// 6. WEB APP ENDPOINT (รับข้อมูลจากหน้า OCR บนเว็บ -> บันทึกลงชีต + ส่ง Discord)
//    วิธีเปิด: Deploy -> New deployment -> Web app -> Execute as: Me -> Access: Anyone
// ============================================================================
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, guild: CONFIG.GUILD_NAME }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    if (data.action === "save_gxp_rewards") {
      const result = handleSaveGxpRewards(data);
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === "add_transaction") {
      const result = handleAddTransaction(data);
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === "add_item") {
      const result = handleAddItemsBatch({
        items: [data],
        sendDiscord: data.sendDiscord,
        vaultTableBase64: data.vaultTableBase64
      });
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === "add_items_batch") {
      const result = handleAddItemsBatch(data);
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === "send_vault_table") {
      const result = handleSendVaultTable(data);
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === "update_item_price") {
      const result = handleUpdateItemPrice(data);
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === "update_item_prices_batch") {
      const result = handleUpdateItemPricesBatch(data);
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === "update_gxp_payout_status") {
      const result = handleUpdateGxpPayoutStatus(data);
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (String(data.action || "").indexOf("lotto_") === 0) {
      const result = handleLottoAction(data);
      return ContentService
        .createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: "Unknown action" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err && err.message ? err.message : err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function handleAddTransaction(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEETS.TRANSACTIONS);
  if (!sheet) throw new Error(`ไม่พบแท็บ ${CONFIG.SHEETS.TRANSACTIONS}`);

  const type = String(data.type || "รายรับ").trim();
  const amount = Math.abs(parseNum(data.amount));
  const category = String(data.category || "ทั่วไป").trim();
  const member = String(data.member || "-").trim();
  const description = String(data.description || "-").trim();
  const recorder = String(data.recorder || "เหรัญญิกกิลด์").trim();
  const note = String(data.note || "").trim();

  if (!amount || amount <= 0) throw new Error("กรุณาระบุจำนวนเงินที่มากกว่า 0");

  const txId = generateNextId(sheet, "TX");
  const today = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd");

  let proofUrl = String(data.proofUrl || "").trim();
  let proofBlob = null;

  if (data.proofBase64) {
    const isJpeg = /^data:image\/jpe?g/i.test(String(data.proofBase64));
    const mimeType = isJpeg ? "image/jpeg" : "image/png";
    const ext = isJpeg ? "jpg" : "png";
    const cleanB64 = String(data.proofBase64).replace(/^data:image\/\w+;base64,/, "");
    proofBlob = Utilities.newBlob(Utilities.base64Decode(cleanB64), mimeType, `${txId}-proof.${ext}`);

    // พยายามเก็บรูปลง Google Drive เพื่อให้หน้าเว็บเปิดดูย้อนหลังได้ตลอด (ถ้ายังไม่ให้สิทธิ์ Drive จะข้ามไปแนบลง Discord แทน)
    try {
      const folderName = "Oriental Guild Proofs";
      const folders = DriveApp.getFoldersByName(folderName);
      const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
      const file = folder.createFile(proofBlob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      proofUrl = `https://drive.google.com/file/d/${file.getId()}/view`;
    } catch (_) {
      // ข้ามถ้ายังไม่ได้เปิดสิทธิ์ DriveApp
    }
  }

  const rowValues = [txId, today, type, category, member, description, amount, proofUrl, recorder, note];
  sheet.appendRow(rowValues);

  // ถ้าเป็นการซื้อไอเทมเติมเข้าคลัง -> เพิ่มสต็อกลงแท็บ Items พร้อมบันทึกราคาซื้อ (BuyPrice) อัตโนมัติ
  let addedItemId = "";
  let bvSummary = null;
  if (data.buyToVault && data.buyToVault.itemName && parseNum(data.buyToVault.quantity) > 0) {
    const itemSheet = ss.getSheetByName(CONFIG.SHEETS.ITEMS);
    if (itemSheet) {
      const bv = data.buyToVault;
      const bvName = String(bv.itemName || "").trim();
      const bvQty = Math.abs(parseNum(bv.quantity));
      const bvCat = String(bv.category || "วัตถุดิบ").trim();
      const bvUnitBuy = Math.abs(parseNum(bv.buyPrice)) || (bvQty > 0 ? Math.round((amount / bvQty) * 100) / 100 : 0);
      const bvSell = Math.abs(parseNum(bv.sellPrice));
      const bvProof = String(bv.proofUrl || proofUrl || "").trim();

      addedItemId = generateNextId(itemSheet, "IT");
      const sellerPart = member && member !== "-" ? ` • ซื้อจาก ${member}` : "";
      const itemNote = `ซื้อเข้าคลัง (${txId}) • จ่าย ${formatNum(amount)} ${CONFIG.CURRENCY} (เฉลี่ย ${formatNum(bvUnitBuy)} ${CONFIG.CURRENCY}/ชิ้น)${sellerPart}`;

      // Donor เว้นว่างไว้เพราะเป็นการรับซื้อด้วยเงินกองกลาง (ไม่ใช่การบริจาคฟรี)
      itemSheet.appendRow([
        addedItemId,
        bvName,
        bvCat,
        bvQty,
        recorder || "เหรัญญิกกิลด์",
        "พร้อมใช้",
        today,
        bvProof,
        itemNote,
        bvUnitBuy || "",
        bvSell || "",
        ""
      ]);

      bvSummary = { itemId: addedItemId, itemName: bvName, quantity: bvQty, unitBuy: bvUnitBuy, proofUrl: bvProof };
    }
  }

  let discordSent = false;
  let discordWarning = "";
  if (data.sendDiscord && isWebhookConfigured()) {
    const embed = buildTransactionEmbed(ss, rowValues);
    if (bvSummary) {
      embed.title = `✦ รับซื้อไอเทมเข้าคลังกิลด์  |  ${txId || "NEW"}`;
      embed.fields.push({
        name: "เพิ่มเข้าคลังไอเทม",
        value: `**${bvSummary.itemName} ×${formatNum(bvSummary.quantity)}** (ทุน ${formatNum(bvSummary.unitBuy)} ${CONFIG.CURRENCY}/ชิ้น • \`${bvSummary.itemId}\`)`,
        inline: false
      });
      if (bvSummary.proofUrl && /^https?:\/\//i.test(bvSummary.proofUrl)) {
        embed.thumbnail = { url: toDisplayImageUrl(bvSummary.proofUrl) };
      }
    }
    const payloadObj = {
      username: `${CONFIG.GUILD_NAME} Guild Treasury`,
      avatar_url: ASSETS.CREST,
      embeds: [embed]
    };

    try {
      if (proofBlob) {
        embed.image = { url: `attachment://${proofBlob.getName()}` };
        const hookRes = postToDiscordWebhook(() => ({
          method: "post",
          payload: {
            payload_json: JSON.stringify(payloadObj),
            "files[0]": proofBlob
          },
          muteHttpExceptions: true
        }));
        if (!hookRes.ok) throw new Error(hookRes.error);
      } else {
        sendWebhook(payloadObj);
      }
      discordSent = true;
    } catch (discordErr) {
      discordWarning = String(discordErr && discordErr.message ? discordErr.message : discordErr);
    }
  }

  return { ok: true, txId, itemId: addedItemId, proofUrl, discordSent, discordWarning };
}

function handleAddItemsBatch(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEETS.ITEMS);
  if (!sheet) throw new Error(`ไม่พบแท็บ ${CONFIG.SHEETS.ITEMS}`);

  const list = Array.isArray(data.items) ? data.items : [];
  if (!list.length) throw new Error("ไม่มีรายการไอเทมที่จะบันทึก");

  const today = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd");
  const savedIds = [];
  const recentUpdates = [];

  list.forEach((it) => {
    const itemName = String(it.itemName || "").trim();
    const quantity = Math.abs(parseNum(it.quantity));
    if (!itemName || !quantity || quantity <= 0) return;

    const category = String(it.category || "อื่นๆ").trim();
    const donor = String(it.donor || "").trim();
    const holder = String(it.holder || "เหรัญญิกกิลด์").trim();
    const buyPrice = Math.abs(parseNum(it.buyPrice));
    const sellPrice = Math.abs(parseNum(it.sellPrice));
    const status = String(it.status || "พร้อมใช้").trim();
    const note = String(it.note || "").trim();
    const itemId = generateNextId(sheet, "IT");

    let proofUrl = String(it.proofUrl || "").trim();
    if (it.proofBase64) {
      proofUrl = saveProofImageSafe(it.proofBase64, `${itemId}-proof`);
    }

    sheet.appendRow([itemId, itemName, category, quantity, holder, status, today, proofUrl, note, buyPrice || "", sellPrice || "", donor]);
    savedIds.push(itemId);

    // ถ้าเป็นการขายออกและเปิดแปลงยอดขายเป็นเงินเข้ากองกลาง -> บันทึกลง Transactions อัตโนมัติพร้อมเครดิตให้ผู้บริจาค
    let convertedMoney = 0;
    const explicitTotal = Math.abs(parseNum(it.totalSaleAmount));
    const computedTotal = explicitTotal > 0 ? explicitTotal : (quantity * sellPrice);
    if ((status === "ขายแล้ว" || status === "ขายออก") && it.autoConvertMoney && computedTotal > 0) {
      convertedMoney = computedTotal;
      const unitAvg = quantity > 0 ? Math.round((convertedMoney / quantity) * 100) / 100 : sellPrice;
      const txSheet = ss.getSheetByName(CONFIG.SHEETS.TRANSACTIONS);
      if (txSheet) {
        const txId = generateNextId(txSheet, "TX");
        const txType = donor ? "บริจาค" : "รายรับ";
        const txMember = donor || "คลังกิลด์";
        const txDesc = `ขายไอเท็ม ${itemName} x${quantity} (แปลงเข้ากองกลาง)`;
        const txNote = `อ้างอิง ${itemId} • เฉลี่ย ${formatNum(unitAvg)} ${CONFIG.CURRENCY}/ชิ้น`;
        txSheet.appendRow([txId, today, txType, "แปลงไอเท็มเป็นเงิน", txMember, txDesc, convertedMoney, proofUrl, holder, txNote]);
      }
    }

    recentUpdates.push({ itemId, itemName, quantity, status, donor, convertedMoney, proofUrl, proofBase64: it.proofBase64 || "" });
  });

  if (!savedIds.length) throw new Error("ไม่มีรายการไอเทมที่ถูกต้อง");

  let discordSent = false;
  if (data.sendDiscord && isWebhookConfigured()) {
    const hasImg = Boolean(data.vaultTableBase64);
    const summaryEmbed = buildVaultSummaryEmbed(ss, recentUpdates, hasImg);
    const multipart = {};
    let fileIdx = 0;

    // ใช้รูปไอเท็มล่าสุดที่เพิ่งอัปเดตมาแสดงที่มุมขวาบน (Thumbnail) แทนรูปกระต่าย
    const latestUpd = recentUpdates[recentUpdates.length - 1];
    if (latestUpd) {
      if (latestUpd.proofUrl && /^https?:\/\//i.test(latestUpd.proofUrl)) {
        summaryEmbed.thumbnail = { url: toDisplayImageUrl(latestUpd.proofUrl) };
      } else if (latestUpd.proofBase64 || (latestUpd.proofUrl && /^data:image\//i.test(latestUpd.proofUrl))) {
        const rawThumb = latestUpd.proofBase64 || latestUpd.proofUrl;
        const isJpeg = /^data:image\/jpe?g/i.test(rawThumb);
        const ext = isJpeg ? "jpg" : "png";
        const cleanB64 = rawThumb.replace(/^data:image\/\w+;base64,/, "");
        const thumbBlob = Utilities.newBlob(Utilities.base64Decode(cleanB64), isJpeg ? "image/jpeg" : "image/png", `latest-item-${today}.${ext}`);
        summaryEmbed.thumbnail = { url: `attachment://${thumbBlob.getName()}` };
        multipart[`files[${fileIdx++}]`] = thumbBlob;
      }
    }

    if (hasImg) {
      const cleanTable = String(data.vaultTableBase64).replace(/^data:image\/\w+;base64,/, "");
      const tableBlob = Utilities.newBlob(Utilities.base64Decode(cleanTable), "image/jpeg", `vault-summary-${today}.jpg`);
      summaryEmbed.image = { url: `attachment://${tableBlob.getName()}` };
      multipart[`files[${fileIdx++}]`] = tableBlob;
    }

    const payloadObj = {
      username: `${CONFIG.GUILD_NAME} Guild Treasury`,
      avatar_url: ASSETS.CREST,
      embeds: [summaryEmbed]
    };

    if (fileIdx > 0) {
      multipart.payload_json = JSON.stringify(payloadObj);
      const hookRes = UrlFetchApp.fetch(CONFIG.DISCORD_WEBHOOK_URL, {
        method: "post",
        payload: multipart,
        muteHttpExceptions: true
      });
      if (hookRes.getResponseCode() >= 300) {
        throw new Error(`Discord HTTP ${hookRes.getResponseCode()}`);
      }
    } else {
      sendWebhook(payloadObj);
    }
    discordSent = true;
  }

  return { ok: true, savedCount: savedIds.length, itemId: savedIds[0], savedIds, discordSent };
}

function handleSendVaultTable(data) {
  if (!isWebhookConfigured()) throw new Error("ยังไม่ได้ตั้งค่า DISCORD_WEBHOOK_URL");
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const today = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd");
  const hasImg = Boolean(data && data.vaultTableBase64);
  const summaryEmbed = buildVaultSummaryEmbed(ss, null, hasImg);

  const payloadObj = {
    username: `${CONFIG.GUILD_NAME} Guild Treasury`,
    avatar_url: ASSETS.CREST,
    embeds: [summaryEmbed]
  };

  if (data && data.vaultTableBase64) {
    const cleanTable = String(data.vaultTableBase64).replace(/^data:image\/\w+;base64,/, "");
    const tableBlob = Utilities.newBlob(Utilities.base64Decode(cleanTable), "image/jpeg", `vault-summary-${today}.jpg`);
    summaryEmbed.image = { url: `attachment://${tableBlob.getName()}` };

    const hookRes = UrlFetchApp.fetch(CONFIG.DISCORD_WEBHOOK_URL, {
      method: "post",
      payload: {
        payload_json: JSON.stringify(payloadObj),
        "files[0]": tableBlob
      },
      muteHttpExceptions: true
    });
    if (hookRes.getResponseCode() >= 300) {
      throw new Error(`Discord HTTP ${hookRes.getResponseCode()}`);
    }
  } else {
    sendWebhook(payloadObj);
  }

  return { ok: true, discordSent: true };
}

function handleUpdateItemPrice(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEETS.ITEMS);
  if (!sheet) throw new Error(`ไม่พบแท็บ ${CONFIG.SHEETS.ITEMS}`);

  const itemId = String(data.itemId || "").trim();
  const buyPrice = Math.abs(parseNum(data.buyPrice));
  const sellPrice = Math.abs(parseNum(data.sellPrice));
  if (!itemId) throw new Error("ไม่พบรหัสไอเทม");

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error("ไม่มีข้อมูลไอเทมในชีต");

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat();
  const idx = ids.findIndex((id) => String(id).trim() === itemId);
  if (idx === -1) throw new Error(`ไม่พบรหัส ${itemId} ในแท็บ Items`);

  const targetRow = idx + 2;
  sheet.getRange(targetRow, 10, 1, 2).setValues([[buyPrice || "", sellPrice || ""]]);

  let finalProofUrl = String(data.proofUrl || "").trim();
  if (data.proofBase64) {
    finalProofUrl = saveProofImageSafe(data.proofBase64, `${itemId}-icon`);
  }

  if (data.proofBase64 || data.proofUrl !== undefined) {
    sheet.getRange(targetRow, 8).setValue(finalProofUrl);
  }
  if (data.donor !== undefined) {
    sheet.getRange(targetRow, 12).setValue(String(data.donor || "").trim());
  }

  return { ok: true, itemId, buyPrice, sellPrice, proofUrl: finalProofUrl };
}

function handleUpdateItemPricesBatch(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEETS.ITEMS);
  if (!sheet) throw new Error(`ไม่พบแท็บ ${CONFIG.SHEETS.ITEMS}`);

  const updates = Array.isArray(data.updates) ? data.updates : [];
  if (!updates.length) throw new Error("ไม่มีรายการราคาที่จะอัปเดต");

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error("ไม่มีข้อมูลไอเทมในชีต");

  const idAndName = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  let updatedCount = 0;

  updates.forEach((u) => {
    const targetId = String(u.itemId || "").trim();
    const targetName = String(u.itemName || "").trim().toLowerCase();
    const buyPrice = Math.abs(parseNum(u.buyPrice));
    const sellPrice = Math.abs(parseNum(u.sellPrice));

    // หาแถวจาก ItemID ก่อน ถ้าไม่เจอหาแถวล่าสุดที่ชื่อไอเทมตรงกัน
    let rowIndex = -1;
    if (targetId) {
      rowIndex = idAndName.findIndex((r) => String(r[0]).trim() === targetId);
    }
    if (rowIndex === -1 && targetName) {
      for (let i = idAndName.length - 1; i >= 0; i--) {
        if (String(idAndName[i][1]).trim().toLowerCase() === targetName) {
          rowIndex = i;
          break;
        }
      }
    }

    if (rowIndex !== -1) {
      sheet.getRange(rowIndex + 2, 10, 1, 2).setValues([[buyPrice || "", sellPrice || ""]]);
      updatedCount++;
    }
  });

  return { ok: true, updatedCount };
}

function saveProofImageSafe(base64DataUrl, baseName) {
  const raw = String(base64DataUrl || "").trim();
  if (!raw) return "";
  try {
    const isJpeg = /^data:image\/jpe?g/i.test(raw);
    const mimeType = isJpeg ? "image/jpeg" : "image/png";
    const ext = isJpeg ? "jpg" : "png";
    const cleanB64 = raw.replace(/^data:image\/\w+;base64,/, "");
    const imgBlob = Utilities.newBlob(Utilities.base64Decode(cleanB64), mimeType, `${baseName}.${ext}`);
    const folderName = "Oriental Guild Proofs";
    const folders = DriveApp.getFoldersByName(folderName);
    const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
    const file = folder.createFile(imgBlob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return `https://drive.google.com/file/d/${file.getId()}/view`;
  } catch (_) {
    // Fallback กรณียังไม่ได้เปิดสิทธิ์ DriveApp: เก็บเป็น Data URL ขนาดเบาลงเซลล์โดยตรงเพื่อให้แสดงผลได้ทันที
    if (raw.length < 48000) return raw;
    return "";
  }
}

function handleSaveGxpRewards(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = Array.isArray(data.rows) ? data.rows : [];
  if (!rows.length) {
    throw new Error("ไม่มีข้อมูลรายการ GXP");
  }

  const now = new Date();
  const roundDate = Utilities.formatDate(now, "Asia/Bangkok", "yyyy-MM-dd");
  const savedAt = Utilities.formatDate(now, "Asia/Bangkok", "yyyy-MM-dd HH:mm:ss");
  const reportTitle = String(data.reportTitle || "ตารางสรุปรางวัล GXP สมาชิก").trim();
  const totalReward = Number(data.totalReward) || 0;
  const maxCount = Number(data.maxCount) || 0;
  const lowCount = Number(data.lowCount) || 0;

  let savedRows = 0;

  // 1. บันทึกรายการทั้งหมดลงแท็บ GXP_Rewards
  if (data.saveToSheet !== false) {
    let sheet = ss.getSheetByName(CONFIG.SHEETS.GXP_REWARDS);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.SHEETS.GXP_REWARDS);
      sheet.appendRow(["RoundDate", "ReportTitle", "Rank", "Member", "GXP", "Reward", "Condition", "Status", "SavedAt"]);
    }

    const valuesToAppend = rows.map((r, idx) => [
      roundDate,
      reportTitle,
      idx + 1,
      String(r.name || "-"),
      Number(r.gxp) || 0,
      Number(r.reward) || 0,
      String(r.condition || "-"),
      "รอจ่าย",
      savedAt
    ]);

    const startRow = sheet.getLastRow() + 1;
    sheet.getRange(startRow, 1, valuesToAppend.length, 9).setValues(valuesToAppend);
    savedRows = valuesToAppend.length;
  }

  // 2. (ตัวเลือกเสริม) บันทึกยอดจ่ายรวมเป็นรายจ่าย 1 บรรทัดในแท็บ Transactions
  let txId = "";
  if (data.recordExpense && totalReward > 0) {
    const txSheet = ss.getSheetByName(CONFIG.SHEETS.TRANSACTIONS);
    if (txSheet) {
      txId = generateNextId(txSheet, "TX");
      txSheet.appendRow([
        txId,
        roundDate,
        "รายจ่าย",
        "รางวัล GXP",
        `สมาชิก ${rows.length} คน`,
        `${reportTitle} (${rows.length} คน)`,
        totalReward,
        "",
        "OCR System",
        `บันทึกอัตโนมัติจากหน้า OCR (${savedAt})`
      ]);
    }
  }

  // 3. ส่งการ์ด PNG เข้า Discord โดยใช้ Webhook ที่ตั้งค่าไว้ใน Code.gs (ไม่ต้องใส่ Webhook บนหน้าเว็บ)
  let discordSent = false;
  if (data.sendDiscord && isWebhookConfigured()) {
    const fileName = `oriental-gxp-rewards-${roundDate}.png`;
    const embed = {
      author: baseAuthor(),
      title: `✦ ${reportTitle}`,
      description: `\`\`\`fix\nยอดจ่ายรางวัลรวม: ${formatNum(totalReward)} ${CONFIG.CURRENCY}\n\`\`\`──────────────────────────`,
      color: 0xf5b942,
      thumbnail: { url: ASSETS.RABBIT_MERCHANT },
      fields: [
        { name: "จำนวนสมาชิก", value: `**${rows.length}** คน`, inline: true },
        { name: "ผ่านเกณฑ์สูงสุด", value: `**${maxCount}** คน`, inline: true },
        { name: "ต่ำกว่าเกณฑ์", value: `**${lowCount}** คน`, inline: true }
      ],
      footer: baseFooter("Oriental Guild Treasury"),
      timestamp: now.toISOString()
    };

    const payloadObj = {
      username: `${CONFIG.GUILD_NAME} Guild Treasury`,
      avatar_url: ASSETS.CREST,
      embeds: [embed]
    };

    if (data.pngBase64) {
      const isJpeg = /^data:image\/jpe?g/i.test(String(data.pngBase64));
      const mimeType = isJpeg ? "image/jpeg" : "image/png";
      const actualFileName = isJpeg ? `oriental-gxp-rewards-${roundDate}.jpg` : fileName;
      const cleanB64 = String(data.pngBase64).replace(/^data:image\/\w+;base64,/, "");
      const imgBlob = Utilities.newBlob(Utilities.base64Decode(cleanB64), mimeType, actualFileName);
      embed.image = { url: `attachment://${actualFileName}` };

      const hookRes = UrlFetchApp.fetch(CONFIG.DISCORD_WEBHOOK_URL, {
        method: "post",
        payload: {
          payload_json: JSON.stringify(payloadObj),
          "files[0]": imgBlob
        },
        muteHttpExceptions: true
      });
      if (hookRes.getResponseCode() >= 300) {
        throw new Error(`Discord HTTP ${hookRes.getResponseCode()}: ${hookRes.getContentText().slice(0, 200)}`);
      }
    } else {
      sendWebhook(payloadObj);
    }
    discordSent = true;
  }

  return { ok: true, savedRows, txId, discordSent };
}

function handleUpdateGxpPayoutStatus(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEETS.GXP_REWARDS);
  if (!sheet) throw new Error(`ไม่พบแท็บ ${CONFIG.SHEETS.GXP_REWARDS}`);

  const updates = Array.isArray(data.updates) ? data.updates : [];
  if (!updates.length) throw new Error("ไม่มีรายการที่จะอัปเดตสถานะ");

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error("ยังไม่มีข้อมูลในแท็บ GXP_Rewards");

  const byMember = {};
  const byRank = {};
  updates.forEach((u) => {
    const rd = String(u.roundDate || "").trim();
    const rt = String(u.reportTitle || "").trim();
    const mem = String(u.member || "").trim().toLowerCase();
    const rk = String(u.rank || "").trim();
    const rawSt = String(u.status || "รอจ่าย").trim();
    let st = "รอจ่าย";
    if (rawSt === "จ่ายแล้ว") st = "จ่ายแล้ว";
    else if (rawSt.indexOf("ตัดสิทธิ์") === 0) st = "ตัดสิทธิ์ (2 ไอดี)";
    if (mem) byMember[`${rd}|${rt}|${mem}`] = st;
    if (rk) byRank[`${rd}|${rt}|#${rk}`] = st;
  });

  const now = new Date();
  const today = Utilities.formatDate(now, "Asia/Bangkok", "yyyy-MM-dd");
  const nowStr = Utilities.formatDate(now, "Asia/Bangkok", "yyyy-MM-dd HH:mm:ss");
  const rows = sheet.getRange(2, 1, lastRow - 1, 9).getValues();
  const outStatusCols = [];
  let updatedCount = 0;
  const newlyPaid = [];
  const roundStats = {};

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const rd = r[0] instanceof Date
      ? Utilities.formatDate(r[0], "Asia/Bangkok", "yyyy-MM-dd")
      : String(r[0] || "").trim();
    const rt = String(r[1] || "").trim();
    const rk = String(r[2] || "").trim();
    const memRaw = String(r[3] || "").trim();
    const mem = memRaw.toLowerCase();
    const rewardVal = Math.abs(parseNum(r[5]));
    const oldStatus = String(r[7] || "รอจ่าย").trim();
    const rKey = `${rd}|${rt}`;

    const kMem = `${rd}|${rt}|${mem}`;
    const kRank = `${rd}|${rt}|#${rk}`;
    const nextStatus = byMember[kMem] !== undefined ? byMember[kMem] : byRank[kRank];

    let finalStatus = oldStatus;
    if (nextStatus !== undefined) {
      finalStatus = nextStatus;
      const stamped = (nextStatus === "จ่ายแล้ว" || nextStatus.indexOf("ตัดสิทธิ์") === 0) ? nowStr : "";
      outStatusCols.push([nextStatus, stamped]);
      updatedCount += 1;

      if (oldStatus !== "จ่ายแล้ว" && nextStatus === "จ่ายแล้ว") {
        newlyPaid.push({
          roundDate: rd,
          reportTitle: rt,
          roundKey: rKey,
          rank: rk,
          member: memRaw,
          reward: rewardVal
        });
      }
    } else {
      outStatusCols.push([r[7], r[8]]);
    }

    if (!roundStats[rKey]) {
      roundStats[rKey] = { total: 0, paid: 0, totalReward: 0, paidReward: 0, title: rt };
    }
    if (finalStatus.indexOf("ตัดสิทธิ์") !== 0) {
      roundStats[rKey].total += 1;
      roundStats[rKey].totalReward += rewardVal;
      if (finalStatus === "จ่ายแล้ว") {
        roundStats[rKey].paid += 1;
        roundStats[rKey].paidReward += rewardVal;
      }
    }
  }

  if (updatedCount > 0) {
    sheet.getRange(2, 8, outStatusCols.length, 2).setValues(outStatusCols);
  }

  // หักเป็นรายจ่ายกองกลางในแท็บ Transactions (เฉพาะรายการที่เปลี่ยนเป็น "จ่ายแล้ว" ใหม่ ป้องกันหักซ้ำ)
  let txId = "";
  let deductedAmount = 0;
  let discordSent = false;

  if (newlyPaid.length > 0) {
    deductedAmount = newlyPaid.reduce((s, item) => s + item.reward, 0);
    const primaryRound = roundStats[newlyPaid[0].roundKey] || { total: newlyPaid.length, paid: newlyPaid.length, title: newlyPaid[0].reportTitle };
    const titleStr = String(primaryRound.title || "");
    const isLottoRound = titleStr.indexOf("ล็อตโต้") === 0;
    const isStaffRound = titleStr.indexOf("เจ้าหน้าที่") !== -1;
    const categoryName = isLottoRound
      ? "จ่ายรางวัลล็อตโต้กิลด์"
      : (isStaffRound ? "เงินเจ้าหน้าที่กิลด์" : "เงินรางวัลบริจาคประจำสัปดาห์");

    // แบบ B: รางวัลล็อตโต้จ่ายจากกระเป๋าแจ็คพอต 70% แยกต่างหาก จึงไม่หักออกจากเงินกองกลางซ้ำ
    if (!isLottoRound && data.recordExpense !== false && deductedAmount > 0) {
      const txSheet = ss.getSheetByName(CONFIG.SHEETS.TRANSACTIONS);
      if (txSheet) {
        txId = generateNextId(txSheet, "TX");
        const memberLabel = newlyPaid.length === 1 ? newlyPaid[0].member : `สมาชิก ${newlyPaid.length} คน`;
        const descLabel = newlyPaid.length === 1
          ? `${categoryName} — ${newlyPaid[0].member}`
          : `${categoryName} (${newlyPaid.length} คน • ${primaryRound.title || "รอบล่าสุด"})`;
        const noteList = newlyPaid.map((p) => `#${p.rank} ${p.member} (${formatNum(p.reward)})`).join(", ");
        const noteTrimmed = noteList.length > 450 ? noteList.slice(0, 447) + "..." : noteList;

        txSheet.appendRow([
          txId,
          today,
          "รายจ่าย",
          categoryName,
          memberLabel,
          descLabel,
          deductedAmount,
          "",
          "เหรัญญิกกิลด์",
          noteTrimmed
        ]);
      }
    }

    if (data.sendDiscord !== false && isWebhookConfigured()) {
      const balance = computeCurrentBalance(ss);
      const maxLines = 18;
      const lines = newlyPaid.slice(0, maxLines).map((p) =>
        `▪ \`#${String(p.rank).padStart(2, "0")}\` **${p.member}** — **${formatNum(p.reward)} ${CONFIG.CURRENCY}**`
      );
      if (newlyPaid.length > maxLines) {
        lines.push(`… และอีก **${newlyPaid.length - maxLines}** คน`);
      }

      const moneyBox = isLottoRound
        ? `\`\`\`fix\nจ่ายจากกระเป๋าแจ็คพอตล็อตโต้: ${formatNum(deductedAmount)} ${CONFIG.CURRENCY}\n\`\`\``
        : `\`\`\`diff\n- ${formatNum(deductedAmount)} ${CONFIG.CURRENCY}\n\`\`\``;

      const embed = {
        author: baseAuthor(),
        title: `✦ ${categoryName}${txId ? "  |  " + txId : ""}`,
        description: `${moneyBox}**จ่ายรางวัลแล้ว (${newlyPaid.length} คน):**\n${lines.join("\n")}\n──────────────────────────`,
        color: isLottoRound ? 0x10b981 : 0xe11d48,
        thumbnail: { url: ASSETS.RABBIT_MERCHANT },
        fields: [
          { name: "หมวดหมู่", value: isLottoRound ? "`แจ็คพอตล็อตโต้` (ไม่หักกองกลาง)" : `\`รายจ่าย\` • ${categoryName}`, inline: true },
          { name: "ความคืบหน้ารอบนี้", value: `**${primaryRound.paid} / ${primaryRound.total}** คน`, inline: true },
          { name: "ยอดกองกลางคงเหลือ", value: `**${formatNum(balance)} ${CONFIG.CURRENCY}**`, inline: true }
        ],
        footer: baseFooter("Oriental Treasury Ledger"),
        timestamp: now.toISOString()
      };

      sendWebhook({ embeds: [embed] });
      discordSent = true;
    }
  }

  return { ok: true, updatedCount, savedAt: nowStr, txId, deductedAmount, discordSent };
}

function generateNextId(sheet, prefix) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return `${prefix}-001`;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat();
  let maxNum = 0;
  ids.forEach((id) => {
    const m = String(id).match(/(\d+)$/);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  });
  return `${prefix}-${String(maxNum + 1).padStart(3, "0")}`;
}

// ============================================================================
// 7. GUILD LOTTO SYSTEM (สำหรับ Discord Bot /lotto)
// ============================================================================
function handleLottoAction(data) {
  const action = String(data.action || "");
  if (action === "lotto_open") return handleLottoOpen(data);
  if (action === "lotto_buy") return handleLottoBuy(data);
  if (action === "lotto_confirm") return handleLottoConfirm(data);
  if (action === "lotto_cancel") return handleLottoCancel(data);
  if (action === "lotto_board") return handleLottoBoard(data);
  if (action === "lotto_my") return handleLottoMy(data);
  if (action === "lotto_close") return handleLottoClose(data);
  if (action === "lotto_draw") return handleLottoDraw(data);
  throw new Error(`Unknown lotto action: ${action}`);
}

function getOrCreateLottoSheets(ss) {
  let rounds = ss.getSheetByName(CONFIG.SHEETS.LOTTO_ROUNDS);
  if (!rounds) {
    rounds = ss.insertSheet(CONFIG.SHEETS.LOTTO_ROUNDS);
    rounds.appendRow(["RoundID", "Title", "Digits", "TicketPrice", "BaseJackpot", "JackpotPct", "AllowDuplicate", "Status", "WinningNumber", "TotalSold", "TotalPool", "CreatedAt", "DrawnAt"]);
  }
  let tickets = ss.getSheetByName(CONFIG.SHEETS.LOTTO_TICKETS);
  if (!tickets) {
    tickets = ss.insertSheet(CONFIG.SHEETS.LOTTO_TICKETS);
    tickets.appendRow(["TicketID", "RoundID", "DiscordUserID", "MemberName", "Number", "Qty", "TotalCost", "Status", "ConfirmedBy", "CreatedAt", "ConfirmedAt"]);
  }
  return { rounds, tickets };
}

function rowToLottoRound(r, rowNum) {
  const digits = parseInt(r[2], 10) === 3 ? 3 : 2;
  return {
    rowNum: rowNum,
    roundId: String(r[0] || "").trim(),
    title: String(r[1] || "").trim(),
    digits: digits,
    ticketPrice: Math.abs(parseNum(r[3])),
    baseJackpot: Math.abs(parseNum(r[4])),
    jackpotPct: parseNum(r[5]),
    allowDuplicate: String(r[6]).toLowerCase() !== "false" && r[6] !== false,
    status: String(r[7] || "เปิดรับแทง").trim(),
    winningNumber: String(r[8] || "").trim(),
    totalSold: Math.abs(parseNum(r[9])),
    totalPool: Math.abs(parseNum(r[10])),
    createdAt: String(r[11] || "").trim(),
    drawnAt: String(r[12] || "").trim()
  };
}

function getLatestLottoRound(roundsSheet, onlyActive) {
  const lastRow = roundsSheet.getLastRow();
  if (lastRow < 2) return null;
  const rows = roundsSheet.getRange(2, 1, lastRow - 1, 13).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    if (!rows[i][0]) continue;
    const obj = rowToLottoRound(rows[i], i + 2);
    if (!onlyActive || obj.status === "เปิดรับแทง" || obj.status === "ปิดรับแทง") {
      return obj;
    }
  }
  return null;
}

function getLottoTicketsForRound(ticketsSheet, roundId) {
  const lastRow = ticketsSheet.getLastRow();
  if (lastRow < 2) return [];
  const rows = ticketsSheet.getRange(2, 1, lastRow - 1, 11).getValues();
  const list = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (String(r[1] || "").trim() !== roundId) continue;
    list.push({
      rowNum: i + 2,
      ticketId: String(r[0] || "").trim(),
      roundId: roundId,
      discordUserId: String(r[2] || "").trim(),
      memberName: String(r[3] || "").trim(),
      number: String(r[4] || "").trim(),
      qty: Math.max(1, Math.round(parseNum(r[5]))),
      totalCost: Math.abs(parseNum(r[6])),
      status: String(r[7] || "รอยืนยัน").trim(),
      confirmedBy: String(r[8] || "").trim(),
      createdAt: String(r[9] || "").trim(),
      confirmedAt: String(r[10] || "").trim()
    });
  }
  return list;
}

function padLottoNumber(raw, digits) {
  const clean = String(raw ?? "").replace(/\D/g, "");
  if (!clean) return "";
  if (clean.length > digits) return "";
  return clean.padStart(digits, "0");
}

function recalcLottoRoundTotals(roundsSheet, ticketsSheet, round) {
  const list = getLottoTicketsForRound(ticketsSheet, round.roundId);
  let totalSold = 0;
  let confirmedRevenue = 0;
  list.forEach((t) => {
    if (t.status === "ยืนยันแล้ว") {
      totalSold += t.qty;
      confirmedRevenue += t.totalCost;
    }
  });
  const totalPool = round.baseJackpot + Math.round((confirmedRevenue * round.jackpotPct) / 100);
  roundsSheet.getRange(round.rowNum, 10, 1, 2).setValues([[totalSold, totalPool]]);
  round.totalSold = totalSold;
  round.totalPool = totalPool;
  return { totalSold, totalPool, confirmedRevenue, tickets: list };
}

function handleLottoOpen(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { rounds, tickets } = getOrCreateLottoSheets(ss);

  const existing = getLatestLottoRound(rounds, true);
  if (existing) {
    throw new Error(`มีรอบ "${existing.title}" (${existing.roundId}) เปิดค้างอยู่ กรุณาออกรางวัลด้วย /lotto draw ก่อนเปิดรอบใหม่`);
  }

  // ตรวจสอบรอบล่าสุดที่ออกรางวัลแล้ว — ถ้าไม่มีผู้ถูกรางวัล ให้ทบยอดแจ็คพอต (totalPool) อัตโนมัติ!
  let rolloverAmount = 0;
  let rolloverFrom = "";
  const prevRound = getLatestLottoRound(rounds, false);
  if (prevRound && prevRound.status === "ออกรางวัลแล้ว" && prevRound.totalPool > 0) {
    const prevTickets = getLottoTicketsForRound(tickets, prevRound.roundId);
    const prevWinNum = String(prevRound.winningNumber || "").replace(/^'/, "").padStart(prevRound.digits, "0");
    const hasWinner = prevTickets.some((t) =>
      t.status === "ยืนยันแล้ว" &&
      String(t.number || "").replace(/^'/, "").padStart(prevRound.digits, "0") === prevWinNum
    );
    if (!hasWinner) {
      rolloverAmount = prevRound.totalPool;
      rolloverFrom = prevRound.roundId;
    }
  }

  const nowStr = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd HH:mm:ss");
  const roundId = generateNextId(rounds, "LT");
  const title = String(data.title || `ล็อตโต้กิลด์ ${CONFIG.GUILD_NAME} รอบ ${roundId}`).trim();
  const digits = parseInt(data.digits, 10) === 3 ? 3 : 2;
  const ticketPrice = Math.max(1, Math.abs(parseNum(data.ticketPrice || 100000)));
  const manualBaseJackpot = Math.max(0, Math.abs(parseNum(data.baseJackpot || 0)));
  const baseJackpot = manualBaseJackpot + rolloverAmount;
  const jackpotPct = data.jackpotPct !== undefined ? Math.min(100, Math.max(0, parseNum(data.jackpotPct))) : 70;
  const allowDuplicate = data.allowDuplicate !== false;

  rounds.appendRow([
    roundId,
    title,
    digits,
    ticketPrice,
    baseJackpot,
    jackpotPct,
    allowDuplicate ? "true" : "false",
    "เปิดรับแทง",
    "",
    0,
    baseJackpot,
    nowStr,
    ""
  ]);

  return {
    ok: true,
    rolloverAmount,
    rolloverFrom,
    round: {
      roundId,
      title,
      digits,
      ticketPrice,
      baseJackpot,
      jackpotPct,
      allowDuplicate,
      status: "เปิดรับแทง",
      totalSold: 0,
      totalPool: baseJackpot
    }
  };
}

function handleLottoBuy(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { rounds, tickets } = getOrCreateLottoSheets(ss);
  const round = getLatestLottoRound(rounds, true);
  if (!round) throw new Error("ยังไม่มีรอบล็อตโต้ที่เปิดอยู่ในขณะนี้");
  if (round.status !== "เปิดรับแทง") throw new Error(`รอบ "${round.title}" ปิดรับแทงแล้ว`);

  const discordUserId = String(data.discordUserId || "").trim();
  const memberName = String(data.memberName || "สมาชิก").trim();
  const qty = Math.max(1, Math.min(20, Math.round(parseNum(data.qty || 1))));
  const existingTickets = getLottoTicketsForRound(tickets, round.roundId).filter((t) => t.status !== "ยกเลิก");
  const maxVal = round.digits === 3 ? 1000 : 100;

  // เลขที่ผู้ซื้อคนนี้ถืออยู่แล้วในรอบนี้ (ห้าม 1 คนซื้อเลขซ้ำตัวเองเด็ดขาด)
  const myTakenSet = {};
  const allTakenSet = {};
  existingTickets.forEach((t) => {
    const num = String(t.number || "").padStart(round.digits, "0");
    allTakenSet[num] = t.memberName;
    if (discordUserId && t.discordUserId === discordUserId) {
      myTakenSet[num] = true;
    } else if (!discordUserId && t.memberName === memberName) {
      myTakenSet[num] = true;
    }
  });

  const rawNum = String(data.number || "").trim().toLowerCase();
  const isRandom = !rawNum || rawNum === "random" || rawNum === "สุ่ม";
  const chosenNumbers = [];

  if (isRandom) {
    const pool = [];
    for (let n = 0; n < maxVal; n++) {
      const s = String(n).padStart(round.digits, "0");
      if (myTakenSet[s]) continue;
      if (!round.allowDuplicate && allTakenSet[s]) continue;
      pool.push(s);
    }
    if (pool.length < qty) {
      throw new Error(
        pool.length === 0
          ? "ไม่มีเลขว่างที่ยังไม่ซ้ำกับเลขของคุณเหลืออยู่ในรอบนี้แล้วครับ"
          : `เหลือเลขที่ไม่ซ้ำกับของคุณแค่ ${pool.length} เลขครับ (คุณขอสุ่ม ${qty} ใบ)`
      );
    }
    // Fisher-Yates shuffle เพื่อสุ่มเลขไม่ซ้ำกันตามจำนวนใบ
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    for (let k = 0; k < qty; k++) {
      chosenNumbers.push(pool[k]);
    }
    chosenNumbers.sort();
  } else {
    if (qty > 1) {
      throw new Error("1 คนไม่สามารถซื้อเลขเดิมซ้ำตัวเองได้ครับ (ระบุเลขเองซื้อได้เลขละ 1 ใบ — ถ้าอยากสุ่มหลายเลขไม่ซ้ำ ให้เว้นช่อง number ว่างแล้วใส่ qty แทน)");
    }
    const chosen = padLottoNumber(rawNum, round.digits);
    if (!chosen) throw new Error(`กรุณาระบุเลข ${round.digits} หลักให้ถูกต้อง (เช่น ${"0".repeat(round.digits)} ถึง ${"9".repeat(round.digits)})`);

    if (myTakenSet[chosen]) {
      throw new Error(`คุณจองเลข **${chosen}** ในรอบนี้ไปแล้วครับ (1 คนไม่สามารถซื้อเลขซ้ำตัวเองได้)`);
    }
    if (!round.allowDuplicate && allTakenSet[chosen]) {
      throw new Error(`เลข **${chosen}** ถูกจองไปแล้วโดย **${allTakenSet[chosen]}** (รอบนี้ไม่อนุญาตซื้อเลขซ้ำ)`);
    }
    chosenNumbers.push(chosen);
  }

  const nowStr = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd HH:mm:ss");
  const lastRow = tickets.getLastRow();
  let maxIdNum = 0;
  if (lastRow >= 2) {
    const ids = tickets.getRange(2, 1, lastRow - 1, 1).getValues().flat();
    ids.forEach((id) => {
      const m = String(id).match(/(\d+)$/);
      if (m) maxIdNum = Math.max(maxIdNum, parseInt(m[1], 10));
    });
  }

  const createdIds = [];
  const rowsToAppend = chosenNumbers.map((num, idx) => {
    const tid = `TK-${String(maxIdNum + 1 + idx).padStart(3, "0")}`;
    createdIds.push(tid);
    return [
      tid,
      round.roundId,
      discordUserId,
      memberName,
      "'" + num,
      1,
      round.ticketPrice,
      "รอยืนยัน",
      "",
      nowStr,
      ""
    ];
  });

  tickets.getRange(tickets.getLastRow() + 1, 1, rowsToAppend.length, 11).setValues(rowsToAppend);

  const ticketRef = createdIds.length > 1
    ? `${createdIds[0]}~${createdIds[createdIds.length - 1]}`
    : createdIds[0];
  const totalCost = round.ticketPrice * chosenNumbers.length;

  return {
    ok: true,
    round,
    ticket: {
      ticketId: ticketRef,
      ticketIds: createdIds,
      roundId: round.roundId,
      discordUserId,
      memberName,
      number: chosenNumbers.join(", "),
      numbers: chosenNumbers,
      qty: chosenNumbers.length,
      totalCost,
      status: "รอยืนยัน"
    }
  };
}

function expandTicketIdRef(ref) {
  const s = String(ref || "").trim();
  if (!s) return [];
  if (s.indexOf("~") !== -1) {
    const parts = s.split("~");
    const m1 = String(parts[0]).match(/^([A-Za-z-]+)(\d+)$/);
    const m2 = String(parts[1]).match(/^([A-Za-z-]+)(\d+)$/);
    if (m1 && m2 && m1[1] === m2[1]) {
      const start = parseInt(m1[2], 10);
      const end = parseInt(m2[2], 10);
      const padLen = Math.max(m1[2].length, 3);
      const out = [];
      for (let n = start; n <= end && out.length < 50; n++) {
        out.push(`${m1[1]}${String(n).padStart(padLen, "0")}`);
      }
      return out;
    }
  }
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

function handleLottoConfirm(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { rounds, tickets } = getOrCreateLottoSheets(ss);
  const ticketRef = String(data.ticketId || "").trim();
  const targetIds = expandTicketIdRef(ticketRef);
  const confirmedBy = String(data.confirmedBy || "เหรัญญิกกิลด์").trim();
  if (!targetIds.length) throw new Error("ไม่พบรหัสโพย (TicketID)");

  const lastRow = tickets.getLastRow();
  if (lastRow < 2) throw new Error("ไม่พบข้อมูลโพย");
  const rows = tickets.getRange(2, 1, lastRow - 1, 11).getValues();

  const targetSet = {};
  targetIds.forEach((id) => { targetSet[id] = true; });

  const matched = [];
  for (let i = 0; i < rows.length; i++) {
    const tid = String(rows[i][0] || "").trim();
    if (targetSet[tid]) matched.push({ idx: i, row: rows[i] });
  }
  if (!matched.length) throw new Error(`ไม่พบโพย ${ticketRef}`);

  const pending = matched.filter((m) => String(m.row[7] || "").trim() === "รอยืนยัน");
  if (!pending.length) {
    const firstSt = String(matched[0].row[7] || "").trim();
    if (firstSt === "ยืนยันแล้ว") throw new Error(`โพย ${ticketRef} ยืนยันรับเงินไปแล้ว`);
    throw new Error(`โพย ${ticketRef} ถูกยกเลิกไปแล้ว`);
  }

  const now = new Date();
  const today = Utilities.formatDate(now, "Asia/Bangkok", "yyyy-MM-dd");
  const nowStr = Utilities.formatDate(now, "Asia/Bangkok", "yyyy-MM-dd HH:mm:ss");

  let totalQty = 0;
  let totalCost = 0;
  const nums = [];
  pending.forEach((m) => {
    tickets.getRange(m.idx + 2, 8, 1, 4).setValues([["ยืนยันแล้ว", confirmedBy, m.row[9], nowStr]]);
    totalQty += Math.max(1, Math.round(parseNum(m.row[5])));
    totalCost += Math.abs(parseNum(m.row[6]));
    nums.push(String(m.row[4] || "").trim());
  });

  const first = pending[0].row;
  const roundId = String(first[1] || "").trim();
  const discordUserId = String(first[2] || "").trim();
  const memberName = String(first[3] || "").trim();
  const numberDisplay = nums.join(", ");

  // หาข้อมูลรอบ + อัปเดตยอดรวม
  const rLast = rounds.getLastRow();
  let round = null;
  if (rLast >= 2) {
    const rRows = rounds.getRange(2, 1, rLast - 1, 13).getValues();
    for (let i = rRows.length - 1; i >= 0; i--) {
      if (String(rRows[i][0] || "").trim() === roundId) {
        round = rowToLottoRound(rRows[i], i + 2);
        break;
      }
    }
  }

  let totals = { totalSold: totalQty, totalPool: totalCost };
  if (round) {
    totals = recalcLottoRoundTotals(rounds, tickets, round);
  }

  // แบบ B: บันทึกเข้าคลังกิลด์ (Transactions) เฉพาะส่วนแบ่งกิลด์ (เช่น 30%) ทันที — อีก 70% แยกเป็นกระเป๋าแจ็คพอต
  let txId = "";
  const jackpotPct = round ? round.jackpotPct : 70;
  const guildPct = Math.max(0, 100 - jackpotPct);
  const guildCut = Math.max(0, totalCost - Math.round((totalCost * jackpotPct) / 100));
  const isTestMode = data.testMode === true;
  if (!isTestMode && guildCut > 0) {
    const txSheet = ss.getSheetByName(CONFIG.SHEETS.TRANSACTIONS);
    if (txSheet) {
      txId = generateNextId(txSheet, "TX");
      const desc = `ส่วนแบ่งล็อตโต้ ${guildPct}% — เลข ${numberDisplay} (${totalQty} ใบ • ${round ? round.title : roundId})`;
      txSheet.appendRow([
        txId,
        today,
        "รายรับ",
        "ส่วนแบ่งล็อตโต้กิลด์",
        memberName,
        desc,
        guildCut,
        "",
        confirmedBy,
        `อ้างอิงโพย ${ticketRef} • ยอดซื้อรวม ${formatNum(totalCost)} ${CONFIG.CURRENCY} (แจ็คพอต ${jackpotPct}%)`
      ]);
    }
  }

  return {
    ok: true,
    txId,
    guildCut,
    guildPct,
    round,
    totalSold: totals.totalSold,
    totalPool: totals.totalPool,
    ticket: { ticketId: ticketRef, roundId, discordUserId, memberName, number: numberDisplay, qty: totalQty, totalCost, status: "ยืนยันแล้ว", confirmedBy }
  };
}

function handleLottoCancel(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { tickets } = getOrCreateLottoSheets(ss);
  const ticketRef = String(data.ticketId || "").trim();
  const targetIds = expandTicketIdRef(ticketRef);
  const cancelledBy = String(data.cancelledBy || "เหรัญญิกกิลด์").trim();
  if (!targetIds.length) throw new Error("ไม่พบรหัสโพย (TicketID)");

  const lastRow = tickets.getLastRow();
  if (lastRow < 2) throw new Error("ไม่พบข้อมูลโพย");
  const rows = tickets.getRange(2, 1, lastRow - 1, 11).getValues();

  const targetSet = {};
  targetIds.forEach((id) => { targetSet[id] = true; });

  const matched = [];
  for (let i = 0; i < rows.length; i++) {
    const tid = String(rows[i][0] || "").trim();
    if (targetSet[tid]) matched.push({ idx: i, row: rows[i] });
  }
  if (!matched.length) throw new Error(`ไม่พบโพย ${ticketRef}`);

  const pending = matched.filter((m) => String(m.row[7] || "").trim() === "รอยืนยัน");
  if (!pending.length) {
    const firstSt = String(matched[0].row[7] || "").trim();
    if (firstSt === "ยืนยันแล้ว") throw new Error(`โพย ${ticketRef} ยืนยันรับเงินไปแล้ว ไม่สามารถยกเลิกได้`);
    throw new Error(`โพย ${ticketRef} ถูกยกเลิกไปแล้ว`);
  }

  const nowStr = Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd HH:mm:ss");
  let totalQty = 0;
  const nums = [];
  pending.forEach((m) => {
    tickets.getRange(m.idx + 2, 8, 1, 4).setValues([["ยกเลิก", cancelledBy, m.row[9], nowStr]]);
    totalQty += Math.max(1, Math.round(parseNum(m.row[5])));
    nums.push(String(m.row[4] || "").trim());
  });

  return {
    ok: true,
    ticket: {
      ticketId: ticketRef,
      memberName: String(pending[0].row[3] || "").trim(),
      number: nums.join(", "),
      qty: totalQty,
      status: "ยกเลิก"
    }
  };
}

function handleLottoBoard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { rounds, tickets } = getOrCreateLottoSheets(ss);
  const round = getLatestLottoRound(rounds, false);
  if (!round) return { ok: true, round: null, taken: [] };

  const list = getLottoTicketsForRound(tickets, round.roundId).filter((t) => t.status !== "ยกเลิก");
  const confirmedCount = list.filter((t) => t.status === "ยืนยันแล้ว").reduce((s, t) => s + t.qty, 0);
  const pendingCount = list.filter((t) => t.status === "รอยืนยัน").reduce((s, t) => s + t.qty, 0);

  return {
    ok: true,
    round,
    confirmedCount,
    pendingCount,
    tickets: list.map((t) => ({
      ticketId: t.ticketId,
      memberName: t.memberName,
      number: t.number,
      qty: t.qty,
      status: t.status
    }))
  };
}

function handleLottoMy(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { rounds, tickets } = getOrCreateLottoSheets(ss);
  const round = getLatestLottoRound(rounds, false);
  if (!round) return { ok: true, round: null, tickets: [] };

  const userId = String(data.discordUserId || "").trim();
  const list = getLottoTicketsForRound(tickets, round.roundId)
    .filter((t) => t.discordUserId === userId && t.status !== "ยกเลิก");

  return { ok: true, round, tickets: list };
}

function handleLottoClose() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { rounds } = getOrCreateLottoSheets(ss);
  const round = getLatestLottoRound(rounds, true);
  if (!round) throw new Error("ไม่พบรอบล็อตโต้ที่เปิดอยู่");
  rounds.getRange(round.rowNum, 8).setValue("ปิดรับแทง");
  round.status = "ปิดรับแทง";
  return { ok: true, round };
}

function handleLottoDraw(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { rounds, tickets } = getOrCreateLottoSheets(ss);
  const round = getLatestLottoRound(rounds, true);
  if (!round) throw new Error("ไม่พบรอบล็อตโต้ที่เปิดอยู่เพื่อออกรางวัล");

  const totals = recalcLottoRoundTotals(rounds, tickets, round);
  const maxVal = round.digits === 3 ? 1000 : 100;

  let winningNumber = "";
  if (data.winningNumber !== undefined && String(data.winningNumber).trim() !== "") {
    winningNumber = padLottoNumber(data.winningNumber, round.digits);
    if (!winningNumber) throw new Error(`เลขที่ออกต้องเป็นตัวเลข ${round.digits} หลัก`);
  } else {
    winningNumber = String(Math.floor(Math.random() * maxVal)).padStart(round.digits, "0");
  }

  const confirmed = totals.tickets.filter((t) => t.status === "ยืนยันแล้ว");
  const winningTickets = confirmed.filter((t) => t.number === winningNumber);
  const totalWinQty = winningTickets.reduce((s, t) => s + t.qty, 0);

  // รวมยอดตามผู้โชคดีแต่ละคน (เผื่อซื้อหลายโพยเลขเดียวกัน)
  const winnerMap = {};
  winningTickets.forEach((t) => {
    const k = t.discordUserId || t.memberName;
    if (!winnerMap[k]) {
      winnerMap[k] = { discordUserId: t.discordUserId, memberName: t.memberName, qty: 0, reward: 0 };
    }
    winnerMap[k].qty += t.qty;
  });

  const winners = Object.values(winnerMap).map((w) => {
    w.reward = totalWinQty > 0 ? Math.round((totals.totalPool * w.qty) / totalWinQty) : 0;
    return w;
  });

  const now = new Date();
  const today = Utilities.formatDate(now, "Asia/Bangkok", "yyyy-MM-dd");
  const nowStr = Utilities.formatDate(now, "Asia/Bangkok", "yyyy-MM-dd HH:mm:ss");

  // อัปเดตสถานะรอบเป็น "ออกรางวัลแล้ว" + บันทึกเลขที่ออก (นำหน้า ' กันตัดเลข 0)
  rounds.getRange(round.rowNum, 8, 1, 2).setValues([["ออกรางวัลแล้ว", "'" + winningNumber]]);
  rounds.getRange(round.rowNum, 13).setValue(nowStr);

  // โอนรายชื่อผู้ถูกรางวัลเข้าแท็บ GXP_Rewards เพื่อให้ขึ้นใน "เช็คลิสต์แจกเงิน" บนเว็บทันที (ข้ามถ้าเป็นโหมดทดสอบ)
  if (winners.length > 0 && data.testMode !== true) {
    let rewardSheet = ss.getSheetByName(CONFIG.SHEETS.GXP_REWARDS);
    if (!rewardSheet) {
      rewardSheet = ss.insertSheet(CONFIG.SHEETS.GXP_REWARDS);
      rewardSheet.appendRow(["RoundDate", "ReportTitle", "Rank", "Member", "GXP", "Reward", "Condition", "Status", "SavedAt"]);
    }
    const reportTitle = `ล็อตโต้ ${round.title} (เลขออก ${winningNumber})`;
    const rowsToAdd = winners.map((w, idx) => [
      today,
      reportTitle,
      idx + 1,
      w.memberName,
      w.qty,
      w.reward,
      `ถูกเลข ${winningNumber} (${w.qty} ใบ)`,
      "รอจ่าย",
      ""
    ]);
    rewardSheet.getRange(rewardSheet.getLastRow() + 1, 1, rowsToAdd.length, 9).setValues(rowsToAdd);
  }

  return {
    ok: true,
    round: Object.assign({}, round, { status: "ออกรางวัลแล้ว", winningNumber }),
    winningNumber,
    totalSold: totals.totalSold,
    totalPool: totals.totalPool,
    winners
  };
}
