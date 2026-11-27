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

    const width = 500;
    const height = 650;
    const photoWidth = 400;
    const photoHeight = 380;

    const resizedPhoto = await sharp(mediaPath)
      .resize(photoWidth, photoHeight, { fit: "cover" })
      .modulate({ saturation: 0.6 })
      .toBuffer();

    const posterSvg = Buffer.from(`
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${width}" height="${height}" fill="#e6cfa3"/>
        <rect x="18" y="18" width="${width - 36}" height="${height - 36}" fill="none" stroke="#3b2611" stroke-width="6"/>
        <rect x="28" y="28" width="${width - 56}" height="${height - 56}" fill="none" stroke="#3b2611" stroke-width="2"/>
        <text x="50%" y="95" text-anchor="middle" font-family="serif" font-size="64" font-weight="bold" fill="#2c1a0a" letter-spacing="6">WANTED</text>
        <text x="50%" y="555" text-anchor="middle" font-family="serif" font-size="30" font-weight="bold" fill="#5c1616" letter-spacing="3">DEAD OR ALIVE</text>
        <text x="50%" y="600" text-anchor="middle" font-family="monospace" font-size="24" font-weight="bold" fill="#2c1a0a">REWARD $1,000,000</text>
      </svg>
    `);

    const outputBuffer = await sharp(posterSvg)
      .composite([{ input: resizedPhoto, top: 120, left: 50 }])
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
    console.error("WANTED Error:", error);
    await reply(m, `_Terjadi kesalahan saat memproses gambar: ${error.message}_`);
  }
}

export default {
  handle,
  Commands: ["wanted"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
