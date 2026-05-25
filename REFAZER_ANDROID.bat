@echo off
echo ==========================================
echo    RELIMPANDO E REFAZENDO PROJETO ANDROID
echo ==========================================
echo.
echo 1. Removendo projeto antigo...
if exist android rd /s /q android
echo.
echo 2. Atualizando arquivos Web...
call npm run build
echo.
echo 3. Criando novo projeto Android...
call npx cap add android
echo.
echo 4. Aplicando correção de acentos (Área de Trabalho)...
echo android.overridePathCheck=true>> android\gradle.properties
echo.
echo 5. Sincronizando...
call npx cap sync
echo.
echo ==========================================
echo    PRONTO! Abra o Android Studio e gere o APK novamente.
echo    Lembre-se de DESINSTALAR a versao antiga do celular antes.
echo ==========================================
pause
