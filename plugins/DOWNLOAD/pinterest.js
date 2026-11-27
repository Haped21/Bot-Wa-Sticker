import fetch from "node-fetch";
import * as cheerio from "cheerio";
import { getBuffer } from "../../lib/utils.js";
import mess from "../../strings.js";
import { logCustom } from "../../lib/logger.js";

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
        `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} kucing*_`
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const query = encodeURIComponent(content.trim());
    const urls = [];

    // Scrape Bing Images dengan filter site:pinterest.com (lebih stabil daripada scrape SPA pinterest langsung)
    const searchUrl = `https://www.bing.com/images/search?q=${query}+site:pinterest.com&first=1`;
    const res = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });
    const html = await res.text();
    const $ = cheerio.load(html);

    $("a.iusc").each((_, el) => {
      const m = $(el).attr("m");
      if (m) {
        try {
          const parsed = JSON.parse(m);
          if (parsed.murl) urls.push(parsed.murl);
        } catch {
          // ignore
        }
      }
    });

    if (urls.length === 0) {
      throw new Error(`Gambar Pinterest untuk "${content.trim()}" tidak ditemukan.`);
    }

    const chosen = urls[Math.floor(Math.random() * Math.min(urls.length, 8))];
    const buffer = await getBuffer(chosen);

    return await sock.sendMessage(
      remoteJid,
      { image: buffer, caption: mess.general.success },
      { quoted: message }
    );
  } catch (error) {
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `Maaf, terjadi kesalahan saat mencari gambar Pinterest.\n\nDetail: ${error.message || error}`
    );
  }
}

export default {
  handle,
  Commands: ["pin", "pinterest"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
