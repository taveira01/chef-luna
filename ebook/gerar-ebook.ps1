# Gera o ebook em PDF com o botão "HAZ CLIC AQUÍ" apontando para o seu app.
# Uso (PowerShell, dentro da pasta ebook):
#   .\gerar-ebook.ps1 -Url "https://seu-app.vercel.app/#entrar"
# Saída: Chef-Luna-300-Recetas.pdf (é este arquivo que você sobe na Hotmart)
param([Parameter(Mandatory = $true)][string]$Url)

$ErrorActionPreference = "Stop"
if ($Url -notmatch '^https://[^\s"<>]+$') { throw "Use um endereço completo começando com https://" }
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$utf8 = New-Object Text.UTF8Encoding $false
$enc = [Text.Encoding]::UTF8
$esc = { param($s) [Net.WebUtility]::HtmlEncode($s) }

# Luna (robô chef) em SVG, em vários tamanhos
function Luna($size) {
  return "<svg class=""luna"" viewBox=""0 0 100 100"" width=""$size"" height=""$size""><path d=""M24 56 q-6 22 6 34 q4 -10 2 -22z M76 56 q6 22 -6 34 q-4 -10 -2 -22z"" fill=""#e8bf72""/><path d=""M27 50 q0 -14 23 -14 q23 0 23 14 q0 8 -4 10 l-38 0 q-4 -2 -4 -10z"" fill=""#efcd86""/><circle cx=""50"" cy=""60"" r=""25"" fill=""#f8f8fc"" stroke=""#dcd8e6"" stroke-width=""1.5""/><rect x=""31"" y=""50"" width=""38"" height=""22"" rx=""11"" fill=""#1e2233""/><path d=""M37 63 q5 -7 10 0 M53 63 q5 -7 10 0"" fill=""none"" stroke=""#5fd4ff"" stroke-width=""3.2"" stroke-linecap=""round""/><circle cx=""33"" cy=""74"" r=""3.2"" fill=""#ff9aa2"" opacity="".55""/><circle cx=""67"" cy=""74"" r=""3.2"" fill=""#ff9aa2"" opacity="".55""/><path d=""M30 34 q-8 -16 8 -18 q4 -10 14 -8 q10 -4 16 6 q14 2 8 20z"" fill=""#fff"" stroke=""#e6dfd3"" stroke-width=""1.5""/><rect x=""29"" y=""31"" width=""42"" height=""10"" rx=""4"" fill=""#fff"" stroke=""#e6dfd3"" stroke-width=""1.5""/><path d=""M43 39 l0 -6 l3.5 3 l3.5 -4.5 l3.5 4.5 l3.5 -3 l0 6z"" fill=""#f4b52a""/></svg>"
}

# Índice dos 300 pratos a partir do catálogo
$icons = @{ br = "🍲"; as = "🔥"; gr = "🍢"; fr = "🍗"; mo = "🥘"; ma = "🍝"; ar = "🍚"; sa = "🥗"; la = "🥪"; sg = "🥟"; si = "🍜"; ori = "🥢"; mex = "🌮"; med = "🫒"; ind = "🍛"; fit = "💪" }
$groups = New-Object System.Collections.Generic.List[object]
$n = 0; $cur = $null
foreach ($line in [IO.File]::ReadAllLines((Join-Path $here "..\catalogo.txt"), $enc)) {
  if (-not $line.Trim()) { continue }
  if ($line.StartsWith("#")) { $p = $line.Substring(1).Split("|"); $cur = @{ k = $p[0]; name = $p[1]; items = New-Object System.Collections.Generic.List[string]; start = $n + 1 }; $groups.Add($cur); continue }
  $n++; $cur.items.Add($line.Split(";")[0])
}
# 3 páginas de índice, com ~100 pratos cada
$pages = New-Object System.Collections.Generic.List[object]
$pages.Add((New-Object System.Collections.Generic.List[object])); $count = 0
foreach ($g in $groups) {
  if ($count -ge 100 -and $pages[$pages.Count - 1].Count -gt 0) { $pages.Add((New-Object System.Collections.Generic.List[object])); $count = 0 }
  $pages[$pages.Count - 1].Add($g); $count += $g.items.Count
}
$idxHtml = ""; $pageNo = 5
for ($i = 0; $i -lt $pages.Count; $i++) {
  $body = ""
  foreach ($g in $pages[$i]) {
    $lis = ($g.items | ForEach-Object { "<li>$(& $esc $_)</li>" }) -join ""
    $body += "<h4>$($icons[$g.k]) $(& $esc $g.name)</h4><ol start=""$($g.start)"">$lis</ol>"
  }
  $title = if ($i -eq 0) { "<div class=""eyebrow"">Índice</div><div class=""head"" style=""margin-top:2mm;margin-bottom:5mm""><h2>Las 300 recetas</h2></div>" } else { "" }
  $idxHtml += "<section class=""page"">$title<div class=""idx"">$body</div><div class=""foot""><span>Chef Luna · +300 recetas de pollo</span><span>$pageNo</span></div></section>`n"
  $pageNo++
}

$html = [IO.File]::ReadAllText((Join-Path $here "ebook-modelo.html"), $enc)
$html = $html.Replace("{{URL}}", (& $esc $Url)).Replace("{{INDEX_PAGES}}", $idxHtml).Replace("{{LUNA_200}}", (Luna 200)).Replace("{{LUNA_160}}", (Luna 160)).Replace("{{LUNA_70}}", (Luna 70))
$final = Join-Path $here "ebook-final.html"
[IO.File]::WriteAllText($final, $html, $utf8)

$browser = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw "Não achei Edge nem Chrome. Abra ebook-final.html no navegador e use Imprimir > Salvar como PDF (com 'Gráficos de fundo' ligado)." }
$pdf = Join-Path $here "Chef-Luna-300-Recetas.pdf"
$uri = ([Uri]$final).AbsoluteUri
if (Test-Path $pdf) { Remove-Item $pdf }
$args = @("--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=8000", "--print-to-pdf=""$pdf""", """$uri""")
Start-Process -FilePath $browser -ArgumentList $args -Wait -WindowStyle Hidden
if (-not (Test-Path $pdf)) { throw "O PDF não foi gerado. Abra ebook-final.html e use Imprimir > Salvar como PDF." }
Write-Host "Pronto: $pdf"
Write-Host "Botão aponta para: $Url"
