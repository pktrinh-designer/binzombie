# HƯỚNG DẪN ĐƯA GAME **BINZOMBIE** LÊN TÊN MIỀN `binzombie.net` (SOLO & CO-OP TỐI ĐA 12 NGƯỜI)

Source code chạy bằng **Node.js thuần (không cần `npm install`)** và tự nhận diện `https://binzombie.net` -> `wss://binzombie.net` cho Co-op 1–12 người.

---

## CÁCH 1: Đưa lên Render / Railway (Chạy 24/7, không cần bật máy tính cá nhân)
1. Tạo 1 repository GitHub (Private hoặc Public) và đẩy toàn bộ thư mục `BINZOMBIE-Source` lên.
2. Đăng nhập **Render.com** -> **New + -> Web Service** -> chọn repo đó (đã có sẵn file `render.yaml`, chỉ cần **Create Web Service**).
3. Vào **Settings -> Custom Domains -> Add Custom Domain**, nhập:
   - `binzombie.net`
   - `www.binzombie.net`
4. Vào trang quản trị nơi bạn mua tên miền `binzombie.net` (Mắt Bão, PA Việt Nam, Namecheap, Cloudflare...), vào mục **Quản lý DNS** và thêm đúng bản ghi `A` / `CNAME` mà Render hiển thị (đợi 5–15 phút để SSL HTTPS tự kích hoạt).
5. Xong! Ai gõ `https://binzombie.net` đều vào chơi Solo hoặc Co-op 12 người trực tiếp.

---

## CÁCH 2: Dùng Cloudflare Tunnel chạy ngay trên máy Windows của bạn (Miễn phí, không cần thuê VPS)
*(Phù hợp nếu bạn chỉ mở game khi bạn bật máy tính)*
1. Tạo tài khoản **Cloudflare** miễn phí -> **Add a Site** -> nhập `binzombie.net` -> đổi **Nameserver** ở nơi mua tên miền sang 2 Nameserver của Cloudflare.
2. Cài `cloudflared` trên Windows (`winget install Cloudflare.cloudflared`).
3. Vào **Cloudflare Zero Trust -> Networks -> Tunnels -> Create a tunnel**:
   - Đặt tên tunnel: `binzombie`
   - Chạy lệnh kết nối token mà Cloudflare hiện trên màn hình.
   - Ở tab **Public Hostname**, thêm:
     - Domain: `binzombie.net` | Type: `HTTP` | URL: `127.0.0.1:3001`
     - (Tuỳ chọn) Subdomain: `www` | Domain: `binzombie.net` | URL: `127.0.0.1:3001`
4. Khi mở game cho mọi người vào `https://binzombie.net`, bạn chỉ cần chạy `node server.js` (hoặc mở `choi-game.bat`).

---

## CÁCH 3: Chạy trên VPS riêng (Ubuntu/Debian)
1. Trỏ DNS của `binzombie.net` và `www.binzombie.net` (`A` record) về địa chỉ **IP VPS**.
2. Copy thư mục `BINZOMBIE-Source` lên `/var/www/binzombie` rồi chạy nền:
   ```bash
   cd /var/www/binzombie
   npm install -g pm2
   PORT=3001 pm2 start server.js --name binzombie
   pm2 save
   ```
3. Bật HTTPS + WebSocket bằng 1 trong 2 cách có sẵn file cấu hình trong thư mục:
   - **Dùng Caddy (tự cấp HTTPS dễ nhất)**: copy file `Caddyfile` vào `/etc/caddy/Caddyfile` và chạy `sudo systemctl reload caddy`.
   - **Dùng Nginx**: copy `nginx-binzombie.net.conf` vào `/etc/nginx/sites-available/binzombie`, bật symlink rồi chạy `sudo certbot --nginx -d binzombie.net -d www.binzombie.net`.

---

## Thông tin nhanh trong game
- **Chế độ chơi**: Chơi Đơn (`SOLO`) hoặc `CO-OP` (1–12 người/phòng, vào giữa trận được).
- **Endpoint kiểm tra**: `https://binzombie.net/health` và `https://binzombie.net/api/rooms`
- **Code Admin duy nhất**: `BINADMIN2026`
