import fetch from "node-fetch";
import { logCustom } from "../../lib/logger.js";

async function handle(sock, messageInfo) {
  const { remoteJid, message, prefix, command, content } = messageInfo;

  try {
    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const res = await fetch("https://doa-doa-islami-api.vercel.app/api");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const list = await res.json();
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error("Data doa kosong");
    }

    let doaInfo;
    if (content && content.trim()) {
      const q = content.trim().toLowerCase();
      doaInfo = list.find((d) => (d.doa || "").toLowerCase().includes(q));
    } else {
      doaInfo = list[Math.floor(Math.random() * list.length)];
    }

    if (doaInfo) {
      const msgDoa = `_*${doaInfo.doa}*_

${doaInfo.ayat ? `${doaInfo.ayat}\n` : ""}${doaInfo.latin ? `_${doaInfo.latin}_\n` : ""}
*Artinya:*
_${doaInfo.artinya}_`;

      await sock.sendMessage(remoteJid, { text: msgDoa }, { quoted: message });
    } else {
      const notFoundMessage =
        `_Doa *${content}* tidak ditemukan._\n` +
        `_Coba gunakan kata kunci yang lebih spesifik atau pendek._\n\n` +
        `_Misalnya: *${prefix + command} tidur*._`;
      await sock.sendMessage(remoteJid, { text: notFoundMessage }, { quoted: message });
    }
  } catch (error) {
    console.error("Error saat memanggil API doa:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);

    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, terjadi kesalahan saat mengambil doa.\n\nDetail: ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["doa"],
  OnlyPremium: false,
  OnlyOwner: false,
};
