import { Ytdl, parseVideoId } from "@distube/ytdl-core";
const ytdl = new Ytdl();
import ytSearch from "yt-search";
import { youtube } from "btch-downloader";
import { logCustom } from "../../lib/logger.js";
import { downloadToBuffer } from "../../lib/utils.js";

async function streamToBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function getYoutubeVideoBuffer(url) {
  try {
    const info = await ytdl.getInfo(url);
    const stream = ytdl.download(url, {
      filter: "audioandvideo",
      quality: "lowest",
    });
    const buffer = await streamToBuffer(stream);
    if (buffer.length > 0) {
      return { buffer, title: info.videoDetails?.title || "YouTube Video" };
    }
  } catch {
    // fallback ke btch-downloader
  }

  const btch = await youtube(url);
  const videoUrl = btch?.mp4 || btch?.video;
  if (!videoUrl) throw new Error("Video YouTube tidak dapat diunduh.");
  const buffer = await downloadToBuffer(videoUrl, "mp4");
  return { buffer, title: btch?.title || "YouTube Video" };
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, prefix, command } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} https://youtu.be/xxxx*_`,
        },
        { quoted: message }
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    let targetUrl = content.trim();
    let isValidYt = false;
    try {
      isValidYt = Boolean(parseVideoId(targetUrl));
    } catch {
      isValidYt = false;
    }
    if (!isValidYt) {
      const search = await ytSearch(targetUrl);
      if (!search.videos.length) throw new Error("Video tidak ditemukan.");
      targetUrl = search.videos[0].url;
    }

    const { buffer, title } = await getYoutubeVideoBuffer(targetUrl);

    await sock.sendMessage(
      remoteJid,
      {
        video: buffer,
        mimetype: "video/mp4",
        caption: title,
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Error ytmp4:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, gagal mengunduh video YouTube.\n\n*Detail:* ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["ytmp4"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
