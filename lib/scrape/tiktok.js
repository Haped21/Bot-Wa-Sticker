import axios from "axios";
import * as cheerio from "cheerio";
import { ttdl } from "btch-downloader";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

/**
 * Scraping TikWM API (GET & POST multi-mirror fallback)
 */
async function scrapeTikwm(url) {
  const endpoints = [
    { url: `https://tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`, method: "GET" },
    { url: `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`, method: "GET" },
    { url: "https://tikwm.com/api/", method: "POST" },
    { url: "https://www.tikwm.com/api/", method: "POST" },
  ];

  let lastErr = null;
  for (const ep of endpoints) {
    try {
      let res;
      if (ep.method === "GET") {
        res = await axios.get(ep.url, {
          headers: {
            "User-Agent": USER_AGENT,
            Accept: "application/json, text/plain, */*",
          },
          timeout: 12000,
        });
      } else {
        res = await axios.post(
          ep.url,
          new URLSearchParams({ url, hd: "1" }).toString(),
          {
            headers: {
              "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
              "User-Agent": USER_AGENT,
              Accept: "application/json, text/plain, */*",
            },
            timeout: 12000,
          }
        );
      }

      const d = res.data?.data;
      if (res.data?.code === 0 && d) {
        const videoUrl = d.hdplay || d.play || "";
        const audioUrl = d.music || "";
        const images = Array.isArray(d.images) ? d.images : [];

        return {
          title: d.title || "TikTok Video",
          cover: d.cover || d.origin_cover || "",
          origin_cover: d.origin_cover || d.cover || "",
          no_watermark: videoUrl,
          watermark: d.wmplay || videoUrl,
          music: audioUrl,
          videoUrl,
          audioUrl,
          images,
        };
      }

      if (res.data?.msg) {
        lastErr = new Error(`TikWM: ${res.data.msg}`);
      }
    } catch (err) {
      lastErr = new Error(`TikWM HTTP ${err.response?.status || err.message}`);
    }
  }

  throw lastErr || new Error("Gagal mengambil data dari TikWM");
}

/**
 * Scraping MusicalDown (Scraper pihak ketiga independen tanpa TikWM)
 */
async function scrapeMusicalDown(url) {
  const client = axios.create({
    headers: {
      "User-Agent": USER_AGENT,
      "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
    },
    timeout: 15000,
  });

  const home = await client.get("https://musicaldown.com/en");
  const $ = cheerio.load(home.data);
  const form = $("form");
  const formAction = form.attr("action") || "/download";
  const postUrl = new URL(formAction, "https://musicaldown.com").href;

  const inputs = {};
  form.find("input").each((_, el) => {
    const name = $(el).attr("name");
    const val = $(el).attr("value") || "";
    if (name) inputs[name] = val;
  });

  const inputUrlKey =
    Object.keys(inputs).find((k) => inputs[k] === "") || Object.keys(inputs)[0];
  inputs[inputUrlKey] = url;

  const cookie = home.headers["set-cookie"]
    ?.map((c) => c.split(";")[0])
    .join("; ");

  const res = await client.post(postUrl, new URLSearchParams(inputs).toString(), {
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      Cookie: cookie || "",
      Origin: "https://musicaldown.com",
      Referer: "https://musicaldown.com/en",
    },
  });

  const $res = cheerio.load(res.data);
  const links = [];
  $res("a.btn").each((_, el) => {
    const href = $res(el).attr("href");
    const text = $res(el).text().trim();
    if (href && (href.startsWith("http") || href.startsWith("/"))) {
      links.push({
        text,
        url: href.startsWith("http")
          ? href
          : new URL(href, "https://musicaldown.com").href,
      });
    }
  });

  const title =
    $res("h2.video-title, .video-desc, .video-header h2")
      .first()
      .text()
      .trim() || "TikTok Video";

  const videoObj =
    links.find(
      (l) => /nowm|watermark/i.test(l.text) && !/watermark\s*\]/i.test(l.text)
    ) ||
    links.find((l) => /mp4/i.test(l.text) && !/watermark/i.test(l.text)) ||
    links.find((l) => /mp4/i.test(l.text));

  const videoHdObj = links.find((l) => /\[hd\]/i.test(l.text));
  const audioObj = links.find((l) => /mp3|audio/i.test(l.text));

  const images = [];
  $res(".gallery img, .card-image img").each((_, el) => {
    const src = $res(el).attr("src");
    if (src) images.push(src);
  });

  const videoUrl = videoHdObj?.url || videoObj?.url || "";
  const audioUrl = audioObj?.url || "";

  if (!videoUrl && !audioUrl && images.length === 0) {
    throw new Error("MusicalDown tidak menemukan media pada link TikTok tersebut.");
  }

  return {
    title,
    cover: "",
    origin_cover: "",
    no_watermark: videoUrl,
    watermark: videoUrl,
    music: audioUrl,
    videoUrl,
    videoHdUrl: videoHdObj?.url,
    audioUrl,
    images,
  };
}

/**
 * Mengunduh metadata video TikTok secara robust dengan multiple fallbacks:
 * 1. TikWM (GET & POST multi-mirror)
 * 2. MusicalDown (Independent scraper)
 * 3. btch-downloader (Fallback akhir)
 */
async function downloadTiktok(url) {
  const errors = [];

  // 1. TikWM (Multi-endpoint & GET/POST)
  try {
    const res = await scrapeTikwm(url);
    if (res?.videoUrl || (res?.images && res.images.length > 0) || res?.audioUrl) {
      return res;
    }
  } catch (e) {
    errors.push(e.message);
  }

  // 2. MusicalDown
  try {
    const res = await scrapeMusicalDown(url);
    if (res?.videoUrl || (res?.images && res.images.length > 0) || res?.audioUrl) {
      return res;
    }
  } catch (e) {
    errors.push(e.message);
  }

  // 3. btch-downloader
  try {
    const btch = await ttdl(url);
    const videoUrl = btch?.video?.[0] || btch?.video || "";
    const audioUrl = btch?.audio?.[0] || btch?.audio || "";
    if (videoUrl || audioUrl) {
      return {
        title: btch?.title || "TikTok Video",
        cover: btch?.thumbnail || "",
        origin_cover: btch?.thumbnail || "",
        no_watermark: videoUrl,
        watermark: videoUrl,
        music: audioUrl,
        videoUrl,
        audioUrl,
        images: [],
      };
    }
  } catch (e) {
    errors.push(`btch-downloader: ${e.message}`);
  }

  throw new Error(errors.join(" | ") || "Semua layanan downloader TikTok gagal memproses link.");
}

/**
 * Backward-compatible helper untuk mengambil metadata TikTok
 */
async function tiktok(url) {
  return await downloadTiktok(url);
}

/**
 * Pencarian video TikTok
 */
async function tiktokSearch(keywords) {
  try {
    const res = await axios({
      method: "GET",
      url: `https://www.tikwm.com/api/feed/search?keywords=${encodeURIComponent(
        keywords
      )}&count=20`,
      headers: {
        "User-Agent": USER_AGENT,
      },
      timeout: 15000,
    });

    const videos = res?.data?.data?.videos;
    if (!videos || videos.length === 0) {
      throw new Error("Tidak ada video ditemukan.");
    }

    const selectedVideo = videos[Math.floor(Math.random() * videos.length)];

    return {
      title: selectedVideo.title,
      cover: selectedVideo.cover,
      origin_cover: selectedVideo.origin_cover,
      no_watermark: selectedVideo.play,
      watermark: selectedVideo.wmplay,
      music: selectedVideo.music,
    };
  } catch (error) {
    throw new Error(`Gagal mencari video: ${error.message}`);
  }
}

/**
 * Mengambil gambar slide dari TikTok
 */
async function ttslide(url) {
  try {
    const data = await downloadTiktok(url);
    if (Array.isArray(data.images) && data.images.length > 0) {
      return {
        creator: "Autoresbot",
        images: data.images.map((img) => ({ img, creator: "Autoresbot" })),
      };
    }
  } catch {
    // lanjut ke fallback dlpanda
  }

  try {
    const response = await axios.get(
      `https://dlpanda.com/id?url=${encodeURIComponent(url)}&token=G7eRpMaa`,
      {
        headers: { "User-Agent": USER_AGENT },
        timeout: 15000,
      }
    );
    const html = response.data;
    const $ = cheerio.load(html);
    const images = [];

    $("div.col-md-12 > img").each((_, element) => {
      const imgSrc = $(element).attr("src");
      if (imgSrc) {
        images.push(imgSrc);
      }
    });

    if (images.length === 0) {
      throw new Error("Tidak ada gambar yang ditemukan.");
    }

    return {
      creator: "Autoresbot",
      images: images.map((img) => ({ img, creator: "Autoresbot" })),
    };
  } catch (error) {
    throw new Error(`Gagal memproses slide TikTok: ${error.message}`);
  }
}

// Link TikTok di dalam teks, boleh tanpa https:// (mis. "vm.tiktok.com/ZSxxx").
const POLA_LINK_TIKTOK = /(?:https?:\/\/)?(?:[\w-]+\.)*tiktok\.com\/[^\s]*/i;
// Link akhir: www.tiktok.com/@user/video/<id> atau /photo/<id>.
const POLA_LINK_AKHIR = /^https:\/\/www\.tiktok\.com\/@[^/]*\/(?:video|photo)\/\d+/i;

/**
 * Ambil link TikTok dari teks lalu ikuti redirect jika link pendek.
 */
async function resolveTiktokUrl(text) {
  const cocok = String(text || "").match(POLA_LINK_TIKTOK);
  if (!cocok) return null;

  let url = /^https?:\/\//i.test(cocok[0]) ? cocok[0] : `https://${cocok[0]}`;
  const originalUrl = url;

  for (let i = 0; i < 5 && !POLA_LINK_AKHIR.test(url); i++) {
    try {
      const res = await axios.head(url, {
        maxRedirects: 0,
        timeout: 10000,
        validateStatus: () => true,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1",
        },
      });
      const lokasi = res.headers?.location;
      if (res.status < 300 || res.status >= 400 || !lokasi) break;
      url = new URL(lokasi, url).href;
    } catch {
      break;
    }
  }

  // Jika hasil redirect tidak mengarah ke video/photo (misal dilempar ke homepage www.tiktok.com),
  // tetap gunakan link awal (vt.tiktok.com) agar dapat diproses oleh downloader backend.
  if (!POLA_LINK_AKHIR.test(url)) {
    return originalUrl;
  }

  // Buang ?_r=1&_t=... dari link bagikan
  return url.split("?")[0];
}

export {
  tiktok,
  tiktokSearch,
  ttslide,
  resolveTiktokUrl,
  downloadTiktok,
  scrapeTikwm,
  scrapeMusicalDown,
};
