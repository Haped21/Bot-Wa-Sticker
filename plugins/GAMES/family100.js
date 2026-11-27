import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  isUserPlaying,
} from "../../database/temporary_db/family100.js";

const FAMILY_LIST = [
  {
    soal: "100 orang ditanya: Sebutkan benda yang ada di dalam kamar tidur!",
    jawaban: ["kasur", "bantal", "guling", "selimut", "lemari", "lampu", "kipas", "ac"],
  },
  {
    soal: "100 orang ditanya: Sebutkan buah yang berwarna kuning!",
    jawaban: ["pisang", "mangga", "nanas", "lemon", "belimbing", "durian", "pepaya"],
  },
  {
    soal: "100 orang ditanya: Sebutkan pekerjaan yang memakai seragam!",
    jawaban: ["polisi", "tentara", "dokter", "perawat", "satpam", "pilot", "pramugari", "guru"],
  },
  {
    soal: "100 orang ditanya: Sebutkan hal yang dilakukan orang saat bangun tidur!",
    jawaban: ["mandi", "minum", "sikat gigi", "sholat", "cek hp", "sarapan", "olahraga"],
  },
  {
    soal: "100 orang ditanya: Sebutkan makanan yang terbuat dari tepung!",
    jawaban: ["roti", "kue", "bakwan", "mie", "donat", "martabak", "pisang goreng", "cilok"],
  },
  {
    soal: "100 orang ditanya: Sebutkan negara di Asia Tenggara!",
    jawaban: ["indonesia", "malaysia", "singapura", "thailand", "vietnam", "filipina", "brunei"],
  },
  {
    soal: "100 orang ditanya: Sebutkan alat transportasi darat!",
    jawaban: ["mobil", "motor", "bus", "kereta", "sepeda", "angkot", "becak", "truk"],
  },
  {
    soal: "100 orang ditanya: Sebutkan hewan yang hidup di air!",
    jawaban: ["ikan", "hiu", "paus", "lumba lumba", "udang", "kepiting", "gurita", "ubur ubur"],
  },
  {
    soal: "100 orang ditanya: Sebutkan benda yang dibawa saat ke sekolah!",
    jawaban: ["tas", "buku", "pulpen", "pensil", "penghapus", "penggaris", "kotak pensil"],
  },
  {
    soal: "100 orang ditanya: Sebutkan warna pelangi!",
    jawaban: ["merah", "jingga", "kuning", "hijau", "biru", "nila", "ungu"],
  },
  {
    soal: "100 orang ditanya: Sebutkan minuman yang menyegarkan saat siang hari!",
    jawaban: ["es teh", "es jeruk", "air putih", "jus", "es kelapa", "kopi", "boba"],
  },
  {
    soal: "100 orang ditanya: Sebutkan alat dapur yang sering dipakai ibu!",
    jawaban: ["wajan", "panci", "pisau", "spatula", "sendok", "kompor", "blender"],
  },
];

async function handle(sock, messageInfo) {
  const { remoteJid, message } = messageInfo;

  try {
    if (isUserPlaying(remoteJid)) {
      await sock.sendMessage(
        remoteJid,
        { text: mess.game.isPlaying },
        { quoted: message }
      );
      return;
    }

    const gameData = FAMILY_LIST[Math.floor(Math.random() * FAMILY_LIST.length)];
    const { soal, jawaban } = gameData;

    logWithTime("Family100", `Jawaban : ${jawaban}`);

    addUser(remoteJid, {
      soal,
      answer: jawaban,
      terjawab: Array(jawaban.length).fill(false),
      hadiahPerJawabanBenar: 1,
      hadiahJikaMenang: 20,
    });

    const hasSpacedAnswer = jawaban.some((answer) => answer.includes(" "));
    const messageText = `*Jawablah Pertanyaan Berikut:*\n${soal}\n\nTerdapat *${
      jawaban.length
    }* jawaban${hasSpacedAnswer ? " (beberapa jawaban terdapat spasi)" : ""}.`;

    await sock.sendMessage(remoteJid, { text: messageText }, { quoted: message });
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
  Commands: ["family100"],
  OnlyPremium: false,
  OnlyOwner: false,
};
