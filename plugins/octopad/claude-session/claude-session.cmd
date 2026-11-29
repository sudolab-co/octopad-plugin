@echo off
rem Octopad: the Windows entry of the Octopad server's headersHelper. Claude Code runs that helper
rem through cmd.exe on Windows, where /bin/sh is missing, so .mcp.json falls back to this file.
rem It runs claude-session.ps1 with Windows PowerShell, which prints the header JSON or {}, and
rem prints {} itself when PowerShell fails (blocked by policy, missing). Always exits 0.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0claude-session.ps1" header 2>nul || echo {}
exit /b 0
