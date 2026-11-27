import fetch from "node-fetch";
import * as cheerio from "cheerio";

async function handle(sock, messageInfo) {
  const { remoteJid, message, prefix, command, content } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} melinda*_`,
        },
        { quoted: message }
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const nama = content.trim();
    const url = `https://www.primbon.com/arti_nama.php?nama1=${encodeURIComponent(nama)}&proses=+Submit%21+`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const $ = cheerio.load(html);

    const bodyText = $("#body").text() || "";
    const match = bodyText.match(/Arti Nama[\s\S]*?(?=Sifat|Karakter|Catatan|<|$)/i);
    let hasil = match ? match[0].trim() : "";

    if (!hasil || hasil.length < 20) {
      // Fallback ke genderize + nationalize API gratis
      const [gRes, nRes] = await Promise.all([
        fetch(`https://api.genderize.io?name=${encodeURIComponent(nama)}`).then((r) => r.json()).catch(() => null),
        fetch(`https://api.nationalize.io?name=${encodeURIComponent(nama)}`).then((r) => r.json()).catch(() => null),
      ]);

      const gender = gRes?.gender === "male" ? "Laki-laki" : gRes?.gender === "female" ? "Perempuan" : "Unisex";
      const prob = gRes?.probability ? `${Math.round(gRes.probability * 100)}%` : "-";
      const negara = nRes?.country?.[0]?.country_id || "-";

      hasil = `📛 *Nama:* ${nama}\n👤 *Kecenderungan Gender:* ${gender} (${prob})\n🌍 *Asal Negara Terbanyak:* ${negara}`;
    } else {
      hasil = `📛 *Arti Nama "${nama}"*\n\n${hasil.slice(0, 1200)}`;
    }

    await sock.sendMessage(remoteJid, { text: hasil }, { quoted: message });
  } catch (error) {
    await sock.sendMessage(
      remoteJid,
      {
        text: `Maaf, terjadi kesalahan saat memproses permintaan Anda.\n\nDetail: ${error.message}`,
      },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["artinama"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
