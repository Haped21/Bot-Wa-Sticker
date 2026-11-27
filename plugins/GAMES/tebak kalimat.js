import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  removeUser,
  isUserPlaying,
} from "../../database/temporary_db/tebak kalimat.js";

const WAKTU_GAMES = 60;

const SOAL_KALIMAT = [
  { soal: "Lengkapi peribahasa: Bagai ___ dalam tempurung", jawaban: "katak" },
  { soal: "Lengkapi peribahasa: Ada ___ di balik batu", jawaban: "udang" },
  { soal: "Lengkapi peribahasa: Air beriak tanda tak ___", jawaban: "dalam" },
  { soal: "Lengkapi peribahasa: Bagai pinang dibelah ___", jawaban: "dua" },
  { soal: "Lengkapi peribahasa: Besar ___ daripada tiang", jawaban: "pasak" },
  { soal: "Lengkapi peribahasa: Tong ___ nyaring bunyinya", jawaban: "kosong" },
  { soal: "Lengkapi peribahasa: Sambil menyelam minum ___", jawaban: "air" },
  { soal: "Lengkapi peribahasa: Berakit-rakit ke hulu, berenang-renang ke ___", jawaban: "tepian" },
  { soal: "Lengkapi peribahasa: Habis ___ sepah dibuang", jawaban: "manis" },
  { soal: "Lengkapi peribahasa: Tak ada ___ yang tak retak", jawaban: "gading" },
  { soal: "Lengkapi peribahasa: Di mana bumi dipijak, di situ ___ dijunjung", jawaban: "langit" },
  { soal: "Lengkapi peribahasa: Guru kencing berdiri, murid kencing ___", jawaban: "berlari" },
  { soal: "Lengkapi peribahasa: Menepuk air di dulang, terpercik ___ sendiri", jawaban: "muka" },
  { soal: "Lengkapi peribahasa: Bagai pungguk merindukan ___", jawaban: "bulan" },
  { soal: "Lengkapi peribahasa: Lain ladang lain belalang, lain lubuk lain ___", jawaban: "ikannya" },
  { soal: "Lengkapi peribahasa: Hemat pangkal ___", jawaban: "kaya" },
  { soal: "Lengkapi peribahasa: Rajin pangkal ___", jawaban: "pandai" },
  { soal: "Lengkapi peribahasa: Malu bertanya ___ di jalan", jawaban: "sesat" },
  { soal: "Lengkapi peribahasa: Karena nila setitik, rusak ___ sebelanga", jawaban: "susu" },
  { soal: "Lengkapi peribahasa: Berat sama dipikul, ringan sama ___", jawaban: "dijinjing" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("kalimat")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    return await sock.sendMessage(
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
  }

  const item = SOAL_KALIMAT[Math.floor(Math.random() * SOAL_KALIMAT.length)];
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
      logWithTime("Tebak Kalimat", `Gagal kirim waktu habis: ${error?.message || error}`);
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
      text: `Silahkan Jawab Pertanyaan Berikut\n\n${item.soal}\nWaktu : ${WAKTU_GAMES}s`,
    },
    { quoted: message }
  );

  logWithTime("Tebak Kalimat", `Jawaban : ${item.jawaban}`);
}

export default {
  handle,
  Commands: ["tebak", "tebakkalimat"],
  OnlyPremium: false,
  OnlyOwner: false,
};
