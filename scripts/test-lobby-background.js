'use strict';
// Run after the main server is listening:
//   node scripts/test-lobby-background.js [port]
const http = require('http');
const port = Number(process.argv[2] || 3002);
http.get({host:'127.0.0.1', port, path:'/Config/LobbyBgSwitch?region=RU'}, res => {
  let body=''; res.setEncoding('utf8');
  res.on('data', c => body += c);
  res.on('end', () => {
    console.log('HTTP', res.statusCode);
    console.log(body);
    process.exit(res.statusCode === 200 ? 0 : 1);
  });
}).on('error', e => { console.error(e.message); process.exit(1); });
