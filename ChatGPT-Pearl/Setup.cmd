@echo off
setlocal
cd /d "%~dp0"
if /i "%~1"=="--prepare-only" goto compile
if exist "%~dp0ChatGPT Pearl.exe" if exist "%~dp0ChatGPT Pearl.lnk" goto openapp
:compile
set "CSC=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" (
  echo .NET Framework 4.x x64 compiler not found.
  pause
  exit /b 1
)
"%CSC%" /nologo /target:exe /platform:x64 /codepage:65001 /main:CrystalIconSource /out:"ReadChatIcon.exe" /reference:System.dll /reference:System.Drawing.dll /reference:System.Windows.Forms.dll Crystal.cs IconSource.cs > IconBuild.log 2>&1
if errorlevel 1 (
 type IconBuild.log
 pause
 exit /b 1
)
"%~dp0ReadChatIcon.exe"
if errorlevel 1 (
 echo Could not read the installed ChatGPT icon. Previous launcher unchanged.
 pause
 exit /b 1
)
"%CSC%" /nologo /target:winexe /platform:x64 /codepage:65001 /win32icon:ChatGPT-White.ico /out:"ChatGPT Pearl.exe" /reference:System.dll /reference:System.Drawing.dll /reference:System.Windows.Forms.dll Crystal.cs > Build.log 2>&1
if errorlevel 1 (
 type Build.log
 pause
 exit /b 1
)
start "" /wait "%~dp0ChatGPT Pearl.exe" --shortcut
if errorlevel 1 (
 echo Shortcut creation failed. Check Aurora.log.
 pause
 exit /b 1
)
start "" /wait "%~dp0ChatGPT Pearl.exe" --check
if errorlevel 1 (
 echo Client, Node.js or theme file unavailable. See Aurora.log.
 pause
 exit /b 1
)
if /i "%~1"=="--prepare-only" exit /b 0
:openapp
echo Opening ChatGPT Pearl...
start "" "%~dp0ChatGPT Pearl.exe"
exit /b 0
