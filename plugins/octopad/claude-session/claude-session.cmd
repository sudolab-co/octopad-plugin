:; exit 1 #
@echo off
rem Octopad: the Windows entry of the Octopad server's headersHelper, the helper's first command
rem in .mcp.json. Claude Code runs that helper through cmd.exe on Windows, which runs this file;
rem it exits 0, so cmd.exe skips the second command, the one for macOS and Linux. That command
rem begins with a cd whose options cmd.exe rejects, so even when this file cannot run, cmd.exe
rem looks for no program there: not the /bin/sh after it, a path cmd.exe would take from the root
rem of the current drive, nor any other. On macOS and Linux this file is not executable and the
rem shell runs that second command; a shell that runs this file anyway stops at its first line,
rem which cmd.exe reads as a label. This file runs claude-session.ps1 with Windows
rem PowerShell, which prints the header JSON or {}, and prints {} itself when PowerShell fails
rem (blocked by policy, missing). Always exits 0.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0claude-session.ps1" header 2>nul || echo {}
exit /b 0
