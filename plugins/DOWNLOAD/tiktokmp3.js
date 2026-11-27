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

    let audioUrl = null;
    try {
      const res = await fetch(`https://www.tikwm.com/api/?url=${encodeURIComponent(validLink)}`);
      const json = await res.json();
      if (json?.code === 0 && json?.data?.music) {
        audioUrl = json.data.music;
      }
    } catch {
      // ignore
    }

    if (!audioUrl) {
      const btch = await ttdl(validLink);
      audioUrl = btch?.audio?.[0] || btch?.audio;
    }

    if (!audioUrl) {
      throw new Error("Audio TikTok tidak ditemukan.");
    }

    const audioBuffer = await downloadToBuffer(audioUrl, "mp3");

    await sock.sendMessage(
      remoteJid,
      {
        audio: audioBuffer,
        mimetype: "audio/mp4",
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Error tiktokmp3:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);

    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `Maaf, terjadi kesalahan saat mengunduh audio TikTok.\n\n*Detail:* ${error.message}`
    );
  }
}

export default {
  handle,
  Commands: ["tiktokmp3", "ttmp3"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
