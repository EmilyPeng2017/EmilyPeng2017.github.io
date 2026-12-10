@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Looking for new or edited posts...
node tools\publish.mjs %*
if errorlevel 1 (
  echo.
  echo Something went wrong. Nothing was committed or pushed.
  pause
  exit /b 1
)
echo.
git status --short
echo.
set "ok="
set /p ok=Commit and push these changes now? [y/N] 
if /i not "%ok%"=="y" (
  echo Not pushed. Run publish.bat again when you are ready.
  pause
  exit /b 0
)
git add -A
git commit -m "Publish blog update"
git push
echo.
echo Done. GitHub usually updates the site within a minute or two.
pause
