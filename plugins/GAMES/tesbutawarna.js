import sharp from "sharp";
import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import { addUser, removeUser, isUserPlaying } from "../../database/temporary_db/tesbutawarna.js";

const WAKTU_GAMES = 60;

function randomNumber(min = 1, max = 99) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomAAtoZZ() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return chars[Math.floor(Math.random() * 26)] + chars[Math.floor(Math.random() * 26)];
}

async function generateIshiharaBuffer(text, level) {
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 175;

  const bgPalette =
    level === "easy"
      ? ["#8bc34a", "#9ccc65", "#7cb342", "#aed581"]
      : level === "medium"
      ? ["#9ccc65", "#a5d6a7", "#81c784", "#c5e1a5"]
      : ["#a5d6a7", "#dce775", "#b2dfdb", "#c8e6c9"];

  const fgColor = level === "easy" ? "#e53935" : level === "medium" ? "#ef5350" : "#e57373";

  let dots = "";
  for (let i = 0; i < 380; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * radius;
    const x = (cx + Math.cos(angle) * dist).toFixed(1);
    const y = (cy + Math.sin(angle) * dist).toFixed(1);
    const r = (4 + Math.random() * 10).toFixed(1);
    const color = bgPalette[Math.floor(Math.random() * bgPalette.length)];
    dots += `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="0.85"/>`;
  }

  const svg = Buffer.from(`
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="#ffffff"/>
      <circle cx="${cx}" cy="${cy}" r="${radius + 10}" fill="#f5f5f5"/>
      ${dots}
      <text x="50%" y="55%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="115" font-weight="bold" fill="${fgColor}" opacity="0.9">${text}</text>
    </svg>
  `);

  return await sharp(svg).jpeg({ quality: 90 }).toBuffer();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText, content } = messageInfo;

  try {
    const allowed = ["easy", "medium", "hard"];

    if (!content) {
      return sock.sendMessage(
        remoteJid,
        {
          text: `Silakan pilih level:\nGunakan: easy, medium, hard\n\nContoh:\n.tesbutawarna medium`,
        },
        { quoted: message }
      );
    }

    const level = content.toLowerCase();

    if (!allowed.includes(level)) {
      return sock.sendMessage(
        remoteJid,
        {
          text: `Level tidak valid.\nGunakan: easy, medium, hard\n\nContoh:\n.tesbutawarna medium`,
        },
        { quoted: message }
      );
    }

    if (isUserPlaying(remoteJid)) {
      return sock.sendMessage(remoteJid, { text: "Kamu masih dalam game!" }, { quoted: message });
    }

    let answer;
    if (level === "easy") {
      answer = randomNumber(1, 10).toString();
    } else if (level === "medium") {
      answer = randomNumber(1, 100).toString();
    } else {
      answer = Math.random() < 0.5 ? randomNumber(1, 100).toString() : randomAAtoZZ();
    }

    const imageBuffer = await generateIshiharaBuffer(answer, level);

    const timer = setTimeout(async () => {
      if (!isUserPlaying(remoteJid)) return;
      removeUser(remoteJid);

      if (mess.game_handler?.waktu_habis) {
        const msg = mess.game_handler.waktu_habis.replace("@answer", answer);
        await sock.sendMessage(remoteJid, { text: msg }, { quoted: message });
      }
    }, WAKTU_GAMES * 1000);

    addUser(remoteJid, {
      answer: answer.toLowerCase(),
      hadiah: 10,
      command: fullText,
      timer,
    });

    await sock.sendMessage(
      remoteJid,
      {
        image: imageBuffer,
        caption: `Silahkan Jawab Soal Di Atas Ini

Level: ${level}
Range:
- easy: 1–10
- medium: 1–100
- hard: 1–100 & AA–ZZ

Waktu: ${WAKTU_GAMES}s`,
      },
      { quoted: message }
    );

    logWithTime("Tes Buta Warna", `Jawaban: ${answer} | Level: ${level}`);
  } catch (error) {
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, terjadi kesalahan.\n\n${error.message || error}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["tesbutawarna"],
  OnlyPremium: false,
  OnlyOwner: false,
};
