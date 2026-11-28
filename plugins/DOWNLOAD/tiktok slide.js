import fetch from "node-fetch";
import axios from "axios";
import { logCustom } from "../../lib/logger.js";
import { resolveTiktokUrl, downloadTiktok } from "../../lib/scrape/tiktok.js";

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "*/*",
  Referer: "https://www.tiktok.com/",
};

async function fetchBuffer(url) {
  try {
    const res = await fetch(url, {
      headers: BROWSER_HEADERS,
      timeout: 30000,
    });
    if (res.ok) {
      const arr = await res.arrayBuffer();
      return Buffer.from(arr);
    }
  } catch {
    // fallback ke axios
  }

  const ax = await axios.get(url, {
    responseType: "arraybuffer",
    headers: BROWSER_HEADERS,
    timeout: 30000,
  });
  return Buffer.from(ax.data);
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

    const rawUrl = content.trim();
    const validLink = await resolveTiktokUrl(rawUrl).catch(() => rawUrl);

    const result = await downloadTiktok(validLink);

    const images = result.images;
    if (Array.isArray(images) && images.length > 0) {
      for (let i = 0; i < Math.min(images.length, 10); i++) {
        const buffer = await fetchBuffer(images[i]);
        await sock.sendMessage(
          remoteJid,
          {
            image: buffer,
            caption: i === 0 ? result.title || "" : undefined,
          },
          { quoted: message }
        );
      }
      return;
    }

    if (result.videoUrl) {
      const videoBuffer = await fetchBuffer(result.videoUrl);
      await sock.sendMessage(
        remoteJid,
        { video: videoBuffer, caption: result.title || "TikTok Video" },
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
