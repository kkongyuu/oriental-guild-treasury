/**
 * Oriental Guild Lotto Bot — Cloudflare Worker (Discord Interactions API)
 * Zero-dependency • เชื่อมตรงกับ Google Sheets ผ่าน Apps Script Web App
 *
 * Environment Variables (wrangler secret put):
 *   DISCORD_PUBLIC_KEY   - Public Key จาก Discord Developer Portal
 *   DISCORD_APP_ID       - Application ID ของบอท
 *   APPS_SCRIPT_URL      - URL ของ Google Apps Script Web App (/exec)
 *   ADMIN_USER_IDS       - (ไม่บังคับ) Discord User IDs ของเหรัญญิก/หัวกิลด์ คั่นด้วยจุลภาค
 */

const ASSETS = {
  CREST: "https://kkongyuu.github.io/oriental-guild-treasury/assets/oriental-crest.jpg",
  RABBIT_MERCHANT: "https://kkongyuu.github.io/oriental-guild-treasury/assets/rabbit-lotto.jpg"
};

const INTERACTION_TYPE = {
  PING: 1,
  APPLICATION_COMMAND: 2,
  MESSAGE_COMPONENT: 3
};

const RESPONSE_TYPE = {
  PONG: 1,
  CHANNEL_MESSAGE_WITH_SOURCE: 4,
  DEFERRED_CHANNEL_MESSAGE_WITH_SOURCE: 5,
  DEFERRED_UPDATE_MESSAGE: 6
};

const FLAG_EPHEMERAL = 64;

function hexToUint8Array(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

async function verifyDiscordSignature(request, rawBody, publicKeyHex) {
  const signature = request.headers.get("X-Signature-Ed25519");
  const timestamp = request.headers.get("X-Signature-Timestamp");
  if (!signature || !timestamp || !publicKeyHex) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      hexToUint8Array(publicKeyHex),
      { name: "Ed25519" },
      false,
      ["verify"]
    );
    const message = new TextEncoder().encode(timestamp + rawBody);
    return await crypto.subtle.verify("Ed25519", key, hexToUint8Array(signature), message);
  } catch (_) {
    return false;
  }
}

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

function formatNum(n) {
  return Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function getMemberInfo(interaction) {
  const user = (interaction.member && interaction.member.user) || interaction.user || {};
  const displayName =
    (interaction.member && interaction.member.nick) ||
    user.global_name ||
    user.username ||
    "สมาชิก";
  return {
    id: String(user.id || ""),
    name: String(displayName)
  };
}

function isTreasurer(interaction, env) {
  const { id } = getMemberInfo(interaction);
  const strictList = String(env.TREASURER_USER_IDS || "603452076642664448")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return strictList.includes(id);
}

function isGuildAdmin(interaction, env) {
  if (isTreasurer(interaction, env)) return true;
  const { id } = getMemberInfo(interaction);
  const allowList = String(env.ADMIN_USER_IDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (allowList.includes(id)) return true;

  const permsStr = interaction.member && interaction.member.permissions;
  if (!permsStr) return false;
  try {
    const perms = BigInt(permsStr);
    const ADMINISTRATOR = 1n << 3n;
    const MANAGE_GUILD = 1n << 5n;
    return (perms & ADMINISTRATOR) !== 0n || (perms & MANAGE_GUILD) !== 0n;
  } catch (_) {
    return false;
  }
}

function baseEmbed(title, description, color = 0xf5b942) {
  return {
    author: {
      name: "ORIENTAL GUILD • 12 TAILS (TAILSX)",
      icon_url: ASSETS.CREST
    },
    title,
    description,
    color,
    thumbnail: { url: ASSETS.RABBIT_MERCHANT },
    footer: {
      text: "Oriental Guild Lotto • 12 Tails (Server Tailsx)",
      icon_url: ASSETS.CREST
    },
    timestamp: new Date().toISOString()
  };
}

async function callAppsScript(env, payload) {
  const url = String(env.APPS_SCRIPT_URL || "").trim();
  if (!url) throw new Error("ยังไม่ได้ตั้งค่า APPS_SCRIPT_URL ใน Cloudflare Worker");

  const isTestMode = String(env.LOTTO_TEST_MODE || "").toLowerCase() === "true";
  const bodyObj = Object.assign({}, payload, { testMode: isTestMode });

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    redirect: "follow",
    body: JSON.stringify(bodyObj)
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch (_) {
    throw new Error(`Apps Script ตอบกลับไม่ถูกต้อง (HTTP ${res.status})`);
  }
  if (!json.ok) {
    throw new Error(json.error || "Apps Script ทำงานไม่สำเร็จ");
  }
  return json;
}

async function editOriginalResponse(interaction, body) {
  const url = `https://discord.com/api/v10/webhooks/${interaction.application_id}/${interaction.token}/messages/@original`;
  await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

async function sendFollowup(interaction, body) {
  const url = `https://discord.com/api/v10/webhooks/${interaction.application_id}/${interaction.token}`;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

function getSubcommandAndOptions(data) {
  const sub = (data.options && data.options[0]) || { name: "", options: [] };
  const opts = {};
  (sub.options || []).forEach((o) => {
    opts[o.name] = o.value;
  });
  return { subcommand: sub.name, opts };
}

function buildBoardEmbed(res) {
  const round = res.round;
  if (!round) {
    return {
      embeds: [baseEmbed("✦ แผงล็อตโต้กิลด์ Oriental", "ยังไม่มีรอบล็อตโต้ที่เปิดอยู่ในขณะนี้", 0x64748b)],
      components: []
    };
  }

  const tickets = Array.isArray(res.tickets) ? res.tickets : [];
  const statusMap = {};
  tickets.forEach((t) => {
    const prev = statusMap[t.number];
    if (prev !== "ยืนยันแล้ว") statusMap[t.number] = t.status;
  });

  let boardBlock = "";
  if (round.digits === 2) {
    const lines = [];
    for (let row = 0; row < 10; row++) {
      const cells = [];
      for (let col = 0; col < 10; col++) {
        const num = String(row * 10 + col).padStart(2, "0");
        const st = statusMap[num];
        if (st === "ยืนยันแล้ว") cells.push("■■");
        else if (st === "รอยืนยัน") cells.push("··");
        else cells.push(num);
      }
      lines.push(cells.join(" "));
    }
    boardBlock = `\`\`\`\n${lines.join("\n")}\n\`\`\`*(เลข = ว่าง • \`··\` = รอยืนยัน • \`■■\` = จ่ายแล้ว)*`;
  } else {
    const top = tickets.slice(0, 25).map((t) =>
      `\`${t.number}\` ×${t.qty} (${t.memberName}) — ${t.status === "ยืนยันแล้ว" ? "✅" : "⏳"}`
    );
    boardBlock = top.length ? top.join("\n") : "ยังไม่มีคนจองเลขในรอบนี้";
  }

  const confirmedCount = res.confirmedCount || 0;
  const confirmedRev = confirmedCount * (round.ticketPrice || 0);
  const guildPct = Math.max(0, 100 - (round.jackpotPct || 0));
  const guildShare = Math.max(0, confirmedRev - Math.round((confirmedRev * (round.jackpotPct || 0)) / 100));

  const color = round.status === "เปิดรับแทง" ? 0xf5b942 : (round.status === "ปิดรับแทง" ? 0xf97316 : 0x10b981);
  const embed = baseEmbed(
    `✦ แผงล็อตโต้: ${round.title} (${round.roundId})`,
    `\`\`\`fix\nเงินรางวัลสะสม (Jackpot): ${formatNum(round.totalPool)} GILL\nเงินเข้ากองกลางกิลด์ (${guildPct}%): ${formatNum(guildShare)} GILL\n\`\`\`${boardBlock}`,
    color
  );

  embed.fields = [
    { name: "สถานะรอบ", value: `\`${round.status}\`${round.winningNumber ? ` • ออก **${round.winningNumber}**` : ""}`, inline: true },
    { name: "ราคา / ใบ", value: `**${formatNum(round.ticketPrice)} GILL**`, inline: true },
    { name: "ขายแล้ว / รอยืนยัน", value: `**${confirmedCount}** ใบ / ⏳ ${res.pendingCount || 0} ใบ`, inline: true },
    { name: "ยอดขายรวม", value: `**${formatNum(confirmedRev)} GILL**`, inline: true },
    { name: "เงินเข้ากิลด์แล้ว", value: `**${formatNum(guildShare)} GILL** (${guildPct}%)`, inline: true },
    { name: "กติกา", value: `${round.digits} หลัก • ${round.allowDuplicate ? "ซื้อซ้ำได้ (หารรางวัล)" : "ห้ามซ้ำ"}`, inline: true }
  ];

  const components = round.status === "เปิดรับแทง"
    ? [{
        type: 1,
        components: [
          { type: 2, style: 2, label: "🔄 รีเฟรชแผงเลข", custom_id: "lotto_board_refresh" },
          { type: 2, style: 1, label: "🎲 สุ่มซื้อ 1 ใบทันที", custom_id: "lotto_quick_random" }
        ]
      }]
    : [{
        type: 1,
        components: [
          { type: 2, style: 2, label: "🔄 รีเฟรช", custom_id: "lotto_board_refresh" }
        ]
      }];

  return { embeds: [embed], components };
}

function buildTicketPendingMessage(ticket, round) {
  const numLabel = ticket.qty > 1 ? `เลขที่สุ่มได้ (${ticket.qty} ใบไม่ซ้ำ)` : `เลขที่เลือก (1 ใบ)`;
  const embed = baseEmbed(
    `✦ จองเลขล็อตโต้สำเร็จ | ${ticket.ticketId}`,
    `\`\`\`fix\n${numLabel}: ${ticket.number}\nยอดที่ต้องโอน: ${formatNum(ticket.totalCost)} GILL\n\`\`\`ผู้ซื้อ: <@${ticket.discordUserId}> (**${ticket.memberName}**)\nกรุณาเทรดเงินให้เหรัญญิกในเกม แล้วรอเหรัญญิกกดปุ่มยืนยันด้านล่างครับ`,
    0xf59e0b
  );
  embed.fields = [
    { name: "รอบล็อตโต้", value: `${round.title} (\`${round.roundId}\`)`, inline: true },
    { name: "สถานะโพย", value: "⏳ `รอยืนยันรับเงิน`", inline: true }
  ];

  const components = [{
    type: 1,
    components: [
      { type: 2, style: 3, label: "✅ ยืนยันรับเงิน (เหรัญญิก)", custom_id: `lotto_confirm:${ticket.ticketId}` },
      { type: 2, style: 4, label: "❌ ยกเลิกโพย", custom_id: `lotto_cancel:${ticket.ticketId}:${ticket.discordUserId}` }
    ]
  }];

  return { embeds: [embed], components };
}

async function handleSlashCommand(interaction, env) {
  const { subcommand, opts } = getSubcommandAndOptions(interaction.data);
  const member = getMemberInfo(interaction);
  const admin = isGuildAdmin(interaction, env);

  try {
    if (subcommand === "open") {
      if (!admin) {
        return editOriginalResponse(interaction, { content: "❌ คำสั่งนี้ใช้ได้เฉพาะหัวกิลด์ / เหรัญญิกเท่านั้นครับ" });
      }
      const res = await callAppsScript(env, {
        action: "lotto_open",
        title: opts.title || "",
        digits: opts.digits || 2,
        ticketPrice: opts.price || 100000,
        baseJackpot: opts.base_jackpot || 0,
        jackpotPct: opts.jackpot_pct !== undefined ? opts.jackpot_pct : 70,
        allowDuplicate: opts.allow_duplicate !== undefined ? opts.allow_duplicate : true
      });
      const r = res.round;
      const rolloverLine = res.rolloverAmount > 0
        ? `\n🔥 ทบยอดแจ็คพอตจากรอบ ${res.rolloverFrom}: +${formatNum(res.rolloverAmount)} GILL`
        : "";
      const embed = baseEmbed(
        `✦ เปิดรับแทงล็อตโต้กิลด์แล้ว! | ${r.roundId}`,
        `\`\`\`fix\n${r.title}\nราคาใบละ ${formatNum(r.ticketPrice)} GILL • รางวัลตั้งต้น ${formatNum(r.baseJackpot)} GILL${rolloverLine}\n\`\`\`พิมพ์ \`/lotto buy\` เพื่อเลือกเลขเด็ด หรือกดปุ่มสุ่มเลขด้านล่างได้เลย!`,
        0x10b981
      );
      embed.fields = [
        { name: "ประเภทเลข", value: `**${r.digits} หลัก** (${"0".repeat(r.digits)}–${"9".repeat(r.digits)})`, inline: true },
        { name: "สมทบแจ็คพอต", value: `**${r.jackpotPct}%** ของยอดขาย`, inline: true },
        { name: "กติกาเลขซ้ำ", value: r.allowDuplicate ? "ซื้อซ้ำได้ (หารรางวัล)" : "ห้ามซ้ำ (มาก่อนได้ก่อน)", inline: true }
      ];
      return editOriginalResponse(interaction, {
        embeds: [embed],
        components: [{
          type: 1,
          components: [
            { type: 2, style: 1, label: "🎲 สุ่มซื้อ 1 ใบทันที", custom_id: "lotto_quick_random" },
            { type: 2, style: 2, label: "📋 ดูแผงเลข", custom_id: "lotto_board_refresh" }
          ]
        }]
      });
    }

    if (subcommand === "buy") {
      const res = await callAppsScript(env, {
        action: "lotto_buy",
        discordUserId: member.id,
        memberName: member.name,
        number: opts.number || "random",
        qty: opts.qty || 1
      });
      return editOriginalResponse(interaction, buildTicketPendingMessage(res.ticket, res.round));
    }

    if (subcommand === "board") {
      const res = await callAppsScript(env, { action: "lotto_board" });
      return editOriginalResponse(interaction, buildBoardEmbed(res));
    }

    if (subcommand === "my") {
      const res = await callAppsScript(env, {
        action: "lotto_my",
        discordUserId: member.id
      });
      if (!res.round) {
        return editOriginalResponse(interaction, { content: "ยังไม่มีรอบล็อตโต้ในระบบครับ" });
      }
      const list = res.tickets || [];
      if (!list.length) {
        return editOriginalResponse(interaction, { content: `คุณยังไม่ได้ซื้อเลขในรอบ **${res.round.title}** ครับ พิมพ์ \`/lotto buy\` เพื่อร่วมสนุกได้เลย!` });
      }
      const lines = list.map((t) =>
        `▪ \`${t.ticketId}\` เลข **${t.number}** ×${t.qty} ใบ (${formatNum(t.totalCost)} GILL) — ${t.status === "ยืนยันแล้ว" ? "✅ ยืนยันแล้ว" : "⏳ รอยืนยัน"}`
      );
      const embed = baseEmbed(
        `✦ โพยล็อตโต้ของ ${member.name}`,
        `รอบ: **${res.round.title}** (\`${res.round.roundId}\`)\n──────────────────────────\n${lines.join("\n")}`,
        0x38bdf8
      );
      return editOriginalResponse(interaction, { embeds: [embed] });
    }

    if (subcommand === "close") {
      if (!admin) {
        return editOriginalResponse(interaction, { content: "❌ คำสั่งนี้ใช้ได้เฉพาะหัวกิลด์ / เหรัญญิกเท่านั้นครับ" });
      }
      const res = await callAppsScript(env, { action: "lotto_close" });
      const embed = baseEmbed(
        `✦ ปิดรับแทงล็อตโต้แล้ว | ${res.round.roundId}`,
        `รอบ **${res.round.title}** ปิดรับแทงเรียบร้อย เตรียมลุ้นผลรางวัลด้วยคำสั่ง \`/lotto draw\`!`,
        0xf97316
      );
      return editOriginalResponse(interaction, { embeds: [embed] });
    }

    if (subcommand === "draw") {
      if (!admin) {
        return editOriginalResponse(interaction, { content: "❌ คำสั่งนี้ใช้ได้เฉพาะหัวกิลด์ / เหรัญญิกเท่านั้นครับ" });
      }
      // แสดงการ์ดลุ้นผลก่อน 2 วินาที
      await editOriginalResponse(interaction, {
        embeds: [baseEmbed("🎰 กำลังหมุนลูกบอลออกรางวัลล็อตโต้...", "เตรียมลุ้นผลพร้อมกันทั้งกิลด์ Oriental... **3... 2... 1...**", 0xf5b942)]
      });

      const [res] = await Promise.all([
        callAppsScript(env, {
          action: "lotto_draw",
          winningNumber: opts.winning_number || ""
        }),
        new Promise((r) => setTimeout(r, 2000))
      ]);

      const winners = res.winners || [];
      let winnerBlock = `🔥 รอบนี้ไม่มีผู้ถูกรางวัล — ยอดแจ็คพอต **${formatNum(res.totalPool)} GILL** จะถูกทบอัตโนมัติไปรอบถัดไป!`;
      let mentionText = "";
      if (winners.length > 0) {
        mentionText = `🎉 ยินดีด้วยกับผู้โชคดี: ${winners.map((w) => (w.discordUserId ? `<@${w.discordUserId}>` : `**${w.memberName}**`)).join(" ")}`;
        winnerBlock = winners.map((w, i) =>
          `🏆 \`#${i + 1}\` ${w.discordUserId ? `<@${w.discordUserId}>` : `**${w.memberName}**`} (${w.qty} ใบ) — รับ **${formatNum(w.reward)} GILL**`
        ).join("\n");
      }

      const drawRev = (res.totalSold || 0) * ((res.round && res.round.ticketPrice) || 0);
      const drawGuildPct = Math.max(0, 100 - ((res.round && res.round.jackpotPct) || 0));
      const drawGuildShare = Math.max(0, drawRev - Math.round((drawRev * ((res.round && res.round.jackpotPct) || 0)) / 100));

      const embed = baseEmbed(
        `✦ ประกาศผลรางวัลล็อตโต้ | ${res.round.title}`,
        `\`\`\`fix\n🎯 เลขที่ออก:  ${res.winningNumber}\n💰 เงินรางวัลรวม:  ${formatNum(res.totalPool)} GILL${winners.length === 0 ? " (ทบไปรอบหน้า!)" : ""}\n🏛️ ส่วนแบ่งเข้ากองกลางกิลด์ (${drawGuildPct}%):  ${formatNum(drawGuildShare)} GILL\n\`\`\`**ผู้ถูกรางวัล (${winners.length} คน):**\n${winnerBlock}\n──────────────────────────`,
        winners.length > 0 ? 0x10b981 : 0xe11d48
      );
      const isTestDraw = String(env.LOTTO_TEST_MODE || "").toLowerCase() === "true";
      embed.fields = [
        { name: "รอบล็อตโต้", value: `\`${res.round.roundId}\``, inline: true },
        { name: "ยอดขายที่ยืนยัน", value: `**${res.totalSold}** ใบ (${formatNum(drawRev)} GILL)`, inline: true },
        { name: "เงินเข้ากิลด์รอบนี้", value: `**${formatNum(drawGuildShare)} GILL** (${drawGuildPct}%)`, inline: true },
        { name: "สถานะแจ็คพอต", value: winners.length > 0 ? (isTestDraw ? "🧪 โหมดทดสอบ (ยังไม่ลงเช็คลิสต์จริง)" : "โอนเข้า `เช็คลิสต์แจกเงิน` แล้ว") : `🔥 ทบยอด **${formatNum(res.totalPool)} GILL** ไปรอบถัดไปอัตโนมัติ`, inline: false }
      ];

      return editOriginalResponse(interaction, { content: mentionText, embeds: [embed] });
    }

    return editOriginalResponse(interaction, { content: "ไม่พบคำสั่งย่อยที่ระบุ" });
  } catch (err) {
    return editOriginalResponse(interaction, {
      content: `❌ ${err && err.message ? err.message : String(err)}`
    });
  }
}

async function handleButtonClick(interaction, env) {
  const customId = String(interaction.data.custom_id || "");
  const member = getMemberInfo(interaction);
  const admin = isGuildAdmin(interaction, env);

  try {
    if (customId === "lotto_board_refresh") {
      const res = await callAppsScript(env, { action: "lotto_board" });
      return editOriginalResponse(interaction, buildBoardEmbed(res));
    }

    if (customId === "lotto_quick_random") {
      const res = await callAppsScript(env, {
        action: "lotto_buy",
        discordUserId: member.id,
        memberName: member.name,
        number: "random",
        qty: 1
      });
      return sendFollowup(interaction, buildTicketPendingMessage(res.ticket, res.round));
    }

    if (customId.startsWith("lotto_confirm:")) {
      if (!isTreasurer(interaction, env)) {
        return sendFollowup(interaction, {
          content: "❌ ปุ่มยืนยันรับเงินล็อกไว้เฉพาะเหรัญญิกผู้รับผิดชอบเท่านั้นครับ",
          flags: FLAG_EPHEMERAL
        });
      }
      const ticketId = customId.split(":")[1];
      const res = await callAppsScript(env, {
        action: "lotto_confirm",
        ticketId,
        confirmedBy: member.name
      });
      const t = res.ticket;
      const isTest = String(env.LOTTO_TEST_MODE || "").toLowerCase() === "true";
      const confRev = (res.totalSold || 0) * ((res.round && res.round.ticketPrice) || 0);
      const confGuildPct = Math.max(0, 100 - ((res.round && res.round.jackpotPct) || 0));
      const confGuildShare = Math.max(0, confRev - Math.round((confRev * ((res.round && res.round.jackpotPct) || 0)) / 100));
      const thisGuildCut = res.guildCut !== undefined
        ? res.guildCut
        : Math.max(0, (t.totalCost || 0) - Math.round(((t.totalCost || 0) * ((res.round && res.round.jackpotPct) || 0)) / 100));
      const embed = baseEmbed(
        `✦ ยืนยันรับเงินล็อตโต้แล้ว | ${t.ticketId}`,
        `\`\`\`diff\n+ เลข ${t.number} ×${t.qty} ใบ (${formatNum(t.totalCost)} GILL)\n\`\`\`ผู้ซื้อ: <@${t.discordUserId}> (**${t.memberName}**)\n${isTest ? "🧪 *โหมดทดสอบ: ยังไม่ได้บวกเงินเข้าบัญชีคลังกิลด์จริง*" : `เข้ากองกลางกิลด์ **+${formatNum(thisGuildCut)} GILL** (${confGuildPct}% • \`${res.txId || "TX"}\`) | แยกเข้าแจ็คพอต ${100 - confGuildPct}%`}`,
        0x10b981
      );
      embed.fields = [
        { name: "ยืนยันโดย", value: `**${member.name}**`, inline: true },
        { name: "แจ็คพอตสะสม", value: `**${formatNum(res.totalPool)} GILL**`, inline: true },
        { name: "เงินเข้ากิลด์แล้ว", value: `**${formatNum(confGuildShare)} GILL** (${confGuildPct}%)`, inline: true },
        { name: "ขายแล้วรวม", value: `**${res.totalSold}** ใบ (${formatNum(confRev)} GILL)`, inline: false }
      ];
      return editOriginalResponse(interaction, { embeds: [embed], components: [] });
    }

    if (customId.startsWith("lotto_cancel:")) {
      const parts = customId.split(":");
      const ticketId = parts[1];
      const ownerId = parts[2] || "";
      if (!admin && member.id !== ownerId) {
        return sendFollowup(interaction, {
          content: "❌ ยกเลิกได้เฉพาะเจ้าของโพยหรือเหรัญญิกเท่านั้นครับ",
          flags: FLAG_EPHEMERAL
        });
      }
      const res = await callAppsScript(env, {
        action: "lotto_cancel",
        ticketId,
        cancelledBy: member.name
      });
      const t = res.ticket;
      const embed = baseEmbed(
        `✦ ยกเลิกโพยแล้ว | ${t.ticketId}`,
        `โพยเลข **${t.number}** ×${t.qty} ใบ ของ **${t.memberName}** ถูกยกเลิกโดย **${member.name}**`,
        0x64748b
      );
      return editOriginalResponse(interaction, { embeds: [embed], components: [] });
    }
  } catch (err) {
    return sendFollowup(interaction, {
      content: `❌ ${err && err.message ? err.message : String(err)}`,
      flags: FLAG_EPHEMERAL
    });
  }
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "GET") {
      return jsonResponse({ ok: true, service: "Oriental Guild Lotto Bot" });
    }
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const rawBody = await request.text();
    const valid = await verifyDiscordSignature(request, rawBody, env.DISCORD_PUBLIC_KEY);
    if (!valid) {
      return new Response("Invalid request signature", { status: 401 });
    }

    const interaction = JSON.parse(rawBody);

    if (interaction.type === INTERACTION_TYPE.PING) {
      return jsonResponse({ type: RESPONSE_TYPE.PONG });
    }

    if (interaction.type === INTERACTION_TYPE.APPLICATION_COMMAND) {
      const { subcommand } = getSubcommandAndOptions(interaction.data);
      const isPrivate = subcommand === "my";
      ctx.waitUntil(handleSlashCommand(interaction, env));
      return jsonResponse({
        type: RESPONSE_TYPE.DEFERRED_CHANNEL_MESSAGE_WITH_SOURCE,
        data: isPrivate ? { flags: FLAG_EPHEMERAL } : {}
      });
    }

    if (interaction.type === INTERACTION_TYPE.MESSAGE_COMPONENT) {
      const customId = String(interaction.data.custom_id || "");
      ctx.waitUntil(handleButtonClick(interaction, env));
      return jsonResponse({
        type: customId === "lotto_quick_random"
          ? RESPONSE_TYPE.DEFERRED_UPDATE_MESSAGE
          : RESPONSE_TYPE.DEFERRED_UPDATE_MESSAGE
      });
    }

    return jsonResponse({ error: "Unsupported interaction" }, 400);
  }
};
