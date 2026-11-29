:; exit 1 #
@echo off
rem Octopad: the Windows entry of the Octopad server's headersHelper, the helper's first command
rem in .mcp.json. Claude Code runs that helper through cmd.exe on Windows, which runs this file
rem and stops there, so it never looks for the second command's /bin/sh, a path cmd.exe would
rem take from the root of the current drive. On macOS and Linux this file is not executable and
rem the shell runs that second command; a shell that runs this file anyway stops at its first
rem line, which cmd.exe reads as a label. This file runs claude-session.ps1 with Windows
rem PowerShell, which prints the header JSON or {}, and prints {} itself when PowerShell fails
rem (blocked by policy, missing). Always exits 0.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0claude-session.ps1" header 2>nul || echo {}
exit /b 0
