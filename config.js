/*
⚠️ PERINGATAN:
Script ini **TIDAK BOLEH DIPERJUALBELIKAN** dalam bentuk apa pun!
*/

import fs from 'fs';
import moment from 'moment-timezone';

const CONNECTION = 'pairing'; // qr atau pairing
const PAIRING_CODE = process.env.PAIRING_CODE || '';
const OWNER_NAME = process.env.OWNER_NAME || 'Admin';
const NOMOR_BOT = process.env.NOMOR_BOT || ''; // Isi lewat Variables Railway (contoh: 628123456789)
const DESTINATION = 'both'; // group, private, both
const APIKEY = process.env.APIKEY || ''; // apikey dari autoresbot.com (opsional)
const RATE_LIMIT = 3000;
const SIMILARITY = false; // Dimatikan untuk hemat RAM di Railway gratis
const TRACE_CHAT = null;
const MODE = 'production';
const VERSION = global.version;

const EMAIL = 'autoresbot@gmail.com';
const REGION = 'Indonesia';
const WEBSITE = 'autoresbot.com';

// Otomatis membaca OWNER_NUMBER dari Variables Railway (pisahkan koma jika lebih dari satu)
const DATA_OWNER = process.env.OWNER_NUMBER
  ? process.env.OWNER_NUMBER.split(',').map((n) => n.trim()).filter(Boolean)
  : [];

const OWNER_NAMES = {};

// Konfigurasi Chat
const ANTI_CALL = false;
const AUTO_READ = false;
const AUTO_BACKUP = false;

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const AUTO_BACKUP_TELEGRAM = false;
const MIDNIGHT_RESTART = false;
const PRESENCE_UPDATE = '';
const ALWAYS_ONLINE = true;
const TYPE_WELCOME = '1';
const BG_WELCOME2 = 'https://api.autoresbot.com/api/maker/bg-default';

// Konfigurasi Panel (dikosongkan untuk Railway)
const PANEL_URL = '';
const PANEL_PLTA = '';
const PANEL_DESCRIPTION = 'Butuh Bantuan Hubungi Owner';
const PANEL_ID_EGG = 15;
const PANEL_ID_LOCATION = 1;
const PANEL_DEFAULT_DISK = 5120;
const PANEL_DEFAULT_CPU = 90;

// Antibadword di grup
const BADWORD_WARNING = 3;
const BADWORD_ACTION = 'both';

// Antispam di grup
const SPAM_LIMIT = 3;
const SPAM_COULDOWN = 10;
const SPAM_WARNING = 3;
const SPAM_ACTION = 'both';

// More
const STATUS_SCHEDULED = true;

// Dashboard web dimatikan agar ringan di paket gratis Railway
const DASHBOARD = false;
const DASHBOARD_PASSWORD = '';
const DASHBOARD_PORT = Number(process.env.PORT) || 8080;

const config = {
  APIKEY,
  phone_number_bot: NOMOR_BOT,
  type_connection: CONNECTION,
  pairing_code: PAIRING_CODE,
  bot_destination: DESTINATION,
  owner_name: OWNER_NAME,
  owner_number: DATA_OWNER,
  owner_names: OWNER_NAMES,
  owner_website: WEBSITE,
  owner_email: EMAIL,
  region: REGION,
  version: VERSION,
  rate_limit: RATE_LIMIT,
  status_prefix: true,
  prefix: ['.', '!', '#'],
  sticker_packname: OWNER_NAME,
  sticker_author: `Date: ${moment.tz('Asia/Jakarta').format('DD/MM/YY')}`,
  mode: MODE,
  commandSimilarity: SIMILARITY,
  trace_chat: TRACE_CHAT,
  anticall: ANTI_CALL,
  autoread: AUTO_READ,
  autobackup: AUTO_BACKUP,
  autobackup_telegram: AUTO_BACKUP_TELEGRAM,
  TELEGRAM: {
    token: TELEGRAM_BOT_TOKEN,
    chat_id: TELEGRAM_CHAT_ID,
  },
  PresenceUpdate: PRESENCE_UPDATE,
  always_online: ALWAYS_ONLINE,
  typewelcome: TYPE_WELCOME,
  bgwelcome2: BG_WELCOME2,
  midnight_restart: MIDNIGHT_RESTART,
  scheduled: STATUS_SCHEDULED,
  PANEL: {
    URL: PANEL_URL,
    KEY_APPLICATION: PANEL_PLTA,
    description: PANEL_DESCRIPTION,
    SERVER_EGG: PANEL_ID_EGG,
    id_location: PANEL_ID_LOCATION,
    default_disk: PANEL_DEFAULT_DISK,
    cpu_default: PANEL_DEFAULT_CPU,
  },
  SPAM: {
    limit: SPAM_LIMIT,
    couldown: SPAM_COULDOWN,
    warning: SPAM_WARNING,
    action: SPAM_ACTION,
  },
  BADWORD: {
    warning: BADWORD_WARNING,
    action: BADWORD_ACTION,
  },
  dashboard: {
    enabled: DASHBOARD,
    password: DASHBOARD_PASSWORD,
    port: DASHBOARD_PORT,
  },
};

const LOCAL_CONFIG = new URL('./local.config.js', import.meta.url);
if (fs.existsSync(LOCAL_CONFIG)) {
  try {
    const local = (await import(LOCAL_CONFIG.href)).default;
    mergeConfig(config, local);
    console.log('[CONFIG] local.config.js dipakai');
  } catch (err) {
    console.warn(`[CONFIG] local.config.js gagal dimuat, memakai config.js saja: ${err.message}`);
  }
}

function mergeConfig(target, source) {
  if (!isPlainObject(source)) return;
  for (const [key, value] of Object.entries(source)) {
    if (isPlainObject(value) && isPlainObject(target[key])) mergeConfig(target[key], value);
    else target[key] = value;
  }
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

export default config;