param(
  [string]$Database = "advance_international_school",
  [string]$User = "root",
  [string]$Password = "",
  [string]$SqlFile = "database/advance_international_school_backup.sql"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $SqlFile)) {
  Write-Error "Backup SQL file not found: $SqlFile"
  exit 1
}

$mysql = (Get-Command mysql -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source)
if (-not $mysql) {
  $candidates = @(
    Get-ChildItem "C:\laragon\bin\mysql" -Recurse -Filter "mysql.exe" -ErrorAction SilentlyContinue | Select-Object -ExpandProperty FullName
    "C:\xampp\mysql\bin\mysql.exe"
  )
  $mysql = $candidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
}

if (-not $mysql) {
  Write-Error "mysql.exe not found in PATH or Laragon/XAMPP."
  exit 1
}

$argsList = @("-u", $User, "--default-character-set=utf8mb4")
if ($Password) { $argsList = @("-p$Password") + $argsList }

Write-Host "Restoring '$Database' from $SqlFile ..."
Get-Content -Raw -Encoding UTF8 $SqlFile | & $mysql @argsList
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Done! Database '$Database' restored cleanly."
