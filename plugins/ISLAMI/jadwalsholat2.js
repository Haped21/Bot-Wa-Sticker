import fetch from "node-fetch";

async function handle(sock, messageInfo) {
  try {
    const { remoteJid, message, content, prefix, command } = messageInfo;

    if (!content || !content.trim()) {
      await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} jakarta*_`,
        },
        { quoted: message }
      );
      return;
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const kota = content.trim();
    const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(kota)}&country=Indonesia&method=20`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const timings = json?.data?.timings;
    const dateReadable = json?.data?.date?.readable || "";

    if (!timings) {
      return await sock.sendMessage(
        remoteJid,
        { text: `⚠️ Jadwal sholat untuk kota *${kota}* tidak ditemukan.` },
        { quoted: message }
      );
    }

    const msg =
      `🕌 *JADWAL SHOLAT — ${kota.toUpperCase()}*\n` +
      `📅 _${dateReadable}_\n\n` +
      `◧ [ ${timings.Imsak} ] Imsak\n` +
      `◧ [ ${timings.Fajr} ] *Subuh*\n` +
      `◧ [ ${timings.Sunrise} ] Terbit\n` +
      `◧ [ ${timings.Dhuhr} ] *Dzuhur*\n` +
      `◧ [ ${timings.Asr} ] *Ashar*\n` +
      `◧ [ ${timings.Maghrib} ] *Maghrib*\n` +
      `◧ [ ${timings.Isha} ] *Isya*`;

    await sock.sendMessage(remoteJid, { text: msg }, { quoted: message });
  } catch (error) {
    console.error("Error jadwalsholat2:", error.message);
    await sock.sendMessage(
      messageInfo.remoteJid,
      { text: `⚠️ Gagal mengambil jadwal sholat: ${error.message}` },
      { quoted: messageInfo.message }
    );
  }
}

export default {
  handle,
  Commands: ["jadwalsholat2"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
