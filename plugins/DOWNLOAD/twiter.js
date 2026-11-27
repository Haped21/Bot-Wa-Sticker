import { twitter } from "btch-downloader";
import { downloadToBuffer, isURL } from "../../lib/utils.js";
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
        `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} https://twitter.com/gofoodindonesia/status/1229369819511709697*_`
      );
    }

    if (!isURL(content)) {
      return sendMessageWithQuote(sock, remoteJid, message, `_⚠️ Link tidak valid_`);
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const res = await twitter(content.trim());
    const videoUrl =
      res?.url?.[0]?.hd ||
      res?.url?.[0]?.sd ||
      (Array.isArray(res?.url) ? res.url[0] : res?.url) ||
      res?.HD ||
      res?.SD;

    if (!videoUrl) {
      throw new Error("Media Twitter/X tidak ditemukan.");
    }

    const mediaBuffer = await downloadToBuffer(videoUrl, "mp4");
    await sock.sendMessage(
      remoteJid,
      {
        video: mediaBuffer,
        mimetype: "video/mp4",
        caption: res?.title || mess.general.success,
      },
      { quoted: message }
    );
  } catch (error) {
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sendMessageWithQuote(
      sock,
      remoteJid,
      message,
      `Maaf, terjadi kesalahan saat mengunduh dari Twitter/X.\n\nDetail: ${error.message || error}`
    );
  }
}

export default {
  handle,
  Commands: ["tw", "twitter"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
