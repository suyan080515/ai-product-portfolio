@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul || (echo Please install Node.js 18 or newer. & pause & exit /b 1)
powershell.exe -NoProfile -Command "$url='http://127.0.0.1:4380/'; function Test-PortfolioSite {try {return (Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2).Content.Contains('portfolio-home')} catch { return $false }}; if(-not (Test-PortfolioSite)){Start-Process -FilePath 'node.exe' -ArgumentList 'serve.mjs' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden; for($i=0;$i -lt 20;$i++){Start-Sleep -Milliseconds 250; if(Test-PortfolioSite){break}}}; if(Test-PortfolioSite){Start-Process $url}else{exit 1}"
if errorlevel 1 (echo Cannot start preview. Check port 4380. & pause)
