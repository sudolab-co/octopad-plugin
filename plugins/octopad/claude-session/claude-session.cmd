:; exit 1 #
@echo off
setlocal EnableExtensions DisableDelayedExpansion
rem Octopad: the Windows entry of the Octopad server's headersHelper, the helper's first command
rem in .mcp.json. Claude Code runs that helper through cmd.exe on Windows, which runs this file;
rem it exits 0, so cmd.exe skips the second command, the one for macOS and Linux. That command
rem begins with set -f, which cmd.exe fails on whether command extensions are on or off, so even
rem when this file cannot run, cmd.exe looks for no program there: not the /bin/sh after it, a
rem path cmd.exe would take from the root of the current drive, nor any other. On macOS and Linux
rem this file is not executable and the shell runs that second command; a shell that runs this
rem file anyway stops at its first line, which cmd.exe reads as a label. The setlocal line keeps
rem this file's output the same whatever cmd.exe's settings (extensions off, delayed expansion on).
rem This file runs claude-session.ps1 with Windows PowerShell, which prints the header JSON or {},
rem and prints {} itself when PowerShell fails (blocked by policy, missing). Always exits 0.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "%~dp0claude-session.ps1" header 2>nul || echo {}
exit /b 0
