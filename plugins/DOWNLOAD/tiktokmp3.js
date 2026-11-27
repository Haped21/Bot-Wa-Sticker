import fetch from "node-fetch";
import { ttdl } from "btch-downloader";
import { logCustom } from "../../lib/logger.js";
import { resolveTiktokUrl } from "../../lib/scrape/tiktok.js";

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "application/json, text/plain, */*",
};

async function fetchBuffer(url) {
  const res = await fetch(url, {
    headers: { ...BROWSER_HEADERS, Referer: "https://www.tiktok.com/" },
  });
  if (!res.ok) throw new Error(`Gagal download audio (HTTP ${res.status})`);
  return Buffer.from(await res.arrayBuffer());
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, prefix, command } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} https://vt.tiktok.com/xxx*_`,
        },
        { quoted: message }
      );
    }

    if (!/tiktok\.com/i.test(content)) {
      return await sock.sendMessage(
        remoteJid,
        { text: "URL yang Anda masukkan tidak valid. Pastikan URL berasal dari TikTok." },
        { quoted: message }
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const validLink = await resolveTiktokUrl(content.trim()).catch(() => content.trim());

    let audioUrl = null;
    try {
      const params = new URLSearchParams({ url: validLink, hd: "1" });
      const res = await fetch("https://www.tikwm.com/api/", {
        method: "POST",
        headers: {
          ...BROWSER_HEADERS,
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          Origin: "https://www.tikwm.com",
          Referer: "https://www.tikwm.com/",
        },
        body: params.toString(),
      });
      const json = await res.json();
      if (json?.code === 0 && json?.data?.music) {
        audioUrl = json.data.music;
      }
    } catch {
      // lanjut ke fallback
    }

    if (!audioUrl) {
      const btch = await ttdl(validLink);
      audioUrl = btch?.audio?.[0] || btch?.audio;
    }

    if (!audioUrl) {
      throw new Error("Audio TikTok tidak ditemukan.");
    }

    const audioBuffer = await fetchBuffer(audioUrl);

    await sock.sendMessage(
      remoteJid,
      {
        audio: audioBuffer,
        mimetype: "audio/mp4",
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Error tiktokmp3:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);

    await sock.sendMessage(
      remoteJid,
      {
        text: `Maaf, terjadi kesalahan saat mengunduh audio TikTok.\n\n*Detail:* ${error.message}`,
      },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["tiktokmp3", "ttmp3"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
