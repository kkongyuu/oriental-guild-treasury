(function () {
  "use strict";

  const CFG = window.GUILD_CONFIG || {
    guildName: "กิลด์ Oriental",
    guildSubtitle: "12 Tails Online • Server Tailsx",
    treasurerName: "เหรัญญิกกิลด์",
    currencyUnit: "Jill",
    currencySymbol: "J",
    googleSheetId: "",
    sheets: { transactions: "Transactions", items: "Items", dues: "Dues" },
    auditRules: []
  };

  // ข้อมูลตัวอย่าง (ใช้แสดงผลเมื่อยังไม่ได้ใส่ googleSheetId)
  const DEMO_DATA = {
    transactions: [
      { ID: "TX-001", Date: "2026-11-01", Type: "รายรับ", Category: "ยอดยกมา", Member: "คลังกิลด์", Description: "ยอดเงินกองกลางยกมาเริ่มต้น", Amount: 1200000, ProofURL: "", Recorder: "เหรัญญิก", Note: "ตรวจนับยอดต้นงวดเรียบร้อย" },
      { ID: "TX-002", Date: "2026-11-12", Type: "บริจาค", Category: "แบ่งของบอส", Member: "หมาป่าสายฟ้า", Description: "แบ่งรายได้ขายของดรอปบอสกิลด์", Amount: 350000, ProofURL: "https://placehold.co/900x520/1e293b/f5b942?text=Trade+Proof+TX-002+%28350%2C000+Jill%29", Recorder: "เหรัญญิก", Note: "แบ่งเข้ากองกลาง 30%" },
      { ID: "TX-003", Date: "2026-11-20", Type: "รายจ่าย", Category: "กิจกรรมกิลด์", Member: "กวิ้นนักประดิษฐ์", Description: "ซื้อโพชั่นและยาบัฟแจกสมาชิกวอร์", Amount: 150000, ProofURL: "https://placehold.co/900x520/1e293b/f43f5e?text=Expense+Proof+TX-003+%28150%2C000+Jill%29", Recorder: "เหรัญญิก", Note: "อนุมัติโดยหัวหน้ากิลด์" },
      { ID: "TX-004", Date: "2026-12-03", Type: "บริจาค", Category: "บริจาคทั่วไป", Member: "หมาป่าสายฟ้า", Description: "บริจาคสมทบทุนกิลด์หลังลงดันบอส", Amount: 250000, ProofURL: "https://placehold.co/900x520/1e293b/f5b942?text=Trade+Proof+TX-004+%28250%2C000+Jill%29", Recorder: "เหรัญญิก", Note: "เทรดที่เมืองแสง" },
      { ID: "TX-005", Date: "2026-12-05", Type: "ค่าบำรุง", Category: "ค่าบำรุงรายเดือน", Member: "แมวเงา", Description: "ค่าบำรุงกิลด์ประจำเดือน ธ.ค.", Amount: 50000, ProofURL: "https://placehold.co/900x520/1e293b/22c55e?text=Guild+Dues+TX-005+%2850%2C000+Jill%29", Recorder: "เหรัญญิก", Note: "จ่ายครบเดือน ธ.ค." },
      { ID: "TX-006", Date: "2026-12-07", Type: "ค่าบำรุง", Category: "ค่าบำรุงรายเดือน", Member: "แกะน้อยใจดี", Description: "ค่าบำรุงกิลด์ประจำเดือน ธ.ค.", Amount: 50000, ProofURL: "https://placehold.co/900x520/1e293b/22c55e?text=Guild+Dues+TX-006+%2850%2C000+Jill%29", Recorder: "เหรัญญิก", Note: "จ่ายครบเดือน ธ.ค." },
      { ID: "TX-007", Date: "2026-12-10", Type: "รายจ่าย", Category: "กิจกรรมกิลด์", Member: "กวิ้นนักประดิษฐ์", Description: "ซื้อยาบัฟและโพชั่นแจกสมาชิกก่อนวอร์กิลด์", Amount: 180000, ProofURL: "https://placehold.co/900x520/1e293b/f43f5e?text=Expense+Proof+TX-007+%28180%2C000+Jill%29", Recorder: "เหรัญญิก", Note: "อนุมัติโดยหัวหน้ากิลด์" },
      { ID: "TX-008", Date: "2026-12-14", Type: "บริจาค", Category: "แบ่งของบอส", Member: "ไบซันเหล็ก", Description: "แบ่งเงินจากการขายของดรอปบอสกิลด์", Amount: 420000, ProofURL: "https://placehold.co/900x520/1e293b/f5b942?text=Boss+Loot+TX-008+%28420%2C000+Jill%29", Recorder: "เหรัญญิก", Note: "แบ่งเข้ากองกลาง 30%" },
      { ID: "TX-009", Date: "2026-12-18", Type: "รายจ่าย", Category: "อัปเกรดกิลด์", Member: "คลังกิลด์", Description: "ค่าใช้จ่ายอัปเกรดสิทธิ์และสวัสดิการกิลด์", Amount: 300000, ProofURL: "https://placehold.co/900x520/1e293b/f43f5e?text=Guild+Upgrade+TX-009+%28300%2C000+Jill%29", Recorder: "เหรัญญิก", Note: "มีภาพยืนยันในดิสคอร์ด" }
    ],
    items: [
      { ItemID: "IT-001", ItemName: "หินตีบวกขั้นสูง", Category: "วัตถุดิบ", Quantity: 45, Holder: "เหรัญญิก", Status: "พร้อมใช้", UpdatedDate: "2026-12-18", ProofURL: "https://placehold.co/900x520/1e293b/38bdf8?text=Guild+Vault+IT-001", Note: "เก็บไว้แจกตอนกิจกรรมตีบวก" },
      { ItemID: "IT-002", ItemName: "ยาเพิ่มพลังโจมตีกิลด์วอร์", Category: "ยา/บัฟ", Quantity: 120, Holder: "กวิ้นนักประดิษฐ์", Status: "พร้อมใช้", UpdatedDate: "2026-12-15", ProofURL: "https://placehold.co/900x520/1e293b/38bdf8?text=Guild+Vault+IT-002", Note: "เตรียมไว้สำหรับวอร์วันเสาร์" },
      { ItemID: "IT-003", ItemName: "ชิ้นส่วนบอสหายาก", Category: "แรร์/บอส", Quantity: 8, Holder: "เหรัญญิก", Status: "จองแล้ว", UpdatedDate: "2026-12-16", ProofURL: "https://placehold.co/900x520/1e293b/38bdf8?text=Guild+Vault+IT-003", Note: "รอครบ 10 ชิ้นเพื่อคราฟต์ของกองกลาง" },
      { ItemID: "IT-004", ItemName: "แหวนกิลด์ +7", Category: "อุปกรณ์", Quantity: 2, Holder: "ไบซันเหล็ก", Status: "ยืมอยู่", UpdatedDate: "2026-12-17", ProofURL: "", Note: "ยืมใช้ลงดันบอส กำหนดคืน 25 ธ.ค." }
    ],
    dues: [
      { Member: "หมาป่าสายฟ้า", Role: "หัวหน้ากิลด์", MonthlyTarget: 50000, PaidThisMonth: 50000, Status: "จ่ายแล้ว", LastPaidDate: "2026-12-03", Note: "บริจาคเพิ่ม 250,000 Jill" },
      { Member: "ไบซันเหล็ก", Role: "รองหัวหน้า", MonthlyTarget: 50000, PaidThisMonth: 50000, Status: "จ่ายแล้ว", LastPaidDate: "2026-12-14", Note: "แบ่งของบอสเข้าคลัง" },
      { Member: "แมวเงา", Role: "สมาชิก", MonthlyTarget: 50000, PaidThisMonth: 50000, Status: "จ่ายแล้ว", LastPaidDate: "2026-12-05", Note: "ครบตามกำหนด" },
      { Member: "แกะน้อยใจดี", Role: "สมาชิก", MonthlyTarget: 50000, PaidThisMonth: 50000, Status: "จ่ายแล้ว", LastPaidDate: "2026-12-07", Note: "ครบตามกำหนด" },
      { Member: "กวิ้นนักประดิษฐ์", Role: "สมาชิก", MonthlyTarget: 50000, PaidThisMonth: 25000, Status: "ค้างบางส่วน", LastPaidDate: "2026-12-10", Note: "ค้างอีก 25,000 Jill" },
      { Member: "กระต่ายสายลม", Role: "สมาชิก", MonthlyTarget: 50000, PaidThisMonth: 0, Status: "ยังไม่จ่าย", LastPaidDate: "", Note: "แจ้งขอเลื่อนเป็นปลายเดือน" }
    ]
  };

  // สัญลักษณ์ 12 เผ่าสัตว์ในเกม 12 หาง (ตรวจจับจากชื่อตัวละครอัตโนมัติ)
  const TAIL_ICONS = [
    { keys: ["หมาป่า", "wolf"], icon: "🐺" },
    { keys: ["ไบซัน", "กระทิง", "bison"], icon: "🐂" },
    { keys: ["แพนด้า", "panda"], icon: "🐼" },
    { keys: ["เพนกวิน", "กวิ้น", "penguin"], icon: "🐧" },
    { keys: ["แมว", "cat"], icon: "🐱" },
    { keys: ["กระต่าย", "rabbit"], icon: "🐰" },
    { keys: ["ลิง", "monkey"], icon: "🐵" },
    { keys: ["แกะ", "sheep"], icon: "🐑" },
    { keys: ["วาฬ", "whale"], icon: "🐳" },
    { keys: ["ค้างคาว", "bat"], icon: "🦇" },
    { keys: ["ตุ่น", "mole"], icon: "🐹" },
    { keys: ["กิ้งก่า", "chameleon"], icon: "🦎" }
  ];

  let state = {
    transactions: [],
    items: [],
    dues: [],
    filteredTransactions: [],
    isLive: false,
    lastSync: null
  };

  let monthlyChartInstance = null;
  let categoryChartInstance = null;

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMemberWithTailIcon(name) {
    const raw = String(name || "-");
    const lower = raw.toLowerCase();
    const match = TAIL_ICONS.find((t) => t.keys.some((k) => lower.includes(k)));
    return match ? `${match.icon} ${escapeHtml(raw)}` : escapeHtml(raw);
  }

  function parseNumber(val) {
    if (typeof val === "number") return Number.isFinite(val) ? val : 0;
    const cleaned = String(val ?? "").replace(/[^0-9.-]/g, "");
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : 0;
  }

  function formatMoney(num, showSign = false) {
    const absStr = Math.abs(num).toLocaleString("th-TH", { maximumFractionDigits: 2 });
    const unit = CFG.currencyUnit ? ` ${CFG.currencyUnit}` : "";
    if (showSign) {
      if (num > 0) return `+${absStr}${unit}`;
      if (num < 0) return `-${absStr}${unit}`;
    } else if (num < 0) {
      return `-${absStr}${unit}`;
    }
    return `${absStr}${unit}`;
  }

  function isExpenseType(type) {
    const t = String(type || "").trim().toLowerCase();
    return t === "รายจ่าย" || t === "expense" || t === "ออก" || t === "เบิก";
  }

  function normalizeType(type) {
    const t = String(type || "").trim();
    if (!t) return "รายรับ";
    const lower = t.toLowerCase();
    if (lower === "income" || t === "เข้า") return "รายรับ";
    if (lower === "expense" || t === "ออก" || t === "เบิก") return "รายจ่าย";
    if (lower === "donate" || lower === "donation") return "บริจาค";
    if (lower === "dues" || t === "ค่าบำรุงกิลด์") return "ค่าบำรุง";
    return t;
  }

  function getTypeBadgeClass(type) {
    const t = normalizeType(type);
    if (t === "รายจ่าย") return "badge-expense";
    if (t === "บริจาค") return "badge-donate";
    if (t === "ค่าบำรุง") return "badge-dues";
    return "badge-income";
  }

  function getStatusBadgeClass(status) {
    const s = String(status || "").trim();
    if (s === "พร้อมใช้" || s === "จ่ายแล้ว") return "badge-ready";
    if (s === "ยืมอยู่" || s === "ค้างบางส่วน") return "badge-borrowed";
    if (s === "จองแล้ว") return "badge-reserved";
    return "badge-unpaid";
  }

  function toDisplayImageUrl(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url) return "";
    const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
    if (driveFileMatch) {
      return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1600`;
    }
    const driveIdMatch = url.match(/drive\.google\.com\/(?:open|uc)\?.*[?&]?id=([^&#]+)/i);
    if (driveIdMatch) {
      return `https://drive.google.com/thumbnail?id=${driveIdMatch[1]}&sz=w1600`;
    }
    return url;
  }

  function spawnHeroParticles() {
    const container = $("heroParticles");
    if (!container) return;
    container.innerHTML = "";
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement("span");
      dot.className = "ember";
      const size = 3 + Math.random() * 5;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.animationDuration = `${6 + Math.random() * 9}s`;
      dot.style.animationDelay = `${Math.random() * 6}s`;
      container.appendChild(dot);
    }
  }

  // RFC-4180 CSV Parser
  function parseCSV(csvText) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < csvText.length; i++) {
      const ch = csvText[i];
      const next = csvText[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(field.trim());
          field = "";
        } else if (ch === "\r" && next === "\n") {
          row.push(field.trim());
          rows.push(row);
          row = [];
          field = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          row.push(field.trim());
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field.trim());
      rows.push(row);
    }

    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.replace(/^\uFEFF/, "").trim());
    return rows
      .slice(1)
      .filter((r) => r.some((cell) => cell !== ""))
      .map((r) => {
        const obj = {};
        headers.forEach((h, idx) => {
          obj[h] = r[idx] !== undefined ? r[idx] : "";
        });
        return obj;
      });
  }

  async function fetchSheetTab(sheetId, tabName) {
    const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`ไม่สามารถดึงแท็บ "${tabName}" ได้ (HTTP ${res.status})`);
    }
    const text = await res.text();
    if (text.trim().startsWith("<!DOCTYPE html") || text.trim().startsWith("<html")) {
      throw new Error(`แท็บ "${tabName}" ยังไม่ได้เปิดแชร์แบบ "ทุกคนที่มีลิงก์ดูได้" (Anyone with the link - Viewer)`);
    }
    return parseCSV(text);
  }

  function mapTransactionRows(rows) {
    const mapped = rows.map((r, idx) => {
      const type = normalizeType(r.Type || r["ประเภท"]);
      const rawAmount = parseNumber(r.Amount ?? r["จำนวนเงิน"]);
      const signedAmount = isExpenseType(type) ? -Math.abs(rawAmount) : Math.abs(rawAmount);
      return {
        ID: r.ID || r["รหัส"] || `TX-${String(idx + 1).padStart(3, "0")}`,
        Date: String(r.Date || r["วันที่"] || "").trim(),
        Type: type,
        Category: String(r.Category || r["หมวดหมู่"] || "ทั่วไป").trim(),
        Member: String(r.Member || r["สมาชิก"] || "-").trim(),
        Description: String(r.Description || r["รายละเอียด"] || "-").trim(),
        Amount: Math.abs(rawAmount),
        SignedAmount: signedAmount,
        ProofURL: String(r.ProofURL || r["หลักฐาน"] || "").trim(),
        Recorder: String(r.Recorder || r["ผู้บันทึก"] || CFG.treasurerName).trim(),
        Note: String(r.Note || r["หมายเหตุ"] || "").trim(),
        _origIndex: idx
      };
    });

    mapped.sort((a, b) => {
      if (a.Date !== b.Date) return a.Date.localeCompare(b.Date);
      return a._origIndex - b._origIndex;
    });

    let running = 0;
    mapped.forEach((tx) => {
      running += tx.SignedAmount;
      tx.RunningBalance = running;
    });

    return mapped;
  }

  function mapItemRows(rows) {
    return rows.map((r, idx) => ({
      ItemID: r.ItemID || r["รหัส"] || `IT-${String(idx + 1).padStart(3, "0")}`,
      ItemName: String(r.ItemName || r["ชื่อไอเทม"] || "-").trim(),
      Category: String(r.Category || r["หมวดหมู่"] || "อื่นๆ").trim(),
      Quantity: parseNumber(r.Quantity ?? r["จำนวน"]),
      Holder: String(r.Holder || r["ผู้ถือครอง"] || CFG.treasurerName).trim(),
      Status: String(r.Status || r["สถานะ"] || "พร้อมใช้").trim(),
      UpdatedDate: String(r.UpdatedDate || r["อัปเดตล่าสุด"] || "-").trim(),
      ProofURL: String(r.ProofURL || r["หลักฐาน"] || "").trim(),
      Note: String(r.Note || r["หมายเหตุ"] || "").trim()
    }));
  }

  function mapDuesRows(rows) {
    return rows.map((r) => ({
      Member: String(r.Member || r["ชื่อสมาชิก"] || "-").trim(),
      Role: String(r.Role || r["ตำแหน่ง"] || "สมาชิก").trim(),
      MonthlyTarget: parseNumber(r.MonthlyTarget ?? r["เป้าหมาย"]),
      PaidThisMonth: parseNumber(r.PaidThisMonth ?? r["จ่ายแล้ว"]),
      Status: String(r.Status || r["สถานะ"] || "ยังไม่จ่าย").trim(),
      LastPaidDate: String(r.LastPaidDate || r["วันที่จ่ายล่าสุด"] || "-").trim(),
      Note: String(r.Note || r["หมายเหตุ"] || "").trim()
    }));
  }

  // ---------- Load Data ----------
  async function loadAllData() {
    const sheetId = String(CFG.googleSheetId || "").trim();
    const statusBadge = $("syncStatusBadge");
    const statusText = $("syncStatusText");
    const banner = $("infoBanner");
    const openSheetBtn = $("btnOpenSheet");

    if (!sheetId) {
      state.transactions = mapTransactionRows(DEMO_DATA.transactions);
      state.items = mapItemRows(DEMO_DATA.items);
      state.dues = mapDuesRows(DEMO_DATA.dues);
      state.isLive = false;
      state.lastSync = new Date();

      statusBadge.className = "status-badge status-demo";
      statusText.textContent = "โหมดข้อมูลตัวอย่าง (Demo Mode)";
      banner.className = "banner banner-amber";
      banner.style.display = "flex";
      openSheetBtn.style.display = "none";

      renderAll();
      return;
    }

    statusBadge.className = "status-badge status-demo";
    statusText.textContent = "กำลังซิงก์จาก Google Sheets...";
    openSheetBtn.href = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/edit`;
    openSheetBtn.style.display = "inline-flex";

    try {
      const txRows = await fetchSheetTab(sheetId, CFG.sheets?.transactions || "Transactions");

      let itemRows = [];
      let duesRows = [];
      try { itemRows = await fetchSheetTab(sheetId, CFG.sheets?.items || "Items"); } catch (_) { itemRows = []; }
      try { duesRows = await fetchSheetTab(sheetId, CFG.sheets?.dues || "Dues"); } catch (_) { duesRows = []; }

      state.transactions = mapTransactionRows(txRows);
      state.items = mapItemRows(itemRows);
      state.dues = mapDuesRows(duesRows);
      state.isLive = true;
      state.lastSync = new Date();

      const timeStr = state.lastSync.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
      statusBadge.className = "status-badge status-live";
      statusText.textContent = `ซิงก์ Google Sheets แล้ว (${timeStr})`;
      banner.style.display = "none";

      renderAll();
    } catch (err) {
      console.error(err);
      statusBadge.className = "status-badge status-error";
      statusText.textContent = "เชื่อมต่อ Google Sheets ไม่สำเร็จ";
      banner.className = "banner banner-error";
      $("bannerTitle").textContent = "ไม่สามารถดึงข้อมูลจาก Google Sheets ได้";
      $("bannerMessage").textContent = `${err.message} — ระบบแสดงข้อมูลตัวอย่างชั่วคราว`;
      banner.style.display = "flex";

      state.transactions = mapTransactionRows(DEMO_DATA.transactions);
      state.items = mapItemRows(DEMO_DATA.items);
      state.dues = mapDuesRows(DEMO_DATA.dues);
      state.isLive = false;
      renderAll();
    }
  }

  // ---------- Render Functions ----------
  function renderHeaderAndAudit() {
    $("guildName").textContent = CFG.guildName || "กิลด์ Oriental";
    $("guildSubtitle").textContent = CFG.guildSubtitle || "12 Tails Online • Server Tailsx";
    $("treasurerName").textContent = CFG.treasurerName || "เหรัญญิกกิลด์";
    document.title = `${CFG.guildName || "กิลด์ Oriental"} | 12 Tails - Server Tailsx`;

    const rulesEl = $("auditRulesList");
    const rules = Array.isArray(CFG.auditRules) && CFG.auditRules.length
      ? CFG.auditRules
      : ["บันทึกรายรับ-รายจ่ายทุกครั้งพร้อมหลักฐานรูปภาพในเกม"];
    rulesEl.innerHTML = rules.map((r) => `<li>${escapeHtml(r)}</li>`).join("");
  }

  function renderAll() {
    populateDynamicFilters();
    renderDashboard();
    renderLedger();
    renderVault();
    renderLeaderboard();
    renderDues();
  }

  function populateDynamicFilters() {
    const categories = [...new Set(state.transactions.map((t) => t.Category).filter(Boolean))].sort();
    const months = [...new Set(state.transactions.map((t) => t.Date.slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))].sort().reverse();
    const itemCats = [...new Set(state.items.map((i) => i.Category).filter(Boolean))].sort();

    const catSel = $("ledgerCategoryFilter");
    const prevCat = catSel.value;
    catSel.innerHTML = `<option value="">หมวดหมู่: ทั้งหมด</option>` + categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    catSel.value = prevCat;

    const monthSel = $("ledgerMonthFilter");
    const prevMonth = monthSel.value;
    monthSel.innerHTML = `<option value="">เดือน: ทั้งหมด</option>` + months.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("");
    monthSel.value = prevMonth;

    const vaultCatSel = $("vaultCategoryFilter");
    const prevVaultCat = vaultCatSel.value;
    vaultCatSel.innerHTML = `<option value="">หมวดหมู่: ทั้งหมด</option>` + itemCats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    vaultCatSel.value = prevVaultCat;
  }

  function renderDashboard() {
    const txs = state.transactions;
    let totalIncome = 0;
    let incomeCount = 0;
    let totalExpense = 0;
    let expenseCount = 0;

    txs.forEach((tx) => {
      if (tx.SignedAmount >= 0) {
        totalIncome += tx.SignedAmount;
        incomeCount++;
      } else {
        totalExpense += Math.abs(tx.SignedAmount);
        expenseCount++;
      }
    });

    const balance = totalIncome - totalExpense;
    const latestDate = txs.length ? txs[txs.length - 1].Date : "-";
    const totalItemQty = state.items.reduce((sum, i) => sum + i.Quantity, 0);

    const balanceText = formatMoney(balance);
    $("kpiBalance").textContent = balanceText;
    $("kpiBalanceSub").textContent = `รายการล่าสุดเมื่อ: ${latestDate}`;
    if ($("heroBalance")) $("heroBalance").textContent = balanceText;
    if ($("heroBalanceSub")) $("heroBalanceSub").textContent = `รายการล่าสุดเมื่อ: ${latestDate}`;

    $("kpiIncome").textContent = formatMoney(totalIncome);
    $("kpiIncomeSub").textContent = `${incomeCount} รายการ (รายรับ/บริจาค/ค่าบำรุง)`;
    $("kpiExpense").textContent = formatMoney(totalExpense);
    $("kpiExpenseSub").textContent = `${expenseCount} รายการ`;
    $("kpiItems").textContent = `${state.items.length} รายการ`;
    $("kpiItemsSub").textContent = `รวมทั้งหมด ${totalItemQty.toLocaleString("th-TH")} ชิ้น`;

    const recent = [...txs].reverse().slice(0, 5);
    const recentBody = $("recentTxBody");
    if (!recent.length) {
      recentBody.innerHTML = `<tr><td colspan="5" class="empty-cell">ยังไม่มีรายการบันทึก</td></tr>`;
    } else {
      recentBody.innerHTML = recent.map((tx) => `
        <tr>
          <td class="num">${escapeHtml(tx.Date)}</td>
          <td><span class="badge ${getTypeBadgeClass(tx.Type)}">${escapeHtml(tx.Type)}</span></td>
          <td>
            ${escapeHtml(tx.Description)}
            <span class="sub-note">${formatMemberWithTailIcon(tx.Member)} • ${escapeHtml(tx.Category)}</span>
          </td>
          <td class="text-right num ${tx.SignedAmount >= 0 ? "amt-plus" : "amt-minus"}">
            ${formatMoney(tx.SignedAmount, true)}
          </td>
          <td class="text-center">${renderProofButton(tx.ProofURL, `${tx.ID}: ${tx.Description}`, `${tx.Date} • ${tx.Member} • ${formatMoney(tx.SignedAmount, true)}`)}</td>
        </tr>
      `).join("");
    }

    const donors = computeLeaderboard().slice(0, 5);
    const topDonorsEl = $("topDonorsList");
    if (!donors.length) {
      topDonorsEl.innerHTML = `<div class="empty-cell">ยังไม่มีข้อมูลการบริจาคหรือค่าบำรุง</div>`;
    } else {
      topDonorsEl.innerHTML = donors.map((d, idx) => `
        <div class="donor-mini-item">
          <div class="donor-mini-left">
            <span class="rank-circle ${idx < 3 ? `rank-${idx + 1}` : ""}">${idx + 1}</span>
            <div>
              <strong>${formatMemberWithTailIcon(d.member)}</strong>
              <span class="sub-note">${d.count} ครั้ง • ล่าสุด ${escapeHtml(d.lastDate)}</span>
            </div>
          </div>
          <strong class="num" style="color: var(--gold-bright);">${formatMoney(d.total)}</strong>
        </div>
      `).join("");
    }

    renderCharts(txs);
  }

  function renderCharts(txs) {
    if (typeof Chart === "undefined") return;

    const monthMap = new Map();
    txs.forEach((tx) => {
      const m = /^\d{4}-\d{2}/.test(tx.Date) ? tx.Date.slice(0, 7) : "ไม่ระบุ";
      if (!monthMap.has(m)) monthMap.set(m, { income: 0, expense: 0 });
      const entry = monthMap.get(m);
      if (tx.SignedAmount >= 0) entry.income += tx.SignedAmount;
      else entry.expense += Math.abs(tx.SignedAmount);
    });

    const months = [...monthMap.keys()].sort();
    const incomeSeries = months.map((m) => monthMap.get(m).income);
    const expenseSeries = months.map((m) => monthMap.get(m).expense);

    if (monthlyChartInstance) monthlyChartInstance.destroy();
    monthlyChartInstance = new Chart($("monthlyChart"), {
      type: "bar",
      data: {
        labels: months,
        datasets: [
          {
            label: "รายรับรวม",
            data: incomeSeries,
            backgroundColor: "rgba(34, 197, 94, 0.82)",
            borderRadius: 7
          },
          {
            label: "รายจ่ายรวม",
            data: expenseSeries,
            backgroundColor: "rgba(244, 63, 94, 0.82)",
            borderRadius: 7
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: "#e2e8f0", font: { family: "Prompt" } } }
        },
        scales: {
          x: { ticks: { color: "#9aa9c4", font: { family: "Prompt" } }, grid: { color: "rgba(245,185,66,0.07)" } },
          y: { ticks: { color: "#9aa9c4", font: { family: "Prompt" } }, grid: { color: "rgba(245,185,66,0.1)" } }
        }
      }
    });

    const catMap = new Map();
    txs.forEach((tx) => {
      const key = tx.Category || "ทั่วไป";
      catMap.set(key, (catMap.get(key) || 0) + tx.Amount);
    });
    const catLabels = [...catMap.keys()];
    const catValues = catLabels.map((k) => catMap.get(k));
    const palette = ["#f5b942", "#22c55e", "#38bdf8", "#f43f5e", "#a78bfa", "#fb923c", "#2dd4bf", "#e879f9"];

    if (categoryChartInstance) categoryChartInstance.destroy();
    categoryChartInstance = new Chart($("categoryChart"), {
      type: "doughnut",
      data: {
        labels: catLabels,
        datasets: [
          {
            data: catValues,
            backgroundColor: catLabels.map((_, i) => palette[i % palette.length]),
            borderColor: "#10182b",
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { color: "#e2e8f0", font: { family: "Prompt", size: 12 }, boxWidth: 12 } }
        }
      }
    });
  }

  function renderProofButton(url, title, meta) {
    if (!url) return `<span style="color: var(--text-muted);">-</span>`;
    return `<button class="btn-proof" data-proof-url="${escapeHtml(url)}" data-proof-title="${escapeHtml(title)}" data-proof-meta="${escapeHtml(meta)}">🖼️ ดูรูป</button>`;
  }

  function renderLedger() {
    const q = ($("ledgerSearch").value || "").trim().toLowerCase();
    const typeFilter = $("ledgerTypeFilter").value;
    const catFilter = $("ledgerCategoryFilter").value;
    const monthFilter = $("ledgerMonthFilter").value;

    const filtered = state.transactions.filter((tx) => {
      if (typeFilter && tx.Type !== typeFilter) return false;
      if (catFilter && tx.Category !== catFilter) return false;
      if (monthFilter && !tx.Date.startsWith(monthFilter)) return false;
      if (q) {
        const hay = `${tx.ID} ${tx.Date} ${tx.Type} ${tx.Category} ${tx.Member} ${tx.Description} ${tx.Recorder} ${tx.Note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const displayRows = [...filtered].reverse();
    state.filteredTransactions = displayRows;

    let fIncome = 0;
    let fExpense = 0;
    filtered.forEach((tx) => {
      if (tx.SignedAmount >= 0) fIncome += tx.SignedAmount;
      else fExpense += Math.abs(tx.SignedAmount);
    });

    $("ledgerFilterSummary").innerHTML = `
      <span>แสดง <strong>${filtered.length}</strong> รายการ</span>
      <span>รายรับช่วงนี้: <strong class="amt-plus">${formatMoney(fIncome, true)}</strong></span>
      <span>รายจ่ายช่วงนี้: <strong class="amt-minus">${formatMoney(-fExpense, true)}</strong></span>
      <span>สุทธิช่วงนี้: <strong>${formatMoney(fIncome - fExpense, true)}</strong></span>
    `;

    const tbody = $("ledgerTableBody");
    if (!displayRows.length) {
      tbody.innerHTML = `<tr><td colspan="10" class="empty-cell">ไม่พบรายการที่ตรงกับเงื่อนไขการค้นหา</td></tr>`;
      return;
    }

    tbody.innerHTML = displayRows.map((tx) => `
      <tr>
        <td class="num"><code>${escapeHtml(tx.ID)}</code></td>
        <td class="num">${escapeHtml(tx.Date)}</td>
        <td><span class="badge ${getTypeBadgeClass(tx.Type)}">${escapeHtml(tx.Type)}</span></td>
        <td>${escapeHtml(tx.Category)}</td>
        <td><strong>${formatMemberWithTailIcon(tx.Member)}</strong></td>
        <td>
          ${escapeHtml(tx.Description)}
          ${tx.Note ? `<span class="sub-note">หมายเหตุ: ${escapeHtml(tx.Note)}</span>` : ""}
        </td>
        <td class="text-right num ${tx.SignedAmount >= 0 ? "amt-plus" : "amt-minus"}">
          ${formatMoney(tx.SignedAmount, true)}
        </td>
        <td class="text-right num">${formatMoney(tx.RunningBalance)}</td>
        <td class="text-center">${renderProofButton(tx.ProofURL, `${tx.ID}: ${tx.Description}`, `${tx.Date} • ${tx.Member} • ${formatMoney(tx.SignedAmount, true)}`)}</td>
        <td>${escapeHtml(tx.Recorder)}</td>
      </tr>
    `).join("");
  }

  function renderVault() {
    // อัปเดตตัวเลขสรุปบน Vault Spotlight
    if ($("vaultTotalCount")) $("vaultTotalCount").textContent = state.items.length;
    if ($("vaultReadyCount")) $("vaultReadyCount").textContent = state.items.filter((i) => i.Status === "พร้อมใช้").length;
    if ($("vaultBorrowedCount")) $("vaultBorrowedCount").textContent = state.items.filter((i) => i.Status === "ยืมอยู่").length;
    if ($("vaultReservedCount")) $("vaultReservedCount").textContent = state.items.filter((i) => i.Status === "จองแล้ว").length;

    const q = ($("vaultSearch").value || "").trim().toLowerCase();
    const catFilter = $("vaultCategoryFilter").value;
    const statusFilter = $("vaultStatusFilter").value;

    const filtered = state.items.filter((item) => {
      if (catFilter && item.Category !== catFilter) return false;
      if (statusFilter && item.Status !== statusFilter) return false;
      if (q) {
        const hay = `${item.ItemID} ${item.ItemName} ${item.Category} ${item.Holder} ${item.Status} ${item.Note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = $("vaultTableBody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="empty-cell">ไม่พบไอเทมในคลังกองกลาง</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((item) => `
      <tr>
        <td class="num"><code>${escapeHtml(item.ItemID)}</code></td>
        <td><strong>${escapeHtml(item.ItemName)}</strong></td>
        <td>${escapeHtml(item.Category)}</td>
        <td class="text-right num"><strong>${item.Quantity.toLocaleString("th-TH")}</strong></td>
        <td>${formatMemberWithTailIcon(item.Holder)}</td>
        <td class="text-center"><span class="badge ${getStatusBadgeClass(item.Status)}">${escapeHtml(item.Status)}</span></td>
        <td class="num">${escapeHtml(item.UpdatedDate)}</td>
        <td class="text-center">${renderProofButton(item.ProofURL, `${item.ItemID}: ${item.ItemName}`, `จำนวน ${item.Quantity} • ผู้ถือครอง: ${item.Holder}`)}</td>
        <td>${escapeHtml(item.Note || "-")}</td>
      </tr>
    `).join("");
  }

  function computeLeaderboard() {
    const map = new Map();
    state.transactions.forEach((tx) => {
      if (tx.Type !== "บริจาค" && tx.Type !== "ค่าบำรุง") return;
      const member = tx.Member || "ไม่ระบุชื่อ";
      if (!map.has(member)) {
        map.set(member, { member, donate: 0, dues: 0, total: 0, count: 0, lastDate: "" });
      }
      const m = map.get(member);
      if (tx.Type === "บริจาค") m.donate += tx.Amount;
      if (tx.Type === "ค่าบำรุง") m.dues += tx.Amount;
      m.total += tx.Amount;
      m.count += 1;
      if (tx.Date > m.lastDate) m.lastDate = tx.Date;
    });
    return [...map.values()].sort((a, b) => b.total - a.total);
  }

  function renderLeaderboard() {
    const all = computeLeaderboard();
    const q = ($("memberSearch").value || "").trim().toLowerCase();

    const medals = ["🥇", "🥈", "🥉"];
    const podiumEl = $("podiumGrid");
    if (!all.length) {
      podiumEl.innerHTML = "";
    } else {
      podiumEl.innerHTML = all.slice(0, 3).map((m, idx) => `
        <article class="podium-card podium-${idx + 1}">
          <div class="podium-medal">${medals[idx]}</div>
          <div class="podium-name">${formatMemberWithTailIcon(m.member)}</div>
          <div class="podium-total">${formatMoney(m.total)}</div>
          <div class="podium-meta">บริจาค ${formatMoney(m.donate)} • ค่าบำรุง ${formatMoney(m.dues)} (${m.count} ครั้ง)</div>
        </article>
      `).join("");
    }

    const filtered = q ? all.filter((m) => m.member.toLowerCase().includes(q)) : all;
    const tbody = $("leaderboardTableBody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">ยังไม่มีข้อมูลการบริจาคหรือค่าบำรุง</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((m) => {
      const rank = all.indexOf(m) + 1;
      return `
        <tr>
          <td class="text-center"><span class="rank-circle ${rank <= 3 ? `rank-${rank}` : ""}">${rank}</span></td>
          <td><strong>${formatMemberWithTailIcon(m.member)}</strong></td>
          <td class="text-right num">${formatMoney(m.donate)}</td>
          <td class="text-right num">${formatMoney(m.dues)}</td>
          <td class="text-right num" style="color: var(--gold-bright); font-weight: 600;">${formatMoney(m.total)}</td>
          <td class="text-center num">${m.count}</td>
          <td class="num">${escapeHtml(m.lastDate || "-")}</td>
        </tr>
      `;
    }).join("");
  }

  function renderDues() {
    const statusFilter = $("duesStatusFilter").value;
    const filtered = state.dues.filter((d) => !statusFilter || d.Status === statusFilter);
    const tbody = $("duesTableBody");

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">ยังไม่มีข้อมูลในแท็บ Dues</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((d) => {
      const pct = d.MonthlyTarget > 0 ? Math.min(100, Math.round((d.PaidThisMonth / d.MonthlyTarget) * 100)) : 0;
      const barClass = pct >= 100 ? "" : pct > 0 ? "partial" : "zero";
      return `
        <tr>
          <td><strong>${formatMemberWithTailIcon(d.Member)}</strong></td>
          <td>${escapeHtml(d.Role)}</td>
          <td class="text-right num">${formatMoney(d.MonthlyTarget)}</td>
          <td class="text-right num">${formatMoney(d.PaidThisMonth)}</td>
          <td>
            <div class="progress-track">
              <div class="progress-fill ${barClass}" style="width: ${pct}%;"></div>
            </div>
            <span class="sub-note">${pct}%</span>
          </td>
          <td class="text-center"><span class="badge ${getStatusBadgeClass(d.Status)}">${escapeHtml(d.Status)}</span></td>
          <td class="num">${escapeHtml(d.LastPaidDate || "-")}</td>
          <td>${escapeHtml(d.Note || "-")}</td>
        </tr>
      `;
    }).join("");
  }

  // ---------- Export CSV ----------
  function exportFilteredCSV() {
    const rows = state.filteredTransactions;
    const headers = ["ID", "Date", "Type", "Category", "Member", "Description", "SignedAmount", "RunningBalance", "ProofURL", "Recorder", "Note"];
    const escapeCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csvLines = [
      headers.join(","),
      ...rows.map((r) => headers.map((h) => escapeCsv(r[h])).join(","))
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `oriental-guild-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- Proof Modal ----------
  function openProofModal(rawUrl, title, meta) {
    const modal = $("proofModal");
    const img = $("proofModalImg");
    const fallback = $("proofImageFallback");
    const openLink = $("proofModalOpenLink");

    $("proofModalTitle").textContent = title || "หลักฐานรายการ";
    $("proofModalMeta").textContent = meta || "";
    openLink.href = rawUrl;

    img.style.display = "block";
    fallback.style.display = "none";
    img.onerror = () => {
      img.style.display = "none";
      fallback.style.display = "block";
    };
    img.src = toDisplayImageUrl(rawUrl);

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeProofModal() {
    const modal = $("proofModal");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    $("proofModalImg").src = "";
  }

  // ---------- Tabs & Events ----------
  function switchTab(tabName) {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
  }

  function bindEvents() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab));
    });

    $("btnRefresh").addEventListener("click", () => loadAllData());
    $("btnExportCsv").addEventListener("click", exportFilteredCSV);

    ["ledgerSearch", "ledgerTypeFilter", "ledgerCategoryFilter", "ledgerMonthFilter"].forEach((id) => {
      $(id).addEventListener("input", renderLedger);
      $(id).addEventListener("change", renderLedger);
    });

    ["vaultSearch", "vaultCategoryFilter", "vaultStatusFilter"].forEach((id) => {
      $(id).addEventListener("input", renderVault);
      $(id).addEventListener("change", renderVault);
    });

    $("memberSearch").addEventListener("input", renderLeaderboard);
    $("duesStatusFilter").addEventListener("change", renderDues);

    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-proof");
      if (!btn) return;
      openProofModal(btn.dataset.proofUrl, btn.dataset.proofTitle, btn.dataset.proofMeta);
    });

    $("proofModalClose").addEventListener("click", closeProofModal);
    $("proofModalCloseBtn").addEventListener("click", closeProofModal);
    $("proofModal").addEventListener("click", (e) => {
      if (e.target === $("proofModal")) closeProofModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeProofModal();
    });
  }

  // ---------- Init ----------
  spawnHeroParticles();
  renderHeaderAndAudit();
  bindEvents();
  loadAllData();
})();
