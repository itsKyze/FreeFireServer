$ErrorActionPreference = "Stop"
$zoneId = "2e6fe523a05baeb12676ef513b6f24ba"
$tokenPath = Join-Path $PSScriptRoot "cloudflare-ddns.token"
$token = (Get-Content $tokenPath -Raw).Trim()
$cachePath = Join-Path $PSScriptRoot "cloudflare-ddns.lastip"

$ip = (Invoke-RestMethod -Uri "https://api.ipify.org" -TimeoutSec 10).Trim()
if (-not ($ip -match '^\d+\.\d+\.\d+\.\d+$')) {
  throw "Invalid public IP: $ip"
}

if ((Test-Path $cachePath) -and ((Get-Content $cachePath -Raw).Trim() -eq $ip)) {
  Write-Output "IP unchanged ($ip)."
  exit 0
}

$headers = @{
  "Authorization" = "Bearer $token"
  "Content-Type"  = "application/json"
}

$desired = @(
  @{ name = "hub.zyron.site";            proxied = $true },
  @{ name = "auth.zyron.site";           proxied = $true },
  @{ name = "m.zyron.site";              proxied = $true },
  @{ name = "download.zyron.site";       proxied = $true },
  @{ name = "connect.zyron.site";        proxied = $true },
  @{ name = "live.zyron.site";           proxied = $true },
  @{ name = "login.zyron.site";          proxied = $true },
  @{ name = "main.zyron.site";           proxied = $true },
  @{ name = "admin.zyron.site";          proxied = $true },
  @{ name = "cdn.zyron.site";            proxied = $true },
  @{ name = "connectnow.zyron.site";     proxied = $false },
  @{ name = "testconnectnow.zyron.site"; proxied = $false },
  @{ name = "chat.zyron.site";           proxied = $false }
)

$resp = Invoke-RestMethod -Uri "https://api.cloudflare.com/client/v4/zones/$zoneId/dns_records?type=A&per_page=100" -Headers $headers -Method Get
$byName = @{}
foreach ($r in $resp.result) {
  $byName[$r.name] = $r
}

$updated = 0
$created = 0
foreach ($d in $desired) {
  $body = @{
    type    = "A"
    name    = $d.name
    content = $ip
    proxied = $d.proxied
    ttl     = 1
  } | ConvertTo-Json -Compress

  if ($byName.ContainsKey($d.name)) {
    $cur = $byName[$d.name]
    if ($cur.content -ne $ip -or $cur.proxied -ne $d.proxied) {
      Invoke-RestMethod -Uri "https://api.cloudflare.com/client/v4/zones/$zoneId/dns_records/$($cur.id)" -Headers $headers -Method Patch -Body $body | Out-Null
      $updated++
    }
  } else {
    Invoke-RestMethod -Uri "https://api.cloudflare.com/client/v4/zones/$zoneId/dns_records" -Headers $headers -Method Post -Body $body | Out-Null
    $created++
  }
}

Set-Content -Path $cachePath -Value $ip -NoNewline
Write-Output "Synced $ip -> updated: $updated, created: $created"
