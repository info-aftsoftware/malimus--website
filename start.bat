@echo off
title Ar-Ge & Teknokent Mali Müşavirlik — Dev Server
color 1F

echo.
echo  ============================================================
echo   Ar-Ge ^& Teknokent Mali Müşavirlik
echo   Geliştirme Sunucusu Başlatılıyor...
echo  ============================================================
echo.

:: Proje klasörüne geç
cd /d "%~dp0"

:: pnpm var mı kontrol et
where pnpm >nul 2>&1
if %errorlevel% neq 0 (
    color 4F
    echo  [HATA] pnpm bulunamadi!
    echo  Lutfen once su komutu calistirin:
    echo.
    echo     npm install -g pnpm
    echo.
    pause
    exit /b 1
)

:: node_modules yüklü mü kontrol et
if not exist "node_modules\" (
    echo  [BILGI] Bagimliliklar yukleniyor (ilk calistirmada bir kere yapilir)...
    echo.
    pnpm install
    if %errorlevel% neq 0 (
        color 4F
        echo.
        echo  [HATA] Bagimliliklar yuklenemedi!
        pause
        exit /b 1
    )
    echo.
)

:: 3000 portunu kullanan process varsa öldür
echo  [BILGI] Port 3000 kontrol ediliyor...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3000 "') do (
    if not "%%a"=="0" (
        echo  [BILGI] Port 3000 temizleniyor (PID: %%a)...
        taskkill /PID %%a /F >nul 2>&1
    )
)

echo.
echo  ============================================================
echo   Sunucu baslatiliyor: http://localhost:3000
echo   Durdurmak icin bu pencereyi kapatin veya Ctrl+C basiniz.
echo  ============================================================
echo.

:: Tarayıcıyı 3 saniye sonra aç
start "" /B cmd /C "timeout /t 3 >nul && start http://localhost:3000"

:: Dev server'ı başlat
pnpm dev

pause
