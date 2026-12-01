@echo off
title NEON OUTBREAK - Chia se Internet (SSH Tunnel)
echo Dang tao link cong khai HTTPS + WebSocket cho cong 3001...
echo Hay dam bao ban da mo choi-game.bat truoc!
echo Copy link https://....lhr.life ben duoi gui cho ban be:
echo.
ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:127.0.0.1:3001 nokey@localhost.run
pause
