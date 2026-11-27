import ytSearch from "yt-search";
import { logCustom } from "../../lib/logger.js";

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, prefix, command } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} komang*_`,
        },
        { quoted: message }
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const search = await ytSearch(content.trim());
    const videos = (search.videos || []).slice(0, 5);

    if (videos.length === 0) {
      return await sock.sendMessage(
        remoteJid,
        { text: `⚠️ Lagu *"${content.trim()}"* tidak ditemukan.` },
        { quoted: message }
      );
    }

    const listText = videos
      .map(
        (v, i) =>
          `${i + 1}. *${v.title}*\n   👤 ${v.author?.name || "-"} | ⏱️ ${v.timestamp}\n   🔗 ${v.url}`
      )
      .join("\n\n");

    await sock.sendMessage(
      remoteJid,
      {
        text: `🎧 *Hasil Pencarian Lagu: "${content.trim()}"*\n\n${listText}\n\n_Gunakan *${prefix}play <judul>* atau *${prefix}ytmp3 <link>* untuk mengunduh audio._`,
      },
      { quoted: message }
    );
  } catch (error) {
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, gagal mencari lagu.\n\n*Detail:* ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["spotify"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
