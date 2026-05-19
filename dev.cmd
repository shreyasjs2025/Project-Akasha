@echo off
set "ROOT=%~dp0"
set "NODE_ROOT=%ROOT%.tools\node"
set "PATH=%NODE_ROOT%;%PATH%"
cd /d "%ROOT%Project Akasha"
npm run dev
