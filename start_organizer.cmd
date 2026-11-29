@echo off
setlocal
cd /d "%~dp0"
py -3 organizer.py
if errorlevel 1 (
  echo.
  echo Could not start Local Organizer. Install Python 3 and try again.
  pause
)
