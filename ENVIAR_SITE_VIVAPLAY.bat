@echo off
echo ==========================================
echo    ENVIANDO VIVAPLAY PARA O SERVIDOR
echo ==========================================
cd /d "c:\Users\thiag\OneDrive\Área de Trabalho\sistema gestao"
echo.
echo 1. Preparando arquivos...
call npm run build
echo.
echo 2. Enviando para o Firebase...
call npx firebase deploy --only hosting
echo.
echo ==========================================
echo    PROCESSO CONCLUIDO!
echo ==========================================
pause
