import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  removeUser,
  isUserPlaying,
} from "../../database/temporary_db/tebak gambar.js";

const WAKTU_GAMES = 60;

const SOAL_LIST = [
  { emoji: "🐘", deskripsi: "Hewan darat terbesar berbelalai", jawaban: "gajah" },
  { emoji: "🦁", deskripsi: "Raja hutan", jawaban: "singa" },
  { emoji: "🐯", deskripsi: "Kucing besar bercorak loreng", jawaban: "harimau" },
  { emoji: "🦒", deskripsi: "Hewan berleher sangat panjang", jawaban: "jerapah" },
  { emoji: "🐊", deskripsi: "Reptil pemangsa di sungai", jawaban: "buaya" },
  { emoji: "🐢", deskripsi: "Hewan bercangkang berjalan lambat", jawaban: "kura kura" },
  { emoji: "🐧", deskripsi: "Burung yang hidup di kutub dan tidak bisa terbang", jawaban: "penguin" },
  { emoji: "🐬", deskripsi: "Mamalia laut yang cerdas", jawaban: "lumba lumba" },
  { emoji: "🦋", deskripsi: "Serangga bersayap indah hasil metamorfosis ulat", jawaban: "kupu kupu" },
  { emoji: "🐝", deskripsi: "Serangga penghasil madu", jawaban: "lebah" },
  { emoji: "🍉", deskripsi: "Buah besar berkulit hijau dan berdaging merah", jawaban: "semangka" },
  { emoji: "🍍", deskripsi: "Buah kuning bermahkota daun berduri", jawaban: "nanas" },
  { emoji: "🍓", deskripsi: "Buah kecil berwarna merah berbintik", jawaban: "stroberi" },
  { emoji: "🍌", deskripsi: "Buah kuning melengkung kesukaan monyet", jawaban: "pisang" },
  { emoji: "🥑", deskripsi: "Buah hijau berbiji besar di tengah", jawaban: "alpukat" },
  { emoji: "🌋", deskripsi: "Gunung yang mengeluarkan lahar", jawaban: "gunung berapi" },
  { emoji: "🌈", deskripsi: "Lengkungan warna-warni setelah hujan", jawaban: "pelangi" },
  { emoji: "🚀", deskripsi: "Kendaraan luar angkasa", jawaban: "roket" },
  { emoji: "🚁", deskripsi: "Pesawat berbaling-baling di atas", jawaban: "helikopter" },
  { emoji: "🎸", deskripsi: "Alat musik petik berdawai", jawaban: "gitar" },
  { emoji: "🥁", deskripsi: "Alat musik pukul", jawaban: "drum" },
  { emoji: "📷", deskripsi: "Alat untuk memotret", jawaban: "kamera" },
  { emoji: "⌚", deskripsi: "Penunjuk waktu di pergelangan", jawaban: "jam tangan" },
  { emoji: "🔑", deskripsi: "Alat untuk membuka gembok", jawaban: "kunci" },
  { emoji: "🧲", deskripsi: "Benda penarik besi", jawaban: "magnet" },
  { emoji: "🩺", deskripsi: "Alat dokter mendengar detak jantung", jawaban: "stetoskop" },
  { emoji: "🔭", deskripsi: "Alat melihat benda langit", jawaban: "teleskop" },
  { emoji: "🔬", deskripsi: "Alat melihat benda mikroskopis", jawaban: "mikroskop" },
  { emoji: "🍕", deskripsi: "Makanan bulat khas Italia", jawaban: "pizza" },
  { emoji: "🍩", deskripsi: "Kue bulat berlubang di tengah", jawaban: "donat" },
  { emoji: "🍔", deskripsi: "Roti isi daging dan sayuran", jawaban: "burger" },
  { emoji: "🍿", deskripsi: "Cemilan jagung meletup di bioskop", jawaban: "popcorn" },
  { emoji: "🧊", deskripsi: "Air yang membeku", jawaban: "es batu" },
  { emoji: "⚽", deskripsi: "Olahraga menendang bola ke gawang", jawaban: "sepak bola" },
  { emoji: "🏀", deskripsi: "Olahraga memasukkan bola ke keranjang", jawaban: "basket" },
  { emoji: "🏸", deskripsi: "Olahraga dengan raket dan kok", jawaban: "bulu tangkis" },
  { emoji: "♟️", deskripsi: "Permainan strategi raja dan ratu", jawaban: "catur" },
  { emoji: "☂️", deskripsi: "Pelindung dari hujan dan panas", jawaban: "payung" },
  { emoji: "🕯️", deskripsi: "Penerang dari wax dan sumbu", jawaban: "lilin" },
  { emoji: "🧭", deskripsi: "Alat penunjuk arah mata angin", jawaban: "kompas" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("gambar")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    return await sock.sendMessage(
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
  }

  const soal = SOAL_LIST[Math.floor(Math.random() * SOAL_LIST.length)];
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
      logWithTime("Tebak Gambar", `Gagal kirim waktu habis: ${error?.message || error}`);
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
      text: `🎯 *TEBAK GAMBAR / EMOJI*\n\n${soal.emoji}\n\nDeskripsi: ${soal.deskripsi}\nWaktu: ${WAKTU_GAMES}s`,
    },
    { quoted: message }
  );

  logWithTime("Tebak Gambar", `Jawaban : ${soal.jawaban}`);
}

export default {
  handle,
  Commands: ["tebak", "tebakgambar"],
  OnlyPremium: false,
  OnlyOwner: false,
};
