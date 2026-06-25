@echo off
setlocal
chcp 65001 >nul

set "ROOT=%~dp0"
set "TARGET=C:\Users\11037\Desktop\AIShortDramaPromptFactory-Fixed22"
set "APP=%TARGET%\resources\app"

echo Building latest frontend...
cd /d "%ROOT%"
call npm.cmd run build
if errorlevel 1 (
  echo Build failed.
  pause
  exit /b 1
)

if not exist "%TARGET%\AI短剧分镜提示词工厂.exe" (
  echo Target EXE not found:
  echo %TARGET%\AI短剧分镜提示词工厂.exe
  pause
  exit /b 1
)

if not exist "%APP%" (
  echo Target app folder not found:
  echo %APP%
  pause
  exit /b 1
)

set "BACKUP=%TARGET%\resources\app-backup-%date:~0,4%%date:~5,2%%date:~8,2%-%time:~0,2%%time:~3,2%%time:~6,2%"
set "BACKUP=%BACKUP: =0%"

echo Backing up current app resources...
xcopy "%APP%" "%BACKUP%\" /E /I /Y >nul

echo Updating Fixed22 app resources without replacing the trusted EXE...
if exist "%APP%\dist" rmdir /S /Q "%APP%\dist"
if exist "%APP%\electron" rmdir /S /Q "%APP%\electron"
xcopy "%ROOT%dist" "%APP%\dist\" /E /I /Y >nul
xcopy "%ROOT%electron" "%APP%\electron\" /E /I /Y >nul

> "%APP%\package.json" (
  echo {
  echo   "name": "ai-short-drama-prompt-factory",
  echo   "version": "0.1.0",
  echo   "main": "electron/main.cjs"
  echo }
)

echo.
echo Done. Open this EXE:
echo %TARGET%\AI短剧分镜提示词工厂.exe
echo.
echo Backup:
echo %BACKUP%
pause
