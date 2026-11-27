import fetch from "node-fetch";
import * as cheerio from "cheerio";

async function sendMessageWithQuote(sock, remoteJid, message, text, options = {}) {
  await sock.sendMessage(remoteJid, { text }, { quoted: message, ...options });
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, prefix, command } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return sendMessageWithQuote(
        sock,
        remoteJid,
        message,
        `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} pohon*_`
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const kata = content.trim().toLowerCase();
    const url = `https://kbbi.kemdikbud.go.id/entri/${encodeURIComponent(kata)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!res.ok) {
      throw new Error(`KBBI mengembalikan status ${res.status}`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    const hasilList = [];
    $("ol li, ul.adjusted-par li").each((i, el) => {
      const teks = $(el).text().replace(/\s+/g, " ").trim();
      if (teks) hasilList.push(`${hasilList.length + 1}. ${teks}`);
    });

    if (hasilList.length === 0) {
      return sendMessageWithQuote(
        sock,
        remoteJid,
        message,
        `⚠️ Kata *"${kata}"* tidak ditemukan di KBBI.`
      );
    }

    const judul = $("h2").first().text().replace(/\s+/g, " ").trim() || kata;
    const kbbiData = `_*Kata:*_ ${judul}\n\n_*Arti:*_\n${hasilList.slice(0, 10).join("\n")}`;

    await sendMessageWithQuote(sock, remoteJid, message, kbbiData);
  } catch (error) {
    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `Maaf, terjadi kesalahan saat mencari di KBBI.\n\nDetail: ${error.message}`
    );
  }
}

export default {
  handle,
  Commands: ["kbbi"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
