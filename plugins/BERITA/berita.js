import Parser from "rss-parser";
import { logCustom } from "../../lib/logger.js";

const parser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
  },
});

const RSS_FEEDS = {
  antara: "https://www.antaranews.com/rss/terkini.xml",
  cnn: "https://www.cnnindonesia.com/nasional/rss",
  cnbc: "https://www.cnbcindonesia.com/news/rss",
  jpnn: "https://www.jpnn.com/index.php?mib=rss",
  kumparan: "https://lapi.kumparan.com/v2.0/rss/",
  merdeka: "https://www.merdeka.com/feed/",
  okezone: "https://sindikasi.okezone.com/index.php/rss/0/RSS2.0",
  republika: "https://www.republika.co.id/rss",
  sindonews: "https://nasional.sindonews.com/rss",
  tempo: "https://rss.tempo.co/nasional",
};

function stripHtml(html = "") {
  return String(html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, command, content } = messageInfo;

  try {
    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const feedUrl = RSS_FEEDS[command.toLowerCase()];
    if (!feedUrl) {
      return await sock.sendMessage(
        remoteJid,
        { text: `⚠️ Sumber berita *${command}* tidak ditemukan.` },
        { quoted: message }
      );
    }

    const feed = await parser.parseURL(feedUrl);
    const items = feed?.items || [];

    if (items.length === 0) {
      return await sock.sendMessage(
        remoteJid,
        { text: "Maaf, belum ada berita terbaru saat ini." },
        { quoted: message }
      );
    }

    const latest = items[0];
    const title = latest.title || "Berita Terkini";
    const description = stripHtml(latest.contentSnippet || latest.content || latest.description || "");
    const link = latest.link || "";

    const image =
      latest.enclosure?.url ||
      latest["media:content"]?.["$"]?.url ||
      null;

    const caption = `*${title}*\n\n${description}\n\n🔗 ${link}`;

    const messagePayload = image
      ? { image: { url: image }, caption }
      : { text: caption };

    try {
      await sock.sendMessage(remoteJid, messagePayload, { quoted: message });
    } catch {
      await sock.sendMessage(remoteJid, { text: caption }, { quoted: message });
    }
  } catch (error) {
    console.error("Error handle news command:", error);
    logCustom("info", content || command, `ERROR-COMMAND-${command}.txt`);

    await sock.sendMessage(
      remoteJid,
      { text: `_⚠️ Gagal mengambil berita dari ${command}: ${error.message}_` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: [
    "antara",
    "cnn",
    "cnbc",
    "jpnn",
    "kumparan",
    "merdeka",
    "okezone",
    "republika",
    "sindonews",
    "tempo",
  ],
  MenuCommands: "all",
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
