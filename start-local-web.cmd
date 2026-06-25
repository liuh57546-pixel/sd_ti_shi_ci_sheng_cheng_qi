@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Starting AI Short Drama Prompt Factory in local web mode...
echo.
echo This mode runs completely on this computer and opens http://127.0.0.1:1420
echo Keep this window open while using the tool.
echo.
start "" "http://127.0.0.1:1420"
npm.cmd run dev -- --host 127.0.0.1 --port 1420
pause
