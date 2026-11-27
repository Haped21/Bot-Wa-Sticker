const KODAM_LIST = [
  { nama: "Macan Putih", makna: "Pemberani, berwibawa, dan disegani banyak orang." },
  { nama: "Naga Emas", makna: "Pembawa keberuntungan, rezeki melimpah, dan berjiwa pemimpin." },
  { nama: "Garuda Sakti", makna: "Berpandangan jauh ke depan, setia, dan pelindung teman." },
  { nama: "Kucing Oren", makna: "Santai tapi barbar, pantang mundur kalau sudah niat." },
  { nama: "Buaya Darat", makna: "Jago gombal, penuh pesona, tapi hati-hati gampang baper." },
  { nama: "Banteng Merah", makna: "Keras kepala, penuh semangat, dan tidak takut tantangan." },
  { nama: "Harimau Sumatera", makna: "Kuat, mandiri, dan selalu waspada dalam bertindak." },
  { nama: "Elang Jawa", makna: "Tajam penglihatannya, cerdas membaca situasi." },
  { nama: "Tuyul Pemalu", makna: "Suka menyendiri, diam-diam banyak tabungan." },
  { nama: "Genderuwo Santuy", makna: "Penampilan menyeramkan, aslinya baik hati dan suka bercanda." },
  { nama: "Kuntilanak Glowing", makna: "Suka begadang, aura misterius tapi tetap mempesona." },
  { nama: "Pocong Loncat", makna: "Lincah, gesit, selalu punya cara keluar dari masalah." },
  { nama: "Kerbau Bule", makna: "Pekerja keras, sabar, dan tahan banting." },
  { nama: "Cicak Dinding", makna: "Suka mengamati dari jauh, tahu banyak rahasia." },
  { nama: "Singa Padjajaran", makna: "Berjiwa ksatria, jujur, dan selalu membela kebenaran." },
  { nama: "Ikan Lele", makna: "Adaptif di segala kondisi, tidak pernah mengeluh." },
  { nama: "Ayam Jago", makna: "Bangun pagi, penuh percaya diri, dan suka tampil." },
  { nama: "Kura-kura Ninja", makna: "Tenang di luar, punya keahlian tersembunyi." },
  { nama: "Babi Ngepet", makna: "Hemat banget, jago mencari cuan tambahan." },
  { nama: "Serigala Malam", makna: "Setia pada kelompok, aktif di malam hari." },
];

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, pushName, prefix, command } = messageInfo;

  const target = (content || "").trim() || pushName || "Kamu";
  const kodam = KODAM_LIST[Math.floor(Math.random() * KODAM_LIST.length)];

  const text =
    `🔮 *CEK KHODAM*\n\n` +
    `👤 *Nama:* ${target}\n` +
    `👻 *Khodam:* ${kodam.nama}\n` +
    `📜 *Makna:* ${kodam.makna}`;

  await sock.sendMessage(remoteJid, { text }, { quoted: message });
}

export default {
  handle,
  Commands: ["kodam", "cekkodam", "cekkhodam", "cekodam"],
  OnlyPremium: false,
  OnlyOwner: false,
};
