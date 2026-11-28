import axios from 'axios';
import ApiAutoresbotModule from 'api-autoresbot';
import { downloadTiktok } from './scrape/tiktok.js';

const ApiAutoresbot = ApiAutoresbotModule.default || ApiAutoresbotModule;
const originalGet = ApiAutoresbot.prototype.get;

ApiAutoresbot.prototype.get = async function (endpoint, params = {}) {
  // 1. TikTok Video -> Multi-engine (TikWM, MusicalDown, btch)
  if (endpoint === '/api/downloader/tiktok') {
    try {
      const data = await downloadTiktok(params.url);
      if (data?.videoUrl) {
        return {
          code: 200,
          status: true,
          data: {
            url: data.videoUrl,
            audio: data.audioUrl,
            title: data.title || 'Video TikTok',
          },
        };
      }
    } catch (err) {
      throw new Error(`Gagal mengambil video TikTok: ${err.message}`);
    }
    throw new Error('Gagal mengambil video TikTok.');
  }

  // 2. TikTok MP3 -> Multi-engine
  if (endpoint === '/api/downloader/tiktokmp3') {
    try {
      const data = await downloadTiktok(params.url);
      if (data?.audioUrl) {
        return {
          code: 200,
          status: true,
          data: {
            url: data.audioUrl,
            title: data.title || 'Audio TikTok',
          },
        };
      }
    } catch (err) {
      throw new Error(`Gagal mengambil audio TikTok: ${err.message}`);
    }
    throw new Error('Gagal mengambil audio TikTok.');
  }

  // 3. Instagram & Facebook Downloader -> Cobalt Public API
  if (
    endpoint === '/api/downloader/instagram' ||
    endpoint === '/api/downloader/ig' ||
    endpoint === '/api/downloader/facebook' ||
    endpoint === '/api/downloader/fb'
  ) {
    const res = await axios.post(
      'https://api.cobalt.tools/',
      { url: params.url, videoQuality: '720' },
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        timeout: 25000,
      }
    );
    const mediaUrl = res.data?.url || res.data?.picker?.[0]?.url;
    if (mediaUrl) {
      return {
        code: 200,
        status: true,
        data: {
          url: mediaUrl,
          title: 'Media Downloaded',
        },
      };
    }
    throw new Error('Gagal mengunduh media Instagram/Facebook.');
  }

  // 4. YouTube MP3 / MP4 -> Cobalt Public API
  if (
    endpoint === '/api/downloader/ytmp3' ||
    endpoint === '/api/downloader/ytmp4' ||
    endpoint === '/api/downloader/youtube'
  ) {
    const isAudio = endpoint.includes('mp3');
    const res = await axios.post(
      'https://api.cobalt.tools/',
      {
        url: params.url,
        downloadMode: isAudio ? 'audio' : 'auto',
        audioFormat: 'mp3',
        videoQuality: '720',
      },
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        timeout: 25000,
      }
    );
    if (res.data?.url) {
      return {
        code: 200,
        status: true,
        data: {
          url: res.data.url,
          title: res.data.filename || 'YouTube Media',
        },
      };
    }
    throw new Error('Gagal mengunduh media YouTube.');
  }

  // 5. AI Chat (.ai / .gemini) -> Pollinations Text
  if (endpoint === '/api/gemini' || endpoint === '/api/ai') {
    const prompt = encodeURIComponent(params.text || params.q || '');
    const res = await axios.get(`https://text.pollinations.ai/${prompt}`, {
      timeout: 25000,
    });
    if (res.data) {
      return {
        code: 200,
        status: true,
        data: typeof res.data === 'string' ? res.data : JSON.stringify(res.data),
      };
    }
    throw new Error('Server AI tidak merespons.');
  }

  // 6. AI Image (.aiimg / .imagine) -> Pollinations Image
  if (endpoint === '/api/ai/text2img' || endpoint === '/api/maker/text2img') {
    const prompt = encodeURIComponent(params.prompt || params.text || 'art');
    return {
      code: 200,
      status: true,
      data: `https://image.pollinations.ai/prompt/${prompt}?nologo=true`,
    };
  }

  // 7. Screenshot Web (.ssweb) -> Microlink Free API
  if (endpoint === '/api/tools/ssweb') {
    const target = encodeURIComponent(params.url);
    return {
      code: 200,
      status: true,
      data: `https://api.microlink.io/?url=${target}&screenshot=true&meta=false&embed=screenshot.url`,
    };
  }

  // 8. Brat Text Maker (.brat) -> Brat Free Endpoint
  if (endpoint === '/api/maker/brat') {
    const text = encodeURIComponent(params.text || 'brat');
    return {
      code: 200,
      status: true,
      data: `https://aqul-brat.hf.space/?text=${text}`,
    };
  }

  // 9. Spotify Search (.spotify <judul>) -> Deezer Public Search API
  if (endpoint === '/api/search/spotify') {
    const q = encodeURIComponent(params.text || '');
    const res = await axios.get(`https://api.deezer.com/search?q=${q}&limit=8`, {
      timeout: 15000,
    });
    const list = res.data?.data || [];
    if (list.length > 0) {
      return {
        code: 200,
        status: true,
        data: list.map((item) => ({
          title: item.title,
          artist: item.artist?.name || 'Unknown',
          url: `https://open.spotify.com/search/${encodeURIComponent(
            `${item.title} ${item.artist?.name || ''}`
          )}`,
          duration: (item.duration || 0) * 1000,
          popularity: Math.min(100, Math.floor((item.rank || 500000) / 10000)),
          preview: item.preview || null,
        })),
      };
    }
    throw new Error('Lagu tidak ditemukan.');
  }

  // 10. Spotify Track Downloader (.spotifydl / .sdl <link_spotify>) -> FabDL Public API
  if (endpoint === '/api/downloader/spotify') {
    const trackUrl = params.url;
    const metaRes = await axios.get(
      `https://api.fabdl.com/spotify/get?url=${encodeURIComponent(trackUrl)}`,
      { timeout: 20000 }
    );
    const track = metaRes.data?.result;
    if (!track || !track.id || !track.gid) {
      throw new Error('Link Spotify tidak valid atau lagu tidak tersedia.');
    }

    const convRes = await axios.get(
      `https://api.fabdl.com/spotify/mp3-convert-task/${track.gid}/${track.id}`,
      { timeout: 25000 }
    );
    const dlPath = convRes.data?.result?.download_url;
    if (!dlPath) {
      throw new Error('Gagal mengonversi audio Spotify.');
    }

    return {
      code: 200,
      status: true,
      data: {
        convert: {
          url: `https://api.fabdl.com${dlPath}`,
        },
        track: {
          name: track.name || 'Spotify Track',
          artists: [{ name: track.artists || 'Unknown Artist' }],
          album: {
            name: track.album || 'Spotify',
            images: track.image ? [{ url: track.image }] : [],
          },
          duration_ms: track.duration_ms || 0,
        },
      },
    };
  }

  return originalGet.call(this, endpoint, params);
};

console.log('[✔] Free API Bridge v3 aktif (TT, IG, FB, YT, Spotify, AI, SSWeb, Brat).');