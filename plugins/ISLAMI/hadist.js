import fetch from "node-fetch";

const BOOKS = ["abu-daud", "bukhari", "muslim", "tirmidzi", "nasai", "ibnu-majah"];

async function handle(sock, messageInfo) {
  const { remoteJid, message } = messageInfo;

  try {
    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const book = BOOKS[Math.floor(Math.random() * BOOKS.length)];
    const randomNum = Math.floor(Math.random() * 100) + 1;

    const res = await fetch(`https://api.hadith.gading.dev/books/${book}/${randomNum}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const data = json?.data;
    const contents = data?.contents;

    if (contents && contents.arab && contents.id) {
      const dataHadist =
        `📖 *${data.name} No. ${contents.number}*\n\n` +
        `🔹 *Arab:*\n${contents.arab}\n\n` +
        `🔸 *Terjemahan:*\n${contents.id}`;

      await sock.sendMessage(remoteJid, { text: dataHadist }, { quoted: message });
    } else {
      await sock.sendMessage(
        remoteJid,
        { text: "Maaf, data hadits sedang tidak tersedia. Coba lagi nanti." },
        { quoted: message }
      );
    }
  } catch (error) {
    console.error("Error saat memanggil API hadits:", error);
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, terjadi kesalahan saat mengambil hadits.\n\nDetail: ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["hadis", "hadist", "hadits"],
  OnlyPremium: false,
  OnlyOwner: false,
};
