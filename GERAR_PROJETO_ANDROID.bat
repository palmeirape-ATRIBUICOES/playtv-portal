@echo off
echo ==========================================
echo    PREPARANDO PROJETO ANDROID VIVAPLAY
echo ==========================================
echo.
echo 1. Instalando Capacitor...
call npm install @capacitor/core @capacitor/cli @capacitor/android
echo.
echo 2. Inicializando configuracao...
call npx cap init "VivaPlay" "com.vivaplay.app" --web-dir dist
echo.
echo 3. Adicionando plataforma Android...
call npx cap add android
echo.
echo 4. Sincronizando arquivos...
call npm run build
call npx cap copy
echo.
echo ==========================================
echo    PROJETO PRONTO!
echo.
echo    Para gerar o APK:
echo    1. Abra a pasta 'android' no Android Studio
echo    2. Va em Build -> Build Bundle(s) / APK(s) -> Build APK(s)
echo ==========================================
pause
