import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  removeUser,
  isUserPlaying,
} from "../../database/temporary_db/tebak hewan.js";

const WAKTU_GAMES = 60;

const HEWAN_LIST = [
  { petunjuk: "Mamalia berkantung asal Australia yang melompat", jawaban: "kanguru" },
  { petunjuk: "Hewan bercorak hitam putih pemakan bambu", jawaban: "panda" },
  { petunjuk: "Hewan melata yang bisa berubah warna kulitnya", jawaban: "bunglon" },
  { petunjuk: "Hewan laut berlengan delapan", jawaban: "gurita" },
  { petunjuk: "Hewan malam yang tidur terbalik", jawaban: "kelelawar" },
  { petunjuk: "Burung terbesar di dunia yang tidak bisa terbang", jawaban: "burung unta" },
  { petunjuk: "Hewan bercula satu atau dua dengan kulit tebal", jawaban: "badak" },
  { petunjuk: "Kadal raksasa asli Indonesia dari NTT", jawaban: "komodo" },
  { petunjuk: "Hewan pengerat berduri tajam di punggungnya", jawaban: "landak" },
  { petunjuk: "Hewan laut yang memiliki capit dan berjalan menyamping", jawaban: "kepiting" },
  { petunjuk: "Mamalia air besar yang memiliki punuk atau menyemburkan air", jawaban: "paus" },
  { petunjuk: "Hewan berkaki seribu atau delapan yang membuat jaring", jawaban: "laba laba" },
  { petunjuk: "Hewan amfibi yang suka melompat dan bersuara di musim hujan", jawaban: "katak" },
  { petunjuk: "Burung pemangsa yang aktif berburu di malam hari", jawaban: "burung hantu" },
  { petunjuk: "Hewan bergaris hitam putih mirip kuda", jawaban: "zebra" },
  { petunjuk: "Hewan gurun yang memiliki punuk", jawaban: "unta" },
  { petunjuk: "Primata besar berbulu merah kecoklatan asli Kalimantan & Sumatera", jawaban: "orangutan" },
  { petunjuk: "Hewan darat tercepat di dunia", jawaban: "cheetah" },
  { petunjuk: "Serangga yang menyala di malam hari", jawaban: "kunang kunang" },
  { petunjuk: "Ikan buas bergigi tajam yang terkenal di film", jawaban: "hiu" },
  { petunjuk: "Hewan kecil penghasil mutiara di laut", jawaban: "kerang" },
  { petunjuk: "Hewan yang membawa rumahnya di punggung dan mengeluarkan lendir", jawaban: "siput" },
  { petunjuk: "Hewan herbivora bertanduk cabang", jawaban: "rusa" },
  { petunjuk: "Hewan yang suka menggali lubang dan sangat menyukai wortel", jawaban: "kelinci" },
  { petunjuk: "Burung berparuh besar warna-warni dari Papua", jawaban: "cendrawasih" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("hewan")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    return await sock.sendMessage(
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
  }

  const soal = HEWAN_LIST[Math.floor(Math.random() * HEWAN_LIST.length)];
  const answer = rapikanJawaban(soal.jawaban);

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
        const messageWarning = mess.game_handler.waktu_habis.replace("@answer", soal.jawaban);
        await sock.sendMessage(remoteJid, { text: messageWarning }, { quoted: message });
      }
    } catch (error) {
      logWithTime("Tebak Hewan", `Gagal kirim waktu habis: ${error?.message || error}`);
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
      text: `🐾 *TEBAK HEWAN*\n\nPetunjuk: ${soal.petunjuk}\n\nWaktu : ${WAKTU_GAMES}s`,
    },
    { quoted: message }
  );

  logWithTime("Tebak Hewan", `Jawaban : ${soal.jawaban}`);
}

export default {
  handle,
  Commands: ["tebak", "tebakhewan"],
  OnlyPremium: false,
  OnlyOwner: false,
};
