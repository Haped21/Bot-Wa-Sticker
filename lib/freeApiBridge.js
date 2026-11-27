import axios from 'axios';
import ApiAutoresbotModule from 'api-autoresbot';

const ApiAutoresbot = ApiAutoresbotModule.default || ApiAutoresbotModule;
const originalGet = ApiAutoresbot.prototype.get;

ApiAutoresbot.prototype.get = async function (endpoint, params = {}) {
  // 1. TikTok Downloader -> TikWM (Gratis tanpa API Key)
  if (endpoint === '/api/downloader/tiktok') {
    const res = await axios.get('https://www.tikwm.com/api/', {
      params: { url: params.url, hd: 1 },
      timeout: 20000,
    });
    if (res.data?.code === 0 && res.data?.data) {
      return {
        code: 200,
        status: true,
        data: {
          url: res.data.data.hdplay || res.data.data.play,
          audio: res.data.data.music,
          title: res.data.data.title || 'Video TikTok',
        },
      };
    }
    throw new Error('Gagal mengambil data video TikTok dari server alternatif.');
  }

  // 2. TikTok MP3 -> TikWM Audio
  if (endpoint === '/api/downloader/tiktokmp3') {
    const res = await axios.get('https://www.tikwm.com/api/', {
      params: { url: params.url },
      timeout: 20000,
    });
    if (res.data?.code === 0 && res.data?.data?.music) {
      return {
        code: 200,
        status: true,
        data: {
          url: res.data.data.music,
          title: res.data.data.title || 'Audio TikTok',
        },
      };
    }
    throw new Error('Gagal mengambil audio TikTok.');
  }

  // 3. AI Chat (.ai / .gemini) -> Pollinations Text API (Gratis tanpa API Key)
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

  // 4. AI Image Generator (.aiimg / .imagine) -> Pollinations Image API
  if (endpoint === '/api/ai/text2img' || endpoint === '/api/maker/text2img') {
    const prompt = encodeURIComponent(params.prompt || params.text || 'art');
    return {
      code: 200,
      status: true,
      data: `https://image.pollinations.ai/prompt/${prompt}?nologo=true`,
    };
  }

  // Fallback ke server asli jika APIKEY terisi dan endpoint lain dipanggil
  return originalGet.call(this, endpoint, params);
};

console.log('[✔] Free API Bridge aktif (TikTok & AI dialihkan ke server gratis).');