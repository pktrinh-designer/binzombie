const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const MAX_ROOM_PLAYERS = 12;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/health') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(
      JSON.stringify({
        ok: true,
        game: 'BINZOMBIE',
        maxPlayers: MAX_ROOM_PLAYERS,
        rooms: rooms.size,
        uptime: Math.floor(process.uptime()),
      })
    );
    return;
  }

  if (urlPath === '/api/rooms') {
    const activeRooms = Array.from(rooms.values()).map((r) => {
      const host = r.clients.get(r.hostId);
      return {
        roomCode: r.code,
        players: r.clients.size,
        maxPlayers: MAX_ROOM_PLAYERS,
        hostName: host ? host.name : 'Host',
      };
    });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(JSON.stringify({ maxPlayers: MAX_ROOM_PLAYERS, rooms: activeRooms }));
    return;
  }

  let safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  if (safePath === '/' || safePath === '\\') {
    safePath = '/index.html';
  }

  const filePath = path.join(ROOT, safePath);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain' });
      res.end(err.code === 'ENOENT' ? 'Not Found' : 'Internal Server Error');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

// --- Lightweight RFC 6455 WebSocket Room Relay (zero dependencies) ---
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const rooms = new Map(); // roomCode -> { hostId, clients: Map<clientId, client> }
const wsClients = new Set();
let nextClientSeq = 1;

function encodeWsFrame(text, opcode = 0x1) {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(len, 6);
  }
  return Buffer.concat([header, payload]);
}

function sendJson(client, obj) {
  if (!client || !client.socket || client.socket.destroyed) return;
  try {
    client.socket.write(encodeWsFrame(JSON.stringify(obj)));
  } catch {
    // ignore broken pipe
  }
}

const ADMIN_CODE = 'BINADMIN2026';

function broadcastRoomList(room) {
  const members = Array.from(room.clients.values()).map((c) => ({
    id: c.id,
    name: c.name,
    characterId: c.characterId || 'bamin',
    isHost: c.id === room.hostId,
    isAdmin: !!c.isAdmin,
  }));
  for (const c of room.clients.values()) {
    sendJson(c, { type: 'room_update', roomCode: room.code, hostId: room.hostId, maxPlayers: MAX_ROOM_PLAYERS, members });
  }
}

function removeClient(client) {
  wsClients.delete(client);
  if (!client.roomCode) return;
  const room = rooms.get(client.roomCode);
  client.roomCode = null;
  if (!room) return;
  room.clients.delete(client.id);
  if (room.clients.size === 0) {
    rooms.delete(room.code);
    return;
  }
  if (room.hostId === client.id) {
    // Promote next client or notify room closed
    const nextHost = room.clients.values().next().value;
    room.hostId = nextHost.id;
    for (const c of room.clients.values()) {
      sendJson(c, { type: 'host_changed', newHostId: room.hostId });
    }
  }
  for (const c of room.clients.values()) {
    sendJson(c, { type: 'player_left', id: client.id });
  }
  broadcastRoomList(room);
}

function handleWsMessage(client, rawText) {
  let msg;
  try {
    msg = JSON.parse(rawText);
  } catch {
    return;
  }

  if (msg.type === 'ping') {
    sendJson(client, { type: 'pong' });
    return;
  }

  if (msg.type === 'create_room') {
    removeClient(client);
    wsClients.add(client);
    const code = (msg.roomCode || Math.random().toString(36).slice(2, 6)).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'ZOMB';
    if (rooms.has(code)) {
      sendJson(client, { type: 'error', message: `Phòng ${code} đã tồn tại, hãy thử mã khác hoặc bấm Vào Phòng.` });
      return;
    }
    client.name = String(msg.name || 'Chiến Binh 1').slice(0, 16);
    client.characterId = String(msg.characterId || 'bamin').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
    client.isAdmin = String(msg.adminCode || '').trim() === ADMIN_CODE;
    client.roomCode = code;
    const room = { code, hostId: client.id, clients: new Map([[client.id, client]]) };
    rooms.set(code, room);
    sendJson(client, { type: 'joined', clientId: client.id, roomCode: code, isHost: true, isAdmin: client.isAdmin, characterId: client.characterId, maxPlayers: MAX_ROOM_PLAYERS });
    broadcastRoomList(room);
    return;
  }

  if (msg.type === 'join_room') {
    removeClient(client);
    wsClients.add(client);
    const code = String(msg.roomCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    const room = rooms.get(code);
    if (!room) {
      sendJson(client, { type: 'error', message: `Không tìm thấy phòng "${code}".` });
      return;
    }
    if (room.clients.size >= MAX_ROOM_PLAYERS) {
      sendJson(client, { type: 'error', message: `Phòng ${code} đã đầy (tối đa ${MAX_ROOM_PLAYERS} người).` });
      return;
    }
    client.name = String(msg.name || `Chiến Binh ${room.clients.size + 1}`).slice(0, 16);
    client.characterId = String(msg.characterId || 'bamin').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
    client.isAdmin = String(msg.adminCode || '').trim() === ADMIN_CODE;
    client.roomCode = code;
    room.clients.set(client.id, client);
    sendJson(client, { type: 'joined', clientId: client.id, roomCode: code, isHost: false, isAdmin: client.isAdmin, characterId: client.characterId, maxPlayers: MAX_ROOM_PLAYERS });
    broadcastRoomList(room);
    // Notify host so if game is already running, host spawns teammate immediately
    const host = room.clients.get(room.hostId);
    if (host) {
      sendJson(host, { type: 'player_joined', id: client.id, name: client.name, characterId: client.characterId, isAdmin: client.isAdmin });
    }
    return;
  }

  const room = client.roomCode ? rooms.get(client.roomCode) : null;
  if (!room) return;

  if (msg.type === 'start_coop' && client.id === room.hostId) {
    for (const c of room.clients.values()) {
      sendJson(c, {
        type: 'coop_started',
        members: Array.from(room.clients.values()).map((m) => ({
          id: m.id,
          name: m.name,
          characterId: m.characterId || 'bamin',
          isHost: m.id === room.hostId,
          isAdmin: !!m.isAdmin,
        })),
      });
    }
    return;
  }

  // Relay client input/action directly to Host
  if ((msg.type === 'input' || msg.type === 'action') && client.id !== room.hostId) {
    const host = room.clients.get(room.hostId);
    if (host) {
      msg.from = client.id;
      sendJson(host, msg);
    }
    return;
  }

  // Relay Host world state / events / private UI to Clients
  if (client.id === room.hostId) {
    if (msg.to) {
      const target = room.clients.get(msg.to);
      if (target) sendJson(target, msg);
    } else {
      for (const c of room.clients.values()) {
        if (c.id !== room.hostId) sendJson(c, msg);
      }
    }
  }
}

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) {
    socket.destroy();
    return;
  }
  const acceptKey = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write(
    [
      'HTTP/1.1 101 Switching Protocols',
      'Upgrade: websocket',
      'Connection: Upgrade',
      `Sec-WebSocket-Accept: ${acceptKey}`,
      '',
      '',
    ].join('\r\n')
  );

  const client = {
    id: `p${nextClientSeq++}`,
    name: 'Player',
    roomCode: null,
    isAlive: true,
    socket,
    buffer: Buffer.alloc(0),
  };
  wsClients.add(client);

  socket.on('data', (chunk) => {
    client.isAlive = true;
    client.buffer = Buffer.concat([client.buffer, chunk]);
    while (client.buffer.length >= 2) {
      const b0 = client.buffer[0];
      const b1 = client.buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (client.buffer.length < 4) return;
        payloadLen = client.buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (client.buffer.length < 10) return;
        payloadLen = client.buffer.readUInt32BE(6);
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (client.buffer.length < offset + maskLen + payloadLen) return;

      const maskKey = masked ? client.buffer.subarray(offset, offset + 4) : null;
      offset += maskLen;
      const payload = Buffer.from(client.buffer.subarray(offset, offset + payloadLen));
      client.buffer = client.buffer.subarray(offset + payloadLen);

      if (masked && maskKey) {
        for (let i = 0; i < payload.length; i++) {
          payload[i] ^= maskKey[i % 4];
        }
      }

      if (opcode === 0x8) {
        socket.end();
        removeClient(client);
        return;
      }
      if (opcode === 0x9) {
        socket.write(encodeWsFrame(payload.toString('utf8'), 0xA));
        continue;
      }
      if (opcode === 0xA) {
        client.isAlive = true;
        continue;
      }
      if (opcode === 0x1) {
        handleWsMessage(client, payload.toString('utf8'));
      }
    }
  });

  socket.on('close', () => removeClient(client));
  socket.on('error', () => removeClient(client));
});

// Keepalive ping for reverse proxies (Nginx, Caddy, Cloudflare, Render, Railway)
setInterval(() => {
  for (const c of wsClients) {
    if (!c.socket || c.socket.destroyed) {
      removeClient(c);
      continue;
    }
    if (!c.isAlive) {
      c.socket.destroy();
      removeClient(c);
      continue;
    }
    c.isAlive = false;
    try {
      c.socket.write(encodeWsFrame('keepalive', 0x9));
    } catch {
      removeClient(c);
    }
  }
}, 25000).unref();

const currentPort = Number(PORT);

function startListening(port) {
  const onError = (err) => {
    if (!process.env.PORT && err.code === 'EADDRINUSE') {
      startListening(port + 1);
    } else {
      throw err;
    }
  };
  server.once('error', onError);

  server.listen(port, HOST, () => {
    server.removeListener('error', onError);
    console.log(`BINZOMBIE server running at http://localhost:${port}`);
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name] || []) {
        if (net.family === 'IPv4' && !net.internal) {
          console.log(`LAN/VPN URL (${name}): http://${net.address}:${port}`);
        }
      }
    }
  });
}

startListening(currentPort);
