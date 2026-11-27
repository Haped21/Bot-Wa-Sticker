import fetch from "node-fetch";
import * as cheerio from "cheerio";
import ytdl from "@distube/ytdl-core";
import ytSearch from "yt-search";
import { youtube } from "btch-downloader";
import { logCustom } from "../../lib/logger.js";
import { extractLink, downloadToBuffer } from "../../lib/utils.js";

async function streamToBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function getSpotifyTitle(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  const html = await res.text();
  const $ = cheerio.load(html);
  const title = $('meta[property="og:title"]').attr("content") || "";
  const desc = $('meta[property="og:description"]').attr("content") || "";
  return `${title} ${desc}`.trim();
}

async function handle(sock, messageInfo) {
  const { remoteJid, message, content, prefix, command } = messageInfo;

  try {
    if (!content || !content.trim()) {
      return await sock.sendMessage(
        remoteJid,
        {
          text: `_⚠️ Format Penggunaan:_ \n\n_💬 Contoh:_ _*${prefix + command} https://open.spotify.com/track/xxxxx*_`,
        },
        { quoted: message }
      );
    }

    await sock.sendMessage(remoteJid, {
      react: { text: "⏰", key: message.key },
    });

    const validLink = extractLink(content) || content.trim();
    const query = await getSpotifyTitle(validLink);
    if (!query) {
      throw new Error("Tidak dapat membaca judul lagu dari link Spotify.");
    }

    const search = await ytSearch(`${query} audio`);
    const video = search.videos?.[0];
    if (!video) {
      throw new Error(`Lagu "${query}" tidak ditemukan.`);
    }

    let audioBuffer;
    try {
      const info = await ytdl.getInfo(video.url);
      const stream = ytdl.downloadFromInfo(info, {
        filter: "audioonly",
        quality: "highestaudio",
      });
      audioBuffer = await streamToBuffer(stream);
    } catch {
      const btch = await youtube(video.url);
      const audioUrl = btch?.mp3 || btch?.audio;
      if (!audioUrl) throw new Error("Gagal mengunduh audio.");
      audioBuffer = await downloadToBuffer(audioUrl, "mp3");
    }

    await sock.sendMessage(
      remoteJid,
      {
        audio: audioBuffer,
        mimetype: "audio/mp4",
        fileName: `${video.title}.mp3`,
      },
      { quoted: message }
    );
  } catch (error) {
    console.error("Error spotifydl:", error);
    logCustom("info", content || "", `ERROR-COMMAND-${command}.txt`);
    await sock.sendMessage(
      remoteJid,
      { text: `Maaf, gagal mengunduh lagu Spotify.\n\n*Detail:* ${error.message}` },
      { quoted: message }
    );
  }
}

export default {
  handle,
  Commands: ["spotifydl"],
  OnlyPremium: false,
  OnlyOwner: false,
  limitDeduction: 1,
};
