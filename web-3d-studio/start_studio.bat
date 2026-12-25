@echo off
cd /d "%~dp0"
start "" http://127.0.0.1:3456/web-3d-studio/
node server.mjs
