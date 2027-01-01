(function () {
  "use strict";

  const CFG = window.GUILD_CONFIG || {
    guildName: "Oriental",
    guildSubtitle: "12 Tails Online • Server Tailsx",
    treasurerName: "เหรัญญิกกิลด์",
    currencyUnit: "GILL",
    currencySymbol: "G",
    googleSheetId: "",
    sheets: { transactions: "Transactions", items: "Items", dues: "Dues" },
    auditRules: []
  };

  const DEMO_DATA = {
    transactions: [
      { ID: "TX-001", Date: "2026-11-01", Type: "รายรับ", Category: "ยอดยกมา", Member: "คลังกิลด์", Description: "ยอดเงินกองกลางยกมา", Amount: 1200000, ProofURL: "", Recorder: "เหรัญญิก", Note: "" },
      { ID: "TX-002", Date: "2026-11-12", Type: "บริจาค", Category: "แบ่งของบอส", Member: "หมาป่าสายฟ้า", Description: "แบ่งรายได้ขายของดรอปบอสกิลด์", Amount: 350000, ProofURL: "https://placehold.co/900x520/1e293b/f5b942?text=Proof+TX-002", Recorder: "เหรัญญิก", Note: "30% เข้ากองกลาง" },
      { ID: "TX-003", Date: "2026-11-20", Type: "รายจ่าย", Category: "กิจกรรมกิลด์", Member: "กวิ้นนักประดิษฐ์", Description: "ซื้อโพชั่นและยาบัฟวอร์กิลด์", Amount: 150000, ProofURL: "https://placehold.co/900x520/1e293b/f43f5e?text=Proof+TX-003", Recorder: "เหรัญญิก", Note: "" },
      { ID: "TX-004", Date: "2026-12-03", Type: "บริจาค", Category: "บริจาคทั่วไป", Member: "หมาป่าสายฟ้า", Description: "บริจาคสมทบทุนกิลด์", Amount: 250000, ProofURL: "https://placehold.co/900x520/1e293b/f5b942?text=Proof+TX-004", Recorder: "เหรัญญิก", Note: "" },
      { ID: "TX-005", Date: "2026-12-05", Type: "ค่าบำรุง", Category: "ค่าบำรุงรายเดือน", Member: "แมวเงา", Description: "ค่าบำรุงกิลด์ เดือน ธ.ค.", Amount: 50000, ProofURL: "https://placehold.co/900x520/1e293b/22c55e?text=Proof+TX-005", Recorder: "เหรัญญิก", Note: "" },
      { ID: "TX-006", Date: "2026-12-07", Type: "ค่าบำรุง", Category: "ค่าบำรุงรายเดือน", Member: "แกะน้อยใจดี", Description: "ค่าบำรุงกิลด์ เดือน ธ.ค.", Amount: 50000, ProofURL: "https://placehold.co/900x520/1e293b/22c55e?text=Proof+TX-006", Recorder: "เหรัญญิก", Note: "" },
      { ID: "TX-007", Date: "2026-12-10", Type: "รายจ่าย", Category: "กิจกรรมกิลด์", Member: "กวิ้นนักประดิษฐ์", Description: "ซื้อยาบัฟและโพชั่นก่อนวอร์", Amount: 180000, ProofURL: "https://placehold.co/900x520/1e293b/f43f5e?text=Proof+TX-007", Recorder: "เหรัญญิก", Note: "" },
      { ID: "TX-008", Date: "2026-12-14", Type: "บริจาค", Category: "แบ่งของบอส", Member: "ไบซันเหล็ก", Description: "แบ่งรายได้ขายของดรอปบอสกิลด์", Amount: 420000, ProofURL: "https://placehold.co/900x520/1e293b/f5b942?text=Proof+TX-008", Recorder: "เหรัญญิก", Note: "30% เข้ากองกลาง" },
      { ID: "TX-009", Date: "2026-12-18", Type: "รายจ่าย", Category: "อัปเกรดกิลด์", Member: "คลังกิลด์", Description: "ค่าอัปเกรดสิทธิ์และสวัสดิการกิลด์", Amount: 300000, ProofURL: "https://placehold.co/900x520/1e293b/f43f5e?text=Proof+TX-009", Recorder: "เหรัญญิก", Note: "" }
    ],
    items: [
      { ItemID: "IT-001", ItemName: "หินตีบวกขั้นสูง", Category: "วัตถุดิบ", Quantity: 45, Holder: "เหรัญญิก", Status: "พร้อมใช้", UpdatedDate: "2026-12-18", ProofURL: "https://placehold.co/900x520/1e293b/38bdf8?text=Vault+IT-001", Note: "สำรองกิจกรรมตีบวก" },
      { ItemID: "IT-002", ItemName: "ยาเพิ่มพลังโจมตีกิลด์วอร์", Category: "ยา/บัฟ", Quantity: 120, Holder: "กวิ้นนักประดิษฐ์", Status: "พร้อมใช้", UpdatedDate: "2026-12-15", ProofURL: "https://placehold.co/900x520/1e293b/38bdf8?text=Vault+IT-002", Note: "สำหรับวอร์วันเสาร์" },
      { ItemID: "IT-003", ItemName: "ชิ้นส่วนบอสหายาก", Category: "แรร์/บอส", Quantity: 8, Holder: "เหรัญญิก", Status: "จองแล้ว", UpdatedDate: "2026-12-16", ProofURL: "https://placehold.co/900x520/1e293b/38bdf8?text=Vault+IT-003", Note: "รอครบ 10 ชิ้น" },
      { ItemID: "IT-004", ItemName: "แหวนกิลด์ +7", Category: "อุปกรณ์", Quantity: 2, Holder: "ไบซันเหล็ก", Status: "ยืมอยู่", UpdatedDate: "2026-12-17", ProofURL: "", Note: "กำหนดคืน 25 ธ.ค." }
    ],
    dues: [
      { Member: "หมาป่าสายฟ้า", Role: "หัวหน้ากิลด์", MonthlyTarget: 50000, PaidThisMonth: 50000, Status: "จ่ายแล้ว", LastPaidDate: "2026-12-03", Note: "" },
      { Member: "ไบซันเหล็ก", Role: "รองหัวหน้า", MonthlyTarget: 50000, PaidThisMonth: 50000, Status: "จ่ายแล้ว", LastPaidDate: "2026-12-14", Note: "" },
      { Member: "แมวเงา", Role: "สมาชิก", MonthlyTarget: 50000, PaidThisMonth: 50000, Status: "จ่ายแล้ว", LastPaidDate: "2026-12-05", Note: "" },
      { Member: "แกะน้อยใจดี", Role: "สมาชิก", MonthlyTarget: 50000, PaidThisMonth: 50000, Status: "จ่ายแล้ว", LastPaidDate: "2026-12-07", Note: "" },
      { Member: "กวิ้นนักประดิษฐ์", Role: "สมาชิก", MonthlyTarget: 50000, PaidThisMonth: 25000, Status: "ค้างบางส่วน", LastPaidDate: "2026-12-10", Note: "ค้าง 25,000 GILL" },
      { Member: "กระต่ายสายลม", Role: "สมาชิก", MonthlyTarget: 50000, PaidThisMonth: 0, Status: "ยังไม่จ่าย", LastPaidDate: "", Note: "เลื่อนปลายเดือน" }
    ]
  };

  let state = {
    transactions: [],
    items: [],
    dues: [],
    gxpRewards: [],
    gxpMembers: [],
    lottoRounds: [],
    lottoTickets: [],
    filteredTransactions: [],
    isLive: false,
    lastSync: null
  };

  let monthlyChartInstance = null;
  let categoryChartInstance = null;
  let txProofBase64 = "";
  let txBuyItemExistingProofUrl = "";
  let itemProofBase64 = "";
  let itemExistingProofUrl = "";
  let editItemImgBase64 = "";
  let itemBatchQueue = [];
  let priceDraftMap = new Map(); // key = ItemID -> { itemId, itemName, buyPrice, sellPrice, origBuy, origSell }
  let payoutDraftMap = new Map(); // key = roundKey|Rank|Member -> { roundDate, reportTitle, rank, member, status, origStatus }
  let lottoSelectedNumber = "";
  let publicLogFilter = "all";
  let publicLogShowAll = false;

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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
    if (s === "พร้อมใช้" || s === "พร้อมขาย" || s === "จ่ายแล้ว") return "badge-ready";
    if (s === "ขายแล้ว") return "badge-dues";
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
    for (let i = 0; i < 16; i++) {
      const dot = document.createElement("span");
      dot.className = "ember";
      const size = 3 + Math.random() * 4;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.animationDuration = `${7 + Math.random() * 8}s`;
      dot.style.animationDelay = `${Math.random() * 6}s`;
      container.appendChild(dot);
    }
  }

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
      throw new Error(`โหลดแท็บ "${tabName}" ไม่สำเร็จ (HTTP ${res.status})`);
    }
    const text = await res.text();
    if (text.trim().startsWith("<!DOCTYPE html") || text.trim().startsWith("<html")) {
      throw new Error(`แท็บ "${tabName}" ยังไม่ได้เปิดสิทธิ์อ่านสาธารณะ`);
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
      Note: String(r.Note || r["หมายเหตุ"] || "").trim(),
      BuyPrice: parseNumber(r.BuyPrice ?? r["ราคารับซื้อ"]),
      SellPrice: parseNumber(r.SellPrice ?? r["ราคาขาย"]),
      Donor: String(r.Donor || r["ผู้บริจาค"] || "").trim()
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

  function mapGxpRewardRows(rows) {
    const mapped = rows
      .map((r, idx) => {
        const roundDate = String(r.RoundDate || r["วันที่"] || "").trim();
        const reportTitle = String(r.ReportTitle || r["หัวข้อ"] || "รางวัล GXP").trim();
        const rank = Math.round(parseNumber(r.Rank ?? r["ลำดับ"])) || (idx + 1);
        const member = String(r.Member || r["ชื่อสมาชิก"] || "").trim();
        const gxp = parseNumber(r.GXP);
        const reward = parseNumber(r.Reward ?? r["รางวัล"]);
        const condition = String(r.Condition || r["เงื่อนไข"] || "-").trim();
        const rawStatus = String(r.Status || r["สถานะ"] || "รอจ่าย").trim();
        let status = "รอจ่าย";
        if (rawStatus === "จ่ายแล้ว") status = "จ่ายแล้ว";
        else if (rawStatus.startsWith("ตัดสิทธิ์")) status = "ตัดสิทธิ์ (2 ไอดี)";
        const savedAt = String(r.SavedAt || r["บันทึกเมื่อ"] || "").trim();
        return {
          RoundDate: roundDate,
          ReportTitle: reportTitle,
          roundKey: `${roundDate}|${reportTitle}`,
          Rank: rank,
          Member: member,
          GXP: gxp,
          Reward: reward,
          Condition: condition,
          Status: status,
          SavedAt: savedAt,
          _origIndex: idx
        };
      })
      .filter((r) => r.Member && r.Member !== "-");

    // ถ้าในรอบเดียวกันมีรายการซ้ำ (เช่น กดบันทึกซ้ำวันเดียวกัน) ให้ใช้แถวล่าสุดเป็นหลัก
    const dedup = new Map();
    mapped.forEach((r) => {
      const key = `${r.roundKey}|${r.Rank}|${r.Member.toLowerCase()}`;
      dedup.set(key, r);
    });
    return [...dedup.values()];
  }

  function mapLottoRounds(rows) {
    return rows
      .filter((r) => String(r.RoundID || "").trim())
      .map((r, idx) => ({
        RoundID: String(r.RoundID || "").trim(),
        Title: String(r.Title || "").trim() || `รอบ ${r.RoundID}`,
        Digits: parseInt(r.Digits, 10) === 3 ? 3 : 2,
        TicketPrice: Math.abs(parseNumber(r.TicketPrice)),
        BaseJackpot: Math.abs(parseNumber(r.BaseJackpot)),
        JackpotPct: parseNumber(r.JackpotPct),
        AllowDuplicate: String(r.AllowDuplicate || "true").toLowerCase() !== "false",
        Status: String(r.Status || "เปิดรับแทง").trim(),
        WinningNumber: String(r.WinningNumber || "").trim().replace(/^'/, ""),
        TotalSold: Math.abs(parseNumber(r.TotalSold)),
        TotalPool: Math.abs(parseNumber(r.TotalPool)),
        CreatedAt: String(r.CreatedAt || "").trim(),
        DrawnAt: String(r.DrawnAt || "").trim(),
        _origIndex: idx
      }))
      .reverse(); // รอบล่าสุดขึ้นก่อน
  }

  function mapLottoTickets(rows) {
    return rows
      .filter((r) => String(r.TicketID || "").trim())
      .map((r, idx) => ({
        TicketID: String(r.TicketID || "").trim(),
        RoundID: String(r.RoundID || "").trim(),
        DiscordUserID: String(r.DiscordUserID || "").trim(),
        MemberName: String(r.MemberName || "-").trim(),
        Number: String(r.Number || "").trim().replace(/^'/, ""),
        Qty: Math.max(1, Math.round(parseNumber(r.Qty))),
        TotalCost: Math.abs(parseNumber(r.TotalCost)),
        Status: String(r.Status || "รอยืนยัน").trim(),
        ConfirmedBy: String(r.ConfirmedBy || "").trim(),
        CreatedAt: String(r.CreatedAt || "").trim(),
        ConfirmedAt: String(r.ConfirmedAt || "").trim(),
        _origIndex: idx
      }))
      .reverse();
  }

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
      statusText.textContent = "ข้อมูลตัวอย่าง";
      banner.className = "banner banner-amber";
      banner.style.display = "flex";
      openSheetBtn.style.display = "none";

      renderAll();
      return;
    }

    statusBadge.className = "status-badge status-demo";
    statusText.textContent = "กำลังซิงก์ข้อมูล...";
    openSheetBtn.href = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/edit`;
    openSheetBtn.style.display = "inline-flex";

    try {
      const txRows = await fetchSheetTab(sheetId, CFG.sheets?.transactions || "Transactions");

      let itemRows = [];
      let duesRows = [];
      let gxpRows = [];
      let lottoRoundRows = [];
      let lottoTicketRows = [];
      try { itemRows = await fetchSheetTab(sheetId, CFG.sheets?.items || "Items"); } catch (_) { itemRows = []; }
      try { duesRows = await fetchSheetTab(sheetId, CFG.sheets?.dues || "Dues"); } catch (_) { duesRows = []; }
      try { gxpRows = await fetchSheetTab(sheetId, CFG.sheets?.gxpRewards || "GXP_Rewards"); } catch (_) { gxpRows = []; }
      try { lottoRoundRows = await fetchSheetTab(sheetId, "Lotto_Rounds"); } catch (_) { lottoRoundRows = []; }
      try { lottoTicketRows = await fetchSheetTab(sheetId, "Lotto_Tickets"); } catch (_) { lottoTicketRows = []; }

      state.transactions = mapTransactionRows(txRows);
      state.items = mapItemRows(itemRows);
      state.dues = mapDuesRows(duesRows);
      state.gxpRewards = mapGxpRewardRows(gxpRows);
      state.lottoRounds = mapLottoRounds(lottoRoundRows);
      state.lottoTickets = mapLottoTickets(lottoTicketRows);
      state.gxpMembers = [...new Set(state.gxpRewards.map((r) => r.Member).filter((m) => m && m !== "-"))];
      state.isLive = true;
      state.lastSync = new Date();

      const timeStr = state.lastSync.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
      statusBadge.className = "status-badge status-live";
      statusText.textContent = `อัปเดตล่าสุด ${timeStr}`;
      banner.style.display = "none";

      renderAll();
    } catch (err) {
      console.error(err);
      statusBadge.className = "status-badge status-error";
      statusText.textContent = "เชื่อมต่อไม่สำเร็จ";
      banner.className = "banner banner-error";
      $("bannerTitle").textContent = "ไม่สามารถโหลดข้อมูลจาก Google Sheets ได้";
      $("bannerMessage").textContent = err.message;
      banner.style.display = "flex";

      state.transactions = mapTransactionRows(DEMO_DATA.transactions);
      state.items = mapItemRows(DEMO_DATA.items);
      state.dues = mapDuesRows(DEMO_DATA.dues);
      state.isLive = false;
      renderAll();
    }
  }

  function renderHeaderAndAudit() {
    $("guildName").textContent = CFG.guildName || "Oriental";
    $("guildSubtitle").textContent = CFG.guildSubtitle || "12 Tails Online • Server Tailsx";
    $("treasurerName").textContent = CFG.treasurerName || "เหรัญญิกกิลด์";
    document.title = `${CFG.guildName || "Oriental"} Guild Treasury | 12 Tails - Server Tailsx`;

    const rulesEl = $("auditRulesList");
    if (rulesEl) {
      const rules = Array.isArray(CFG.auditRules) && CFG.auditRules.length
        ? CFG.auditRules
        : ["บันทึกรายรับ-รายจ่ายทุกครั้งพร้อมหลักฐานภาพในเกม"];
      rulesEl.innerHTML = rules.map((r) => `<li>${escapeHtml(r)}</li>`).join("");
    }
  }

  function renderAll() {
    populateDynamicFilters();
    renderShop();
    renderPublicLog();
    renderDashboard();
    renderLedger();
    renderVault();
    renderPriceManager();
    renderLeaderboard();
    renderDues();
    renderPayoutChecklist();
    renderLottoDashboard();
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

    const shopCatSel = $("shopCategoryFilter");
    if (shopCatSel) {
      const prevShopCat = shopCatSel.value;
      shopCatSel.innerHTML = `<option value="">หมวดหมู่: ทั้งหมด</option>` + itemCats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
      shopCatSel.value = prevShopCat;
    }

    const priceCatSel = $("priceCategoryFilter");
    if (priceCatSel) {
      const prevPriceCat = priceCatSel.value;
      priceCatSel.innerHTML = `<option value="">หมวดหมู่: ทั้งหมด</option>` + itemCats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
      priceCatSel.value = prevPriceCat;
    }

    // เติมรายชื่อสมาชิกเข้า datalist สำหรับฟอร์มบันทึกรายการด่วน
    const memberDl = $("memberDatalist");
    if (memberDl) {
      let cachedOcrMembers = [];
      try { cachedOcrMembers = JSON.parse(localStorage.getItem("oriental_ocr_members") || "[]"); } catch (_) {}
      const members = [...new Set([
        ...state.gxpMembers,
        ...cachedOcrMembers,
        ...state.transactions.map((t) => t.Member),
        ...state.dues.map((d) => d.Member),
        ...state.items.map((i) => i.Donor)
      ].map((m) => String(m || "").trim()).filter((m) => m && m !== "-" && m !== "คลังกิลด์"))].sort((a, b) => a.localeCompare(b, "th"));
      memberDl.innerHTML = members.map((m) => `<option value="${escapeHtml(m)}"></option>`).join("");
    }

    // เติมรายชื่อไอเทมที่มีอยู่แล้วเข้า datalist เพื่อให้ Stack ชื่อตรงกันได้ง่าย
    const itemDl = $("itemNameDatalist");
    if (itemDl) {
      const names = [...new Set(state.items.map((i) => i.ItemName).filter((n) => n && n !== "-"))].sort();
      itemDl.innerHTML = names.map((n) => `<option value="${escapeHtml(n)}"></option>`).join("");
    }
  }

  // ---------- Public Shopping Mall (Stacked Inventory from Items Log) ----------
  function computeStackedShopItems(extraItems) {
    const map = new Map();
    const sourceRows = extraItems ? [...state.items, ...extraItems] : state.items;

    sourceRows.forEach((row) => {
      const displayName = String(row.ItemName || "").trim();
      if (!displayName || displayName === "-") return;
      const key = displayName.toLowerCase().replace(/\s+/g, " ");

      if (!map.has(key)) {
        map.set(key, {
          ItemName: displayName,
          ItemID: row.ItemID,
          Category: row.Category || "อื่นๆ",
          BuyPrice: 0,
          SellPrice: 0,
          ProofURL: "",
          Note: "",
          UpdatedDate: "",
          receivedQty: 0,
          soldQty: 0,
          borrowedQty: 0,
          reservedQty: 0,
          logCount: 0
        });
      }

      const agg = map.get(key);
      const qty = Math.abs(row.Quantity || 0);
      const st = String(row.Status || "พร้อมใช้").trim();

      if (st === "ขายแล้ว" || st === "ขายออก") {
        agg.soldQty += qty;
      } else if (st === "ยืมอยู่") {
        agg.borrowedQty += qty;
      } else if (st === "จองแล้ว") {
        agg.reservedQty += qty;
      } else {
        // พร้อมใช้ / รับเข้า
        agg.receivedQty += qty;
      }

      agg.logCount += 1;
      agg.ItemID = row.ItemID || agg.ItemID;
      if (row.Category) agg.Category = row.Category;
      if (row.BuyPrice > 0) agg.BuyPrice = row.BuyPrice;
      if (row.SellPrice > 0) agg.SellPrice = row.SellPrice;
      if (row.ProofURL) agg.ProofURL = row.ProofURL;
      if (row.Note) agg.Note = row.Note;
      if (row.UpdatedDate && row.UpdatedDate !== "-") agg.UpdatedDate = row.UpdatedDate;
    });

    return [...map.values()].map((agg) => {
      const remainingQty = Math.max(0, agg.receivedQty - agg.soldQty - agg.borrowedQty - agg.reservedQty);
      let displayStatus = "หมดชั่วคราว";
      if (remainingQty > 0) displayStatus = "พร้อมขาย";
      else if (agg.reservedQty > 0) displayStatus = "จองแล้ว";
      else if (agg.borrowedQty > 0) displayStatus = "ยืมอยู่";

      return Object.assign({}, agg, { remainingQty, displayStatus });
    });
  }

  function findCatalogIcon(itemName) {
    const catalog = window.ITEMS_CATALOG;
    if (!Array.isArray(catalog) || !itemName) return "";
    const raw = String(itemName).trim();
    const norm = (s) => String(s || "").toLowerCase().replace(/[_\s\-]+/g, "").trim();

    // 1. เช็กตารางจับคู่ชื่อไทย -> ชื่อในฐานข้อมูล (CFG.itemAliases)
    const aliases = CFG.itemAliases || {};
    let lookupName = raw;
    for (const [thKey, enVal] of Object.entries(aliases)) {
      if (norm(raw) === norm(thKey) || raw.toLowerCase().includes(thKey.toLowerCase())) {
        lookupName = enVal;
        break;
      }
    }

    const target = norm(lookupName);
    if (!target) return "";

    // 2. หาแบบตรงชื่อเป๊ะ
    const exact = catalog.find((c) => c.icon && norm(c.name) === target);
    if (exact) return exact.icon;

    // 3. หาแบบมีคำตรงกันบางส่วน
    const partial = catalog.find((c) => c.icon && (norm(c.name).includes(target) || target.includes(norm(c.name))));
    return partial ? partial.icon : "";
  }

  function renderShop() {
    const grid = $("shopGrid");
    if (!grid) return;

    const stacked = computeStackedShopItems();
    const readyItems = stacked.filter((i) => i.remainingQty > 0);
    const totalRemaining = stacked.reduce((s, i) => s + i.remainingQty, 0);
    const totalSold = stacked.reduce((s, i) => s + i.soldQty, 0);

    if ($("shopHeroCount")) $("shopHeroCount").textContent = `${stacked.length} สินค้า`;
    if ($("shopHeroSub")) $("shopHeroSub").textContent = `คงเหลือรวม ${totalRemaining.toLocaleString("th-TH")} ชิ้น • ขายแล้ว ${totalSold.toLocaleString("th-TH")} ชิ้น`;
    if ($("shopReadyCount")) $("shopReadyCount").textContent = readyItems.length;
    if ($("shopRemainingTotal")) $("shopRemainingTotal").textContent = totalRemaining.toLocaleString("th-TH");
    if ($("shopSoldTotal")) $("shopSoldTotal").textContent = totalSold.toLocaleString("th-TH");

    const q = (($("shopSearch") && $("shopSearch").value) || "").trim().toLowerCase();
    const cat = ($("shopCategoryFilter") && $("shopCategoryFilter").value) || "";
    const status = ($("shopStatusFilter") && $("shopStatusFilter").value) || "";
    const sortBy = ($("shopSortFilter") && $("shopSortFilter").value) || "default";

    let filtered = stacked.filter((item) => {
      if (cat && item.Category !== cat) return false;
      if (status && item.displayStatus !== status) return false;
      if (q) {
        const hay = `${item.ItemName} ${item.Category} ${item.Note} ${item.displayStatus}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "sold_desc") {
      filtered = [...filtered].sort((a, b) => b.soldQty - a.soldQty);
    } else if (sortBy === "stock_desc") {
      filtered = [...filtered].sort((a, b) => b.remainingQty - a.remainingQty);
    } else if (sortBy === "sell_desc") {
      filtered = [...filtered].sort((a, b) => b.SellPrice - a.SellPrice);
    } else if (sortBy === "sell_asc") {
      filtered = [...filtered].sort((a, b) => (a.SellPrice || Infinity) - (b.SellPrice || Infinity));
    } else if (sortBy === "buy_desc") {
      filtered = [...filtered].sort((a, b) => b.BuyPrice - a.BuyPrice);
    } else {
      // default: มีของคงเหลือขึ้นก่อน
      filtered = [...filtered].sort((a, b) => (b.remainingQty > 0 ? 1 : 0) - (a.remainingQty > 0 ? 1 : 0) || b.remainingQty - a.remainingQty);
    }

    if (!filtered.length) {
      grid.innerHTML = `<div class="shop-empty">ยังไม่มีรายการสินค้าในตลาดกิลด์</div>`;
      return;
    }

    grid.innerHTML = filtered.map((item) => {
      const resolvedProof = item.ProofURL || findCatalogIcon(item.ItemName);
      const hasProof = Boolean(resolvedProof);
      const imgSrc = hasProof ? toDisplayImageUrl(resolvedProof) : "assets/vault-reliquary.jpg";
      const buyText = item.BuyPrice > 0 ? formatMoney(item.BuyPrice) : "สอบถาม";
      const sellText = item.SellPrice > 0 ? formatMoney(item.SellPrice) : "สอบถาม";

      const extraMeta = [];
      if (item.reservedQty > 0) extraMeta.push(`จอง <strong>${item.reservedQty.toLocaleString("th-TH")}</strong>`);
      if (item.borrowedQty > 0) extraMeta.push(`ยืม <strong>${item.borrowedQty.toLocaleString("th-TH")}</strong>`);

      return `
        <article class="shop-card">
          <div class="shop-card-media ${hasProof ? "is-clickable btn-proof" : ""}"
            ${hasProof ? `data-proof-url="${escapeHtml(resolvedProof)}" data-proof-title="${escapeHtml(item.ItemName)}" data-proof-meta="คงเหลือ ${item.remainingQty} • ขายแล้ว ${item.soldQty} • รับซื้อ ${escapeHtml(buyText)} • ขาย ${escapeHtml(sellText)}"` : ""}>
            <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.ItemName)}" loading="lazy" onerror="this.src='assets/vault-reliquary.jpg'" />
            <div class="shop-card-badges">
              <span class="shop-cat-tag">${escapeHtml(item.Category)}</span>
              <span class="badge ${getStatusBadgeClass(item.displayStatus)}">${escapeHtml(item.displayStatus)}</span>
            </div>
            <span class="shop-sold-pill">ขายแล้ว ${item.soldQty.toLocaleString("th-TH")}</span>
            <span class="shop-stock-pill">คงเหลือ ${item.remainingQty.toLocaleString("th-TH")}</span>
          </div>
          <div class="shop-card-body">
            <h3 class="shop-item-title">${escapeHtml(item.ItemName)}</h3>
            <p class="shop-item-note">${escapeHtml(item.Note || `อัปเดต ${item.UpdatedDate || "-"}`)}</p>
            ${extraMeta.length ? `<div class="shop-stock-meta">${extraMeta.join(" • ")}</div>` : ""}
            <div class="shop-price-grid">
              <div class="shop-price-box buy-box">
                <span class="shop-price-label">ราคารับซื้อ</span>
                <span class="shop-price-val">${escapeHtml(buyText)}</span>
              </div>
              <div class="shop-price-box sell-box">
                <span class="shop-price-label">ราคาขาย</span>
                <span class="shop-price-val">${escapeHtml(sellText)}</span>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  // ---------- Public Read-Only Movement Log (Money + Items) ----------
  function renderPublicLog() {
    const tbody = $("publicLogBody");
    if (!tbody) return;

    const q = (($("publicLogSearch") && $("publicLogSearch").value) || "").trim().toLowerCase();
    const combined = [];

    if (publicLogFilter === "all" || publicLogFilter === "money") {
      state.transactions.forEach((tx, idx) => {
        combined.push({
          kind: "money",
          kindLabel: "เงินกองกลาง",
          date: tx.Date || "",
          order: idx,
          badgeClass: getTypeBadgeClass(tx.Type),
          statusLabel: tx.Type,
          title: tx.Description,
          sub: `${tx.ID} • ${tx.Category}${tx.Note ? ` • ${tx.Note}` : ""}`,
          member: tx.Member,
          amountHtml: `<span class="${tx.SignedAmount >= 0 ? "amt-plus" : "amt-minus"}">${formatMoney(tx.SignedAmount, true)}</span>`,
          proofUrl: tx.ProofURL,
          proofTitle: `${tx.ID}: ${tx.Description}`,
          proofMeta: `${tx.Date} • ${tx.Member} • ${formatMoney(tx.SignedAmount, true)}`
        });
      });
    }

    if (publicLogFilter === "all" || publicLogFilter === "item") {
      state.items.forEach((it, idx) => {
        const isOut = it.Status === "ขายแล้ว" || it.Status === "ยืมอยู่" || it.Status === "จองแล้ว";
        const statusText = it.Status === "พร้อมใช้" ? "รับเข้าคลัง" : it.Status;
        combined.push({
          kind: "item",
          kindLabel: "ไอเทมกองกลาง",
          date: it.UpdatedDate && it.UpdatedDate !== "-" ? it.UpdatedDate : "",
          order: idx,
          badgeClass: getStatusBadgeClass(it.Status),
          statusLabel: statusText,
          title: it.ItemName,
          sub: `${it.ItemID} • ${it.Category}${it.Note ? ` • ${it.Note}` : ""}`,
          member: it.Holder,
          amountHtml: `<span class="${isOut ? "amt-minus" : "amt-plus"}">${isOut ? "-" : "+"}${it.Quantity.toLocaleString("th-TH")} ชิ้น</span>`,
          proofUrl: it.ProofURL || findCatalogIcon(it.ItemName),
          proofTitle: `${it.ItemID}: ${it.ItemName}`,
          proofMeta: `${it.UpdatedDate} • ${statusText} • จำนวน ${it.Quantity} ชิ้น`
        });
      });
    }

    let filtered = combined.filter((row) => {
      if (!q) return true;
      const hay = `${row.date} ${row.kindLabel} ${row.statusLabel} ${row.title} ${row.sub} ${row.member}`.toLowerCase();
      return hay.includes(q);
    });

    // เรียงจากวันที่ใหม่สุดไปเก่าสุด
    filtered.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.order - a.order;
    });

    const limit = 20;
    const footer = $("publicLogFooter");
    const toggleBtn = $("btnTogglePublicLogAll");
    const visible = publicLogShowAll ? filtered : filtered.slice(0, limit);

    if (footer && toggleBtn) {
      if (filtered.length > limit) {
        footer.style.display = "block";
        toggleBtn.textContent = publicLogShowAll ? "ย่อแสดง 20 รายการล่าสุด" : `ดูทั้งหมด (${filtered.length} รายการ)`;
      } else {
        footer.style.display = "none";
      }
    }

    if (!visible.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">ยังไม่มีประวัติรายการ</td></tr>`;
      return;
    }

    tbody.innerHTML = visible.map((row) => {
      const iconHtml = row.kind === "item"
        ? `<img src="${escapeHtml(row.proofUrl ? toDisplayImageUrl(row.proofUrl) : "assets/vault-reliquary.jpg")}" alt="" class="log-item-thumb" loading="lazy" onerror="this.src='assets/vault-reliquary.jpg'" />`
        : "";
      return `
        <tr>
          <td class="num">${escapeHtml(row.date || "-")}</td>
          <td><span class="badge ${row.kind === "money" ? "badge-donate" : "badge-reserved"}">${escapeHtml(row.kindLabel)}</span></td>
          <td><span class="badge ${row.badgeClass}">${escapeHtml(row.statusLabel)}</span></td>
          <td>
            <div class="log-item-cell">
              ${iconHtml}
              <div>
                <strong>${escapeHtml(row.title)}</strong>
                <span class="sub-note">${escapeHtml(row.sub)}</span>
              </div>
            </div>
          </td>
          <td>${escapeHtml(row.member || "-")}</td>
          <td class="text-right num">${row.amountHtml}</td>
        </tr>
      `;
    }).join("");
  }

  // ---------- Admin Passcode Lock ----------
  function isAdminUnlocked() {
    return sessionStorage.getItem("oriental_admin_unlocked") === "1";
  }

  function applyAdminState() {
    const unlocked = isAdminUnlocked();
    document.body.classList.toggle("admin-unlocked", unlocked);
    if (!unlocked) {
      switchTab("shop");
    }
  }

  function openAdminLoginModal() {
    const modal = $("adminLoginModal");
    if (!modal) return;
    $("adminPasscodeInput").value = "";
    $("adminLoginError").textContent = "";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    setTimeout(() => { $("adminPasscodeInput").focus(); }, 60);
  }

  function closeAdminLoginModal() {
    const modal = $("adminLoginModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function playVaultUnlockAnimation(onReadyBehindDoors) {
    const overlay = $("vaultDoorOverlay");
    const lockText = $("vaultLockText");
    if (!overlay) {
      if (onReadyBehindDoors) onReadyBehindDoors();
      return;
    }

    overlay.classList.remove("turning", "opening");
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
    if (lockText) lockText.textContent = "กำลังไขรหัสคลังกิลด์ Oriental...";

    // 1. หมุนวงล้อประตูเซฟ
    setTimeout(() => {
      overlay.classList.add("turning");
      if (lockText) lockText.textContent = "ปลดล็อกคลังสำเร็จ";
    }, 80);

    // 2. สลับหน้าเว็บด้านหลังประตูก่อนประตูจะเลื่อนเปิด
    setTimeout(() => {
      if (onReadyBehindDoors) onReadyBehindDoors();
      overlay.classList.add("opening");
    }, 900);

    // 3. ซ่อน Overlay หลังประตูเปิดสุด
    setTimeout(() => {
      overlay.classList.remove("active", "turning", "opening");
      overlay.setAttribute("aria-hidden", "true");
    }, 1820);
  }

  function handleAdminLoginSubmit(e) {
    e.preventDefault();
    const entered = ($("adminPasscodeInput").value || "").trim();
    const expected = String(CFG.adminPasscode || "123456789").trim();
    if (entered === expected) {
      sessionStorage.setItem("oriental_admin_unlocked", "1");
      closeAdminLoginModal();
      playVaultUnlockAnimation(() => {
        applyAdminState();
        switchTab("dashboard");
      });
    } else {
      $("adminLoginError").textContent = "รหัสผ่านไม่ถูกต้อง";
      $("adminPasscodeInput").select();
    }
  }

  function handleAdminLogout() {
    sessionStorage.removeItem("oriental_admin_unlocked");
    applyAdminState();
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
    const stackedCount = computeStackedShopItems().length;
    $("kpiBalance").textContent = balanceText;
    $("kpiBalanceSub").textContent = `ล่าสุด: ${latestDate}`;
    if ($("heroBalance")) $("heroBalance").textContent = balanceText;
    if ($("heroBalanceSub")) $("heroBalanceSub").textContent = `ตลาดกิลด์ ${stackedCount} รายการ • อัปเดต ${latestDate}`;

    $("kpiIncome").textContent = formatMoney(totalIncome);
    $("kpiIncomeSub").textContent = `${incomeCount} รายการ`;
    $("kpiExpense").textContent = formatMoney(totalExpense);
    $("kpiExpenseSub").textContent = `${expenseCount} รายการ`;
    $("kpiItems").textContent = `${state.items.length} รายการ`;
    $("kpiItemsSub").textContent = `รวม ${totalItemQty.toLocaleString("th-TH")} ชิ้น`;

    const recent = [...txs].reverse().slice(0, 5);
    const recentBody = $("recentTxBody");
    if (!recent.length) {
      recentBody.innerHTML = `<tr><td colspan="5" class="empty-cell">ยังไม่มีรายการ</td></tr>`;
    } else {
      recentBody.innerHTML = recent.map((tx) => `
        <tr>
          <td class="num">${escapeHtml(tx.Date)}</td>
          <td><span class="badge ${getTypeBadgeClass(tx.Type)}">${escapeHtml(tx.Type)}</span></td>
          <td>
            ${escapeHtml(tx.Description)}
            <span class="sub-note">${escapeHtml(tx.Member)} • ${escapeHtml(tx.Category)}</span>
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
      topDonorsEl.innerHTML = `<div class="empty-cell">ยังไม่มีข้อมูล</div>`;
    } else {
      topDonorsEl.innerHTML = donors.map((d, idx) => `
        <div class="donor-mini-item">
          <div class="donor-mini-left">
            <span class="rank-circle ${idx < 3 ? `rank-${idx + 1}` : ""}">${idx + 1}</span>
            <div>
              <strong>${escapeHtml(d.member)}</strong>
              <span class="sub-note">${d.count} ครั้ง • ${escapeHtml(d.lastDate)}</span>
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
          { label: "รายรับ", data: incomeSeries, backgroundColor: "rgba(34, 197, 94, 0.82)", borderRadius: 7 },
          { label: "รายจ่าย", data: expenseSeries, backgroundColor: "rgba(244, 63, 94, 0.82)", borderRadius: 7 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: "#e2e8f0", font: { family: "Prompt" } } } },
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
          { data: catValues, backgroundColor: catLabels.map((_, i) => palette[i % palette.length]), borderColor: "#10182b", borderWidth: 2 }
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
    return `<button class="btn-proof" data-proof-url="${escapeHtml(url)}" data-proof-title="${escapeHtml(title)}" data-proof-meta="${escapeHtml(meta)}">ดูหลักฐาน</button>`;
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
      <span>ทั้งหมด <strong>${filtered.length}</strong> รายการ</span>
      <span>รายรับ: <strong class="amt-plus">${formatMoney(fIncome, true)}</strong></span>
      <span>รายจ่าย: <strong class="amt-minus">${formatMoney(-fExpense, true)}</strong></span>
      <span>สุทธิ: <strong>${formatMoney(fIncome - fExpense, true)}</strong></span>
    `;

    const tbody = $("ledgerTableBody");
    if (!displayRows.length) {
      tbody.innerHTML = `<tr><td colspan="10" class="empty-cell">ไม่พบรายการ</td></tr>`;
      return;
    }

    tbody.innerHTML = displayRows.map((tx) => `
      <tr>
        <td class="num"><code>${escapeHtml(tx.ID)}</code></td>
        <td class="num">${escapeHtml(tx.Date)}</td>
        <td><span class="badge ${getTypeBadgeClass(tx.Type)}">${escapeHtml(tx.Type)}</span></td>
        <td>${escapeHtml(tx.Category)}</td>
        <td><strong>${escapeHtml(tx.Member)}</strong></td>
        <td>
          ${escapeHtml(tx.Description)}
          ${tx.Note ? `<span class="sub-note">${escapeHtml(tx.Note)}</span>` : ""}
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

  // ---------- Easy Price Manager Tab (1 Row per Unique Stacked Item) ----------
  function formatMarginHtml(buy, sell) {
    if (!buy || !sell) return `<span style="color: var(--text-muted);">-</span>`;
    const diff = sell - buy;
    const pct = buy > 0 ? Math.round((diff / buy) * 100) : 0;
    const cls = diff >= 0 ? "amt-plus" : "amt-minus";
    return `<span class="${cls}">${formatMoney(diff, true)}</span><span class="sub-note">${diff >= 0 ? "+" : ""}${pct}%</span>`;
  }

  function updatePriceManagerBatchButton() {
    const btn = $("btnSaveAllPrices");
    if (!btn) return;
    let dirtyCount = 0;
    priceDraftMap.forEach((d) => {
      if (d.buyPrice !== d.origBuy || d.sellPrice !== d.origSell) dirtyCount++;
    });
    btn.disabled = dirtyCount === 0;
    btn.textContent = `บันทึกทั้งหมดที่แก้ไข (${dirtyCount})`;
  }

  function renderPriceManager() {
    const tbody = $("priceManagerBody");
    if (!tbody) return;

    const stacked = computeStackedShopItems();
    const q = (($("priceSearch") && $("priceSearch").value) || "").trim().toLowerCase();
    const cat = ($("priceCategoryFilter") && $("priceCategoryFilter").value) || "";
    const onlyUnset = Boolean($("priceOnlyUnset") && $("priceOnlyUnset").checked);

    const filtered = stacked.filter((item) => {
      if (cat && item.Category !== cat) return false;
      if (onlyUnset && item.BuyPrice > 0 && item.SellPrice > 0) return false;
      if (q) {
        const hay = `${item.ItemName} ${item.Category} ${item.ItemID}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">ไม่พบรายการสินค้า</td></tr>`;
      updatePriceManagerBatchButton();
      return;
    }

    tbody.innerHTML = filtered.map((item) => {
      const existingDraft = priceDraftMap.get(item.ItemID);
      const buyVal = existingDraft ? existingDraft.buyPrice : (item.BuyPrice || 0);
      const sellVal = existingDraft ? existingDraft.sellPrice : (item.SellPrice || 0);
      const isDirty = existingDraft && (buyVal !== existingDraft.origBuy || sellVal !== existingDraft.origSell);
      const iconUrl = item.ProofURL ? toDisplayImageUrl(item.ProofURL) : (findCatalogIcon(item.ItemName) || "assets/vault-reliquary.jpg");

      return `
        <tr class="${isDirty ? "pm-row-dirty" : ""}" data-pm-id="${escapeHtml(item.ItemID)}" data-pm-name="${escapeHtml(item.ItemName)}" data-orig-buy="${item.BuyPrice || 0}" data-orig-sell="${item.SellPrice || 0}">
          <td>
            <div class="pm-item-cell">
              <img src="${escapeHtml(iconUrl)}" alt="" class="pm-item-icon" loading="lazy" onerror="this.src='assets/vault-reliquary.jpg'" />
              <div>
                <strong>${escapeHtml(item.ItemName)}</strong>
                <span class="sub-note">${escapeHtml(item.Category)} • ${escapeHtml(item.ItemID)}</span>
              </div>
            </div>
          </td>
          <td class="text-center num"><strong>${item.remainingQty.toLocaleString("th-TH")}</strong></td>
          <td>
            <input type="number" class="pm-price-input buy-input ${isDirty && buyVal !== (item.BuyPrice || 0) ? "dirty" : ""}" data-pm-field="buy" value="${buyVal || ""}" placeholder="ยังไม่ได้ตั้งราคา" min="0" step="any" />
          </td>
          <td>
            <input type="number" class="pm-price-input sell-input ${isDirty && sellVal !== (item.SellPrice || 0) ? "dirty" : ""}" data-pm-field="sell" value="${sellVal || ""}" placeholder="ยังไม่ได้ตั้งราคา" min="0" step="any" />
          </td>
          <td class="text-right num" data-pm-margin>${formatMarginHtml(buyVal, sellVal)}</td>
          <td class="text-center">
            <button type="button" class="btn btn-sm btn-secondary btn-pm-save-one" data-pm-save="${escapeHtml(item.ItemID)}">บันทึก</button>
          </td>
        </tr>
      `;
    }).join("");

    updatePriceManagerBatchButton();
  }

  async function savePriceUpdates(updatesList, statusEl, triggerBtn) {
    const scriptUrl = String(CFG.appsScriptUrl || "").trim();
    if (!scriptUrl || !scriptUrl.startsWith("https://script.google.com/")) {
      if (statusEl) { statusEl.className = "gxp-discord-status err"; statusEl.textContent = "ยังไม่ได้ตั้งค่า appsScriptUrl"; }
      return;
    }
    if (!updatesList.length) return;

    const origBtnText = triggerBtn ? triggerBtn.textContent : "";
    if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = "กำลังบันทึก..."; }
    if (statusEl) { statusEl.className = "gxp-discord-status"; statusEl.textContent = `กำลังอัปเดตราคา ${updatesList.length} รายการ...`; }

    try {
      const res = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "update_item_prices_batch", updates: updatesList }),
        redirect: "follow"
      });
      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (_) { json = { ok: res.ok }; }
      if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`);

      updatesList.forEach((u) => priceDraftMap.delete(u.itemId));
      if (statusEl) {
        statusEl.className = "gxp-discord-status ok";
        statusEl.textContent = `บันทึกราคาเรียบร้อยแล้ว (${json.updatedCount || updatesList.length} รายการ)`;
      }
      loadAllData();
    } catch (err) {
      if (statusEl) {
        statusEl.className = "gxp-discord-status err";
        statusEl.textContent = `บันทึกไม่สำเร็จ: ${err.message || err}`;
      }
    } finally {
      if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = origBtnText; }
      updatePriceManagerBatchButton();
    }
  }

  function renderVault() {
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
        const hay = `${item.ItemID} ${item.ItemName} ${item.Category} ${item.Holder} ${item.Donor} ${item.Status} ${item.Note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = $("vaultTableBody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="13" class="empty-cell">ไม่พบรายการไอเทม</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((item) => `
      <tr>
        <td class="num"><code>${escapeHtml(item.ItemID)}</code></td>
        <td><strong>${escapeHtml(item.ItemName)}</strong></td>
        <td>${escapeHtml(item.Category)}</td>
        <td class="text-right num"><strong>${item.Quantity.toLocaleString("th-TH")}</strong></td>
        <td class="text-right num">${item.BuyPrice > 0 ? formatMoney(item.BuyPrice) : "-"}</td>
        <td class="text-right num" style="color: var(--gold-bright);">${item.SellPrice > 0 ? formatMoney(item.SellPrice) : "-"}</td>
        <td>${item.Donor ? `<strong>${escapeHtml(item.Donor)}</strong>` : `<span style="color:var(--text-muted);">-</span>`}</td>
        <td>${escapeHtml(item.Holder)}</td>
        <td class="text-center"><span class="badge ${getStatusBadgeClass(item.Status)}">${escapeHtml(item.Status)}</span></td>
        <td class="num">${escapeHtml(item.UpdatedDate)}</td>
        <td class="text-center">${renderProofButton(item.ProofURL, `${item.ItemID}: ${item.ItemName}`, `จำนวน ${item.Quantity} • ผู้ถือครอง: ${item.Holder}`)}</td>
        <td>${escapeHtml(item.Note || "-")}</td>
        <td class="text-center">
          <button class="btn btn-sm btn-secondary btn-edit-price"
            data-item-id="${escapeHtml(item.ItemID)}"
            data-item-name="${escapeHtml(item.ItemName)}"
            data-buy-price="${item.BuyPrice || ""}"
            data-sell-price="${item.SellPrice || ""}"
            data-donor="${escapeHtml(item.Donor || "")}"
            data-proof-url="${escapeHtml(item.ProofURL || "")}">แก้ราคา / รูป</button>
        </td>
      </tr>
    `).join("");
  }

  function computeLeaderboard() {
    const map = new Map();
    const ensureMember = (name) => {
      if (!map.has(name)) {
        map.set(name, { member: name, donate: 0, dues: 0, itemValue: 0, itemQty: 0, total: 0, count: 0, lastDate: "" });
      }
      return map.get(name);
    };

    // 1. ยอดบริจาคเงิน + ค่าบำรุง จาก Transactions
    state.transactions.forEach((tx) => {
      if (tx.Type !== "บริจาค" && tx.Type !== "ค่าบำรุง") return;
      const member = tx.Member || "ไม่ระบุชื่อ";
      const m = ensureMember(member);
      if (tx.Type === "บริจาค") m.donate += tx.Amount;
      if (tx.Type === "ค่าบำรุง") m.dues += tx.Amount;
      m.total += tx.Amount;
      m.count += 1;
      if (tx.Date > m.lastDate) m.lastDate = tx.Date;
    });

    // 2. มูลค่าไอเท็มบริจาคที่ยังไม่ถูกขาย (ประเมินแปรผันตามราคารับซื้อล่าสุดของแต่ละไอเทม — หักชิ้นที่ขายแล้วออกเพื่อไม่ให้นับซ้ำกับเงินที่แปลงเข้า Transactions)
    const stackedItems = computeStackedShopItems();
    const latestBuyPriceByName = new Map();
    stackedItems.forEach((si) => {
      latestBuyPriceByName.set(si.ItemName.toLowerCase().replace(/\s+/g, " "), si.BuyPrice || 0);
    });

    const donorItemNet = new Map(); // key = donor|itemKey -> { donor, itemKey, fallbackBuy, netQty, count, lastDate }
    state.items.forEach((it) => {
      const donor = String(it.Donor || "").trim();
      if (!donor || donor === "-") return;
      const st = String(it.Status || "พร้อมใช้").trim();
      if (st === "ยืมอยู่" || st === "จองแล้ว") return;

      const itemKey = String(it.ItemName || "").trim().toLowerCase().replace(/\s+/g, " ");
      const pairKey = `${donor.toLowerCase()}|${itemKey}`;
      if (!donorItemNet.has(pairKey)) {
        donorItemNet.set(pairKey, { donor, itemKey, fallbackBuy: it.BuyPrice || 0, netQty: 0, count: 0, lastDate: "" });
      }
      const entry = donorItemNet.get(pairKey);
      const qty = Math.abs(it.Quantity || 0);

      if (st === "ขายแล้ว" || st === "ขายออก") {
        entry.netQty -= qty;
      } else {
        entry.netQty += qty;
        entry.count += 1;
      }
      if (it.BuyPrice > 0) entry.fallbackBuy = it.BuyPrice;
      const d = it.UpdatedDate && it.UpdatedDate !== "-" ? it.UpdatedDate : "";
      if (d > entry.lastDate) entry.lastDate = d;
    });

    donorItemNet.forEach((entry) => {
      const remainingDonatedQty = Math.max(0, entry.netQty);
      if (remainingDonatedQty <= 0 && entry.count <= 0) return;
      const unitBuyPrice = latestBuyPriceByName.get(entry.itemKey) || entry.fallbackBuy || 0;
      const val = remainingDonatedQty * unitBuyPrice;

      const m = ensureMember(entry.donor);
      m.itemValue += val;
      m.itemQty += remainingDonatedQty;
      m.total += val;
      m.count += entry.count;
      if (entry.lastDate > m.lastDate) m.lastDate = entry.lastDate;
    });

    return [...map.values()].sort((a, b) => b.total - a.total || b.itemQty - a.itemQty);
  }

  function renderLeaderboard() {
    const all = computeLeaderboard();
    const q = ($("memberSearch").value || "").trim().toLowerCase();

    const podiumEl = $("podiumGrid");
    if (!all.length) {
      podiumEl.innerHTML = "";
    } else {
      podiumEl.innerHTML = all.slice(0, 3).map((m, idx) => `
        <article class="podium-card podium-${idx + 1}">
          <div class="podium-medal"><span class="rank-circle rank-${idx + 1}" style="width:36px;height:36px;font-size:0.95rem;">#${idx + 1}</span></div>
          <div class="podium-name">${escapeHtml(m.member)}</div>
          <div class="podium-total">${formatMoney(m.total)}</div>
          <div class="podium-meta">
            เงิน ${formatMoney(m.donate)} • ไอเท็ม ${formatMoney(m.itemValue)}${m.itemQty > 0 ? ` (${m.itemQty} ชิ้น)` : ""} • ค่าบำรุง ${formatMoney(m.dues)}
          </div>
        </article>
      `).join("");
    }

    const filtered = q ? all.filter((m) => m.member.toLowerCase().includes(q)) : all;
    const tbody = $("leaderboardTableBody");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">ยังไม่มีข้อมูล</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((m) => {
      const rank = all.indexOf(m) + 1;
      return `
        <tr>
          <td class="text-center"><span class="rank-circle ${rank <= 3 ? `rank-${rank}` : ""}">${rank}</span></td>
          <td><strong>${escapeHtml(m.member)}</strong></td>
          <td class="text-right num">${formatMoney(m.donate)}</td>
          <td class="text-right num">${formatMoney(m.dues)}</td>
          <td class="text-right num" style="color: #7dd3fc;">
            ${formatMoney(m.itemValue)}
            ${m.itemQty > 0 ? `<span class="sub-note">${m.itemQty.toLocaleString("th-TH")} ชิ้น</span>` : ""}
          </td>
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
      tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">ยังไม่มีข้อมูล</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((d) => {
      const pct = d.MonthlyTarget > 0 ? Math.min(100, Math.round((d.PaidThisMonth / d.MonthlyTarget) * 100)) : 0;
      const barClass = pct >= 100 ? "" : pct > 0 ? "partial" : "zero";
      return `
        <tr>
          <td><strong>${escapeHtml(d.Member)}</strong></td>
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

  function switchTab(tabName) {
    if (tabName !== "shop" && !isAdminUnlocked()) {
      openAdminLoginModal();
      return;
    }
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
  }

  // ---------- Quick Add Transaction Modal ----------
  function openTxModal() {
    const modal = $("txModal");
    if (!modal) return;
    $("txForm").reset();
    $("txTypeInput").value = "รายรับ";
    $("txRecorderInput").value = localStorage.getItem("oriental_recorder_name") || CFG.treasurerName || "เหรัญญิกกิลด์";
    document.querySelectorAll("#txModal .tx-pill").forEach((p) => p.classList.toggle("active", p.dataset.txType === "รายรับ"));
    clearTxProof();
    txBuyItemExistingProofUrl = "";
    if ($("txBuyToVaultCheck")) $("txBuyToVaultCheck").checked = false;
    if ($("txBuyToVaultWrap")) $("txBuyToVaultWrap").style.display = "none";
    if ($("txBuyToVaultFields")) $("txBuyToVaultFields").style.display = "none";
    if ($("txBuyPreviewText")) { $("txBuyPreviewText").style.display = "none"; $("txBuyPreviewText").textContent = ""; }
    const st = $("txFormStatus");
    if (st) { st.textContent = ""; st.className = "gxp-discord-status"; }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    setTimeout(() => { $("txAmountInput").focus(); }, 60);
  }

  function syncTxBuyToVaultUI() {
    const isExpense = ($("txTypeInput")?.value || "") === "รายจ่าย";
    const wrap = $("txBuyToVaultWrap");
    const chk = $("txBuyToVaultCheck");
    const fields = $("txBuyToVaultFields");
    if (wrap) wrap.style.display = isExpense ? "block" : "none";
    if (!isExpense && chk) chk.checked = false;
    const active = isExpense && Boolean(chk && chk.checked);
    if (fields) fields.style.display = active ? "block" : "none";
    if (active) {
      if ($("txCategoryInput")) $("txCategoryInput").value = "รับซื้อไอเทมเข้าคลัง";
      if ($("txMemberInput") && !$("txMemberInput").value.trim()) $("txMemberInput").placeholder = "ชื่อผู้ขาย / ตลาดกลาง";
      updateTxBuyCalc();
    } else {
      if ($("txMemberInput")) $("txMemberInput").placeholder = "เช่น Boomduol, KKONGYUU";
      if ($("txBuyPreviewText")) $("txBuyPreviewText").style.display = "none";
    }
  }

  function updateTxBuyCalc(source) {
    const active = ($("txTypeInput")?.value || "") === "รายจ่าย" && Boolean($("txBuyToVaultCheck")?.checked);
    const previewEl = $("txBuyPreviewText");
    if (!active) {
      if (previewEl) previewEl.style.display = "none";
      return;
    }

    const itemName = String($("txBuyItemName")?.value || "").trim();
    const qty = Math.abs(parseNumber($("txBuyItemQty")?.value));
    let total = Math.abs(parseNumber($("txAmountInput")?.value));
    let unit = Math.abs(parseNumber($("txBuyUnitPrice")?.value));

    if (source === "unit" || source === "qty") {
      if (qty > 0 && unit > 0) {
        total = Math.round(qty * unit * 100) / 100;
        if ($("txAmountInput")) $("txAmountInput").value = total;
      } else if (qty > 0 && total > 0 && source === "qty") {
        unit = Math.round((total / qty) * 100) / 100;
        if ($("txBuyUnitPrice")) $("txBuyUnitPrice").value = unit;
      }
    } else if (source === "total") {
      if (qty > 0 && total > 0) {
        unit = Math.round((total / qty) * 100) / 100;
        if ($("txBuyUnitPrice")) $("txBuyUnitPrice").value = unit;
      }
    }

    const effectiveUnit = unit > 0 ? unit : (qty > 0 && total > 0 ? Math.round((total / qty) * 100) / 100 : 0);

    // เติมรายละเอียดอัตโนมัติถ้ายังว่างหรือเป็นข้อความอัตโนมัติเดิม
    const descEl = $("txDescInput");
    if (descEl && itemName && qty > 0) {
      const cur = descEl.value.trim();
      if (!cur || cur.startsWith("ซื้อ ")) {
        descEl.value = effectiveUnit > 0
          ? `ซื้อ ${itemName} ×${qty} เข้าคลัง (ชิ้นละ ${formatMoney(effectiveUnit)})`
          : `ซื้อ ${itemName} ×${qty} เข้าคลัง`;
      }
    }

    if (previewEl) {
      if (itemName && qty > 0 && total > 0) {
        previewEl.style.display = "block";
        previewEl.innerHTML = `หักเงินกองกลาง <strong>-${formatMoney(total)}</strong> → เพิ่ม <strong>${escapeHtml(itemName)} ×${qty}</strong> เข้าคลัง (ทุนซื้อเฉลี่ย <strong>${formatMoney(effectiveUnit)}/ชิ้น</strong>)`;
      } else {
        previewEl.style.display = "none";
      }
    }
  }

  function renderTxBuyItemPicker(query) {
    const dd = $("txBuyItemPickerDropdown");
    if (!dd) return;

    const stacked = computeStackedShopItems();
    const catalog = Array.isArray(window.ITEMS_CATALOG) ? window.ITEMS_CATALOG : [];
    const q = String(query || "").trim().toLowerCase();

    const seen = new Set();
    const combined = [];
    stacked.forEach((item) => {
      const k = item.ItemName.toLowerCase().replace(/\s+/g, " ");
      seen.add(k);
      combined.push({
        name: item.ItemName,
        category: item.Category,
        buyPrice: item.BuyPrice || "",
        sellPrice: item.SellPrice || "",
        proof: item.ProofURL || findCatalogIcon(item.ItemName),
        meta: `ในคลัง • คงเหลือ ${item.remainingQty} • รับซื้อ ${item.BuyPrice > 0 ? formatMoney(item.BuyPrice) : "-"} / ขาย ${item.SellPrice > 0 ? formatMoney(item.SellPrice) : "-"}`
      });
    });
    catalog.forEach((c) => {
      const k = String(c.name || "").toLowerCase().replace(/\s+/g, " ");
      if (!k || seen.has(k)) return;
      seen.add(k);
      combined.push({
        name: c.name,
        category: c.category || "วัตถุดิบ",
        buyPrice: "",
        sellPrice: "",
        proof: c.icon || "",
        meta: `ฐานข้อมูล 12 หาง • ${c.category || "วัตถุดิบ"}`
      });
    });

    const matches = q ? combined.filter((i) => `${i.name} ${i.category}`.toLowerCase().includes(q)) : combined;
    if (!matches.length) {
      dd.innerHTML = `<div class="item-picker-empty">${q ? `ไม่พบ "${escapeHtml(q)}" — พิมพ์ต่อเพื่อสร้างไอเทมใหม่ได้เลย` : "ยังไม่มีรายการไอเทม"}</div>`;
      dd.style.display = "block";
      return;
    }

    dd.innerHTML = matches.slice(0, 30).map((item) => {
      const thumb = item.proof ? toDisplayImageUrl(item.proof) : "assets/vault-reliquary.jpg";
      return `
        <div class="item-picker-option"
          data-tx-pick-name="${escapeHtml(item.name)}"
          data-tx-pick-cat="${escapeHtml(item.category)}"
          data-tx-pick-buy="${item.buyPrice}"
          data-tx-pick-sell="${item.sellPrice}"
          data-tx-pick-proof="${escapeHtml(item.proof)}">
          <img src="${escapeHtml(thumb)}" alt="" class="item-picker-thumb" loading="lazy" onerror="this.src='assets/vault-reliquary.jpg'" />
          <div class="item-picker-info">
            <div class="item-picker-name">${escapeHtml(item.name)}</div>
            <div class="item-picker-meta">${escapeHtml(item.meta)}</div>
          </div>
        </div>
      `;
    }).join("");
    dd.style.display = "block";
  }

  function closeTxModal() {
    const modal = $("txModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    clearTxProof();
  }

  function clearTxProof() {
    txProofBase64 = "";
    const fileInput = $("txProofFile");
    if (fileInput) fileInput.value = "";
    const wrap = $("txProofPreviewWrap");
    if (wrap) wrap.style.display = "none";
    const img = $("txProofPreviewImg");
    if (img) img.src = "";
  }

  function compressImageFile(file, maxSideOverride, qualityOverride) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const maxSide = maxSideOverride || 1200;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          const ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", qualityOverride || 0.85));
      };
      img.onerror = (err) => { URL.revokeObjectURL(url); reject(err); };
      img.src = url;
    });
  }

  async function handleTxProofFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      txProofBase64 = await compressImageFile(file);
      $("txProofPreviewImg").src = txProofBase64;
      $("txProofPreviewWrap").style.display = "flex";
    } catch (err) {
      console.error(err);
    }
  }

  async function submitQuickTransaction(e) {
    e.preventDefault();
    const statusEl = $("txFormStatus");
    const btn = $("btnSubmitTx");
    const scriptUrl = String(CFG.appsScriptUrl || "").trim();

    if (!scriptUrl || !scriptUrl.startsWith("https://script.google.com/")) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "ยังไม่ได้ตั้งค่า appsScriptUrl ใน config.js";
      return;
    }

    const type = $("txTypeInput").value || "รายรับ";
    const amount = parseNumber($("txAmountInput").value);
    const member = ($("txMemberInput").value || "").trim();
    const category = ($("txCategoryInput").value || "ทั่วไป").trim();
    const description = ($("txDescInput").value || "").trim();
    const recorder = ($("txRecorderInput").value || CFG.treasurerName || "เหรัญญิกกิลด์").trim();
    const note = ($("txNoteInput").value || "").trim();
    const sendDiscord = $("txSendDiscord").checked;
    const isBuyToVault = type === "รายจ่าย" && Boolean($("txBuyToVaultCheck")?.checked);

    let buyToVault = null;
    if (isBuyToVault) {
      const bvName = String($("txBuyItemName")?.value || "").trim();
      const bvQty = Math.abs(parseNumber($("txBuyItemQty")?.value));
      const bvUnit = Math.abs(parseNumber($("txBuyUnitPrice")?.value));
      const bvSell = Math.abs(parseNumber($("txBuySellPrice")?.value));
      const bvCat = String($("txBuyItemCategory")?.value || "วัตถุดิบ").trim();

      if (!bvName || !bvQty || bvQty <= 0) {
        statusEl.className = "gxp-discord-status err";
        statusEl.textContent = "กรุณากรอกชื่อไอเทมและจำนวนที่ซื้อเข้าคลังให้ครบ";
        return;
      }
      const computedUnit = bvUnit > 0 ? bvUnit : (amount > 0 ? Math.round((amount / bvQty) * 100) / 100 : 0);
      buyToVault = {
        itemName: bvName,
        quantity: bvQty,
        category: bvCat,
        buyPrice: computedUnit,
        sellPrice: bvSell || 0,
        proofUrl: txBuyItemExistingProofUrl || findCatalogIcon(bvName) || ""
      };
    }

    if (!amount || amount <= 0 || !member || !description) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "กรุณากรอกจำนวนเงิน ชื่อสมาชิก และรายละเอียดให้ครบ";
      return;
    }

    localStorage.setItem("oriental_recorder_name", recorder);

    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "กำลังบันทึก...";
    statusEl.className = "gxp-discord-status";
    statusEl.textContent = isBuyToVault ? "กำลังหักเงินและเพิ่มไอเทมเข้าคลัง..." : "กำลังบันทึกลง Google Sheets...";

    try {
      const payload = {
        action: "add_transaction",
        type,
        amount,
        member,
        category,
        description,
        recorder,
        note,
        sendDiscord,
        proofBase64: txProofBase64,
        buyToVault
      };

      const res = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow"
      });

      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (_) { json = { ok: res.ok }; }

      if (!json.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }

      if (json.discordWarning) {
        statusEl.className = "gxp-discord-status err";
        statusEl.textContent = json.itemId
          ? `บันทึก ${json.txId || "สำเร็จ"} + ${json.itemId} ลงชีตแล้ว แต่ Discord ติดจำกัดชั่วคราว (429) — ไม่ต้องกดซ้ำ`
          : `บันทึก ${json.txId || "สำเร็จ"} ลงชีตแล้ว แต่ Discord ติดจำกัดชั่วคราว (429) — ไม่ต้องกดซ้ำ`;
        setTimeout(() => { loadAllData(); }, 900);
      } else {
        statusEl.className = "gxp-discord-status ok";
        statusEl.textContent = json.itemId
          ? `บันทึก ${json.txId || "สำเร็จ"} + เพิ่ม ${json.itemId} เข้าคลังเรียบร้อยแล้ว`
          : `บันทึก ${json.txId || "สำเร็จ"} เรียบร้อยแล้ว`;

        // รีเฟรชยอดบนหน้าเว็บทันที
        setTimeout(() => {
          closeTxModal();
          loadAllData();
        }, 650);
      }
    } catch (err) {
      console.error(err);
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = `บันทึกไม่สำเร็จ: ${err.message || err}`;
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  // ---------- Quick Add Vault Item Modal ----------
  function openItemModal() {
    const modal = $("itemModal");
    if (!modal) return;
    $("itemForm").reset();
    $("itemStatusInput").value = "พร้อมใช้";
    $("itemHolderInput").value = localStorage.getItem("oriental_recorder_name") || CFG.treasurerName || "เหรัญญิกกิลด์";
    document.querySelectorAll(".item-status-pill").forEach((p) => p.classList.toggle("active", p.dataset.itemStatus === "พร้อมใช้"));
    clearItemProof();
    itemBatchQueue = [];
    renderItemBatchQueue();
    if ($("itemTotalSaleInput")) $("itemTotalSaleInput").value = "";
    renderItemDonorSuggestions("");
    updateItemSaleConvertPreview();
    const st = $("itemFormStatus");
    if (st) { st.textContent = ""; st.className = "gxp-discord-status"; }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    setTimeout(() => { $("itemNameInput").focus(); }, 60);
  }

  function getDonorsForItem(itemName) {
    const target = String(itemName || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (!target) return [];
    const map = new Map();
    state.items.forEach((it) => {
      const name = String(it.ItemName || "").trim().toLowerCase().replace(/\s+/g, " ");
      if (name !== target) return;
      const donor = String(it.Donor || "").trim();
      if (!donor || donor === "-") return;
      const st = String(it.Status || "พร้อมใช้").trim();
      if (st === "ยืมอยู่" || st === "จองแล้ว") return;
      const qty = Math.abs(it.Quantity || 0);
      const cur = map.get(donor) || 0;
      map.set(donor, (st === "ขายแล้ว" || st === "ขายออก") ? cur - qty : cur + qty);
    });
    return [...map.entries()]
      .map(([donor, remaining]) => ({ donor, remaining }))
      .filter((d) => d.remaining > 0)
      .sort((a, b) => b.remaining - a.remaining);
  }

  function renderItemDonorSuggestions(itemName, autoFillSingle) {
    const box = $("itemDonorSuggestions");
    if (!box) return;
    const donors = getDonorsForItem(itemName);
    if (!donors.length) {
      box.style.display = "none";
      box.innerHTML = "";
      return;
    }
    if (autoFillSingle && donors.length === 1 && $("itemDonorInput") && !$("itemDonorInput").value.trim()) {
      $("itemDonorInput").value = donors[0].donor;
    }
    const curVal = ($("itemDonorInput") ? $("itemDonorInput").value : "").trim().toLowerCase();
    box.innerHTML = donors.map((d) => `
      <button type="button" class="donor-chip-btn ${d.donor.toLowerCase() === curVal ? "active" : ""}"
        data-pick-donor="${escapeHtml(d.donor)}" data-pick-donor-qty="${d.remaining}">
        ${escapeHtml(d.donor)} (${d.remaining.toLocaleString("th-TH")} ชิ้น)
      </button>
    `).join("");
    box.style.display = "flex";
  }

  function updateItemSaleConvertPreview(changedSource) {
    const bar = $("itemSaleConvertBar");
    const txt = $("itemSaleConvertText");
    const totalInput = $("itemTotalSaleInput");
    const unitInput = $("itemSellPriceInput");
    if (!bar || !txt) return;

    const status = $("itemStatusInput") ? $("itemStatusInput").value : "";
    if (status !== "ขายแล้ว") {
      bar.style.display = "none";
      return;
    }

    const qty = parseNumber($("itemQtyInput") ? $("itemQtyInput").value : 0);
    let unitPrice = parseNumber(unitInput ? unitInput.value : 0);
    let totalSale = parseNumber(totalInput ? totalInput.value : 0);

    // คำนวณเชื่อมกัน 2 ทาง: กรอกยอดรวม -> หารราคา/ชิ้นให้เอง หรือ กรอกราคา/ชิ้น -> คูณยอดรวมให้เอง
    if (changedSource === "total" && totalSale > 0 && qty > 0 && unitInput) {
      unitPrice = Math.round((totalSale / qty) * 100) / 100;
      unitInput.value = unitPrice;
    } else if ((changedSource === "unit" || changedSource === "qty") && unitPrice > 0 && qty > 0 && totalInput) {
      totalSale = Math.round(unitPrice * qty * 100) / 100;
      totalInput.value = totalSale;
    } else if (!totalSale && unitPrice > 0 && qty > 0) {
      totalSale = Math.round(unitPrice * qty * 100) / 100;
      if (totalInput) totalInput.value = totalSale;
    }

    const donor = ($("itemDonorInput") ? $("itemDonorInput").value : "").trim();
    bar.style.display = "flex";
    if (totalSale > 0) {
      const perUnitText = qty > 0 ? ` (เฉลี่ย ${formatMoney(totalSale / qty)}/ชิ้น)` : "";
      txt.innerHTML = `จะบันทึกเข้ากองกลาง: <strong class="amt-plus">+${formatMoney(totalSale)}</strong>${perUnitText}${donor ? ` • เครดิตให้ผู้บริจาค: <strong>${escapeHtml(donor)}</strong>` : ""}`;
    } else {
      txt.textContent = "กรอกยอดเงินรวมที่ขายได้ (เช่น 240570) หรือกรอกราคาขาย/ชิ้น เพื่อแปลงเข้ากองกลางอัตโนมัติ";
    }
  }

  function readCurrentItemFormDraft() {
    const itemName = ($("itemNameInput").value || "").trim();
    const quantity = parseNumber($("itemQtyInput").value);
    if (!itemName || !quantity || quantity <= 0) return null;
    const status = $("itemStatusInput").value || "พร้อมใช้";
    const totalSaleAmount = parseNumber($("itemTotalSaleInput") ? $("itemTotalSaleInput").value : 0);
    let sellPrice = parseNumber($("itemSellPriceInput").value);
    if (status === "ขายแล้ว" && totalSaleAmount > 0 && !sellPrice && quantity > 0) {
      sellPrice = Math.round((totalSaleAmount / quantity) * 100) / 100;
    }
    const finalTotalSale = status === "ขายแล้ว" ? (totalSaleAmount > 0 ? totalSaleAmount : (sellPrice * quantity)) : 0;
    const autoConvertMoney = status === "ขายแล้ว" && Boolean($("itemAutoConvertMoney") && $("itemAutoConvertMoney").checked) && finalTotalSale > 0;
    return {
      itemName,
      quantity,
      category: ($("itemCategoryInput").value || "อื่นๆ").trim(),
      donor: ($("itemDonorInput") ? $("itemDonorInput").value : "").trim(),
      holder: ($("itemHolderInput").value || CFG.treasurerName || "เหรัญญิกกิลด์").trim(),
      buyPrice: parseNumber($("itemBuyPriceInput").value),
      sellPrice,
      totalSaleAmount: finalTotalSale,
      status,
      autoConvertMoney,
      note: ($("itemNoteInput").value || "").trim(),
      proofUrl: itemProofBase64 ? "" : itemExistingProofUrl,
      proofBase64: itemProofBase64
    };
  }

  function renderItemBatchQueue() {
    const listEl = $("itemBatchQueueList");
    const badgeEl = $("itemQueueCountBadge");
    const submitBtn = $("btnSubmitItem");
    if (!listEl || !badgeEl) return;

    if (!itemBatchQueue.length) {
      listEl.style.display = "none";
      listEl.innerHTML = "";
      badgeEl.style.display = "none";
      if (submitBtn) submitBtn.textContent = "บันทึกไอเทม";
      return;
    }

    badgeEl.style.display = "inline-block";
    badgeEl.textContent = `ในคิว ${itemBatchQueue.length} รายการ`;
    if (submitBtn) submitBtn.textContent = `บันทึกทั้งหมด (${itemBatchQueue.length} รายการ)`;

    listEl.style.display = "flex";
    listEl.innerHTML = itemBatchQueue.map((it, idx) => {
      const thumb = it.proofBase64 || (it.proofUrl ? toDisplayImageUrl(it.proofUrl) : findCatalogIcon(it.itemName)) || "assets/vault-reliquary.jpg";
      return `
        <div class="batch-queue-row">
          <div class="batch-queue-left">
            <img src="${escapeHtml(thumb)}" alt="" onerror="this.src='assets/vault-reliquary.jpg'" />
            <div>
              <strong>${escapeHtml(it.itemName)}</strong> × <strong>${it.quantity}</strong>
              <span class="badge ${getStatusBadgeClass(it.status)}" style="margin-left: 6px;">${escapeHtml(it.status)}</span>
            </div>
          </div>
          <button type="button" class="batch-queue-remove" data-remove-queue="${idx}" title="ลบออกจากคิว">✕</button>
        </div>
      `;
    }).join("");
  }

  function addCurrentItemToQueue() {
    const statusEl = $("itemFormStatus");
    const draft = readCurrentItemFormDraft();
    if (!draft) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "กรุณากรอกชื่อไอเทมและจำนวนก่อนเพิ่มเข้าคิว";
      $("itemNameInput").focus();
      return;
    }
    itemBatchQueue.push(draft);
    renderItemBatchQueue();

    // รีเซ็ตเฉพาะช่องรายการ (คงผู้ถือครองและสถานะไว้ให้กรอกต่อไวๆ)
    $("itemNameInput").value = "";
    $("itemQtyInput").value = "";
    $("itemBuyPriceInput").value = "";
    $("itemSellPriceInput").value = "";
    $("itemNoteInput").value = "";
    clearItemProof();
    statusEl.className = "gxp-discord-status ok";
    statusEl.textContent = `เพิ่ม "${draft.itemName}" เข้าคิวแล้ว (รวม ${itemBatchQueue.length} รายการ)`;
    $("itemNameInput").focus();
  }

  function closeItemModal() {
    const modal = $("itemModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    clearItemProof();
  }

  function clearItemProof() {
    itemProofBase64 = "";
    itemExistingProofUrl = "";
    const fileInput = $("itemProofFile");
    if (fileInput) fileInput.value = "";
    const wrap = $("itemProofPreviewWrap");
    if (wrap) wrap.style.display = "none";
    const img = $("itemProofPreviewImg");
    if (img) img.src = "";
  }

  function renderItemPickerDropdown(query) {
    const dd = $("itemPickerDropdown");
    if (!dd) return;

    const stacked = computeStackedShopItems();
    const catalog = Array.isArray(window.ITEMS_CATALOG) ? window.ITEMS_CATALOG : [];
    const q = String(query || "").trim().toLowerCase();

    // รวมรายการในคลังกิลด์ (ขึ้นก่อน) + ฐานข้อมูลไอเทม 12 หางทั้งหมด (ไม่ซ้ำชื่อ)
    const seen = new Set();
    const combined = [];

    stacked.forEach((item) => {
      const k = item.ItemName.toLowerCase().replace(/\s+/g, " ");
      seen.add(k);
      combined.push({
        name: item.ItemName,
        category: item.Category,
        buyPrice: item.BuyPrice || "",
        sellPrice: item.SellPrice || "",
        proof: item.ProofURL || findCatalogIcon(item.ItemName),
        meta: `ในคลัง • คงเหลือ ${item.remainingQty} • รับซื้อ ${item.BuyPrice > 0 ? formatMoney(item.BuyPrice) : "-"} / ขาย ${item.SellPrice > 0 ? formatMoney(item.SellPrice) : "-"}`
      });
    });

    catalog.forEach((c) => {
      const k = String(c.name || "").toLowerCase().replace(/\s+/g, " ");
      if (!k || seen.has(k)) return;
      seen.add(k);
      combined.push({
        name: c.name,
        category: c.category || "วัตถุดิบ",
        buyPrice: "",
        sellPrice: "",
        proof: c.icon || "",
        meta: `ฐานข้อมูล 12 หาง • ${c.category || "วัตถุดิบ"}`
      });
    });

    const matches = q
      ? combined.filter((i) => `${i.name} ${i.category}`.toLowerCase().includes(q))
      : combined;

    if (!matches.length) {
      dd.innerHTML = `<div class="item-picker-empty">${q ? `ไม่พบ "${escapeHtml(q)}" — พิมพ์ต่อเพื่อสร้างไอเทมใหม่ได้เลย` : "ยังไม่มีรายการไอเทม"}</div>`;
      dd.style.display = "block";
      return;
    }

    dd.innerHTML = matches.slice(0, 30).map((item) => {
      const thumb = item.proof ? toDisplayImageUrl(item.proof) : "assets/vault-reliquary.jpg";
      return `
        <div class="item-picker-option"
          data-pick-name="${escapeHtml(item.name)}"
          data-pick-cat="${escapeHtml(item.category)}"
          data-pick-buy="${item.buyPrice}"
          data-pick-sell="${item.sellPrice}"
          data-pick-proof="${escapeHtml(item.proof)}">
          <img src="${escapeHtml(thumb)}" alt="" class="item-picker-thumb" loading="lazy" onerror="this.src='assets/vault-reliquary.jpg'" />
          <div class="item-picker-info">
            <div class="item-picker-name">${escapeHtml(item.name)}</div>
            <div class="item-picker-meta">${escapeHtml(item.meta)}</div>
          </div>
        </div>
      `;
    }).join("");
    dd.style.display = "block";
  }

  function hideItemPickerDropdown() {
    const dd = $("itemPickerDropdown");
    if (dd) dd.style.display = "none";
  }

  async function handleItemProofFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      // ย่อขนาดไอคอนไอเทมให้คมชัดและขนาดเบา (~6-15KB) เพื่อบันทึกได้เสมอ
      itemProofBase64 = await compressImageFile(file, 240, 0.82);
      $("itemProofPreviewImg").src = itemProofBase64;
      $("itemProofPreviewWrap").style.display = "flex";
    } catch (err) {
      console.error(err);
    }
  }

  function loadCanvasImage(src) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const img = new Image();
      img.crossOrigin = "anonymous";
      const timer = setTimeout(() => resolve(null), 3500);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  // ---------- Render Dark-Gold Vault Summary Table JPEG (with Item Icons) for Discord ----------
  async function buildVaultTableBase64(extraNewItem) {
    // รองรับส่ง previewRows เป็น array หรือ object เดียว
    const extraList = Array.isArray(extraNewItem) ? extraNewItem : (extraNewItem ? [extraNewItem] : null);
    const stacked = computeStackedShopItems(extraList);
    if (!stacked.length) return "";

    stacked.sort((a, b) => (b.remainingQty > 0 ? 1 : 0) - (a.remainingQty > 0 ? 1 : 0) || b.remainingQty - a.remainingQty);

    // โหลดภาพไอคอนของแต่ละไอเทมพร้อมกัน (รองรับ CORS + fallback ปลอดภัย)
    const iconUrls = stacked.map((item) => {
      const resolved = item.ProofURL || findCatalogIcon(item.ItemName);
      return resolved ? toDisplayImageUrl(resolved) : "assets/vault-reliquary.jpg";
    });
    const loadedIcons = await Promise.all(iconUrls.map((u) => loadCanvasImage(u)));

    const scale = 1.5;
    const width = 1080;
    const padX = 32;
    const headerH = 92;
    const thH = 42;
    const rowH = 50;
    const footerH = 54;
    const height = headerH + thH + stacked.length * rowH + footerH;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    // พื้นหลังกรมเข้มไล่เฉด + กรอบทอง 2 ชั้นสไตล์ Oriental
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "#0a1020");
    bgGrad.addColorStop(0.5, "#101a32");
    bgGrad.addColorStop(1, "#090f1d");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(245, 185, 66, 0.65)";
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, width - 20, height - 20);
    ctx.strokeStyle = "rgba(245, 185, 66, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 16, width - 32, height - 32);

    const totalRem = stacked.reduce((s, i) => s + i.remainingQty, 0);
    const totalSold = stacked.reduce((s, i) => s + i.soldQty, 0);
    // ถ้ามีการขายไอเท็มและติ๊กแปลงเป็นเงินเข้ากองกลาง ให้บวกยอดเงินล่วงหน้าลงในรูปตาราง Discord ด้วย
    const extraSaleIncome = (extraList || []).reduce((sum, it) => {
      if (it && it.autoConvertMoney) {
        const amt = it.totalSaleAmount > 0 ? it.totalSaleAmount : (it.SellPrice * it.Quantity);
        if (amt > 0) return sum + amt;
      }
      return sum;
    }, 0);
    const currentBalance = state.transactions.reduce((s, tx) => s + tx.SignedAmount, 0) + extraSaleIncome;

    // หัวเรื่อง
    ctx.fillStyle = "#fde68a";
    ctx.font = "700 25px Prompt, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`✦ ตารางคลังไอเทมกิลด์ ${CFG.guildName || "Oriental"}`, padX, 48);

    ctx.fillStyle = "#9aa9c4";
    ctx.font = "400 14px Prompt, sans-serif";
    ctx.fillText(`สินค้า ${stacked.length} รายการ  •  คงเหลือรวม ${totalRem.toLocaleString("th-TH")} ชิ้น  •  ขายแล้วรวม ${totalSold.toLocaleString("th-TH")} ชิ้น`, padX, 74);

    // กล่องยอดเงินสะสมกองกลางมุมขวาบน
    ctx.fillStyle = "rgba(34, 197, 94, 0.14)";
    ctx.fillRect(width - padX - 310, 22, 310, 56);
    ctx.strokeStyle = "rgba(74, 222, 128, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(width - padX - 310, 22, 310, 56);

    ctx.textAlign = "right";
    ctx.fillStyle = "#86efac";
    ctx.font = "500 12px Prompt, sans-serif";
    ctx.fillText(`เงินสะสมกองกลาง • อัปเดต ${new Date().toLocaleDateString("th-TH")}`, width - padX - 12, 42);
    ctx.fillStyle = "#4ade80";
    ctx.font = "700 20px Prompt, sans-serif";
    ctx.fillText(formatMoney(currentBalance), width - padX - 12, 68);

    const tableW = width - padX * 2;
    const cols = [
      { label: "#", w: 46, align: "center" },
      { label: "ไอเทม", w: 290, align: "left" },
      { label: "หมวดหมู่", w: 115, align: "center" },
      { label: "คงเหลือ", w: 92, align: "right" },
      { label: "ขายแล้ว", w: 92, align: "right" },
      { label: "ราคารับซื้อ", w: 138, align: "right" },
      { label: "ราคาขาย", w: 138, align: "right" },
      { label: "สถานะ", w: tableW - 911, align: "center" }
    ];

    let y = headerH;

    // หัวตาราง
    ctx.fillStyle = "#162036";
    ctx.fillRect(padX, y, tableW, thH);
    ctx.strokeStyle = "rgba(245, 185, 66, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, y, tableW, thH);

    ctx.fillStyle = "#fde68a";
    ctx.font = "600 14px Prompt, sans-serif";
    let cx = padX;
    cols.forEach((col) => {
      ctx.textAlign = col.align;
      const tx = col.align === "left" ? cx + 14 : (col.align === "right" ? cx + col.w - 12 : cx + col.w / 2);
      ctx.fillText(col.label, tx, y + 26);
      cx += col.w;
    });

    y += thH;

    stacked.forEach((item, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "#10182b" : "#131d33";
      ctx.fillRect(padX, y, tableW, rowH);
      ctx.strokeStyle = "rgba(245, 185, 66, 0.12)";
      ctx.beginPath();
      ctx.moveTo(padX, y + rowH);
      ctx.lineTo(padX + tableW, y + rowH);
      ctx.stroke();

      const vals = [
        `${idx + 1}`,
        item.ItemName,
        item.Category,
        item.remainingQty.toLocaleString("th-TH"),
        item.soldQty.toLocaleString("th-TH"),
        item.BuyPrice > 0 ? formatMoney(item.BuyPrice) : "-",
        item.SellPrice > 0 ? formatMoney(item.SellPrice) : "-",
        item.displayStatus
      ];

      let x = padX;
      cols.forEach((col, i) => {
        if (i === 1) {
          // วาดกรอบสล็อตไอคอน 36x36px หน้าชื่อไอเทม
          const iconX = x + 10;
          const iconY = y + 7;
          const iconSize = 36;
          ctx.fillStyle = "#090e1a";
          ctx.fillRect(iconX, iconY, iconSize, iconSize);
          ctx.strokeStyle = "rgba(245, 185, 66, 0.4)";
          ctx.lineWidth = 1;
          ctx.strokeRect(iconX, iconY, iconSize, iconSize);

          const iconImg = loadedIcons[idx];
          if (iconImg) {
            try {
              const pad = 3;
              const maxS = iconSize - pad * 2;
              const ratio = Math.min(maxS / iconImg.width, maxS / iconImg.height);
              const dw = iconImg.width * ratio;
              const dh = iconImg.height * ratio;
              ctx.drawImage(iconImg, iconX + (iconSize - dw) / 2, iconY + (iconSize - dh) / 2, dw, dh);
            } catch (_) {
              // ข้ามหากติดข้อจำกัดของภาพบางโดเมน
            }
          }

          ctx.textAlign = "left";
          ctx.fillStyle = "#ffffff";
          ctx.font = "600 14.5px Prompt, sans-serif";
          ctx.fillText(vals[i], iconX + iconSize + 12, y + 30);
          x += col.w;
          return;
        }

        ctx.textAlign = col.align;
        const tx = col.align === "left" ? x + 12 : (col.align === "right" ? x + col.w - 12 : x + col.w / 2);
        if (i === 3) { ctx.fillStyle = "#4ade80"; ctx.font = "600 14.5px Prompt, sans-serif"; }
        else if (i === 4) { ctx.fillStyle = "#7dd3fc"; ctx.font = "500 14.5px Prompt, sans-serif"; }
        else if (i === 6) { ctx.fillStyle = "#fde68a"; ctx.font = "600 14.5px Prompt, sans-serif"; }
        else if (i === 7) {
          ctx.fillStyle = item.displayStatus === "พร้อมขาย" ? "#4ade80" : (item.displayStatus === "หมดชั่วคราว" ? "#fb7185" : "#fcd34d");
          ctx.font = "600 13.5px Prompt, sans-serif";
        } else {
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "400 13.5px Prompt, sans-serif";
        }
        ctx.fillText(vals[i], tx, y + 30);
        x += col.w;
      });
      y += rowH;
    });

    ctx.fillStyle = "#64748b";
    ctx.font = "400 12px Prompt, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Oriental Guild Vault • 12 Tails Online (Server Tailsx)", width / 2, height - 22);

    try {
      return canvas.toDataURL("image/jpeg", 0.90);
    } catch (_) {
      return "";
    }
  }

  async function sendVaultTableNow() {
    const btn = $("btnSendVaultTable");
    const scriptUrl = String(CFG.appsScriptUrl || "").trim();
    if (!scriptUrl || !scriptUrl.startsWith("https://script.google.com/")) {
      alert("ยังไม่ได้ตั้งค่า appsScriptUrl ใน config.js");
      return;
    }
    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = "กำลังสร้างตาราง...";
    const vaultTableBase64 = await buildVaultTableBase64(null);
    if (!vaultTableBase64) {
      alert("ยังไม่มีรายการไอเทมในคลัง");
      btn.disabled = false;
      btn.textContent = orig;
      return;
    }

    btn.textContent = "กำลังส่งเข้า Discord...";
    try {
      const res = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "send_vault_table", vaultTableBase64 }),
        redirect: "follow"
      });
      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (_) { json = { ok: res.ok }; }
      if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      btn.textContent = "ส่งตารางเข้า Discord แล้ว";
      setTimeout(() => { btn.textContent = orig; }, 2000);
    } catch (err) {
      alert(`ส่งไม่สำเร็จ: ${err.message || err}`);
      btn.textContent = orig;
    } finally {
      btn.disabled = false;
    }
  }

  async function submitQuickItem(e) {
    e.preventDefault();
    const statusEl = $("itemFormStatus");
    const btn = $("btnSubmitItem");
    const scriptUrl = String(CFG.appsScriptUrl || "").trim();

    if (!scriptUrl || !scriptUrl.startsWith("https://script.google.com/")) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "ยังไม่ได้ตั้งค่า appsScriptUrl ใน config.js";
      return;
    }

    const itemsToSave = [...itemBatchQueue];
    const currentDraft = readCurrentItemFormDraft();
    if (currentDraft) itemsToSave.push(currentDraft);

    if (!itemsToSave.length) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "กรุณากรอกชื่อไอเทมและจำนวนอย่างน้อย 1 รายการ";
      return;
    }

    const sendDiscord = $("itemSendDiscord").checked;
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = `กำลังบันทึก (${itemsToSave.length} รายการ)...`;
    statusEl.className = "gxp-discord-status";
    statusEl.textContent = "กำลังบันทึกข้อมูลลง Google Sheets และสร้างตารางคลัง...";

    try {
      const today = new Date().toISOString().slice(0, 10);
      const previewRows = itemsToSave.map((it) => ({
        ItemID: "NEW",
        ItemName: it.itemName,
        Category: it.category,
        Quantity: it.quantity,
        Holder: it.holder,
        Donor: it.donor,
        Status: it.status,
        UpdatedDate: today,
        ProofURL: it.proofUrl,
        Note: it.note,
        BuyPrice: it.buyPrice,
        SellPrice: it.sellPrice,
        totalSaleAmount: it.totalSaleAmount,
        autoConvertMoney: it.autoConvertMoney
      }));

      const vaultTableBase64 = sendDiscord ? await buildVaultTableBase64(previewRows) : "";

      const payload = {
        action: "add_items_batch",
        items: itemsToSave,
        sendDiscord,
        vaultTableBase64
      };

      const res = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "follow"
      });

      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (_) { json = { ok: res.ok }; }

      if (!json.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }

      statusEl.className = "gxp-discord-status ok";
      statusEl.textContent = `บันทึกครบ ${json.savedCount || itemsToSave.length} รายการเรียบร้อยแล้ว`;

      setTimeout(() => {
        closeItemModal();
        loadAllData();
      }, 650);
    } catch (err) {
      console.error(err);
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = `บันทึกไม่สำเร็จ: ${err.message || err}`;
    } finally {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  // ---------- Edit Item Price & Image Modal ----------
  function clearEditItemImg() {
    editItemImgBase64 = "";
    if ($("editItemImageFile")) $("editItemImageFile").value = "";
    if ($("editItemImgPreviewWrap")) $("editItemImgPreviewWrap").style.display = "none";
    if ($("editItemImgPreview")) $("editItemImgPreview").src = "";
  }

  async function handleEditItemImgFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      editItemImgBase64 = await compressImageFile(file, 240, 0.82);
      $("editItemImgPreview").src = editItemImgBase64;
      $("editItemImgPreviewWrap").style.display = "flex";
    } catch (err) {
      console.error(err);
    }
  }

  function openEditPriceModal(itemId, itemName, buyPrice, sellPrice, proofUrl, donor) {
    const modal = $("editPriceModal");
    if (!modal) return;
    $("editPriceItemId").value = itemId;
    $("editPriceMeta").textContent = `${itemId} • ${itemName}`;
    $("editBuyPriceInput").value = buyPrice || "";
    $("editSellPriceInput").value = sellPrice || "";
    if ($("editItemDonorInput")) $("editItemDonorInput").value = donor || "";
    $("editItemImageUrl").value = proofUrl || "";
    clearEditItemImg();
    if (proofUrl) {
      $("editItemImgPreview").src = toDisplayImageUrl(proofUrl);
      $("editItemImgPreviewWrap").style.display = "flex";
    }
    const st = $("editPriceStatus");
    if (st) { st.textContent = ""; st.className = "gxp-discord-status"; }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    setTimeout(() => { $("editBuyPriceInput").focus(); }, 60);
  }

  function closeEditPriceModal() {
    const modal = $("editPriceModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    clearEditItemImg();
  }

  async function submitEditPrice(e) {
    e.preventDefault();
    const statusEl = $("editPriceStatus");
    const btn = $("btnSavePrice");
    const scriptUrl = String(CFG.appsScriptUrl || "").trim();

    if (!scriptUrl || !scriptUrl.startsWith("https://script.google.com/")) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "ยังไม่ได้ตั้งค่า appsScriptUrl ใน config.js";
      return;
    }

    const itemId = $("editPriceItemId").value;
    const buyPrice = parseNumber($("editBuyPriceInput").value);
    const sellPrice = parseNumber($("editSellPriceInput").value);
    const donor = ($("editItemDonorInput") ? $("editItemDonorInput").value : "").trim();
    const proofUrl = ($("editItemImageUrl").value || "").trim();

    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = "กำลังบันทึก...";
    statusEl.className = "gxp-discord-status";
    statusEl.textContent = "กำลังอัปเดตข้อมูลลง Google Sheets...";

    try {
      const res = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "update_item_price",
          itemId,
          buyPrice,
          sellPrice,
          donor,
          proofUrl,
          proofBase64: editItemImgBase64
        }),
        redirect: "follow"
      });
      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (_) { json = { ok: res.ok }; }
      if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`);

      statusEl.className = "gxp-discord-status ok";
      statusEl.textContent = "อัปเดตราคาและรูปภาพเรียบร้อยแล้ว";
      setTimeout(() => {
        closeEditPriceModal();
        loadAllData();
      }, 500);
    } catch (err) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = `อัปเดตไม่สำเร็จ: ${err.message || err}`;
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  }

  // ---------- Payout Checklist (GXP_Rewards) ----------
  function getPayoutRowKey(row) {
    return `${row.roundKey}|${row.Rank}|${row.Member}`;
  }

  function getEffectivePayoutStatus(row) {
    const key = getPayoutRowKey(row);
    const draft = payoutDraftMap.get(key);
    return draft ? draft.status : row.Status;
  }

  function getPayoutRounds() {
    const map = new Map();
    state.gxpRewards.forEach((r) => {
      if (!map.has(r.roundKey)) {
        map.set(r.roundKey, {
          roundKey: r.roundKey,
          roundDate: r.RoundDate,
          reportTitle: r.ReportTitle,
          count: 0,
          totalReward: 0,
          latestIndex: r._origIndex
        });
      }
      const g = map.get(r.roundKey);
      g.count += 1;
      g.totalReward += r.Reward;
      if (r._origIndex > g.latestIndex) g.latestIndex = r._origIndex;
    });
    return [...map.values()].sort((a, b) =>
      String(b.roundDate || "").localeCompare(String(a.roundDate || "")) || b.latestIndex - a.latestIndex
    );
  }

  function updatePayoutSaveButton() {
    const btn = $("btnSavePayoutChecklist");
    if (!btn) return;
    const count = payoutDraftMap.size;
    btn.disabled = count === 0;
    btn.textContent = `บันทึกเช็คลิสต์ (${count})`;
  }

  function renderPayoutChecklist() {
    const roundSel = $("payoutRoundSelect");
    const tbody = $("payoutTableBody");
    if (!roundSel || !tbody) return;

    const rounds = getPayoutRounds();
    const prevVal = roundSel.value;

    if (!rounds.length) {
      roundSel.innerHTML = `<option value="">ยังไม่มีรอบการแจกเงิน</option>`;
      $("payoutPaidCount").textContent = "0";
      $("payoutTotalCount").textContent = "0";
      $("payoutPctText").textContent = "0%";
      $("payoutPaidMoney").textContent = formatMoney(0);
      $("payoutRemainMoney").textContent = formatMoney(0);
      $("payoutProgressFill").style.width = "0%";
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">ยังไม่มีรายชื่อการแจกเงินในแท็บ GXP_Rewards</td></tr>`;
      updatePayoutSaveButton();
      return;
    }

    roundSel.innerHTML = rounds.map((rd) => {
      const label = `${rd.roundDate || "-"} • ${rd.reportTitle} (${rd.count} คน)`;
      return `<option value="${escapeHtml(rd.roundKey)}">${escapeHtml(label)}</option>`;
    }).join("");

    if (prevVal && rounds.some((r) => r.roundKey === prevVal)) {
      roundSel.value = prevVal;
    } else {
      roundSel.value = rounds[0].roundKey;
    }

    const activeRoundKey = roundSel.value;
    const roundRows = state.gxpRewards
      .filter((r) => r.roundKey === activeRoundKey)
      .sort((a, b) => a.Rank - b.Rank || a._origIndex - b._origIndex);

    // Summary KPIs for the selected round (live with draft, excluding ตัดสิทธิ์)
    let paidCount = 0;
    let dqCount = 0;
    let paidMoney = 0;
    let eligibleTotalMoney = 0;
    roundRows.forEach((r) => {
      const eff = getEffectivePayoutStatus(r);
      if (eff.startsWith("ตัดสิทธิ์")) {
        dqCount += 1;
        return;
      }
      eligibleTotalMoney += r.Reward;
      if (eff === "จ่ายแล้ว") {
        paidCount += 1;
        paidMoney += r.Reward;
      }
    });
    const eligibleCount = Math.max(0, roundRows.length - dqCount);
    const remainMoney = Math.max(0, eligibleTotalMoney - paidMoney);
    const pct = eligibleCount > 0 ? Math.round((paidCount / eligibleCount) * 100) : 0;

    $("payoutPaidCount").textContent = String(paidCount);
    $("payoutTotalCount").textContent = String(eligibleCount);
    $("payoutPctText").textContent = dqCount > 0 ? `${pct}% • ตัดสิทธิ์ ${dqCount} คน` : `${pct}%`;
    $("payoutPaidMoney").textContent = formatMoney(paidMoney);
    $("payoutRemainMoney").textContent = formatMoney(remainMoney);
    $("payoutProgressFill").style.width = `${pct}%`;

    const q = String($("payoutSearch")?.value || "").trim().toLowerCase();
    const stFilter = String($("payoutStatusFilter")?.value || "");

    const filtered = roundRows.filter((r) => {
      const eff = getEffectivePayoutStatus(r);
      if (stFilter && eff !== stFilter) return false;
      if (q) {
        const hay = `${r.Rank} ${r.Member} ${r.Condition}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">ไม่พบรายชื่อตามเงื่อนไขที่ค้นหา</td></tr>`;
      updatePayoutSaveButton();
      return;
    }

    tbody.innerHTML = filtered.map((r) => {
      const key = getPayoutRowKey(r);
      const eff = getEffectivePayoutStatus(r);
      const isPaid = eff === "จ่ายแล้ว";
      const isDq = eff.startsWith("ตัดสิทธิ์");
      const isDirty = payoutDraftMap.has(key);
      const rowClasses = [
        isPaid ? "payout-row-paid" : "",
        isDq ? "payout-row-dq" : "",
        isDirty ? "payout-row-dirty" : ""
      ].filter(Boolean).join(" ");

      let statusBadge = `<span class="badge badge-unpaid">รอจ่าย${isDirty ? " *" : ""}</span>`;
      if (isPaid) statusBadge = `<span class="badge badge-ready">จ่ายแล้ว${isDirty ? " *" : ""}</span>`;
      else if (isDq) statusBadge = `<span class="badge badge-expense">ตัดสิทธิ์ (2 ไอดี)${isDirty ? " *" : ""}</span>`;

      const rewardM = r.Reward >= 1000000
        ? ` <small style="color:var(--text-muted);font-weight:500;">(${(r.Reward / 1000000).toFixed(2)} M)</small>`
        : "";

      return `
        <tr class="${rowClasses}">
          <td class="text-center">
            <div class="payout-action-cell">
              <button type="button" class="payout-check-btn ${isPaid ? "checked" : ""}" data-payout-key="${escapeHtml(key)}" title="${isPaid ? "คลิกเพื่อเปลี่ยนเป็นรอจ่าย" : "คลิกเพื่อเช็คว่าจ่ายแล้ว"}">
                ${isPaid ? "✓" : ""}
              </button>
              <button type="button" class="payout-dq-btn ${isDq ? "active" : ""}" data-payout-dq="${escapeHtml(key)}" title="${isDq ? "คลิกเพื่อยกเลิกการตัดสิทธิ์" : "ตัดสิทธิ์เนื่องจากมี 2 ไอดี"}">
                ${isDq ? "ยกเลิก" : "ตัดสิทธิ์"}
              </button>
            </div>
          </td>
          <td class="text-center" style="font-weight:700;color:var(--text-muted);">${r.Rank}</td>
          <td style="font-weight:700;">${escapeHtml(r.Member)}</td>
          <td class="text-right">${r.GXP.toLocaleString("th-TH")}</td>
          <td class="text-center"><span class="badge badge-dues">${escapeHtml(r.Condition || "-")}</span></td>
          <td class="text-right amt-plus" style="font-weight:700;">${formatMoney(r.Reward)}${rewardM}</td>
          <td class="text-center">${statusBadge}</td>
          <td style="font-size:12px;color:var(--text-muted);">${escapeHtml(isDirty ? "รอการบันทึก..." : (r.SavedAt || "-"))}</td>
        </tr>
      `;
    }).join("");

    updatePayoutSaveButton();
  }

  function setPayoutItemStatus(key, nextStatus) {
    const row = state.gxpRewards.find((r) => getPayoutRowKey(r) === key);
    if (!row) return;

    if (nextStatus === row.Status) {
      payoutDraftMap.delete(key);
    } else {
      payoutDraftMap.set(key, {
        roundDate: row.RoundDate,
        reportTitle: row.ReportTitle,
        rank: row.Rank,
        member: row.Member,
        status: nextStatus,
        origStatus: row.Status
      });
    }

    const statusEl = $("payoutSaveStatus");
    if (statusEl && payoutDraftMap.size > 0) {
      statusEl.className = "gxp-discord-status";
      statusEl.textContent = `มีการเปลี่ยนแปลง ${payoutDraftMap.size} คน (อย่าลืมกดบันทึก)`;
    } else if (statusEl) {
      statusEl.textContent = "";
    }

    renderPayoutChecklist();
  }

  function togglePayoutItem(key) {
    const row = state.gxpRewards.find((r) => getPayoutRowKey(r) === key);
    if (!row) return;
    const currentStatus = getEffectivePayoutStatus(row);
    const nextStatus = currentStatus === "จ่ายแล้ว" ? "รอจ่าย" : "จ่ายแล้ว";
    setPayoutItemStatus(key, nextStatus);
  }

  function togglePayoutDisqualify(key) {
    const row = state.gxpRewards.find((r) => getPayoutRowKey(r) === key);
    if (!row) return;
    const currentStatus = getEffectivePayoutStatus(row);
    const nextStatus = currentStatus.startsWith("ตัดสิทธิ์") ? "รอจ่าย" : "ตัดสิทธิ์ (2 ไอดี)";
    setPayoutItemStatus(key, nextStatus);
  }

  async function copyUnpaidPayoutList() {
    const roundSel = $("payoutRoundSelect");
    const statusEl = $("payoutSaveStatus");
    if (!roundSel || !roundSel.value) return;

    const roundRows = state.gxpRewards
      .filter((r) => r.roundKey === roundSel.value)
      .sort((a, b) => a.Rank - b.Rank);

    const unpaid = roundRows.filter((r) => getEffectivePayoutStatus(r) === "รอจ่าย");
    if (!unpaid.length) {
      if (statusEl) {
        statusEl.className = "gxp-discord-status ok";
        statusEl.textContent = "แจกครบทุกคนในรอบนี้แล้ว!";
      }
      return;
    }

    const totalRemain = unpaid.reduce((s, r) => s + r.Reward, 0);
    const header = `รายชื่อรอรับเงินรางวัล (${unpaid[0].ReportTitle}) — เหลือ ${unpaid.length} คน (รวม ${formatMoney(totalRemain)})`;
    const lines = unpaid.map((r) => `${r.Rank}. ${r.Member} — ${formatMoney(r.Reward)}`);
    const text = `${header}\n${lines.join("\n")}`;

    try {
      await navigator.clipboard.writeText(text);
      if (statusEl) {
        statusEl.className = "gxp-discord-status ok";
        statusEl.textContent = `คัดลอกรายชื่อที่ยังไม่ได้รับ ${unpaid.length} คนแล้ว`;
      }
    } catch (_) {
      window.prompt("คัดลอกรายชื่อด้านล่าง:", text);
    }
  }

  async function savePayoutChecklist() {
    const statusEl = $("payoutSaveStatus");
    const btn = $("btnSavePayoutChecklist");
    const scriptUrl = String(CFG.appsScriptUrl || "").trim();
    if (!payoutDraftMap.size) return;

    if (!scriptUrl) {
      if (statusEl) {
        statusEl.className = "gxp-discord-status err";
        statusEl.textContent = "ยังไม่ได้ตั้งค่า Apps Script URL ใน config.js";
      }
      return;
    }

    const updates = [...payoutDraftMap.values()].map((d) => ({
      roundDate: d.roundDate,
      reportTitle: d.reportTitle,
      rank: d.rank,
      member: d.member,
      status: d.status
    }));

    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "กำลังบันทึก...";
    if (statusEl) {
      statusEl.className = "gxp-discord-status";
      statusEl.textContent = `กำลังอัปเดตสถานะ ${updates.length} คน ลง Google Sheets...`;
    }

    const recordAndNotify = $("payoutRecordExpense") ? $("payoutRecordExpense").checked : true;

    try {
      const res = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        redirect: "follow",
        body: JSON.stringify({
          action: "update_gxp_payout_status",
          updates,
          recordExpense: recordAndNotify,
          sendDiscord: recordAndNotify
        })
      });
      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (_) { json = { ok: res.ok }; }
      if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`);

      payoutDraftMap.clear();
      if (statusEl) {
        statusEl.className = "gxp-discord-status ok";
        const extra = [];
        if (json.txId) extra.push(`หักรายจ่าย ${json.txId} (${formatMoney(json.deductedAmount || 0)})`);
        if (json.discordSent) extra.push("แจ้ง Discord แล้ว");
        statusEl.textContent = `บันทึกสถานะเรียบร้อยแล้ว (${json.updatedCount || updates.length} คน)${extra.length ? " • " + extra.join(" • ") : ""}`;
      }
      await loadAllData();
    } catch (err) {
      if (statusEl) {
        statusEl.className = "gxp-discord-status err";
        statusEl.textContent = `บันทึกไม่สำเร็จ: ${err.message || err}`;
      }
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  // ---------- Lotto Dashboard (Lotto_Rounds + Lotto_Tickets) ----------
  function renderLottoDashboard() {
    const roundSel = $("lottoRoundSelect");
    const boardEl = $("lottoBoardGrid");
    const tbody = $("lottoTicketsBody");
    if (!roundSel || !boardEl || !tbody) return;

    const rounds = state.lottoRounds || [];
    const prevVal = roundSel.value;

    if (!rounds.length) {
      roundSel.innerHTML = `<option value="">ยังไม่มีรอบล็อตโต้</option>`;
      $("lottoHeroTitle").textContent = "แดชบอร์ดล็อตโต้กิลด์ Oriental";
      $("lottoHeroSub").textContent = "พิมพ์ /lotto open ใน Discord เพื่อเปิดรอบแรกได้เลย";
      $("lottoWinningBanner").style.display = "none";
      $("lottoKpiPool").textContent = formatMoney(0);
      $("lottoKpiSold").textContent = "0 ใบ";
      if ($("lottoKpiGuildShare")) $("lottoKpiGuildShare").textContent = formatMoney(0);
      if ($("lottoKpiRevenueSub")) $("lottoKpiRevenueSub").textContent = "ยอดขายรวม 0 GILL";
      $("lottoKpiPlayers").textContent = "0 คน";
      boardEl.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">ยังไม่มีรอบล็อตโต้ในระบบ</div>`;
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">ยังไม่มีรายการโพย</td></tr>`;
      return;
    }

    roundSel.innerHTML = rounds.map((r) =>
      `<option value="${escapeHtml(r.RoundID)}">${escapeHtml(`${r.RoundID} • ${r.Title} (${r.Status})`)}</option>`
    ).join("");
    roundSel.value = (prevVal && rounds.some((r) => r.RoundID === prevVal)) ? prevVal : rounds[0].RoundID;

    const round = rounds.find((r) => r.RoundID === roundSel.value) || rounds[0];
    const allTickets = (state.lottoTickets || []).filter((t) => t.RoundID === round.RoundID);
    const activeTickets = allTickets.filter((t) => t.Status !== "ยกเลิก");

    const confirmedTickets = activeTickets.filter((t) => t.Status === "ยืนยันแล้ว");
    const pendingTickets = activeTickets.filter((t) => t.Status === "รอยืนยัน");
    const confirmedQty = confirmedTickets.reduce((s, t) => s + t.Qty, 0);
    const pendingQty = pendingTickets.reduce((s, t) => s + t.Qty, 0);
    const confirmedRev = confirmedTickets.reduce((s, t) => s + t.TotalCost, 0);
    const jackpotFromSales = Math.round((confirmedRev * round.JackpotPct) / 100);
    const guildShare = Math.max(0, confirmedRev - jackpotFromSales);
    const guildPct = Math.max(0, 100 - round.JackpotPct);
    const livePool = round.BaseJackpot + jackpotFromSales;
    const uniquePlayers = new Set(activeTickets.map((t) => t.DiscordUserID || t.MemberName)).size;

    $("lottoHeroTitle").textContent = `${round.Title} (${round.RoundID})`;
    $("lottoHeroSub").textContent = `สถานะ: ${round.Status} • ${round.Digits} หลัก • ใบละ ${formatMoney(round.TicketPrice)} • ${round.AllowDuplicate ? "ซื้อซ้ำได้ (หารรางวัล)" : "ห้ามซ้ำ"}`;

    const winBanner = $("lottoWinningBanner");
    if (round.WinningNumber) {
      winBanner.style.display = "inline-flex";
      winBanner.textContent = `🎯 เลขที่ออก: ${round.WinningNumber} • ออกรางวัลเมื่อ ${round.DrawnAt || "-"}`;
    } else {
      winBanner.style.display = "none";
    }

    $("lottoKpiPool").textContent = formatMoney(livePool);
    $("lottoKpiSold").textContent = `${confirmedQty} ใบ${pendingQty > 0 ? ` (+รอ ${pendingQty})` : ""}`;
    if ($("lottoKpiGuildShare")) $("lottoKpiGuildShare").textContent = formatMoney(guildShare);
    if ($("lottoKpiRevenueSub")) $("lottoKpiRevenueSub").textContent = `(${guildPct}% เข้ากิลด์ • ยอดขายรวม ${formatMoney(confirmedRev)})`;
    $("lottoKpiPlayers").textContent = `${uniquePlayers} คน (${round.Digits} หลัก)`;

    const clearBtn = $("btnLottoClearNumberFilter");
    if (clearBtn) {
      clearBtn.style.display = lottoSelectedNumber ? "inline-flex" : "none";
      clearBtn.textContent = `ล้างตัวกรองเลข ${lottoSelectedNumber}`;
    }

    // Group tickets by number
    const byNum = new Map();
    activeTickets.forEach((t) => {
      const padded = String(t.Number || "").padStart(round.Digits, "0");
      if (!byNum.has(padded)) byNum.set(padded, { confirmed: 0, pending: 0, buyers: [] });
      const entry = byNum.get(padded);
      if (t.Status === "ยืนยันแล้ว") entry.confirmed += t.Qty;
      else entry.pending += t.Qty;
      entry.buyers.push(`${t.MemberName} ×${t.Qty}`);
    });

    if (round.Digits === 2) {
      const cells = [];
      for (let i = 0; i < 100; i++) {
        const num = String(i).padStart(2, "0");
        const info = byNum.get(num);
        const isWin = round.WinningNumber && num === round.WinningNumber.padStart(2, "0");
        const cls = ["lotto-cell"];
        if (isWin) cls.push("lotto-cell-winner");
        else if (info && info.confirmed > 0) cls.push("lotto-cell-confirmed");
        else if (info && info.pending > 0) cls.push("lotto-cell-pending");
        if (lottoSelectedNumber === num) cls.push("lotto-cell-selected");

        const totalQty = info ? (info.confirmed + info.pending) : 0;
        const tip = info ? `เลข ${num}: ${info.buyers.join(", ")}` : `เลข ${num}: ว่าง`;
        cells.push(`
          <button type="button" class="${cls.join(" ")}" data-lotto-num="${num}" title="${escapeHtml(tip)}">
            <span>${num}</span>
            ${totalQty > 0 ? `<small>×${totalQty}</small>` : ""}
          </button>
        `);
      }
      boardEl.innerHTML = cells.join("");
    } else {
      const entries = [...byNum.entries()].sort((a, b) => a[0].localeCompare(b[0]));
      if (!entries.length) {
        boardEl.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">ยังไม่มีคนจองเลข 3 ตัวในรอบนี้</div>`;
      } else {
        boardEl.innerHTML = entries.map(([num, info]) => {
          const isWin = round.WinningNumber && num === round.WinningNumber.padStart(3, "0");
          const cls = ["lotto-cell"];
          if (isWin) cls.push("lotto-cell-winner");
          else if (info.confirmed > 0) cls.push("lotto-cell-confirmed");
          else cls.push("lotto-cell-pending");
          if (lottoSelectedNumber === num) cls.push("lotto-cell-selected");
          const totalQty = info.confirmed + info.pending;
          return `
            <button type="button" class="${cls.join(" ")}" data-lotto-num="${escapeHtml(num)}" title="${escapeHtml(info.buyers.join(", "))}">
              <span>${escapeHtml(num)}</span>
              <small>×${totalQty}</small>
            </button>
          `;
        }).join("");
      }
    }

    // Filter tickets table
    const q = String($("lottoTicketSearch")?.value || "").trim().toLowerCase();
    const stFilter = String($("lottoTicketStatusFilter")?.value || "");
    const filtered = allTickets.filter((t) => {
      const padded = String(t.Number || "").padStart(round.Digits, "0");
      if (lottoSelectedNumber && padded !== lottoSelectedNumber) return false;
      if (stFilter && t.Status !== stFilter) return false;
      if (q) {
        const hay = `${t.TicketID} ${padded} ${t.MemberName} ${t.ConfirmedBy}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">ไม่พบโพยตามเงื่อนไขที่เลือก</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((t) => {
      const padded = String(t.Number || "").padStart(round.Digits, "0");
      let badgeCls = "badge-borrowed";
      if (t.Status === "ยืนยันแล้ว") badgeCls = "badge-ready";
      else if (t.Status === "ยกเลิก") badgeCls = "badge-unpaid";

      const actionsHtml = t.Status === "รอยืนยัน"
        ? `<div class="payout-action-cell">
             <button type="button" class="btn btn-sm btn-gold" data-lotto-act="lotto_confirm" data-lotto-tid="${escapeHtml(t.TicketID)}">ยืนยัน</button>
             <button type="button" class="payout-dq-btn" data-lotto-act="lotto_cancel" data-lotto-tid="${escapeHtml(t.TicketID)}">ยกเลิก</button>
           </div>`
        : `<span style="color:var(--text-muted);font-size:12px;">-</span>`;

      return `
        <tr>
          <td><code>${escapeHtml(t.TicketID)}</code></td>
          <td class="text-center"><strong style="font-size:1rem;color:var(--gold-bright);">${escapeHtml(padded)}</strong></td>
          <td style="font-weight:700;">${escapeHtml(t.MemberName)}</td>
          <td class="text-center">${t.Qty} ใบ</td>
          <td class="text-right amt-plus">${formatMoney(t.TotalCost)}</td>
          <td class="text-center"><span class="badge ${badgeCls}">${escapeHtml(t.Status)}</span></td>
          <td style="font-size:12px;color:var(--text-muted);">${escapeHtml(t.ConfirmedBy ? `${t.ConfirmedBy} (${t.ConfirmedAt || "-"})` : (t.CreatedAt || "-"))}</td>
          <td class="text-center">${actionsHtml}</td>
        </tr>
      `;
    }).join("");
  }

  async function handleWebLottoTicketAction(action, ticketId, btnEl) {
    const statusEl = $("lottoActionStatus");
    const scriptUrl = String(CFG.appsScriptUrl || "").trim();
    if (!scriptUrl) return;

    const actor = localStorage.getItem("oriental_recorder_name") || CFG.treasurerName || "เหรัญญิกกิลด์";
    const orig = btnEl ? btnEl.textContent : "";
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "..."; }
    if (statusEl) {
      statusEl.className = "gxp-discord-status";
      statusEl.textContent = action === "lotto_confirm" ? `กำลังยืนยันโพย ${ticketId}...` : `กำลังยกเลิกโพย ${ticketId}...`;
    }

    try {
      const res = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        redirect: "follow",
        body: JSON.stringify({
          action,
          ticketId,
          confirmedBy: actor,
          cancelledBy: actor,
          testMode: true
        })
      });
      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (_) { json = { ok: res.ok }; }
      if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`);

      if (statusEl) {
        statusEl.className = "gxp-discord-status ok";
        statusEl.textContent = action === "lotto_confirm" ? `ยืนยันโพย ${ticketId} เรียบร้อยแล้ว` : `ยกเลิกโพย ${ticketId} เรียบร้อยแล้ว`;
      }
      await loadAllData();
    } catch (err) {
      if (statusEl) {
        statusEl.className = "gxp-discord-status err";
        statusEl.textContent = `ทำรายการไม่สำเร็จ: ${err.message || err}`;
      }
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = orig; }
    }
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

    ["shopSearch", "shopCategoryFilter", "shopStatusFilter", "shopSortFilter"].forEach((id) => {
      if ($(id)) {
        $(id).addEventListener("input", renderShop);
        $(id).addEventListener("change", renderShop);
      }
    });

    // Public Log filter & search
    document.querySelectorAll(".log-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        publicLogFilter = pill.dataset.logFilter || "all";
        publicLogShowAll = false;
        document.querySelectorAll(".log-pill").forEach((p) => p.classList.toggle("active", p === pill));
        renderPublicLog();
      });
    });
    if ($("publicLogSearch")) {
      $("publicLogSearch").addEventListener("input", () => {
        publicLogShowAll = false;
        renderPublicLog();
      });
    }
    if ($("btnTogglePublicLogAll")) {
      $("btnTogglePublicLogAll").addEventListener("click", () => {
        publicLogShowAll = !publicLogShowAll;
        renderPublicLog();
      });
    }

    // Admin Login / Logout events
    if ($("btnAdminLogin")) $("btnAdminLogin").addEventListener("click", openAdminLoginModal);
    if ($("btnAdminLogout")) $("btnAdminLogout").addEventListener("click", handleAdminLogout);
    if ($("adminLoginClose")) $("adminLoginClose").addEventListener("click", closeAdminLoginModal);
    if ($("adminLoginCancel")) $("adminLoginCancel").addEventListener("click", closeAdminLoginModal);
    if ($("adminLoginModal")) {
      $("adminLoginModal").addEventListener("click", (e) => {
        if (e.target === $("adminLoginModal")) closeAdminLoginModal();
      });
    }
    if ($("adminLoginForm")) $("adminLoginForm").addEventListener("submit", handleAdminLoginSubmit);

    $("memberSearch").addEventListener("input", renderLeaderboard);
    $("duesStatusFilter").addEventListener("change", renderDues);

    document.addEventListener("click", (e) => {
      const proofBtn = e.target.closest(".btn-proof");
      if (proofBtn) {
        openProofModal(proofBtn.dataset.proofUrl, proofBtn.dataset.proofTitle, proofBtn.dataset.proofMeta);
        return;
      }
      const priceBtn = e.target.closest(".btn-edit-price");
      if (priceBtn) {
        openEditPriceModal(priceBtn.dataset.itemId, priceBtn.dataset.itemName, priceBtn.dataset.buyPrice, priceBtn.dataset.sellPrice, priceBtn.dataset.proofUrl, priceBtn.dataset.donor);
      }
    });

    if ($("editPriceClose")) $("editPriceClose").addEventListener("click", closeEditPriceModal);
    if ($("editPriceCancel")) $("editPriceCancel").addEventListener("click", closeEditPriceModal);
    if ($("editPriceModal")) {
      $("editPriceModal").addEventListener("click", (e) => {
        if (e.target === $("editPriceModal")) closeEditPriceModal();
      });
    }
    if ($("editPriceForm")) $("editPriceForm").addEventListener("submit", submitEditPrice);

    // Price Manager events
    ["priceSearch", "priceCategoryFilter", "priceOnlyUnset"].forEach((id) => {
      if ($(id)) {
        $(id).addEventListener("input", renderPriceManager);
        $(id).addEventListener("change", renderPriceManager);
      }
    });

    if ($("priceManagerBody")) {
      $("priceManagerBody").addEventListener("input", (e) => {
        const input = e.target.closest(".pm-price-input");
        if (!input) return;
        const tr = input.closest("tr[data-pm-id]");
        if (!tr) return;
        const itemId = tr.dataset.pmId;
        const itemName = tr.dataset.pmName;
        const origBuy = parseNumber(tr.dataset.origBuy);
        const origSell = parseNumber(tr.dataset.origSell);
        const buyInput = tr.querySelector('[data-pm-field="buy"]');
        const sellInput = tr.querySelector('[data-pm-field="sell"]');
        const buyPrice = parseNumber(buyInput.value);
        const sellPrice = parseNumber(sellInput.value);

        priceDraftMap.set(itemId, { itemId, itemName, buyPrice, sellPrice, origBuy, origSell });
        buyInput.classList.toggle("dirty", buyPrice !== origBuy);
        sellInput.classList.toggle("dirty", sellPrice !== origSell);
        tr.classList.toggle("pm-row-dirty", buyPrice !== origBuy || sellPrice !== origSell);

        const marginCell = tr.querySelector("[data-pm-margin]");
        if (marginCell) marginCell.innerHTML = formatMarginHtml(buyPrice, sellPrice);
        updatePriceManagerBatchButton();
      });

      $("priceManagerBody").addEventListener("click", (e) => {
        const btn = e.target.closest(".btn-pm-save-one");
        if (!btn) return;
        const tr = btn.closest("tr[data-pm-id]");
        if (!tr) return;
        const itemId = tr.dataset.pmId;
        const itemName = tr.dataset.pmName;
        const buyPrice = parseNumber(tr.querySelector('[data-pm-field="buy"]').value);
        const sellPrice = parseNumber(tr.querySelector('[data-pm-field="sell"]').value);
        savePriceUpdates([{ itemId, itemName, buyPrice, sellPrice }], $("priceManagerStatus"), btn);
      });
    }

    if ($("btnSaveAllPrices")) {
      $("btnSaveAllPrices").addEventListener("click", () => {
        const dirtyList = [];
        priceDraftMap.forEach((d) => {
          if (d.buyPrice !== d.origBuy || d.sellPrice !== d.origSell) {
            dirtyList.push({ itemId: d.itemId, itemName: d.itemName, buyPrice: d.buyPrice, sellPrice: d.sellPrice });
          }
        });
        savePriceUpdates(dirtyList, $("priceManagerStatus"), $("btnSaveAllPrices"));
      });
    }
    if ($("editItemImageFile")) {
      $("editItemImageFile").addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) handleEditItemImgFile(e.target.files[0]);
      });
    }
    if ($("btnRemoveEditItemImg")) {
      $("btnRemoveEditItemImg").addEventListener("click", () => {
        clearEditItemImg();
        if ($("editItemImageUrl")) $("editItemImageUrl").value = "";
      });
    }

    // Welcome Guild Rules Popup (auto-opens on every page load)
    const welcomeModal = $("welcomeRulesModal");
    const openWelcome = () => {
      if (!welcomeModal) return;
      welcomeModal.classList.add("open");
      welcomeModal.setAttribute("aria-hidden", "false");
    };
    const closeWelcome = () => {
      if (!welcomeModal) return;
      welcomeModal.classList.remove("open");
      welcomeModal.setAttribute("aria-hidden", "true");
    };
    if ($("btnOpenWelcomeRules")) $("btnOpenWelcomeRules").addEventListener("click", openWelcome);
    if ($("welcomeRulesClose")) $("welcomeRulesClose").addEventListener("click", closeWelcome);
    if ($("welcomeRulesAccept")) $("welcomeRulesAccept").addEventListener("click", closeWelcome);
    if (welcomeModal) {
      welcomeModal.addEventListener("click", (e) => {
        if (e.target === welcomeModal) closeWelcome();
      });
    }

    // Floating NPC Partner toggle & lines
    const npcBtn = $("npcPartnerBtn");
    const npcBubble = $("npcBubble");
    const npcClose = $("npcBubbleClose");
    const npcText = $("npcBubbleText");
    const npcLines = [
      "“ไม่ถูก ไม่ดี ไม่ขาย ให้ไปเลยจ้า วันนี้วันเดียว เฉพาะ Oriental นะจ๊ะ”",
      "“ของดีจากคลัง Oriental ทุกชิ้น สนใจทักเหรัญญิกในกิลด์ได้เลยจ้า~”",
      "“ราคาพิเศษเฉพาะคนกันเองในกิลด์ Oriental เท่านั้นนะจ๊ะ!”"
    ];
    let npcLineIdx = 0;
    if (npcBtn && npcBubble) {
      npcBtn.addEventListener("click", () => {
        if (npcBubble.classList.contains("hidden")) {
          npcBubble.classList.remove("hidden");
        } else {
          npcLineIdx = (npcLineIdx + 1) % npcLines.length;
          if (npcText) npcText.textContent = npcLines[npcLineIdx];
        }
      });
    }
    if (npcClose && npcBubble) {
      npcClose.addEventListener("click", () => npcBubble.classList.add("hidden"));
    }

    $("proofModalClose").addEventListener("click", closeProofModal);
    $("proofModalCloseBtn").addEventListener("click", closeProofModal);
    $("proofModal").addEventListener("click", (e) => {
      if (e.target === $("proofModal")) closeProofModal();
    });

    // Quick Add Transaction Modal events
    if ($("btnOpenTxModal")) $("btnOpenTxModal").addEventListener("click", openTxModal);
    if ($("btnOpenTxModalLedger")) $("btnOpenTxModalLedger").addEventListener("click", openTxModal);
    if ($("txModalClose")) $("txModalClose").addEventListener("click", closeTxModal);
    if ($("txModalCancel")) $("txModalCancel").addEventListener("click", closeTxModal);
    if ($("txModal")) {
      $("txModal").addEventListener("click", (e) => {
        if (e.target === $("txModal")) closeTxModal();
      });
    }
    document.querySelectorAll("#txModal .tx-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        const type = pill.dataset.txType;
        $("txTypeInput").value = type;
        document.querySelectorAll("#txModal .tx-pill").forEach((p) => p.classList.toggle("active", p === pill));
        // ปรับหมวดหมู่แนะนำตามประเภทที่เลือก
        const catMap = { "รายรับ": "ยอดยกมา", "บริจาค": "บริจาคทั่วไป", "ค่าบำรุง": "ค่าบำรุงรายเดือน", "รายจ่าย": "กิจกรรมกิลด์" };
        if (catMap[type]) $("txCategoryInput").value = catMap[type];
        syncTxBuyToVaultUI();
      });
    });
    if ($("txBuyToVaultCheck")) $("txBuyToVaultCheck").addEventListener("change", syncTxBuyToVaultUI);
    if ($("txAmountInput")) $("txAmountInput").addEventListener("input", () => updateTxBuyCalc("total"));
    if ($("txBuyItemQty")) $("txBuyItemQty").addEventListener("input", () => updateTxBuyCalc("qty"));
    if ($("txBuyUnitPrice")) $("txBuyUnitPrice").addEventListener("input", () => updateTxBuyCalc("unit"));
    const txBuyNameInput = $("txBuyItemName");
    const txBuyPickerDd = $("txBuyItemPickerDropdown");
    if (txBuyNameInput && txBuyPickerDd) {
      txBuyNameInput.addEventListener("focus", () => renderTxBuyItemPicker(txBuyNameInput.value));
      txBuyNameInput.addEventListener("input", () => {
        renderTxBuyItemPicker(txBuyNameInput.value);
        updateTxBuyCalc();
      });
      txBuyPickerDd.addEventListener("mousedown", (e) => {
        const opt = e.target.closest(".item-picker-option");
        if (!opt) return;
        e.preventDefault();
        txBuyNameInput.value = opt.dataset.txPickName || "";
        if (opt.dataset.txPickCat && $("txBuyItemCategory")) $("txBuyItemCategory").value = opt.dataset.txPickCat;
        if (opt.dataset.txPickBuy && $("txBuyUnitPrice")) $("txBuyUnitPrice").value = opt.dataset.txPickBuy;
        if (opt.dataset.txPickSell && $("txBuySellPrice")) $("txBuySellPrice").value = opt.dataset.txPickSell;
        txBuyItemExistingProofUrl = opt.dataset.txPickProof || "";
        txBuyPickerDd.style.display = "none";
        updateTxBuyCalc("unit");
        if ($("txBuyItemQty")) $("txBuyItemQty").focus();
      });
      txBuyNameInput.addEventListener("blur", () => setTimeout(() => { txBuyPickerDd.style.display = "none"; }, 140));
    }
    if ($("txProofFile")) {
      $("txProofFile").addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) handleTxProofFile(e.target.files[0]);
      });
    }
    if ($("btnRemoveTxProof")) $("btnRemoveTxProof").addEventListener("click", clearTxProof);
    if ($("txForm")) $("txForm").addEventListener("submit", submitQuickTransaction);

    // Payout Checklist events
    if ($("payoutRoundSelect")) $("payoutRoundSelect").addEventListener("change", renderPayoutChecklist);
    if ($("payoutSearch")) $("payoutSearch").addEventListener("input", renderPayoutChecklist);
    if ($("payoutStatusFilter")) $("payoutStatusFilter").addEventListener("change", renderPayoutChecklist);
    if ($("btnCopyUnpaidPayout")) $("btnCopyUnpaidPayout").addEventListener("click", copyUnpaidPayoutList);
    if ($("btnSavePayoutChecklist")) $("btnSavePayoutChecklist").addEventListener("click", savePayoutChecklist);

    // Lotto Dashboard events
    if ($("lottoRoundSelect")) {
      $("lottoRoundSelect").addEventListener("change", () => {
        lottoSelectedNumber = "";
        renderLottoDashboard();
      });
    }
    if ($("lottoTicketSearch")) $("lottoTicketSearch").addEventListener("input", renderLottoDashboard);
    if ($("lottoTicketStatusFilter")) $("lottoTicketStatusFilter").addEventListener("change", renderLottoDashboard);
    if ($("btnLottoClearNumberFilter")) {
      $("btnLottoClearNumberFilter").addEventListener("click", () => {
        lottoSelectedNumber = "";
        renderLottoDashboard();
      });
    }
    if ($("lottoBoardGrid")) {
      $("lottoBoardGrid").addEventListener("click", (e) => {
        const cell = e.target.closest("[data-lotto-num]");
        if (!cell) return;
        const num = cell.dataset.lottoNum;
        lottoSelectedNumber = lottoSelectedNumber === num ? "" : num;
        renderLottoDashboard();
      });
    }
    if ($("lottoTicketsBody")) {
      $("lottoTicketsBody").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-lotto-act]");
        if (!btn) return;
        handleWebLottoTicketAction(btn.dataset.lottoAct, btn.dataset.lottoTid, btn);
      });
    }
    if ($("payoutTableBody")) {
      $("payoutTableBody").addEventListener("click", (e) => {
        const dqBtn = e.target.closest("[data-payout-dq]");
        if (dqBtn) {
          togglePayoutDisqualify(dqBtn.dataset.payoutDq);
          return;
        }
        const btn = e.target.closest("[data-payout-key]");
        if (!btn) return;
        togglePayoutItem(btn.dataset.payoutKey);
      });
    }

    // Quick Add Vault Item Modal events
    if ($("btnSendVaultTable")) $("btnSendVaultTable").addEventListener("click", sendVaultTableNow);
    if ($("btnOpenItemModal")) $("btnOpenItemModal").addEventListener("click", openItemModal);
    if ($("itemModalClose")) $("itemModalClose").addEventListener("click", closeItemModal);
    if ($("itemModalCancel")) $("itemModalCancel").addEventListener("click", closeItemModal);
    if ($("itemModal")) {
      $("itemModal").addEventListener("click", (e) => {
        if (e.target === $("itemModal")) closeItemModal();
      });
    }
    document.querySelectorAll(".item-status-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        $("itemStatusInput").value = pill.dataset.itemStatus;
        document.querySelectorAll(".item-status-pill").forEach((p) => p.classList.toggle("active", p === pill));
        renderItemDonorSuggestions($("itemNameInput") ? $("itemNameInput").value : "", pill.dataset.itemStatus === "ขายแล้ว");
        updateItemSaleConvertPreview();
      });
    });
    if ($("itemTotalSaleInput")) $("itemTotalSaleInput").addEventListener("input", () => updateItemSaleConvertPreview("total"));
    if ($("itemSellPriceInput")) $("itemSellPriceInput").addEventListener("input", () => updateItemSaleConvertPreview("unit"));
    if ($("itemQtyInput")) $("itemQtyInput").addEventListener("input", () => updateItemSaleConvertPreview("qty"));
    if ($("itemDonorInput")) {
      $("itemDonorInput").addEventListener("input", () => {
        renderItemDonorSuggestions($("itemNameInput") ? $("itemNameInput").value : "", false);
        updateItemSaleConvertPreview();
      });
    }
    if ($("itemAutoConvertMoney")) $("itemAutoConvertMoney").addEventListener("change", () => updateItemSaleConvertPreview());
    if ($("itemDonorSuggestions")) {
      $("itemDonorSuggestions").addEventListener("click", (e) => {
        const chip = e.target.closest("[data-pick-donor]");
        if (!chip) return;
        $("itemDonorInput").value = chip.dataset.pickDonor || "";
        if ($("itemStatusInput").value === "ขายแล้ว" && (!$("itemQtyInput").value || Number($("itemQtyInput").value) <= 0)) {
          $("itemQtyInput").value = chip.dataset.pickDonorQty || "";
        }
        renderItemDonorSuggestions($("itemNameInput") ? $("itemNameInput").value : "", false);
        updateItemSaleConvertPreview("qty");
      });
    }
    if ($("itemProofFile")) {
      $("itemProofFile").addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) handleItemProofFile(e.target.files[0]);
      });
    }
    if ($("btnRemoveItemProof")) $("btnRemoveItemProof").addEventListener("click", clearItemProof);
    if ($("btnAddItemToQueue")) $("btnAddItemToQueue").addEventListener("click", addCurrentItemToQueue);
    if ($("itemBatchQueueList")) {
      $("itemBatchQueueList").addEventListener("click", (e) => {
        const rm = e.target.closest("[data-remove-queue]");
        if (!rm) return;
        itemBatchQueue.splice(Number(rm.dataset.removeQueue), 1);
        renderItemBatchQueue();
      });
    }
    if ($("itemForm")) {
      $("itemForm").setAttribute("novalidate", "novalidate");
      $("itemForm").addEventListener("submit", submitQuickItem);
    }

    // Searchable Item Picker Dropdown (เลือกไอเทมเดิม -> เติมหมวดหมู่/ราคา/รูปอัตโนมัติ)
    const itemNameInput = $("itemNameInput");
    const itemPickerDd = $("itemPickerDropdown");
    if (itemNameInput && itemPickerDd) {
      itemNameInput.addEventListener("focus", () => renderItemPickerDropdown(itemNameInput.value));
      itemNameInput.addEventListener("input", () => {
        renderItemPickerDropdown(itemNameInput.value);
        renderItemDonorSuggestions(itemNameInput.value, false);
      });
      itemPickerDd.addEventListener("mousedown", (e) => {
        const opt = e.target.closest(".item-picker-option");
        if (!opt) return;
        e.preventDefault();
        itemNameInput.value = opt.dataset.pickName || "";
        if (opt.dataset.pickCat) $("itemCategoryInput").value = opt.dataset.pickCat;
        if (opt.dataset.pickBuy) $("itemBuyPriceInput").value = opt.dataset.pickBuy;
        if (opt.dataset.pickSell) $("itemSellPriceInput").value = opt.dataset.pickSell;
        if (opt.dataset.pickProof && !itemProofBase64) {
          itemExistingProofUrl = opt.dataset.pickProof;
          $("itemProofPreviewImg").src = toDisplayImageUrl(itemExistingProofUrl);
          $("itemProofPreviewWrap").style.display = "flex";
        }
        hideItemPickerDropdown();
        renderItemDonorSuggestions(itemNameInput.value, $("itemStatusInput").value === "ขายแล้ว");
        updateItemSaleConvertPreview("unit");
        $("itemQtyInput").focus();
      });
      itemNameInput.addEventListener("blur", () => setTimeout(hideItemPickerDropdown, 140));
    }

    // รองรับกด Ctrl+V วางรูปหลักฐานเมื่อเปิด Modal บันทึกรายการ / เพิ่มไอเทม / แก้ไขรูปไอเทม
    document.addEventListener("paste", (e) => {
      const txOpen = $("txModal") && $("txModal").classList.contains("open");
      const itemOpen = $("itemModal") && $("itemModal").classList.contains("open");
      const editOpen = $("editPriceModal") && $("editPriceModal").classList.contains("open");
      if (!txOpen && !itemOpen && !editOpen) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) {
            if (txOpen) handleTxProofFile(f);
            else if (itemOpen) handleItemProofFile(f);
            else if (editOpen) handleEditItemImgFile(f);
            break;
          }
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProofModal();
        closeTxModal();
        closeItemModal();
        closeAdminLoginModal();
        closeEditPriceModal();
        if (welcomeModal) {
          welcomeModal.classList.remove("open");
          welcomeModal.setAttribute("aria-hidden", "true");
        }
      }
    });
  }

  window.refreshMemberDropdown = populateDynamicFilters;

  spawnHeroParticles();
  renderHeaderAndAudit();
  bindEvents();
  applyAdminState();
  loadAllData();
})();
