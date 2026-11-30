const http = require('http');
const fs = require('fs');
const path = require('path');

function getQuickTunnelUrl() {
  return new Promise((resolve) => {
    const req = http.get('http://127.0.0.1:20241/quicktunnel', { timeout: 2000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.hostname) {
            resolve(`https://${json.hostname}`);
            return;
          }
        } catch (e) {}
        resolve(null);
      });
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => { req.destroy(); resolve(null); });
  });
}

async function main() {
  console.log('🔍 Checking running cloudflared tunnel...');
  const tunnelUrl = await getQuickTunnelUrl();

  const envPath = path.resolve(__dirname, '../.env');
  const targetUrl = tunnelUrl || 'http://192.168.1.88:5000';

  const envContent = `EXPO_PUBLIC_API_URL=${targetUrl}\nEXPO_PUBLIC_AI_API_URL=${targetUrl}\n`;
  fs.writeFileSync(envPath, envContent, 'utf8');

  console.log(`✅ Updated mobile/.env with: ${targetUrl}`);
}

main();
