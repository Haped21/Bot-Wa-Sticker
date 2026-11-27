import fetch from "node-fetch";
import { ttdl } from "btch-downloader";
import { logCustom } from "../../lib/logger.js";
import { resolveTiktokUrl } from "../../lib/scrape/tiktok.js";

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
};

async function fetchBuffer(url) {
  const res = await fetch(url, {
    headers: {
      ...BROWSER_HEADERS,
      Referer: "https://www.tiktok.com/",
    },
  });
  if (!res.ok) throw new Error(`Gagal download media (HTTP ${res.status})`);
  const arr = await res.arrayBuffer();
  return Buffer.from(arr);
}

async function fetchFromTikwm(url) {
  const params = new URLSearchParams({ url, hd: "1" });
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
  if (!res.ok) throw new Error(`TikWM HTTP ${res.status}`);
  const json = await res.json();
  if (json?.code === 0 && json?.data?.play) {
    return { videoUrl: json.data.play, title: json.data.title || "TikTok Video" };
  }
  throw new Error(json?.msg || "TikWM tidak mengembalikan video");
}

async function fetchFromLovetik(url) {
  const params = new URLSearchParams({ query: url });
  const res = await fetch("https://lovetik.com/api/ajax/search", {
    method: "POST",
    headers: {
      ...BROWSER_HEADERS,
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      Origin: "https://lovetik.com",
      Referer: "https://lovetik.com/",
    },
    body: params.toString(),
  });
  if (!res.ok) throw new Error(`Lovetik HTTP ${res.status}`);
  const json = await res.json();
  const link = json?.links?.find((l) => l.a && !/watermark/i.test(l.t || ""))?.a || json?.links?.[0]?.a;
  if (!link) throw new Error("Lovetik tidak menemukan video");
  return { videoUrl: link, title: json?.desc || "TikTok Video" };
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

    let result = null;
    const errors = [];

    for (const fn of [
      () => fetchFromTikwm(validLink),
      () => fetchFromLovetik(validLink),
      async () => {
        const btch = await ttdl(validLink);
        const videoUrl = btch?.video?.[0] || btch?.video;
        if (!videoUrl) throw new Error("btch-downloader tidak menemukan video");
        return { videoUrl, title: btch?.title || "TikTok Video" };
      },
    ]) {
      try {
        result = await fn();
        if (result?.videoUrl) break;
      } catch (e) {
        errors.push(e.message);
      }
    }

    if (!result?.videoUrl) {
      throw new Error(errors.join(" | ") || "Video TikTok tidak ditemukan.");
    }

    const videoBuffer = await fetchBuffer(result.videoUrl);

    await sock.sendMessage(
      remoteJid,
      {
        video: videoBuffer,
        caption: result.title,
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Kesalahan saat memproses perintah TikTok:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);

    await sock.sendMessage(
      remoteJid,
      {
        text: `Maaf, terjadi kesalahan saat memproses TikTok.\n\n*Detail:* ${error.message || error}`,
      },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["tt", "tiktok"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
