import fetch from "node-fetch";
import { ttdl } from "btch-downloader";
import { logCustom } from "../../lib/logger.js";
import { downloadToBuffer } from "../../lib/utils.js";
import { resolveTiktokUrl } from "../../lib/scrape/tiktok.js";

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
        `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} https://vt.tiktok.com/xxx*_`
      );
    }

    if (!/tiktok\.com/i.test(content)) {
      return sendMessageWithQuote(
        sock,
        remoteJid,
        message,
        "URL yang Anda masukkan tidak valid. Pastikan URL berasal dari TikTok."
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const validLink = await resolveTiktokUrl(content.trim()).catch(() => content.trim());

    let videoUrl = null;
    let title = "TikTok Video";

    // Primary: tikwm.com API (gratis)
    try {
      const res = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(validLink)}`);
      const json = await res.json();
      if (json?.code === 0 && json?.data?.play) {
        videoUrl = json.data.play;
        title = json.data.title || title;
      }
    } catch {
      // ignore, lanjut ke fallback
    }

    // Fallback: btch-downloader
    if (!videoUrl) {
      const btch = await ttdl(validLink);
      videoUrl = btch?.video?.[0] || btch?.video;
      title = btch?.title || title;
    }

    if (!videoUrl) {
      throw new Error("Video TikTok tidak ditemukan.");
    }

    const videoBuffer = await downloadToBuffer(videoUrl, "mp4");

    await sock.sendMessage(
      remoteJid,
      {
        video: videoBuffer,
        caption: title,
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Kesalahan saat memproses perintah TikTok:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);

    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `Maaf, terjadi kesalahan saat memproses TikTok.\n\n*Detail:* ${error.message || error}`
    );
  }
}

export default {
  handle,
  Commands: ["tt", "tiktok"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
