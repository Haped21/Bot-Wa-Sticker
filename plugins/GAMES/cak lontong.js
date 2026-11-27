import { logWithTime } from "../../lib/utils.js";
import mess from "../../strings.js";
import {
  addUser,
  removeUser,
  isUserPlaying,
} from "../../database/temporary_db/cak lontong.js";

const WAKTU_GAMES = 60;

const CAK_LONTONG_LIST = [
  { soal: "Matahari tenggelam di sebelah...", jawaban: "gawat", deskripsi: "Kalau tenggelam beneran kan gawat!" },
  { soal: "Orang yang menyetir kereta api disebut...", jawaban: "masinis", deskripsi: "Masinis dong, bukan supir." },
  { soal: "Bila gajah jadi ayam, lalu singa jadi ayam, dan kambing jadi ayam, maka ayam jadi...", jawaban: "banyak", deskripsi: "Semuanya jadi ayam, ya ayamnya jadi banyak!" },
  { soal: "Huruf ke-4 dari abjad adalah...", jawaban: "d", deskripsi: "A, B, C, D. Yang keempat ya huruf D!" },
  { soal: "Di dalam kulkas ada apa?", jawaban: "dingin", deskripsi: "Yang pasti ada rasa dingin di dalam kulkas." },
  { soal: "Kucing kalau lagi tidur matanya...", jawaban: "merem", deskripsi: "Namanya juga tidur, ya pasti merem!" },
  { soal: "Kenapa motor berhenti di lampu merah?", jawaban: "direm", deskripsi: "Kalau nggak direm ya nabrak!" },
  { soal: "Berapa jumlah huruf dalam kata 'ABJAD'?", jawaban: "lima", deskripsi: "A-B-J-A-D ada 5 huruf." },
  { soal: "Sebelum jadi kupu-kupu, ulat menjadi...", jawaban: "kenyang", deskripsi: "Makan daun terus sampai kenyang baru jadi kepompong." },
  { soal: "Ikan bernapas di air dengan...", jawaban: "tenang", deskripsi: "Kalau panik nanti kelelep." },
  { soal: "Kalau mau masuk rumah harus lewat...", jawaban: "pintu", deskripsi: "Masa lewat genteng?" },
  { soal: "Binatang yang paling pendiam adalah...", jawaban: "semut", deskripsi: "Soalnya kalau jalan nggak ada suaranya." },
  { soal: "Air beriak tanda tak...", jawaban: "tenang", deskripsi: "Lagi goyang airnya." },
  { soal: "Biasanya orang minum kopi pakai...", jawaban: "mulut", deskripsi: "Gelasnya buat wadah, minumnya tetap pakai mulut." },
  { soal: "Kalau ada lampu merah, mobil harus...", jawaban: "berhenti", deskripsi: "Taati peraturan lalu lintas!" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

const sendMessage = async (sock, remoteJid, content, options = {}) => {
  try {
    await sock.sendMessage(remoteJid, content, options);
  } catch (error) {
    console.error(`Gagal mengirim pesan ke ${remoteJid}:`, error);
  }
};

const handle = async (sock, messageInfo) => {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("lontong")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    await sendMessage(
      sock,
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
    return;
  }

  const item = CAK_LONTONG_LIST[Math.floor(Math.random() * CAK_LONTONG_LIST.length)];
  const answer = rapikanJawaban(item.jawaban);

  const dataGame = {
    answer,
    hadiah: 10,
    deskripsi: item.deskripsi,
    command: fullText,
    timer: null,
  };

  addUser(remoteJid, dataGame);

  const timer = setTimeout(async () => {
    if (!isUserPlaying(remoteJid)) return;
    removeUser(remoteJid);
    try {
      await sendMessage(
        sock,
        remoteJid,
        {
          text: `Waktu Habis\nJawaban: ${item.jawaban}\nDeskripsi: ${item.deskripsi}\n\nIngin bermain? Ketik .caklontong`,
        },
        { quoted: message }
      );
    } catch (error) {
      logWithTime("Caklontong", `Gagal kirim pesan waktu habis: ${error?.message || error}`);
    }
  }, WAKTU_GAMES * 1000);

  if (isUserPlaying(remoteJid)) {
    dataGame.timer = timer;
  } else {
    clearTimeout(timer);
  }

  await sendMessage(
    sock,
    remoteJid,
    { text: `*Jawablah Pertanyaan Berikut :*\n${item.soal}\n*Waktu : 60s*` },
    { quoted: message }
  );

  logWithTime("Caklontong", `Jawaban : ${item.jawaban}`);
};

export default {
  handle,
  Commands: ["cak", "caklontong"],
  OnlyPremium: false,
  OnlyOwner: false,
};
