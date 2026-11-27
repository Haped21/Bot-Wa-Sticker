import { getGroupMetadata, getProfilePictureUrl } from "../../lib/cache.js";
import { checkMessage, getWelcomeMedia } from "../../lib/participants.js";
import config from "../../config.js";
import fs from "fs";
import path from "path";
import sharp from "sharp";

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function generateWelcomeCard({ name, gcname, member, template = "1" }) {
  const palettes = {
    default: { bg1: "#1a237e", bg2: "#0d47a1", accent: "#ffd54f" },
    1: { bg1: "#1b5e20", bg2: "#2e7d32", accent: "#a5d6a7" },
    2: { bg1: "#4a148c", bg2: "#7b1fa2", accent: "#f48fb1" },
    3: { bg1: "#bf360c", bg2: "#e64a19", accent: "#ffcc80" },
    4: { bg1: "#004d40", bg2: "#00796b", accent: "#80cbc4" },
    5: { bg1: "#263238", bg2: "#37474f", accent: "#4fc3f7" },
    6: { bg1: "#880e4f", bg2: "#ad1457", accent: "#f8bbd0" },
    7: { bg1: "#3e2723", bg2: "#5d4037", accent: "#ffe082" },
  };
  const pal = palettes[String(template)] || palettes.default;
  const width = 800;
  const height = 400;

  const safeName = escapeXml((name || "Member").slice(0, 28));
  const safeGroup = escapeXml((gcname || "Grup WhatsApp").slice(0, 34));

  const svg = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${pal.bg1}"/>
          <stop offset="100%" stop-color="${pal.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bg)"/>
      <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="20" fill="none" stroke="${pal.accent}" stroke-width="4" opacity="0.8"/>
      <text x="50%" y="120" text-anchor="middle" font-family="sans-serif" font-size="48" font-weight="bold" fill="${pal.accent}" letter-spacing="4">WELCOME</text>
      <text x="50%" y="205" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="bold" fill="#ffffff">${safeName}</text>
      <text x="50%" y="265" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#e0e0e0">${safeGroup}</text>
      <text x="50%" y="325" text-anchor="middle" font-family="sans-serif" font-size="20" fill="${pal.accent}">Member ke-${member || 1}</text>
    </svg>
  `);

  return await sharp(svg).jpeg({ quality: 90 }).toBuffer();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, pushName, prefix, command, isGroup } = messageInfo;
  let { content } = messageInfo;
  try {
    if (!content && isGroup) {
      content = String(
        (await checkMessage(remoteJid, "templatewelcome")) || config.typewelcome || "1"
      );

      if (content === "media") {
        const media = getWelcomeMedia(remoteJid);
        const filePath = media
          ? path.join(process.cwd(), "database", "media", media.file)
          : null;
        const teks = (await checkMessage(remoteJid, "add")) || "Selamat datang @name";

        if (!filePath || !fs.existsSync(filePath)) {
          await sock.sendMessage(
            remoteJid,
            {
              text: `⚠️ _File welcome tidak ditemukan. Atur ulang dengan *${prefix}setwelcome foto/video*_`,
            },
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
    }

    if (!content) {
      await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} 1*_`,
        },
        { quoted: message }
      );
      return;
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const groupMetadata = isGroup ? await getGroupMetadata(sock, remoteJid) : null;
    const subject = groupMetadata?.subject || "Grup WhatsApp";
    const size = groupMetadata?.size || 1;

    if (content == "text") {
      await sock.sendMessage(
        remoteJid,
        {
          text: `_Welcome bro di grub ${subject}_\n\n_Untuk menggunakan template ini silakan ketik_ *.templatewelcome ${content}*`,
        },
        { quoted: message }
      );
      return;
    }

    const validTemplates = ["default", "1", "2", "3", "4", "5", "6", "7"];
    if (!validTemplates.includes(String(content))) {
      await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format tidak valid! Pilih angka 1-7._ \n_atau *text*, atau *default* untuk template baru_`,
        },
        { quoted: message }
      );
      return;
    }

    const buffer = await generateWelcomeCard({
      name: pushName,
      gcname: subject,
      member: size,
      template: content,
    });

    await sock.sendMessage(
      remoteJid,
      {
        image: buffer,
        caption: `_Untuk menggunakan template ini silakan ketik_ *.templatewelcome ${content}*`,
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Error in handle function:", error);
    await sock.sendMessage(
      remoteJid,
      {
        text: `_❌ Terjadi kesalahan: ${error.message}_`,
      },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["teswelcome"],
  OnlyPremium: false,
  OnlyOwner: false,
};
