(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const CURRENCY = (window.GUILD_CONFIG && window.GUILD_CONFIG.currencyUnit) || "GILL";

  const CLASS_NAMES = [
    "sheep", "cat", "chameleon", "penguin", "bat", "rabbit",
    "panda", "wolf", "bison", "mole", "monkey", "whale"
  ];

  let uploadedFiles = []; // { file, previewUrl }
  let rows = [];          // { id, name, weeklyGxp, totalGxp, manualGxp }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getRules() {
    return {
      source: $("ocrGxpSource").value, // "total" | "weekly"
      maxThreshold: Math.max(0, Number($("ruleMaxThreshold").value) || 2700),
      maxReward: Math.max(0, Number($("ruleMaxReward").value) || 10000000),
      stepGxp: Math.max(1, Number($("ruleStepGxp").value) || 100),
      stepReward: Math.max(0, Number($("ruleStepReward").value) || 250000),
      minWarn: Math.max(0, Number($("ruleMinWarn").value) || 1500),
      reportTitle: ($("ruleReportTitle").value || "ตารางสรุปรางวัล GXP สมาชิก").trim()
    };
  }

  function getRowGxp(row, source) {
    if (row.manualGxp !== null && row.manualGxp !== undefined) return row.manualGxp;
    return source === "weekly" ? row.weeklyGxp : row.totalGxp;
  }

  function calcReward(gxp, rules) {
    const val = Math.max(0, Math.floor(Number(gxp) || 0));
    if (val > rules.maxThreshold) {
      return {
        reward: rules.maxReward,
        condition: `> ${rules.maxThreshold.toLocaleString("en-US")} GXP`,
        isMax: true,
        isLow: false
      };
    }
    const steps = Math.floor(val / rules.stepGxp);
    const reward = steps * rules.stepReward;
    return {
      reward,
      condition: `${steps} x ${rules.stepReward.toLocaleString("en-US")} ${CURRENCY}`,
      isMax: false,
      isLow: val < rules.minWarn
    };
  }

  // ---------- Upload & Preview ----------
  function addFiles(fileList) {
    Array.from(fileList || []).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      uploadedFiles.push({ file, previewUrl: URL.createObjectURL(file) });
    });
    renderThumbnails();
  }

  function renderThumbnails() {
    const list = $("ocrThumbList");
    $("btnRunOcr").disabled = uploadedFiles.length === 0;
    if (!uploadedFiles.length) {
      list.innerHTML = "";
      return;
    }
    list.innerHTML = uploadedFiles.map((item, idx) => `
      <div class="ocr-thumb-item">
        <img src="${item.previewUrl}" alt="ภาพที่ ${idx + 1}" />
        <button class="ocr-thumb-remove" data-remove-thumb="${idx}" title="ลบภาพนี้">✕</button>
      </div>
    `).join("");
  }

  // ---------- Image Preprocessing for Crisp Game Text ----------
  function preprocessImageToCanvas(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const scale = img.width < 1600 ? 2 : 1.5;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, 0, 0, w, h);

        // แปลงขาว-ดำและเพิ่ม Contrast เพื่อให้ตัวหนังสือเกม 12 หางอ่านชัดที่สุด
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const contrasted = Math.min(255, Math.max(0, (gray - 135) * 1.9 + 145));
          d[i] = d[i + 1] = d[i + 2] = contrasted;
        }
        ctx.putImageData(imgData, 0, 0);
        resolve({ canvas, width: w, height: h });
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  // ---------- Tailsx Table Bounding-Box Parser ----------
  function parseTailsxWords(words, imgW, imgH) {
    const cleanWords = (words || [])
      .filter((w) => w && w.text && w.text.trim() && w.bbox)
      .map((w) => ({
        text: w.text.trim(),
        x0: w.bbox.x0,
        y0: w.bbox.y0,
        x1: w.bbox.x1,
        y1: w.bbox.y1,
        xMid: (w.bbox.x0 + w.bbox.x1) / 2,
        yMid: (w.bbox.y0 + w.bbox.y1) / 2
      }));

    // หาขอบหัวตารางและท้ายตารางอัตโนมัติ
    let minY = imgH * 0.075;
    let maxY = imgH * 0.96;

    cleanWords.forEach((w) => {
      if (w.yMid < imgH * 0.15 && (/สมาชิก|อาชีพ|บริจาค|ออนไลน์ล่าสุด/.test(w.text))) {
        minY = Math.max(minY, w.y1 + 4);
      }
      if (w.yMid > imgH * 0.88 && (/รวมนับตั้งแต่|สัปดาห์เริ่ม|บริจาค\s*=/.test(w.text))) {
        maxY = Math.min(maxY, w.y0 - 4);
      }
    });

    const bodyWords = cleanWords.filter((w) => w.yMid >= minY && w.yMid <= maxY);

    // หาจุดศูนย์กลางของแต่ละแถวจากชื่ออาชีพ 12 หาง (คอลัมน์กลาง 30%-46%) หรือคำว่า GXP
    const anchorYs = [];
    bodyWords.forEach((w) => {
      const xr = w.xMid / imgW;
      const lower = w.text.toLowerCase().replace(/[^a-z]/g, "");
      if (xr >= 0.30 && xr <= 0.48 && CLASS_NAMES.includes(lower)) {
        anchorYs.push(w.yMid);
      }
    });

    // fallback กรณีอ่านชื่ออาชีพไม่ได้ครบ ใช้ตำแหน่งคำว่า "GXP" ในคอลัมน์ขวา
    if (anchorYs.length < 3) {
      bodyWords.forEach((w) => {
        const xr = w.xMid / imgW;
        if (xr >= 0.72 && /^gxp$/i.test(w.text.replace(/[^a-z]/gi, ""))) {
          anchorYs.push(w.yMid + imgH * 0.012);
        }
      });
    }

    anchorYs.sort((a, b) => a - b);

    // รวม anchor ที่อยู่แถวเดียวกัน
    const rowCenters = [];
    const mergeTol = imgH * 0.045;
    anchorYs.forEach((y) => {
      if (!rowCenters.length || Math.abs(y - rowCenters[rowCenters.length - 1]) > mergeTol) {
        rowCenters.push(y);
      } else {
        rowCenters[rowCenters.length - 1] = (rowCenters[rowCenters.length - 1] + y) / 2;
      }
    });

    // คำนวณความสูงเฉลี่ยของแต่ละแถว
    let rowStep = imgH * 0.095;
    if (rowCenters.length >= 2) {
      const diffs = [];
      for (let i = 1; i < rowCenters.length; i++) {
        const d = rowCenters[i] - rowCenters[i - 1];
        if (d > imgH * 0.05 && d < imgH * 0.16) diffs.push(d);
      }
      if (diffs.length) {
        diffs.sort((a, b) => a - b);
        rowStep = diffs[Math.floor(diffs.length / 2)];
      }
    }

    const halfBand = rowStep * 0.48;
    const parsed = [];

    rowCenters.forEach((cy) => {
      const band = bodyWords.filter((w) => w.yMid >= cy - halfBand && w.yMid <= cy + halfBand);

      // 1. คอลัมน์ซ้าย: ใช้ชื่อตัวเล็กด้านล่าง (ชื่อ ID ประจำตัว) เป็นหลัก และลบช่องว่างคั่นอักษรไทยจาก OCR
      const leftWords = band.filter((w) => w.x0 / imgW < 0.32).sort((a, b) => a.x0 - b.x0);
      const upperName = cleanThaiSpaces(leftWords.filter((w) => w.yMid < cy).map((w) => w.text).join(" ").trim());
      const lowerId = cleanThaiSpaces(leftWords.filter((w) => w.yMid >= cy).map((w) => w.text).join(" ").trim());

      const fullName = lowerId || upperName;
      if (!fullName || fullName.length < 2) return;

      // 2. คอลัมน์บริจาคสัปดาห์นี้ (ซ้าย: 68% - 84.5% เฉพาะครึ่งบนของแถวเพื่อข้ามเลข Gil/ไอเทม)
      const weeklyWords = band
        .filter((w) => (w.xMid / imgW) >= 0.68 && (w.xMid / imgW) < 0.845 && w.yMid <= cy + rowStep * 0.08)
        .sort((a, b) => a.x0 - b.x0);
      const weeklyGxp = extractGxpNumber(weeklyWords);

      // 3. คอลัมน์บริจาครวม (ขวา: >= 84.5% เฉพาะครึ่งบนของแถว)
      const totalWords = band
        .filter((w) => (w.xMid / imgW) >= 0.845 && w.yMid <= cy + rowStep * 0.08)
        .sort((a, b) => a.x0 - b.x0);
      const totalGxp = extractGxpNumber(totalWords);

      // ตรวจจับอาชีพ 12 หางในคอลัมน์กลาง (30%-48%) เพื่อแสดงไอคอนเผ่า
      const classWord = band.find((w) => {
        const xr = w.xMid / imgW;
        const lower = w.text.toLowerCase().replace(/[^a-z]/g, "");
        return xr >= 0.30 && xr <= 0.48 && CLASS_NAMES.includes(lower);
      });
      const detectedClass = classWord
        ? classWord.text.replace(/[^a-zA-Z]/g, "").replace(/^./, (c) => c.toUpperCase()).toLowerCase().replace(/^./, (c) => c.toUpperCase())
        : "";

      parsed.push({
        name: fullName,
        className: detectedClass,
        key: normalizeKey(lowerId || upperName),
        weeklyGxp,
        totalGxp
      });
    });

    return parsed;
  }

  function extractGxpNumber(wordList) {
    const joined = wordList.map((w) => w.text).join(" ");
    // จับเลขที่อยู่หน้าคำว่า GXP ก่อน
    const mGxp = joined.match(/(\d[\d,\.]{0,7})\s*GXP/i);
    if (mGxp) {
      return parseInt(mGxp[1].replace(/[^0-9]/g, ""), 10) || 0;
    }
    // ถ้าคำว่า GXP ถูกตัดขอบ จับเลขหลักแรกในแถวบน (ข้ามขีด —)
    const mNum = joined.match(/\b(\d{1,2},?\d{3}|\d{2,5})\b/);
    if (mNum) {
      return parseInt(mNum[1].replace(/[^0-9]/g, ""), 10) || 0;
    }
    return 0;
  }

  function cleanThaiSpaces(str) {
    return String(str || "")
      .replace(/([\u0E00-\u0E7F])\s+(?=[\u0E00-\u0E7F])/g, "$1")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function normalizeKey(str) {
    return String(str || "").toLowerCase().replace(/[^a-z0-9ก-๙]/g, "");
  }

  // ---------- Run OCR Across All Uploaded Images ----------
  async function runOcrAll() {
    if (!uploadedFiles.length || typeof Tesseract === "undefined") return;

    const btn = $("btnRunOcr");
    const progWrap = $("ocrProgressWrap");
    const progText = $("ocrProgressText");
    const progPct = $("ocrProgressPct");
    const progFill = $("ocrProgressFill");

    btn.disabled = true;
    progWrap.style.display = "block";
    progText.textContent = "กำลังโหลดโมเดลภาษาไทย + อังกฤษ (ครั้งแรกอาจใช้เวลา 5-10 วินาที)...";
    progPct.textContent = "5%";
    progFill.style.width = "5%";

    try {
      const worker = await Tesseract.createWorker("tha+eng", 1, {
        logger: (m) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            const p = Math.round(m.progress * 100);
            progPct.textContent = `${p}%`;
            progFill.style.width = `${p}%`;
          }
        }
      });

      const mergedMap = new Map();

      for (let i = 0; i < uploadedFiles.length; i++) {
        progText.textContent = `กำลังสแกนภาพที่ ${i + 1} / ${uploadedFiles.length}...`;
        const { canvas, width, height } = await preprocessImageToCanvas(uploadedFiles[i].file);
        const res = await worker.recognize(canvas);
        const extracted = parseTailsxWords(res.data.words, width, height);

        extracted.forEach((item) => {
          const existing = mergedMap.get(item.key);
          if (!existing) {
            mergedMap.set(item.key, {
              id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              name: item.name,
              className: item.className || "",
              weeklyGxp: item.weeklyGxp,
              totalGxp: item.totalGxp,
              manualGxp: null
            });
          } else {
            // ถ้าซ้ำกันจากภาพที่เลื่อนทับซ้อน ให้เก็บค่าที่สมบูรณ์กว่า
            if (item.name.length > existing.name.length) existing.name = item.name;
            if (!existing.className && item.className) existing.className = item.className;
            if (item.weeklyGxp > existing.weeklyGxp) existing.weeklyGxp = item.weeklyGxp;
            if (item.totalGxp > existing.totalGxp) existing.totalGxp = item.totalGxp;
          }
        });
      }

      await worker.terminate();

      rows = [...mergedMap.values()];
      // เก็บรายชื่อสมาชิกที่สแกนล่าสุดไว้ให้ Dropdown ชื่อคนทุกหน้าใช้งานได้ทันที
      try {
        const scannedNames = [...new Set(rows.map((r) => String(r.name || "").trim()).filter(Boolean))];
        if (scannedNames.length) {
          localStorage.setItem("oriental_ocr_members", JSON.stringify(scannedNames));
          if (typeof window.refreshMemberDropdown === "function") window.refreshMemberDropdown();
        }
      } catch (_) {}
      progText.textContent = `อ่านข้อมูลเสร็จสิ้น พบสมาชิก ${rows.length} คน (สามารถแก้ไขตัวเลขในตารางได้ทันที)`;
      progPct.textContent = "100%";
      progFill.style.width = "100%";

      renderGxpTable();
    } catch (err) {
      console.error(err);
      progText.textContent = `เกิดข้อผิดพลาดในการอ่านภาพ: ${err.message || err}`;
    } finally {
      btn.disabled = uploadedFiles.length === 0;
    }
  }

  // ---------- Render Editable Reward Table ----------
  function getSortedRows() {
    const rules = getRules();
    return [...rows].sort((a, b) => getRowGxp(b, rules.source) - getRowGxp(a, rules.source));
  }

  function renderGxpTable() {
    const rules = getRules();
    const sorted = getSortedRows();
    const tbody = $("gxpTableBody");

    let maxCount = 0;
    let totalReward = 0;

    if (!sorted.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">ยังไม่มีข้อมูล — อัปโหลดภาพตารางจากเกมแล้วกด "เริ่มอ่านข้อมูลจากภาพ" หรือกด "+ เพิ่มแถว"</td></tr>`;
    } else {
      tbody.innerHTML = sorted.map((row, idx) => {
        const gxp = getRowGxp(row, rules.source);
        const calc = calcReward(gxp, rules);
        if (calc.isMax) maxCount++;
        totalReward += calc.reward;

        return `
          <tr class="${calc.isLow ? "gxp-row-warn" : ""}" data-row-id="${row.id}">
            <td class="text-center num"><strong>${idx + 1}.</strong></td>
            <td>
              <div class="ocr-member-cell">
                ${row.className ? `<img src="assets/classes/${escapeHtml(row.className)}.png" alt="${escapeHtml(row.className)}" title="${escapeHtml(row.className)}" class="ocr-class-icon" />` : ""}
                <input type="text" class="gxp-inline-input" data-field="name" value="${escapeHtml(row.name)}" />
              </div>
            </td>
            <td>
              <input type="number" class="gxp-inline-input gxp-inline-num" data-field="gxp" value="${gxp}" min="0" />
            </td>
            <td class="text-right num" style="color: var(--gold-bright); font-weight: 600;">
              ${calc.reward.toLocaleString("en-US")} ${CURRENCY}
            </td>
            <td>
              <span class="badge ${calc.isMax ? "badge-donate" : (calc.isLow ? "badge-expense" : "badge-ready")}">
                ${calc.isLow ? `${calc.condition} (ต่ำกว่าเกณฑ์)` : calc.condition}
              </span>
            </td>
            <td class="text-center">
              <button class="btn-del-row" data-del-row="${row.id}" title="ลบแถวนี้">ลบ</button>
            </td>
          </tr>
        `;
      }).join("");
    }

    $("gxpMemberCount").textContent = sorted.length.toLocaleString("en-US");
    $("gxpMaxCount").textContent = maxCount.toLocaleString("en-US");
    $("gxpTotalReward").textContent = `${totalReward.toLocaleString("en-US")} ${CURRENCY}`;
  }

  // ---------- Exports: Text / CSV / Fantasy Parchment PNG Card ----------
  function copyTextSummary() {
    const rules = getRules();
    const sorted = getSortedRows();
    if (!sorted.length) return;

    let total = 0;
    const lines = [
      `**${rules.reportTitle}**`,
      `เกณฑ์: เกิน ${rules.maxThreshold.toLocaleString("en-US")} GXP = ${rules.maxReward.toLocaleString("en-US")} ${CURRENCY} | ทุกๆ ${rules.stepGxp} GXP = ${rules.stepReward.toLocaleString("en-US")} ${CURRENCY}`,
      `──────────────────────────`
    ];

    sorted.forEach((row, idx) => {
      const gxp = getRowGxp(row, rules.source);
      const calc = calcReward(gxp, rules);
      total += calc.reward;
      lines.push(`${idx + 1}. ${row.name} — ${gxp.toLocaleString("en-US")} GXP → **${calc.reward.toLocaleString("en-US")} ${CURRENCY}** (${calc.condition})`);
    });

    lines.push(`──────────────────────────`);
    lines.push(`รวมทั้งหมด ${sorted.length} คน | ยอดจ่ายรวม **${total.toLocaleString("en-US")} ${CURRENCY}**`);

    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      const btn = $("btnCopyGxpText");
      const orig = btn.textContent;
      btn.textContent = "คัดลอกแล้ว";
      setTimeout(() => { btn.textContent = orig; }, 1600);
    });
  }

  function exportCsv() {
    const rules = getRules();
    const sorted = getSortedRows();
    if (!sorted.length) return;

    const escapeCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = ["No,Member,GXP,Reward,Condition"];
    sorted.forEach((row, idx) => {
      const gxp = getRowGxp(row, rules.source);
      const calc = calcReward(gxp, rules);
      lines.push([idx + 1, row.name, gxp, calc.reward, calc.condition].map(escapeCsv).join(","));
    });

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `oriental-gxp-rewards-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function buildGxpTableCanvas(scaleOverride) {
    const rules = getRules();
    const sorted = getSortedRows();
    if (!sorted.length) return null;

    const scale = scaleOverride || 2;
    const width = 960;
    const padX = 48;
    const headerHeight = 168;
    const tableHeadH = 44;
    const rowH = 38;
    const footerH = 86;
    const height = headerHeight + tableHeadH + sorted.length * rowH + footerH;

    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    // พื้นหลังกระดาษแฟนตาซีโทนอบอุ่นสไตล์ 12 หาง
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, "#f7f1e3");
    bgGrad.addColorStop(1, "#efe4cd");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // กรอบทอง 2 ชั้น
    ctx.strokeStyle = "#c9a66b";
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, width - 32, height - 32);
    ctx.strokeStyle = "rgba(201, 166, 107, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(22, 22, width - 44, height - 44);

    // หัวเรื่อง
    ctx.fillStyle = "#3b2314";
    ctx.font = "700 34px Prompt, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(rules.reportTitle, width / 2, 68);

    // เส้นคั่นประดับ
    ctx.strokeStyle = "#c9a66b";
    ctx.beginPath();
    ctx.moveTo(width / 2 - 140, 84);
    ctx.lineTo(width / 2 + 140, 84);
    ctx.stroke();

    // เกณฑ์การคำนวณ
    ctx.fillStyle = "#4b3621";
    ctx.font = "600 16px Prompt, sans-serif";
    ctx.fillText("เกณฑ์การคำนวณรางวัล:", width / 2, 110);
    ctx.font = "400 15px Prompt, sans-serif";
    ctx.fillText(`• เกิน ${rules.maxThreshold.toLocaleString("en-US")} GXP ได้รับ ${rules.maxReward.toLocaleString("en-US")} ${CURRENCY}`, width / 2, 134);
    ctx.fillText(`• ต่ำกว่าหรือเท่ากับ ${rules.maxThreshold.toLocaleString("en-US")} GXP ทุกๆ ${rules.stepGxp} แต้ม = ${rules.stepReward.toLocaleString("en-US")} ${CURRENCY}`, width / 2, 156);

    const tableW = width - padX * 2;
    const cols = [
      { label: "ลำดับ", w: 68, align: "center" },
      { label: "รายชื่อสมาชิก", w: 350, align: "left" },
      { label: "GXP", w: 140, align: "center" },
      { label: `รางวัลที่ได้รับ (${CURRENCY})`, w: 170, align: "center" },
      { label: "เงื่อนไข", w: tableW - 728, align: "center" }
    ];

    let y = headerHeight + 8;

    ctx.fillStyle = "#e7d5b5";
    ctx.fillRect(padX, y, tableW, tableHeadH);
    ctx.strokeStyle = "#c4a472";
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, y, tableW, tableHeadH);

    ctx.fillStyle = "#2b1a0e";
    ctx.font = "600 16px Prompt, sans-serif";
    let cx = padX;
    cols.forEach((col, i) => {
      ctx.textAlign = "center";
      ctx.fillText(col.label, cx + col.w / 2, y + 28);
      if (i > 0) {
        ctx.beginPath();
        ctx.moveTo(cx, y);
        ctx.lineTo(cx, y + tableHeadH);
        ctx.stroke();
      }
      cx += col.w;
    });

    y += tableHeadH;

    let totalReward = 0;
    let maxCount = 0;
    let lowCount = 0;

    sorted.forEach((row, idx) => {
      const gxp = getRowGxp(row, rules.source);
      const calc = calcReward(gxp, rules);
      totalReward += calc.reward;
      if (calc.isMax) maxCount++;
      if (calc.isLow) lowCount++;

      ctx.fillStyle = idx % 2 === 0 ? "#fbf7ef" : "#f2e7d3";
      ctx.fillRect(padX, y, tableW, rowH);
      ctx.strokeStyle = "#d5bc92";
      ctx.strokeRect(padX, y, tableW, rowH);

      const vals = [
        `${idx + 1}.`,
        row.name,
        `${gxp.toLocaleString("en-US")} GXP`,
        `${calc.reward.toLocaleString("en-US")} ${CURRENCY}`,
        calc.condition
      ];

      ctx.fillStyle = calc.isLow ? "#9f1239" : "#221810";
      ctx.font = "400 15px Prompt, sans-serif";

      let x = padX;
      cols.forEach((col, i) => {
        if (i === 1) {
          ctx.textAlign = "left";
          ctx.fillText(vals[i], x + 14, y + 24);
        } else {
          ctx.textAlign = "center";
          ctx.fillText(vals[i], x + col.w / 2, y + 24);
        }
        if (i > 0) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowH);
          ctx.stroke();
        }
        x += col.w;
      });

      y += rowH;
    });

    const boxY = y + 14;
    ctx.fillStyle = "#efe2c6";
    ctx.fillRect(padX, boxY, tableW, 52);
    ctx.strokeStyle = "#c4a472";
    ctx.strokeRect(padX, boxY, tableW, 52);

    ctx.fillStyle = "#3b2314";
    ctx.font = "600 15px Prompt, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `รวมทั้งหมด ${sorted.length} คน  •  ยอดจ่ายรางวัลรวม ${totalReward.toLocaleString("en-US")} ${CURRENCY}`,
      width / 2,
      boxY + 23
    );
    ctx.font = "400 13px Prompt, sans-serif";
    ctx.fillStyle = "#5c4329";
    ctx.fillText(
      `หมายเหตุ: คนที่ได้ต่ำกว่า ${rules.minWarn.toLocaleString("en-US")} GXP ให้ไปดูที่ห้องทัณฑ์บน (${lowCount > 0 ? `พบ ${lowCount} คน` : "ไม่มีสมาชิกที่ต่ำกว่าเกณฑ์"})`,
      width / 2,
      boxY + 43
    );

    return { canvas, totalReward, maxCount, lowCount, memberCount: sorted.length, rules };
  }

  function downloadTablePng() {
    const built = buildGxpTableCanvas();
    if (!built) return;
    const a = document.createElement("a");
    a.href = built.canvas.toDataURL("image/png");
    a.download = `oriental-gxp-rewards-${new Date().toISOString().slice(0, 10)}.png`;
    a.click();
  }

  async function sendGxpCardToDiscord() {
    const statusEl = $("gxpDiscordStatus");
    const btn = $("btnSendGxpDiscord");
    const scriptUrl = ((window.GUILD_CONFIG && window.GUILD_CONFIG.appsScriptUrl) || "").trim();

    if (!scriptUrl || !scriptUrl.startsWith("https://script.google.com/")) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "ยังไม่ได้ตั้งค่า appsScriptUrl ใน config.js";
      return;
    }

    const built = buildGxpTableCanvas(1.4);
    if (!built) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "ยังไม่มีข้อมูลในตาราง";
      return;
    }

    const saveToSheet = $("chkSaveSheet").checked;
    const sendDiscord = $("chkSendDiscord").checked;
    const recordExpense = $("chkRecordExpense").checked;

    if (!saveToSheet && !sendDiscord && !recordExpense) {
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = "กรุณาเลือกอย่างน้อย 1 ตัวเลือก";
      return;
    }

    const origBtnText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "กำลังส่ง...";
    statusEl.className = "gxp-discord-status";
    statusEl.textContent = "กำลังบันทึกข้อมูลลง Google Sheets และส่งเข้า Discord...";

    try {
      const sorted = getSortedRows();
      const rowPayload = sorted.map((row) => {
        const gxp = getRowGxp(row, built.rules.source);
        const calc = calcReward(gxp, built.rules);
        return { name: row.name, gxp, reward: calc.reward, condition: calc.condition };
      });

      const body = {
        action: "save_gxp_rewards",
        reportTitle: built.rules.reportTitle,
        totalReward: built.totalReward,
        maxCount: built.maxCount,
        lowCount: built.lowCount,
        saveToSheet,
        sendDiscord,
        recordExpense,
        rows: rowPayload,
        // ใช้ JPEG คุณภาพ 0.88 เพื่อขนาดไฟล์เล็ก (~150KB) ส่งผ่าน Google Apps Script ได้เร็วและไม่ติด Limit
        pngBase64: sendDiscord ? built.canvas.toDataURL("image/jpeg", 0.88) : ""
      };

      const res = await fetch(scriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body),
        redirect: "follow"
      });

      const text = await res.text();
      let json;
      try { json = JSON.parse(text); } catch (_) { json = { ok: res.ok }; }

      if (!json.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }

      const doneParts = [];
      if (json.savedRows) doneParts.push(`บันทึก ${json.savedRows} แถวลง GXP_Rewards`);
      if (json.txId) doneParts.push(`ลงบัญชีรายจ่าย ${json.txId}`);
      if (json.discordSent) doneParts.push("ส่งการ์ดเข้า Discord แล้ว");

      statusEl.className = "gxp-discord-status ok";
      statusEl.textContent = doneParts.join(" • ") || "ดำเนินการเรียบร้อยแล้ว";
    } catch (err) {
      console.error(err);
      statusEl.className = "gxp-discord-status err";
      statusEl.textContent = `ส่งไม่สำเร็จ: ${err.message || err}`;
    } finally {
      btn.disabled = false;
      btn.textContent = origBtnText;
    }
  }

  // ---------- Events ----------
  function init() {
    const dropzone = $("ocrDropzone");
    const fileInput = $("ocrFileInput");
    if (!dropzone || !fileInput) return;

    dropzone.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => {
      addFiles(e.target.files);
      fileInput.value = "";
    });

    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      addFiles(e.dataTransfer.files);
    });

    // รองรับกด Ctrl+V วางรูปภาพเมื่ออยู่ในแท็บ GXP OCR
    document.addEventListener("paste", (e) => {
      const panel = $("tab-gxp");
      if (!panel || !panel.classList.contains("active")) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      const files = [];
      for (const item of items) {
        if (item.type && item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length) addFiles(files);
    });

    $("ocrThumbList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-thumb]");
      if (!btn) return;
      const idx = Number(btn.dataset.removeThumb);
      if (uploadedFiles[idx]) {
        URL.revokeObjectURL(uploadedFiles[idx].previewUrl);
        uploadedFiles.splice(idx, 1);
        renderThumbnails();
      }
    });

    $("btnClearOcr").addEventListener("click", () => {
      uploadedFiles.forEach((f) => URL.revokeObjectURL(f.previewUrl));
      uploadedFiles = [];
      rows = [];
      renderThumbnails();
      $("ocrProgressWrap").style.display = "none";
      renderGxpTable();
    });

    $("btnRunOcr").addEventListener("click", runOcrAll);

    ["ocrGxpSource", "ruleMaxThreshold", "ruleMaxReward", "ruleStepGxp", "ruleStepReward", "ruleMinWarn", "ruleReportTitle"].forEach((id) => {
      $(id).addEventListener("input", renderGxpTable);
      $(id).addEventListener("change", renderGxpTable);
    });

    $("btnAddGxpRow").addEventListener("click", () => {
      rows.push({
        id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: "ชื่อ ID สมาชิก",
        weeklyGxp: 0,
        totalGxp: 0,
        manualGxp: 0
      });
      renderGxpTable();
    });

    $("gxpTableBody").addEventListener("input", (e) => {
      const tr = e.target.closest("tr[data-row-id]");
      if (!tr) return;
      const row = rows.find((r) => r.id === tr.dataset.rowId);
      if (!row) return;
      if (e.target.dataset.field === "name") {
        row.name = e.target.value;
      } else if (e.target.dataset.field === "gxp") {
        row.manualGxp = Math.max(0, Number(e.target.value) || 0);
        // อัปเดตเฉพาะคอลัมน์รางวัลและสรุปเพื่อไม่ให้เสีย focus ขณะพิมพ์
        const rules = getRules();
        const calc = calcReward(row.manualGxp, rules);
        tr.children[3].textContent = `${calc.reward.toLocaleString("en-US")} ${CURRENCY}`;
        tr.children[4].innerHTML = `<span class="badge ${calc.isMax ? "badge-donate" : (calc.isLow ? "badge-expense" : "badge-ready")}">${calc.isLow ? `${calc.condition} (ต่ำกว่าเกณฑ์)` : calc.condition}</span>`;
        tr.classList.toggle("gxp-row-warn", calc.isLow);
        updateSummaryOnly();
      }
    });

    $("gxpTableBody").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-del-row]");
      if (!btn) return;
      rows = rows.filter((r) => r.id !== btn.dataset.delRow);
      renderGxpTable();
    });

    $("btnCopyGxpText").addEventListener("click", copyTextSummary);
    $("btnExportGxpCsv").addEventListener("click", exportCsv);
    $("btnDownloadGxpPng").addEventListener("click", downloadTablePng);
    $("btnSendGxpDiscord").addEventListener("click", sendGxpCardToDiscord);
  }

  function updateSummaryOnly() {
    const rules = getRules();
    let maxCount = 0;
    let totalReward = 0;
    rows.forEach((row) => {
      const calc = calcReward(getRowGxp(row, rules.source), rules);
      if (calc.isMax) maxCount++;
      totalReward += calc.reward;
    });
    $("gxpMemberCount").textContent = rows.length.toLocaleString("en-US");
    $("gxpMaxCount").textContent = maxCount.toLocaleString("en-US");
    $("gxpTotalReward").textContent = `${totalReward.toLocaleString("en-US")} ${CURRENCY}`;
  }

  init();
})();
