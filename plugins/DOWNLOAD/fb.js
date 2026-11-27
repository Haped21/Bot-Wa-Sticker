import { fbdown } from "btch-downloader";
import { isURL, downloadToBuffer } from "../../lib/utils.js";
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
        `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} https://www.facebook.com/xxx*_`
      );
    }

    if (!isURL(content)) {
      return sendMessageWithQuote(sock, remoteJid, message, `_⚠️ Link tidak valid_`);
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const data = await fbdown(content.trim());
    const videoUrl = data?.HD || data?.Normal_video || data?.url;

    if (!videoUrl) {
      throw new Error("Video Facebook tidak ditemukan atau bersifat privat.");
    }

    const videoBuffer = await downloadToBuffer(videoUrl, "mp4");
    await sock.sendMessage(
      remoteJid,
      {
        video: videoBuffer,
        mimetype: "video/mp4",
        caption: mess.general.success,
      },
      { quoted: message }
    );
  } catch (error) {
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `Maaf, terjadi kesalahan saat mengunduh Facebook.\n\nDetail: ${error.message || error}`
    );
  }
}

export default {
  handle,
  Commands: ["fb", "facebook"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
