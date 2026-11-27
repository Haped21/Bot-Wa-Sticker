import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  removeUser,
  isUserPlaying,
} from "../../database/temporary_db/tebak bendera.js";

const WAKTU_GAMES = 60;

const BENDERA_LIST = [
  { emoji: "🇮🇩", jawaban: "indonesia" },
  { emoji: "🇲🇾", jawaban: "malaysia" },
  { emoji: "🇸🇬", jawaban: "singapura" },
  { emoji: "🇹🇭", jawaban: "thailand" },
  { emoji: "🇻🇳", jawaban: "vietnam" },
  { emoji: "🇵🇭", jawaban: "filipina" },
  { emoji: "🇧🇳", jawaban: "brunei darussalam" },
  { emoji: "🇯🇵", jawaban: "jepang" },
  { emoji: "🇰🇷", jawaban: "korea selatan" },
  { emoji: "🇨🇳", jawaban: "china" },
  { emoji: "🇮🇳", jawaban: "india" },
  { emoji: "🇸🇦", jawaban: "arab saudi" },
  { emoji: "🇹🇷", jawaban: "turki" },
  { emoji: "🇦🇪", jawaban: "uni emirat arab" },
  { emoji: "🇶🇦", jawaban: "qatar" },
  { emoji: "🇵🇸", jawaban: "palestina" },
  { emoji: "🇪🇬", jawaban: "mesir" },
  { emoji: "🇲🇦", jawaban: "maroko" },
  { emoji: "🇿🇦", jawaban: "afrika selatan" },
  { emoji: "🇳🇬", jawaban: "nigeria" },
  { emoji: "🇬🇧", jawaban: "inggris" },
  { emoji: "🇫🇷", jawaban: "prancis" },
  { emoji: "🇩🇪", jawaban: "jerman" },
  { emoji: "🇮🇹", jawaban: "italia" },
  { emoji: "🇪🇸", jawaban: "spanyol" },
  { emoji: "🇵🇹", jawaban: "portugal" },
  { emoji: "🇳🇱", jawaban: "belanda" },
  { emoji: "🇧🇪", jawaban: "belgia" },
  { emoji: "🇨🇭", jawaban: "swiss" },
  { emoji: "🇸🇪", jawaban: "swedia" },
  { emoji: "🇳🇴", jawaban: "norwegia" },
  { emoji: "🇩🇰", jawaban: "denmark" },
  { emoji: "🇫🇮", jawaban: "finlandia" },
  { emoji: "🇷🇺", jawaban: "rusia" },
  { emoji: "🇺🇦", jawaban: "ukraina" },
  { emoji: "🇵🇱", jawaban: "polandia" },
  { emoji: "🇬🇷", jawaban: "yunani" },
  { emoji: "🇺🇸", jawaban: "amerika serikat" },
  { emoji: "🇨🇦", jawaban: "kanada" },
  { emoji: "🇲🇽", jawaban: "meksiko" },
  { emoji: "🇧🇷", jawaban: "brasil" },
  { emoji: "🇦🇷", jawaban: "argentina" },
  { emoji: "🇨🇴", jawaban: "kolombia" },
  { emoji: "🇨🇱", jawaban: "chili" },
  { emoji: "🇦🇺", jawaban: "australia" },
  { emoji: "🇳🇿", jawaban: "selandia baru" },
  { emoji: "🇵🇰", jawaban: "pakistan" },
  { emoji: "🇧🇩", jawaban: "bangladesh" },
  { emoji: "🇮🇷", jawaban: "iran" },
  { emoji: "🇮🇶", jawaban: "irak" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("bendera")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    return await sock.sendMessage(
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
  }

  const soal = BENDERA_LIST[Math.floor(Math.random() * BENDERA_LIST.length)];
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
      logWithTime("Tebak Bendera", `Gagal kirim waktu habis: ${error?.message || error}`);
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
      text: `🏳️ *TEBAK BENDERA*\n\n${soal.emoji}\n\nSebutkan Nama Negara Di Atas Ini!\nWaktu : ${WAKTU_GAMES}s`,
    },
    { quoted: message }
  );

  logWithTime("Tebak Bendera", `Jawaban : ${soal.jawaban}`);
}

export default {
  handle,
  Commands: ["tebak", "tebakbendera"],
  OnlyPremium: false,
  OnlyOwner: false,
};
