import fs from "fs";
import path from "path";
import sharp from "sharp";
import mess from "../../strings.js";
import { downloadQuotedMedia, downloadMedia, reply } from "../../lib/utils.js";

async function handle(sock, messageInfo) {
  const { m, remoteJid, message, prefix, command, type, isQuoted } = messageInfo;

  try {
    const mediaType = isQuoted ? isQuoted.type : type;
    if (mediaType !== "image") {
      return await reply(
        m,
        `⚠️ _Kirim/Balas gambar dengan caption *${prefix + command}*_`
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const media = isQuoted
      ? await downloadQuotedMedia(message)
      : await downloadMedia(message);
    const mediaPath = path.join("tmp", media);

    if (!fs.existsSync(mediaPath)) {
      throw new Error("File media tidak ditemukan setelah diunduh.");
    }

    const base = sharp(mediaPath).resize(600, 600, { fit: "inside" }).grayscale();
    const meta = await base.metadata();
    const width = meta.width || 600;
    const height = meta.height || 600;
    const bandHeight = Math.round(height * 0.22);
    const bandTop = Math.round((height - bandHeight) / 2);
    const fontSize = Math.round(bandHeight * 0.62);

    const overlaySvg = Buffer.from(`
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="${bandTop}" width="${width}" height="${bandHeight}" fill="rgba(0,0,0,0.65)"/>
        <text x="50%" y="${bandTop + bandHeight * 0.72}" text-anchor="middle" font-family="sans-serif" font-size="${fontSize}" font-weight="bold" fill="#e53935" stroke="#000000" stroke-width="3" letter-spacing="4">WASTED</text>
      </svg>
    `);

    const outputBuffer = await base
      .composite([{ input: overlaySvg, top: 0, left: 0 }])
      .jpeg({ quality: 90 })
      .toBuffer();

    await sock.sendMessage(
      remoteJid,
      {
        image: outputBuffer,
        caption: mess.general.success,
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("WASTED Error:", error);
    await reply(m, `_Terjadi kesalahan saat memproses gambar: ${error.message}_`);
  }
}

export default {
  handle,
  Commands: ["wasted"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
