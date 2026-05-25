@echo off
chcp 65001 >nul
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║           VIVAPLAY - DEPLOY COMPLETO (v3.0)                 ║
echo ║   Arquitetura: APK casca + App no Firebase Hosting          ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo [1/5] Compilando projeto web...
call npm run build
if errorlevel 1 (
    echo ERRO na compilacao! Verifique o projeto.
    pause
    exit /b 1
)
echo       OK!

echo.
echo [2/5] Enviando para Firebase Hosting...
call firebase deploy --only hosting
if errorlevel 1 (
    echo ERRO no deploy Firebase!
    pause
    exit /b 1
)
echo       OK! Site publicado em: https://vivaplay-c2326.web.app

echo.
echo [3/5] Removendo projeto Android antigo...
if exist android (
    rd /s /q android
    echo       OK! Pasta removida.
) else (
    echo       Nenhum projeto antigo encontrado.
)

echo.
echo [4/5] Criando novo projeto Android (aponta para Firebase)...
call npx cap add android
if errorlevel 1 (
    echo ERRO ao criar projeto Android!
    pause
    exit /b 1
)
echo       OK!

echo.
echo [5/5] Aplicando configuracoes Android...
echo android.overridePathCheck=true>> android\gradle.properties
echo android.useAndroidX=true>> android\gradle.properties
call npx cap sync
echo       OK!

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║   TUDO PRONTO!                                              ║
echo ║                                                             ║
echo ║   PROXIMO PASSO:                                            ║
echo ║   1. Abra a pasta "android" no Android Studio               ║
echo ║   2. Aguarde o Sync do Gradle (barra de progresso)          ║
echo ║   3. Build > Build APK(s)                                   ║
echo ║   4. Desinstale a versao antiga do celular                  ║
echo ║   5. Instale o novo APK                                     ║
echo ║                                                             ║
echo ║   IMPORTANTE: O app precisa de INTERNET para funcionar!     ║
echo ║   (assim como o Vizzion)                                    ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
pause
