export class NetClient {
  constructor() {
    this.ws = null;
    this.connected = false;
    this.mode = 'solo'; // 'solo' | 'host' | 'client'
    this.clientId = null;
    this.roomCode = null;
    this.maxPlayers = 12;
    this.members = [];
    this.handlers = {};
    this._pingTimer = null;
  }

  on(event, fn) {
    this.handlers[event] = fn;
  }

  emitLocal(event, data) {
    if (this.handlers[event]) this.handlers[event](data);
  }

  getSocketUrl() {
    const params = new URLSearchParams(window.location.search);
    const customServer = params.get('server');
    if (customServer && /^wss?:\/\//i.test(customServer)) {
      return customServer;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}`;
  }

  stopHeartbeat() {
    if (this._pingTimer) {
      clearInterval(this._pingTimer);
      this._pingTimer = null;
    }
  }

  connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const url = this.getSocketUrl();
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.onopen = () => {
        this.connected = true;
        this.stopHeartbeat();
        this._pingTimer = setInterval(() => {
          this.send({ type: 'ping' });
        }, 25000);
        resolve();
      };

      ws.onerror = () => {
        this.connected = false;
        this.stopHeartbeat();
        reject(new Error('Không thể kết nối tới server WebSocket.'));
      };

      ws.onclose = () => {
        this.connected = false;
        this.stopHeartbeat();
        this.emitLocal('disconnected');
      };

      ws.onmessage = (ev) => {
        let msg;
        try {
          msg = JSON.parse(ev.data);
        } catch {
          return;
        }
        if (msg.type === 'pong') return;
        if (msg.type === 'joined') {
          this.clientId = msg.clientId;
          this.roomCode = msg.roomCode;
          this.maxPlayers = msg.maxPlayers || 12;
          this.mode = msg.isHost ? 'host' : 'client';
        } else if (msg.type === 'room_update') {
          this.members = msg.members || [];
          if (msg.maxPlayers) this.maxPlayers = msg.maxPlayers;
        } else if (msg.type === 'host_changed') {
          if (msg.newHostId === this.clientId) {
            this.mode = 'host';
          }
        }
        this.emitLocal(msg.type, msg);
      };
    });
  }

  send(obj) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify(obj));
  }

  disconnectToSolo() {
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.mode = 'solo';
    this.clientId = null;
    this.roomCode = null;
    this.members = [];
  }
}
