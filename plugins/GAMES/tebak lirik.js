import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  removeUser,
  isUserPlaying,
} from "../../database/temporary_db/tebak lirik.js";

const WAKTU_GAMES = 60;

const LIRIK_LIST = [
  { soal: "Lengkapi lirik: 'Dan bila esok datang kembali, seperti sedia kala di mana kau bisa ___'", jawaban: "bercanda" },
  { soal: "Lengkapi lirik: 'Perjalanan ini terasa sangat menyedihkan, sayang engkau tak duduk di ___'", jawaban: "sampingku" },
  { soal: "Lengkapi lirik: 'Ku tak bisa jauh, jauh darimu. Ku tak bisa jauh, jauh dari ___'", jawaban: "cintamu" },
  { soal: "Lengkapi lirik: 'Sebab kau terlalu indah dari sekedar ___'", jawaban: "kata" },
  { soal: "Lengkapi lirik: 'Hati-hati di jalan, semoga perjalananmu ___'", jawaban: "menyenangkan" },
  { soal: "Lengkapi lirik: 'Mungkin nanti kita kan bertemu lagi, satu pintaku jangan kau coba ___'", jawaban: "tanyakan" },
  { soal: "Lengkapi lirik: 'Kukira kita akan bersama, begitu banyak yang sama, latarmu dan ___'", jawaban: "latarku" },
  { soal: "Lengkapi lirik: 'Separuh nafasku terbang bersama ___'", jawaban: "dirimu" },
  { soal: "Lengkapi lirik: 'Takkan pernah terhenti, segala doa terbaikku untukmu yang selalu ada di ___'", jawaban: "hatiku" },
  { soal: "Lengkapi lirik: 'Bintang di surga, berikan cahaya untuk menerangi ___'", jawaban: "dunia" },
  { soal: "Lengkapi lirik: 'Bagaimana kalau aku tidak baik-baik ___'", jawaban: "saja" },
  { soal: "Lengkapi lirik: 'Terlukis indah di dalam ___'", jawaban: "hatiku" },
  { soal: "Lengkapi lirik: 'Andai waktu bisa kuputar ___'", jawaban: "kembali" },
  { soal: "Lengkapi lirik: 'Cinta ini membunuhku, saat kau tinggalkan ___'", jawaban: "diriku" },
  { soal: "Lengkapi lirik: 'Satu dua tiga, sayang ___'", jawaban: "semuanya" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("lirik")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    return await sock.sendMessage(
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
  }

  const item = LIRIK_LIST[Math.floor(Math.random() * LIRIK_LIST.length)];
  const answer = rapikanJawaban(item.jawaban);

  const dataGame = {
    answer,
    hadiah: 10,
    command: fullText,
    timer: null,
  };

  addUser(remoteJid, dataGame);

  const timer = setTimeout(async () => {
    if (!isUserPlaying(remoteJid)) return;
    removeUser(remoteJid);
    try {
      if (mess.game_handler?.waktu_habis) {
        const messageWarning = mess.game_handler.waktu_habis.replace("@answer", item.jawaban);
        await sock.sendMessage(remoteJid, { text: messageWarning }, { quoted: message });
      }
    } catch (error) {
      logWithTime("Tebak Lirik", `Gagal kirim waktu habis: ${error?.message || error}`);
    }
  }, WAKTU_GAMES * 1000);

  if (isUserPlaying(remoteJid)) {
    dataGame.timer = timer;
  } else {
    clearTimeout(timer);
  }

  await sock.sendMessage(
    remoteJid,
    {
      text: `🎤 *TEBAK LIRIK*\n\n${item.soal}\n\nWaktu : ${WAKTU_GAMES}s`,
    },
    { quoted: message }
  );

  logWithTime("Tebak Lirik", `Jawaban : ${item.jawaban}`);
}

export default {
  handle,
  Commands: ["tebak", "tebaklirik"],
  OnlyPremium: false,
  OnlyOwner: false,
};
