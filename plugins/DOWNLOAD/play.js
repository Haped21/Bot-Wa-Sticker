import ytdl from "@distube/ytdl-core";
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

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, prefix, command } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} komang*_`,
        },
        { quoted: message }
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const search = await ytSearch(content.trim());
    const video = search.videos?.[0];
    if (!video) {
      throw new Error(`Lagu "${content.trim()}" tidak ditemukan di YouTube.`);
    }

    let buffer;
    try {
      const info = await ytdl.getInfo(video.url);
      const stream = ytdl.downloadFromInfo(info, {
        filter: "audioonly",
        quality: "highestaudio",
      });
      buffer = await streamToBuffer(stream);
    } catch {
      const btch = await youtube(video.url);
      const audioUrl = btch?.mp3 || btch?.audio;
      if (!audioUrl) throw new Error("Gagal mengunduh audio.");
      buffer = await downloadToBuffer(audioUrl, "mp3");
    }

    const caption = `🎵 *${video.title}*\n⏱️ Durasi: ${video.timestamp}\n👤 Channel: ${video.author?.name || "-"}\n🔗 ${video.url}`;
    await sock.sendMessage(
      remoteJid,
      { image: { url: video.thumbnail }, caption },
      { quoted: message }
    );

    await sock.sendMessage(
      remoteJid,
      {
        audio: buffer,
        mimetype: "audio/mp4",
        fileName: `${video.title}.mp3`,
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Error play:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, gagal memutar lagu.\n\n*Detail:* ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["play"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
