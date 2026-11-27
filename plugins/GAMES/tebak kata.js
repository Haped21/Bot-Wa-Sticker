import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  removeUser,
  getUser,
  isUserPlaying,
} from "../../database/temporary_db/tebak kata.js";

const WAKTU_GAMES = 60;

const SOAL_KATA = [
  { soal: "Apa ibu kota negara Indonesia?", jawaban: "jakarta" },
  { soal: "Apa ibu kota provinsi Jawa Barat?", jawaban: "bandung" },
  { soal: "Apa ibu kota provinsi Jawa Timur?", jawaban: "surabaya" },
  { soal: "Apa ibu kota negara Jepang?", jawaban: "tokyo" },
  { soal: "Apa ibu kota negara Korea Selatan?", jawaban: "seoul" },
  { soal: "Apa ibu kota negara Inggris?", jawaban: "london" },
  { soal: "Apa ibu kota negara Prancis?", jawaban: "paris" },
  { soal: "Planet terdekat dari Matahari adalah?", jawaban: "merkurius" },
  { soal: "Planet terbesar di tata surya adalah?", jawaban: "jupiter" },
  { soal: "Planet yang dijuluki planet merah adalah?", jawaban: "mars" },
  { soal: "Satelit alami bumi adalah?", jawaban: "bulan" },
  { soal: "Sungai terpanjang di Indonesia adalah Sungai?", jawaban: "kapuas" },
  { soal: "Danau terbesar di Indonesia adalah Danau?", jawaban: "toba" },
  { soal: "Gunung tertinggi di Pulau Jawa adalah?", jawaban: "semeru" },
  { soal: "Candi Buddha terbesar di Indonesia adalah?", jawaban: "borobudur" },
  { soal: "Rumah adat Sumatera Barat disebut?", jawaban: "gadang" },
  { soal: "Alat musik tradisional Jawa Barat yang terbuat dari bambu adalah?", jawaban: "angklung" },
  { soal: "Senjata tradisional suku Bugis adalah?", jawaban: "badik" },
  { soal: "Mata uang negara Jepang adalah?", jawaban: "yen" },
  { soal: "Mata uang negara Malaysia adalah?", jawaban: "ringgit" },
  { soal: "Mata uang negara Thailand adalah?", jawaban: "baht" },
  { soal: "Organ tubuh manusia yang memompa darah adalah?", jawaban: "jantung" },
  { soal: "Vitamin yang banyak terdapat pada jeruk adalah vitamin?", jawaban: "c" },
  { soal: "Gas yang dihirup manusia untuk bernapas adalah?", jawaban: "oksigen" },
  { soal: "Proses pembuatan makanan pada tumbuhan disebut?", jawaban: "fotosintesis" },
  { soal: "Penemu bola lampu pijar adalah Thomas Alva?", jawaban: "edison" },
  { soal: "Presiden pertama Republik Indonesia adalah?", jawaban: "soekarno" },
  { soal: "Hari Kemerdekaan Indonesia diperingati setiap tanggal 17?", jawaban: "agustus" },
  { soal: "Semboyan negara Indonesia adalah Bhinneka Tunggal?", jawaban: "ika" },
  { soal: "Benua terbesar di dunia adalah Benua?", jawaban: "asia" },
  { soal: "Samudra terluas di dunia adalah Samudra?", jawaban: "pasifik" },
  { soal: "Bahan utama pembuat tempe adalah?", jawaban: "kedelai" },
  { soal: "Makanan khas Padang yang terkenal mendunia adalah?", jawaban: "rendang" },
  { soal: "Bahasa resmi negara Brasil adalah bahasa?", jawaban: "portugis" },
  { soal: "Berapa jumlah provinsi di Pulau Jawa? (angka)", jawaban: "6" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("kata")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    return await sock.sendMessage(
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
  }

  const item = SOAL_KATA[Math.floor(Math.random() * SOAL_KATA.length)];
  const jawaban = rapikanJawaban(item.jawaban);

  addUser(remoteJid, {
    answer: jawaban,
    hadiah: 10,
    command: fullText,
    timer: null,
  });

  const timer = setTimeout(async () => {
    if (!isUserPlaying(remoteJid)) return;
    removeUser(remoteJid);
    try {
      if (mess.game_handler?.waktu_habis) {
        const messageWarning = mess.game_handler.waktu_habis.replace("@answer", item.jawaban);
        await sock.sendMessage(remoteJid, { text: messageWarning }, { quoted: message });
      }
    } catch (error) {
      logWithTime("Tebak kata", `Gagal kirim waktu habis: ${error?.message || error}`);
    }
  }, WAKTU_GAMES * 1000);

  const data = getUser(remoteJid);
  if (data) {
    data.timer = timer;
  } else {
    clearTimeout(timer);
  }

  logWithTime("Tebak kata", `Jawaban : ${jawaban}`);

  await sock.sendMessage(
    remoteJid,
    {
      text: `Silahkan Jawab Pertanyaan Berikut\n\n${item.soal}\nWaktu : ${WAKTU_GAMES}s`,
    },
    { quoted: message }
  );
}

export default {
  handle,
  Commands: ["tebak", "tebakkata"],
  OnlyPremium: false,
  OnlyOwner: false,
};
