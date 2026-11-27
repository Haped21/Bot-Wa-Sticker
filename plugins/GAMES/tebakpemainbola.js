import mess from "../../strings.js";
import { logWithTime } from "../../lib/utils.js";
import {
  addUser,
  removeUser,
  isUserPlaying,
} from "../../database/temporary_db/tebak hewan.js";

const WAKTU_GAMES = 60;

const PEMAIN_LIST = [
  { petunjuk: "Pemain asal Portugal bernomor punggung 7, pemenang 5 Ballon d'Or", jawaban: "cristiano ronaldo" },
  { petunjuk: "Pemain asal Argentina berjuluk La Pulga, pemenang 8 Ballon d'Or", jawaban: "lionel messi" },
  { petunjuk: "Penyerang cepat asal Prancis yang bermain di Real Madrid, juara Piala Dunia 2018", jawaban: "kylian mbappe" },
  { petunjuk: "Striker jangkung asal Norwegia yang bermain di Manchester City", jawaban: "erling haaland" },
  { petunjuk: "Bintang Brasil yang pernah membela Santos, Barcelona, dan PSG", jawaban: "neymar" },
  { petunjuk: "Penyerang asal Mesir yang menjadi ikon Liverpool", jawaban: "mohamed salah" },
  { petunjuk: "Gelandang kreatif asal Belgia yang lama membela Manchester City", jawaban: "kevin de bruyne" },
  { petunjuk: "Gelandang muda Inggris bernomor 5 di Real Madrid", jawaban: "jude bellingham" },
  { petunjuk: "Pemain sayap lincah asal Brasil bernomor 7 di Real Madrid", jawaban: "vinicius junior" },
  { petunjuk: "Gelandang veteran Kroasia peraih Ballon d'Or 2018", jawaban: "luka modric" },
  { petunjuk: "Striker Polandia yang mencetak banyak gol di Bayern Munchen dan Barcelona", jawaban: "robert lewandowski" },
  { petunjuk: "Kapten Timnas Inggris dan penyerang Bayern Munchen", jawaban: "harry kane" },
  { petunjuk: "Bek sayap kiri Timnas Indonesia yang terkenal dengan lemparan ke dalam jauh", jawaban: "pratama arhan" },
  { petunjuk: "Gelandang lincah Timnas Indonesia yang dijuluki Marsel", jawaban: "marselino ferdinan" },
  { petunjuk: "Kiper legendaris Italia yang lama membela Juventus", jawaban: "gianluigi buffon" },
  { petunjuk: "Legenda Brasil pemenang 3 Piala Dunia", jawaban: "pele" },
  { petunjuk: "Legenda Argentina pencetak gol Tangan Tuhan", jawaban: "diego maradona" },
  { petunjuk: "Penyerang Prancis peraih Ballon d'Or 2022 yang lama di Real Madrid", jawaban: "karim benzema" },
  { petunjuk: "Wonderkid Spanyol yang bersinar di Euro 2024 bersama Barcelona", jawaban: "lamine yamal" },
  { petunjuk: "Pemain sayap Korea Selatan yang menjadi kapten Tottenham Hotspur", jawaban: "son heung min" },
];

function rapikanJawaban(teks) {
  return String(teks || "").toLowerCase().replace(/\s+/g, " ").trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, fullText } = messageInfo;

  if (!String(fullText || "").toLowerCase().includes("pemainbola")) {
    return true;
  }

  if (isUserPlaying(remoteJid)) {
    return await sock.sendMessage(
      remoteJid,
      { text: mess.game.isPlaying },
      { quoted: message }
    );
  }

  const item = PEMAIN_LIST[Math.floor(Math.random() * PEMAIN_LIST.length)];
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
      logWithTime("Tebak Pemain Bola", `Gagal kirim waktu habis: ${error?.message || error}`);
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
      text: `⚽ *TEBAK PEMAIN BOLA*\n\nPetunjuk: ${item.petunjuk}\nWaktu : ${WAKTU_GAMES}s`,
    },
    { quoted: message }
  );

  logWithTime("Tebak Pemain Bola", `Jawaban : ${item.jawaban}`);
}

export default {
  handle,
  Commands: ["tebak", "tebakpemainbola"],
  OnlyPremium: false,
  OnlyOwner: false,
};
