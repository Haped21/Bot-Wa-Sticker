/*
⚠️ PERINGATAN:
Script ini **TIDAK BOLEH DIPERJUALBELIKAN** dalam bentuk apa pun!
*/
import http from 'http';
import './lib/netBootstrap.js';
import './lib/version.js';
import { checkAndInstallModules, clearDirectory, warning } from './lib/utils.js';

// Server HTTP untuk Health Check Railway agar container tidak dimatikan (SIGTERM)
const PORT = process.env.PORT || 8080;
const healthServer = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Resbot MD Active');
});
healthServer.listen(PORT, () => {
  console.log(`[✔] Health check server berjalan di port ${PORT}`);
});

console.log(`[✔] Start App ...`);

const [major] = process.versions.node.split('.').map(Number);

if (major < 20) {
  console.error(`❌ Script ini hanya kompatibel Minimal Node.js versi 20.x`);
  setTimeout(() => process.exit(1), 60_000);
} else {
  process.env.TZ = 'Asia/Jakarta';

  const config = (await import('./config.js')).default;

  // Dimatikan agar startup cepat dan tidak memicu restart loop di Railway
  const AUTO_UPDATE_ZAPO = false;

  async function reportCrash(status) {}

  const { logError } = await import('./lib/errorLogger.js');

  process.on('uncaughtException', (err) => {
    console.log('========== UNCAUGHT EXCEPTION ==========');
    console.log('Message:', err?.message);
    console.log('Code:', err?.code);
    console.log('Stack:', err?.stack);
    console.log('=========================================');
    logError(err, { plugin: 'process', command: 'uncaughtException' });
  });

  process.on('unhandledRejection', (err) => {
    console.log('========== UNHANDLED REJECTION ==========');
    console.log('Message:', err?.message);
    console.log('Code:', err?.code);
    console.log('Stack:', err?.stack);
    console.log('=========================================');
    logError(err, { plugin: 'process', command: 'unhandledRejection' });
    import('./lib/diskGuard.js').then(({ tanganiErrorDisk }) => tanganiErrorDisk(err)).catch(() => {});
  });

  try {
    clearDirectory('./tmp');

    const { mulaiPenjagaDisk } = await import('./lib/diskGuard.js');
    mulaiPenjagaDisk();

    const { mulaiPengawasJadibot } = await import('./lib/jadibotGuard.js');
    mulaiPengawasJadibot();

    setInterval(
      () => {
        clearDirectory('./tmp');
      },
      3 * 60 * 60 * 1000,
    );

    console.log('[✔] Cache cleaned successfully.');

    await checkAndInstallModules([
      'follow-redirects',
      'jimp@1.6.0',
      'qrcode-reader',
      'wa-sticker-formatter',
      'api-autoresbot@1.0.6',
      'extract-zip',
    ]);

    try {
      const { applyUpdateIfExists } = await import('./plugins/OWNER/update.js');
      await applyUpdateIfExists();
    } catch (error) {
      console.log('Error Apply Update');
    }

    const { initDatabase } = await import('./lib/database.js');
    initDatabase();
    console.log('[✔] SQLite database ready.');

    try {
      const { sinkronkanZapo } = await import('./lib/zapoUpdater.js');
      await sinkronkanZapo({ autoUpdate: AUTO_UPDATE_ZAPO });
    } catch (error) {
      warning('Zapo', `Auto-update dilewati: ${error?.message || error}`);
   }

  await import('./lib/freeApiBridge.js');

  const { start_app } = await import('./lib/startup.js');
  await start_app();

    try {
      const { pantauVerifikasiZapo } = await import('./lib/zapoUpdater.js');
      pantauVerifikasiZapo();
    } catch {}

    if (config.dashboard?.enabled) {
      import('./dashboard/index.js')
        .then(({ startDashboard }) => startDashboard())
        .catch((err) => warning('Dashboard', `Tidak dijalankan: ${err.message}`));
    }
  } catch (err) {
    console.error('Error dalam proses start_app:', err.message);
    logError(err, { plugin: 'process', command: 'start_app' });
    await reportCrash('inactive');
    process.exit(1);
  }

  const gracefulShutdown = async (signal) => {
    console.log(`[⚠] ${signal} received. Closing database...`);
    try {
      const { closeDatabase } = await import('./lib/database.js');
      closeDatabase();
    } catch (e) {}
    healthServer.close();
    process.exit(0);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}