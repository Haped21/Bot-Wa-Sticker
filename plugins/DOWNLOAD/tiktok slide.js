import fetch from "node-fetch";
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
  if (!res.ok) throw new Error(`Gagal download media (HTTP ${res.status})`);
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

    if (json?.code !== 0 || !json?.data) {
      throw new Error("Data TikTok tidak ditemukan.");
    }

    const images = json.data.images;
    if (Array.isArray(images) && images.length > 0) {
      for (const imgUrl of images.slice(0, 10)) {
        const buffer = await fetchBuffer(imgUrl);
        await sock.sendMessage(remoteJid, { image: buffer }, { quoted: message });
      }
      return;
    }

    if (json.data.play) {
      const videoBuffer = await fetchBuffer(json.data.play);
      await sock.sendMessage(
        remoteJid,
        { video: videoBuffer, caption: json.data.title || "" },
        { quoted: message }
      );
      return;
    }

    throw new Error("Slide/video tidak ditemukan.");
  } catch (error) {
    console.error("Error tiktokslide:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);

    await sock.sendMessage(
      remoteJid,
      {
        text: `Maaf, terjadi kesalahan saat memproses slide TikTok.\n\n*Detail:* ${error.message}`,
      },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["ttslide", "tiktokslide"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
