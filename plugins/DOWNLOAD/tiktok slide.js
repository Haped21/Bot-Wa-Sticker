import fetch from "node-fetch";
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
    const res = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(validLink)}`);
    const json = await res.json();

    if (json?.code !== 0 || !json?.data) {
      throw new Error("Data TikTok tidak ditemukan.");
    }

    const images = json.data.images;
    if (Array.isArray(images) && images.length > 0) {
      for (const imgUrl of images.slice(0, 10)) {
        const buffer = await downloadToBuffer(imgUrl, "jpg");
        await sock.sendMessage(remoteJid, { image: buffer }, { quoted: message });
      }
      return;
    }

    // Fallback ke video jika bukan slide
    if (json.data.play) {
      const videoBuffer = await downloadToBuffer(json.data.play, "mp4");
      await sock.sendMessage(
        remoteJid,
        { video: videoBuffer, caption: json.data.title || "" },
        { quoted: message }
      );
      return;
    }

    throw new Error("Slide/video tidak ditemukan.");
  } catch (error) {
    console.error("Error tiktokslide:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);

    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `Maaf, terjadi kesalahan saat memproses slide TikTok.\n\n*Detail:* ${error.message}`
    );
  }
}

export default {
  handle,
  Commands: ["ttslide", "tiktokslide"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
