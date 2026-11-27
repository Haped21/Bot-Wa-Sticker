import { igdl } from "btch-downloader";
import mess from "../../strings.js";
import { logCustom } from "../../lib/logger.js";
import { downloadToBuffer } from "../../lib/utils.js";

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, prefix, command } = messageInfo;

  try {
    if (!content || !/instagram\.com/i.test(content)) {
      return await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_\n\n_💬 Contoh:_ *${prefix + command} https://www.instagram.com/p/xxx*_`,
        },
        { quoted: message }
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const res = await igdl(content.trim());
    if (!res?.length) throw new Error("Media Instagram tidak ditemukan.");

    const mediaUrl = res[0]?.url;
    const buffer = await downloadToBuffer(mediaUrl, "jpg");

    await sock.sendMessage(
      remoteJid,
      { image: buffer, caption: mess.general.success },
      { quoted: message }
    );
  } catch (error) {
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, gagal mengunduh foto Instagram.\n\n*Detail:* ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["igfoto", "instagramfoto"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
