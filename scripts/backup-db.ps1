param(
  [string]$Database = "advance_international_school",
  [string]$User = "root",
  [string]$Password = "",
  [string]$OutFile = "database/advance_international_school_backup.sql"
)

$ErrorActionPreference = "Stop"

# Locate mysqldump from PATH or common Windows install paths (Laragon / XAMPP / MySQL)
$mysqldump = (Get-Command mysqldump -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source)
if (-not $mysqldump) {
  $candidates = @(
    Get-ChildItem "C:\laragon\bin\mysql" -Recurse -Filter "mysqldump.exe" -ErrorAction SilentlyContinue | Select-Object -ExpandProperty FullName
    "C:\xampp\mysql\bin\mysqldump.exe"
  )
  $mysqldump = $candidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
}

if (-not $mysqldump) {
  Write-Error "mysqldump.exe not found in PATH or Laragon/XAMPP."
  exit 1
}

$outDir = Split-Path -Parent $OutFile
if ($outDir -and -not (Test-Path $outDir)) {
  New-Item -ItemType Directory -Force -Path $outDir | Out-Null
}

$argsList = @(
  "-u", $User,
  "--default-character-set=utf8mb4",
  "--single-transaction",
  "--routines",
  "--triggers",
  "--add-drop-table",
  "--databases", $Database,
  "--result-file=$OutFile"
)
if ($Password) { $argsList = @("-p$Password") + $argsList }

Write-Host "Exporting MySQL database '$Database' -> $OutFile ..."
& $mysqldump @argsList
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$sizeKb = [Math]::Round((Get-Item $OutFile).Length / 1KB, 1)
Write-Host "Done! Backup saved ($sizeKb KB): $OutFile"
