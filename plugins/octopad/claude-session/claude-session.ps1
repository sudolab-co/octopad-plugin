# Octopad: the Windows side of claude-session.sh, which lets the Octopad server recognize a
# Claude Code conversation that resumes in a new process. Claude Code only; run by Windows
# PowerShell 5.1, which every Windows 10 and 11 carries, as `powershell.exe -File <this file> <mode> [<from>]`.
#
#   hook    Run by claude-session.sh under Git Bash, MSYS or Cygwin, where Claude Code runs the
#           SessionStart hook. Reads on stdin the digest that script made of the session id, and
#           records it for the claude process that runs the hook. Prints nothing.
#   header  Run by claude-session.cmd, the headersHelper's Windows entry: Claude Code runs the
#           helper through cmd.exe. Prints the recorded digest of the claude process that runs
#           it as {"x-octopad-claude-session": ...}, or {} when there is none.
#   <from>  Given by claude-session.sh only: the Windows process id of the outermost MSYS shell that
#           runs it. An MSYS exec ends the Windows process it replaces, so Windows cannot follow that
#           script's own parents; the walk to the claude process starts from that shell instead.
#
# Records: <the user's temp folder>\octopad-claude-<user SID>\<pid>.json, one per claude process,
# holding {"pid","start","value"}, and beside it <pid>.void while the hook replaces that record or
# after it could not, which the helper then never sends. The folder's access list is protected and
# grants only this user; the folder is refused when it is a reparse point (a symlink or junction),
# someone else's, or grants anyone else. This script never sees the raw session id. Any failure means no record and no header;
# both modes always exit 0 with empty stderr, so they can never block or break the Octopad connection.

param([string]$Mode, [string]$From)

# This script's own run time, which the clock cannot move.
$Clock = [Diagnostics.Stopwatch]::StartNew()
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

# The programs Claude Code, Git Bash and cmd.exe put between the claude process and this script.
$Shells = @('sh.exe', 'bash.exe', 'dash.exe', 'zsh.exe', 'cmd.exe', 'powershell.exe', 'pwsh.exe')
# cmd.exe, or Git Bash's launcher and the shells above the walk's start: at most 8.
$MaxShellHops = 8
# The helper waits for the hook, which Claude Code may run after it and which takes one to two
# seconds on an idle machine (Git Bash, then this script). It polls every 50 ms until 5 s after
# PowerShell started, half of Claude Code's 10 s limit on the helper however slow the machine:
# on an idle one that leaves about 4 s to wait.
$HeaderBudget = [TimeSpan]::FromSeconds(5)
# A helper reading the record holds it open for a moment; replacing it then fails and is retried,
# as is removing the void beside it.
$ReplaceTries = 20
$Ttl = [TimeSpan]::FromDays(7)

$Me = [Security.Principal.WindowsIdentity]::GetCurrent().User
$Dir = Join-Path ([IO.Path]::GetTempPath()) ('octopad-claude-' + $Me.Value)

function Get-Proc([uint32]$Id) {
  $p = [wmi]"Win32_Process.Handle='$Id'"
  $start = [Management.ManagementDateTimeConverter]::ToDateTime($p.CreationDate).ToUniversalTime().Ticks
  @{ Id = [uint32]$p.ProcessId; Parent = [uint32]$p.ParentProcessId; Name = ([string]$p.Name).ToLowerInvariant(); Start = $start }
}

# The claude process that runs this script: the first ancestor that is not a shell, with its start
# time, so a record of an earlier process that had the same PID never matches. Never CLAUDE_PID or
# another inherited variable: a process started from a session's shell inherits those.
function Get-Owner {
  if ($From) {
    if ($From -notmatch '^[0-9]{1,10}$') { return $null }
    $child = Get-Proc ([uint32]$From)
    if ($Shells -notcontains $child.Name) { return $null }
  } else {
    $child = Get-Proc $PID
  }
  for ($hops = 0; $hops -le $MaxShellHops; $hops++) {
    if ($child.Parent -le 4) { return $null }
    $parent = Get-Proc $child.Parent
    # A parent younger than its child holds a reused PID: the real parent is gone.
    if ($parent.Start -gt $child.Start) { return $null }
    if ($Shells -notcontains $parent.Name) { return $parent }
    $child = $parent
  }
  return $null
}

# The records folder is used only when it is a real directory owned by this user whose protected
# access list grants no one else.
function Test-PrivateDir {
  $item = Get-Item -LiteralPath $Dir -Force -ErrorAction SilentlyContinue
  if ($null -eq $item -or -not $item.PSIsContainer) { return $false }
  if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { return $false }
  $acl = $item.GetAccessControl()
  if ($acl.GetOwner([Security.Principal.SecurityIdentifier]).Value -ne $Me.Value) { return $false }
  if (-not $acl.AreAccessRulesProtected) { return $false }
  foreach ($rule in $acl.GetAccessRules($true, $true, [Security.Principal.SecurityIdentifier])) {
    if ($rule.AccessControlType -eq 'Allow' -and $rule.IdentityReference.Value -ne $Me.Value) { return $false }
  }
  return $true
}

function New-PrivateDir {
  if (Get-Item -LiteralPath $Dir -Force -ErrorAction SilentlyContinue) { return }
  $security = New-Object Security.AccessControl.DirectorySecurity
  $security.SetOwner($Me)
  $security.SetAccessRuleProtection($true, $false)
  $inherit = [Security.AccessControl.InheritanceFlags]'ContainerInherit, ObjectInherit'
  $rule = New-Object Security.AccessControl.FileSystemAccessRule($Me, 'FullControl', $inherit, 'None', 'Allow')
  $security.AddAccessRule($rule)
  [void][IO.Directory]::CreateDirectory($Dir, $security)
}

function Test-Hex64([string]$Value) { $Value -cmatch '^[0-9a-f]{64}$' }

function Invoke-Hook {
  $value = [Console]::In.ReadLine()
  if (-not (Test-Hex64 $value)) { return }
  $owner = Get-Owner
  if ($null -eq $owner) { return }
  New-PrivateDir
  if (-not (Test-PrivateDir)) { return }
  $cut = [DateTime]::UtcNow - $Ttl
  Get-ChildItem -LiteralPath $Dir -Force -File | Where-Object { $_.LastWriteTimeUtc -lt $cut -and $_.Extension -ne '.void' } |
    Remove-Item -Force -ErrorAction SilentlyContinue
  # A void goes only once the record it voids is gone: a record held open outlives its removal.
  Get-ChildItem -LiteralPath $Dir -Force -File -Filter '*.void' |
    Where-Object { $_.LastWriteTimeUtc -lt $cut -and -not (Test-Path -LiteralPath ([IO.Path]::ChangeExtension($_.FullName, '.json'))) } |
    Remove-Item -Force -ErrorAction SilentlyContinue
  $tmp = Join-Path $Dir ('.' + $owner.Id + '.' + $PID + '.tmp')
  $file = Join-Path $Dir ([string]$owner.Id + '.json')
  $void = Join-Path $Dir ([string]$owner.Id + '.void')
  # The same claude process may hold an earlier conversation's record (after /clear): void it
  # first, so it is never sent for this one, even when this hook stops midway. A handle that keeps
  # the record from being replaced or deleted cannot keep a new file from being written beside it.
  try { [IO.File]::WriteAllText($void, '') } catch { }
  try {
    [IO.File]::WriteAllText($tmp, '{"pid":' + $owner.Id + ',"start":"' + $owner.Start + '","value":"' + $value + '"}' + "`n")
    for ($try = 1; ; $try++) {
      try {
        if ([IO.File]::Exists($file)) { [IO.File]::Replace($tmp, $file, [NullString]::Value) } else { [IO.File]::Move($tmp, $file) }
        break
      } catch [IO.IOException], [UnauthorizedAccessException] {
        if ($try -ge $ReplaceTries) { throw }
        Start-Sleep -Milliseconds 25
      }
    }
  } catch {
    # The record stays void; remove it too where nothing holds it.
    try { [IO.File]::WriteAllText($void, '') } catch { }
    try { [IO.File]::Delete($file) } catch { }
    throw
  } finally {
    if ([IO.File]::Exists($tmp)) { [IO.File]::Delete($tmp) }
  }
  # Retried like the replace. Should it still fail, the new record stays void until the next hook:
  # no header, never a wrong one.
  for ($try = 1; [IO.File]::Exists($void); $try++) {
    try { [IO.File]::Delete($void) } catch [IO.IOException], [UnauthorizedAccessException] {
      if ($try -ge $ReplaceTries) { return }
      Start-Sleep -Milliseconds 25
    }
  }
}

# Reads a record while letting the hook replace or remove it.
function Read-Shared([string]$Path) {
  $stream = New-Object IO.FileStream($Path, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]'ReadWrite, Delete')
  try { (New-Object IO.StreamReader($stream)).ReadToEnd() } finally { $stream.Dispose() }
}

# Returns the header JSON or nothing. Waits for the hook only when the folder holds a record from
# the last 7 days, so a machine whose hooks never run pays no wait.
function Invoke-Header {
  if (-not (Test-PrivateDir)) { return }
  $cut = [DateTime]::UtcNow - $Ttl
  $recent = Get-ChildItem -LiteralPath $Dir -Force -File -Filter '*.json' |
    Where-Object { $_.LastWriteTimeUtc -gt $cut } | Select-Object -First 1
  if ($null -eq $recent) { return }
  $owner = Get-Owner
  if ($null -eq $owner) { return }
  $file = Join-Path $Dir ([string]$owner.Id + '.json')
  $void = Join-Path $Dir ([string]$owner.Id + '.void')
  $want = '{"pid":' + $owner.Id + ',"start":"' + $owner.Start + '","value":"'
  # The time since PowerShell started, in UTC so a daylight saving change cannot move it, and
  # never less than this script's own run time, should the clock be set back.
  $spent = [DateTime]::UtcNow - [Diagnostics.Process]::GetCurrentProcess().StartTime.ToUniversalTime()
  if ($spent -lt $Clock.Elapsed) { $spent = $Clock.Elapsed }
  $deadline = $Clock.Elapsed + $HeaderBudget - $spent
  while ($true) {
    $item = Get-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue
    if ($item -and -not $item.PSIsContainer -and -not ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -and
        -not (Test-Path -LiteralPath $void)) {
      # The hook may be replacing the record at this very moment: then poll again.
      $record = ''
      try { $record = (Read-Shared $file).TrimEnd("`r", "`n") } catch { }
      if ($record.StartsWith($want, [StringComparison]::Ordinal) -and $record.EndsWith('"}', [StringComparison]::Ordinal)) {
        $value = $record.Substring($want.Length, $record.Length - $want.Length - 2)
        if (Test-Hex64 $value) {
          try { $item.LastWriteTimeUtc = [DateTime]::UtcNow } catch { }
          return '{"x-octopad-claude-session":"' + $value + '"}'
        }
      }
    }
    if ($Clock.Elapsed -ge $deadline) { return }
    Start-Sleep -Milliseconds 50
  }
}

$out = $null
try {
  if ($Mode -eq 'hook') { $null = Invoke-Hook }
  elseif ($Mode -eq 'header') { $out = Invoke-Header }
} catch { $out = $null }
if ($Mode -eq 'header') {
  if (-not $out) { $out = '{}' }
  [Console]::Out.Write($out + "`n")
}
exit 0
