import fetch from "node-fetch";

async function handle(sock, messageInfo) {
  const { remoteJid, message } = messageInfo;

  try {
    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const res = await fetch("https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json", {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const gempaInfo = json?.Infogempa?.gempa;

    if (gempaInfo) {
      const shakemapUrl = gempaInfo.Shakemap
        ? `https://data.bmkg.go.id/DataMKG/TEWS/${gempaInfo.Shakemap}`
        : null;

      const capt = `_*Info Gempa Terbaru (BMKG)*_

*◧ Tanggal:* ${gempaInfo.Tanggal} (${gempaInfo.Jam})
*◧ Wilayah:* ${gempaInfo.Wilayah}
*◧ Lintang:* ${gempaInfo.Lintang}
*◧ Bujur:* ${gempaInfo.Bujur}
*◧ Magnitude:* ${gempaInfo.Magnitude}
*◧ Kedalaman:* ${gempaInfo.Kedalaman}
*◧ Potensi:* ${gempaInfo.Potensi || "-"}
*◧ Dirasakan:* ${gempaInfo.Dirasakan || "Tidak ada informasi dirasakan"}`;

      if (shakemapUrl) {
        try {
          await sock.sendMessage(
            remoteJid,
            { image: { url: shakemapUrl }, caption: capt },
            { quoted: message }
          );
          return;
        } catch {
          // fallback ke text jika gambar gagal
        }
      }

      await sock.sendMessage(remoteJid, { text: capt }, { quoted: message });
    } else {
      await sock.sendMessage(
        remoteJid,
        { text: "Maaf, tidak ada informasi gempa saat ini." },
        { quoted: message }
      );
    }
  } catch (error) {
    console.error("Error saat memanggil API BMKG:", error);
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, terjadi kesalahan saat mengambil data BMKG.\n\nDetail: ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["infogempa"],
  OnlyPremium: false,
  OnlyOwner: false,
};
