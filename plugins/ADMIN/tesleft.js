import fs from "fs";
import path from "path";
import sharp from "sharp";
import { getGroupMetadata } from "../../lib/cache.js";
import { checkMessage, getLeftMedia } from "../../lib/participants.js";

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function generateGoodbyeCard({ name, gcname, member }) {
  const width = 800;
  const height = 400;
  const safeName = escapeXml((name || "Member").slice(0, 28));
  const safeGroup = escapeXml((gcname || "Grup WhatsApp").slice(0, 34));

  const svg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#212121"/>
          <stop offset="100%" stop-color="#424242"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bg)"/>
      <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="20" fill="none" stroke="#ef5350" stroke-width="4" opacity="0.85"/>
      <text x="50%" y="120" text-anchor="middle" font-family="sans-serif" font-size="48" font-weight="bold" fill="#ef5350" letter-spacing="4">GOODBYE</text>
      <text x="50%" y="205" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="bold" fill="#ffffff">${safeName}</text>
      <text x="50%" y="265" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#bdbdbd">${safeGroup}</text>
      <text x="50%" y="325" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#ef9a9a">Sisa ${member || 0} member</text>
    </svg>
  `);

  return await sharp(svg).jpeg({ quality: 90 }).toBuffer();
}

/**
 * Pratinjau pesan perpisahan (.setleft) tanpa harus menunggu ada yang keluar.
 */
async function handle(sock, messageInfo) {
  const { remoteJid, message, pushName, isGroup, prefix } = messageInfo;
  if (!isGroup) return;

  try {
    const mode = String((await checkMessage(remoteJid, "templateleft")) || "text");
    const teks = (await checkMessage(remoteJid, "remove")) || "Selamat tinggal @name";

    if (mode === "text") {
      await sock.sendMessage(remoteJid, { text: teks }, { quoted: message });
      return;
    }

    await sock.sendMessage(remoteJid, { react: { text: "⏰", key: message.key } });

    if (mode === "media") {
      const media = getLeftMedia(remoteJid);
      const filePath = media ? path.join(process.cwd(), "database", "media", media.file) : null;

      if (!filePath || !fs.existsSync(filePath)) {
        await sock.sendMessage(
          remoteJid,
          { text: `⚠️ _File perpisahan tidak ditemukan. Atur ulang dengan *${prefix}setleft foto/video*_` },
          { quoted: message }
        );
        return;
      }

      const buffer = fs.readFileSync(filePath);
      await sock.sendMessage(
        remoteJid,
        media.tipe === "video"
          ? { video: buffer, caption: teks, gifPlayback: media.gif === true }
          : { image: buffer, caption: teks },
        { quoted: message }
      );
      return;
    }

    const groupMetadata = await getGroupMetadata(sock, remoteJid);
    const buffer = await generateGoodbyeCard({
      name: pushName,
      gcname: groupMetadata?.subject,
      member: groupMetadata?.size,
    });

    await sock.sendMessage(
      remoteJid,
      { image: buffer, caption: teks },
      { quoted: message }
    );
  } catch (error) {
    console.error("Error handling tesleft:", error?.message || error);
    await sock.sendMessage(
      remoteJid,
      { text: "⚠️ _Terjadi kesalahan saat membuat pratinjau perpisahan._" },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["tesleft"],
  OnlyPremium: false,
  OnlyOwner: false,
};
