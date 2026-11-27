import fetch from "node-fetch";
import { logCustom } from "../../lib/logger.js";
import { downloadToBuffer } from "../../lib/utils.js";

async function sendMessageWithQuote(sock, remoteJid, message, text) {
  await sock.sendMessage(remoteJid, { text }, { quoted: message });
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, prefix, command } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return sendMessageWithQuote(
        sock,
        remoteJid,
        message,
        `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} kucing lucu*_`
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const url = `https://www.tikwm.com/api/feed/search?keywords=${encodeURIComponent(content.trim())}&count=5`;
    const res = await fetch(url);
    const json = await res.json();
    const videos = json?.data?.videos || [];

    if (videos.length === 0) {
      return sendMessageWithQuote(
        sock,
        remoteJid,
        message,
        `⚠️ Tidak ditemukan hasil TikTok untuk *"${content.trim()}"*.`
      );
    }

    const first = videos[0];
    const listText = videos
      .map(
        (v, i) =>
          `${i + 1}. *${v.title || "Tanpa Judul"}*\n   👤 ${v.author?.nickname || "-"} | ⏱️ ${v.duration || 0}s\n   🔗 https://www.tiktok.com/@${v.author?.unique_id || "user"}/video/${v.video_id}`
      )
      .join("\n\n");

    if (first.play) {
      try {
        const buf = await downloadToBuffer(first.play, "mp4");
        await sock.sendMessage(
          remoteJid,
          { video: buf, caption: `🔍 *Hasil Pencarian TikTok: "${content.trim()}"*\n\n${listText}` },
          { quoted: message }
        );
        return;
      } catch {
        // fallback ke list teks saja
      }
    }

    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `🔍 *Hasil Pencarian TikTok: "${content.trim()}"*\n\n${listText}`
    );
  } catch (error) {
    console.error("Error tiktoksearch:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `Maaf, gagal mencari video TikTok.\n\n*Detail:* ${error.message}`
    );
  }
}

export default {
  handle,
  Commands: ["tiktoksearch", "ttsearch", "tts"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
