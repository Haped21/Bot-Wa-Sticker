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

async function getYoutubeAudioBuffer(url) {
  try {
    const info = await ytdl.getInfo(url);
    const stream = ytdl.download(url, {
      filter: "audioonly",
      quality: "highestaudio",
    });
    const buffer = await streamToBuffer(stream);
    if (buffer.length > 0) {
      return { buffer, title: info.videoDetails?.title || "YouTube Audio" };
    }
  } catch {
    // fallback ke btch-downloader
  }

  const btch = await youtube(url);
  const audioUrl = btch?.mp3 || btch?.audio;
  if (!audioUrl) throw new Error("Audio YouTube tidak dapat diunduh.");
  const buffer = await downloadToBuffer(audioUrl, "mp3");
  return { buffer, title: btch?.title || "YouTube Audio" };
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

    const { buffer, title } = await getYoutubeAudioBuffer(targetUrl);

    await sock.sendMessage(
      remoteJid,
      {
        audio: buffer,
        mimetype: "audio/mp4",
        fileName: `${title}.mp3`,
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Error ytmp3:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, gagal mengunduh audio YouTube.\n\n*Detail:* ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["ytmp3"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
