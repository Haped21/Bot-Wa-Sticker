import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  removeUser,
  isUserPlaying,
} from "../../database/temporary_db/tebak lagu.js";

const WAKTU_GAMES = 60;

const LAGU_LIST = [
  { petunjuk: "Lagu populer dari Tulus tentang seseorang yang tetap bertahan walau tersakiti (2022)", jawaban: "hati hati di jalan" },
  { petunjuk: "Lagu hits Raim Laode yang bercerita tentang keindahan seseorang seperti pagi hari", jawaban: "komang" },
  { petunjuk: "Lagu Sheila On 7 tentang kenangan indah di masa lalu (tahun 2000)", jawaban: "dan" },
  { petunjuk: "Lagu Dewa 19 yang liriknya berbunyi 'Separuh nafasku terbang bersama dirimu'", jawaban: "separuh nafas" },
  { petunjuk: "Lagu Peterpan / Noah tentang seseorang yang menanti dengan setia hingga waktu berhenti", jawaban: "mungkin nanti" },
  { petunjuk: "Lagu Maher Zain tentang ucapan syukur sepanjang waktu", jawaban: "alhamdulillah" },
  { petunjuk: "Lagu Hindia tentang pesan untuk diri sendiri agar tidak menyerah", jawaban: "evaluasi" },
  { petunjuk: "Lagu Mahalini yang viral tentang rasa cinta yang tak kunjung usai", jawaban: "sial" },
  { petunjuk: "Lagu Lyodra tentang cinta terakhir yang sangat berharga", jawaban: "pesan terakhir" },
  { petunjuk: "Lagu Tiara Andini tentang kekecewaan karena dikhianati", jawaban: "janji setia" },
  { petunjuk: "Lagu Pamungkas dengan lirik ikonik 'To the bone'", jawaban: "to the bone" },
  { petunjuk: "Lagu Nadin Amizah tentang pesan kepada sang ibu", jawaban: "bertaut" },
  { petunjuk: "Lagu Fiersa Besari tentang waktu yang salah dalam pertemuan", jawaban: "waktu yang salah" },
  { petunjuk: "Lagu Budi Doremi yang bertema mesin pengubah masa lalu", jawaban: "mesin waktu" },
  { petunjuk: "Lagu Virzha tentang kerinduan yang mendalam", jawaban: "tentang rindu" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("lagu")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    return await sock.sendMessage(
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
  }

  const item = LAGU_LIST[Math.floor(Math.random() * LAGU_LIST.length)];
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
      logWithTime("Tebak Lagu", `Gagal kirim waktu habis: ${error?.message || error}`);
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
      text: `🎵 *TEBAK JUDUL LAGU*\n\nPetunjuk: ${item.petunjuk}\nWaktu : ${WAKTU_GAMES}s`,
    },
    { quoted: message }
  );

  logWithTime("Tebak Lagu", `Jawaban : ${item.jawaban}`);
}

export default {
  handle,
  Commands: ["tebak", "tebaklagu"],
  OnlyPremium: false,
  OnlyOwner: false,
};
