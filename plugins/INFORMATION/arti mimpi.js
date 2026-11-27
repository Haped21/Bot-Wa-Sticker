import fetch from "node-fetch";
import * as cheerio from "cheerio";

async function handle(sock, messageInfo) {
  const { remoteJid, message, prefix, command, content } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} hantu*_`,
        },
        { quoted: message }
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const url = `https://www.primbon.com/arti_mimpi.php?mimpi=${encodeURIComponent(content.trim())}&submit=+Submit+`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const $ = cheerio.load(html);

    let hasil = "";
    $("#body").each((_, el) => {
      const text = $(el).text();
      if (text.includes("Tafsir Mimpi")) {
        hasil = text;
      }
    });

    if (!hasil) {
      hasil = $("div#body").text() || "";
    }

    const cleaned = hasil
      .replace(/Hasil pencarian.*?:/gi, "")
      .replace(/\[.*?\]/g, "")
      .replace(/\s+\n/g, "\n")
      .trim();

    if (cleaned && !cleaned.toLowerCase().includes("tidak ditemukan")) {
      await sock.sendMessage(
        remoteJid,
        { text: `🌙 *Arti Mimpi "${content.trim()}"*\n\n${cleaned.slice(0, 1500)}` },
        { quoted: message }
      );
    } else {
      await sock.sendMessage(
        remoteJid,
        { text: `⚠️ Arti mimpi tentang *"${content.trim()}"* tidak ditemukan.` },
        { quoted: message }
      );
    }
  } catch (error) {
    await sock.sendMessage(
      remoteJid,
      {
        text: `Maaf, terjadi kesalahan saat memproses permintaan Anda.\n\nDetail: ${error.message}`,
      },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["artimimpi"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
