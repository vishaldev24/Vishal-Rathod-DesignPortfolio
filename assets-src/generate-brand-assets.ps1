Add-Type -AssemblyName System.Drawing

$root = 'C:\Users\visha\.gemini\antigravity\scratch\spatial-3d-portfolio\public\assets'
$avatarPath = Join-Path $root 'vishal-avatar.webp'
$profilePath = Join-Path $root 'vishal-profile.jpg'

function New-RoundedPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90)
  $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure()
  return $p
}

# 1. Generate 1200x630 Open Graph Social Preview Card (Light Mode Paper Studio aesthetic)
$bmp = New-Object System.Drawing.Bitmap(1200, 630)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

# Background Paper gradient
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  (New-Object System.Drawing.Rectangle(0, 0, 1200, 630)),
  [System.Drawing.Color]::FromArgb(248, 249, 251),
  [System.Drawing.Color]::FromArgb(234, 241, 248),
  35
)
$g.FillRectangle($bgBrush, 0, 0, 1200, 630)

# Subtle architectural grid lines
$gridPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(16, 14, 17, 23), 1)
for ($x = 0; $x -le 1200; $x += 48) { $g.DrawLine($gridPen, $x, 0, $x, 630) }
for ($y = 0; $y -le 630; $y += 48) { $g.DrawLine($gridPen, 0, $y, 1200, $y) }

# Soft accent halo behind portrait
$haloPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$haloPath.AddEllipse(740, 80, 420, 420)
$haloBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($haloPath)
$haloBrush.CenterColor = [System.Drawing.Color]::FromArgb(65, 0, 119, 150)
$haloBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 0, 119, 150))
$g.FillPath($haloBrush, $haloPath)

# Top accent stripe
$stripeBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  (New-Object System.Drawing.Rectangle(0, 0, 1200, 8)),
  [System.Drawing.Color]::FromArgb(0, 119, 150),
  [System.Drawing.Color]::FromArgb(109, 40, 217),
  0
)
$g.FillRectangle($stripeBrush, 0, 0, 1200, 8)

# Left typography column
$tealBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(0, 119, 150))
$inkBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(14, 17, 23))
$mutedBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(67, 74, 89))
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(40, 14, 17, 23), 1.5)

$pillPath = New-RoundedPath 72 78 330 42 21
$g.FillPath($whiteBrush, $pillPath)
$g.DrawPath($borderPen, $pillPath)
$g.FillEllipse($tealBrush, 92, 93, 12, 12)

$monoFont = New-Object System.Drawing.Font('Consolas', 14, [System.Drawing.FontStyle]::Bold)
$g.DrawString('PRODUCT DESIGNER · UI/UX', $monoFont, $tealBrush, 114, 89)

$h1Font = New-Object System.Drawing.Font('Segoe UI', 54, [System.Drawing.FontStyle]::Bold)
$g.DrawString('Vishal Rathod', $h1Font, $inkBrush, 68, 158)

$h2Font = New-Object System.Drawing.Font('Segoe UI', 29, [System.Drawing.FontStyle]::Bold)
$g.DrawString("I design what doesn't break.", $h2Font, $tealBrush, 72, 248)

$bodyFont = New-Object System.Drawing.Font('Segoe UI', 19, [System.Drawing.FontStyle]::Regular)
$g.DrawString("3+ years TV QA leadership applied to accessible`nFigma systems, UX strategy & interactive prototypes.", $bodyFont, $mutedBrush, 72, 318)

# Three metric chips along bottom left
$chips = @(
  @{ k = '30% -> 10%'; v = 'QA Defects Cut' },
  @{ k = '85 Screens'; v = 'Repairo System' },
  @{ k = '98 / 100'; v = 'Lighthouse A11y' }
)
$cx = 72
foreach ($ch in $chips) {
  $cp = New-RoundedPath $cx 448 198 92 18
  $g.FillPath($whiteBrush, $cp)
  $g.DrawPath($borderPen, $cp)
  $kf = New-Object System.Drawing.Font('Segoe UI', 20, [System.Drawing.FontStyle]::Bold)
  $vf = New-Object System.Drawing.Font('Consolas', 11, [System.Drawing.FontStyle]::Bold)
  $g.DrawString($ch.k, $kf, $inkBrush, ($cx + 18), 466)
  $g.DrawString($ch.v.ToUpper(), $vf, $mutedBrush, ($cx + 18), 506)
  $cx += 216
}

# Right framed portrait card
$profileImg = [System.Drawing.Image]::FromFile($profilePath)
$cardPath = New-RoundedPath 790 105 330 420 28
$shadowPath = New-RoundedPath 798 118 330 420 28
$shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(30, 14, 17, 23))
$g.FillPath($shadowBrush, $shadowPath)

$state = $g.Save()
$g.SetClip($cardPath)
# Cover crop portrait centered on upper face
$scale = [Math]::Max(330.0 / $profileImg.Width, 420.0 / $profileImg.Height)
$dw = $profileImg.Width * $scale
$dh = $profileImg.Height * $scale
$dx = 790 + (330 - $dw) / 2
$dy = 105 + [Math]::Min(0, (420 - $dh) * 0.18)
$g.DrawImage($profileImg, [float]$dx, [float]$dy, [float]$dw, [float]$dh)
$g.Restore($state)

$cardBorder = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(220, 255, 255, 255), 5)
$g.DrawPath($cardBorder, $cardPath)

# Bottom caption url
$urlFont = New-Object System.Drawing.Font('Consolas', 14, [System.Drawing.FontStyle]::Regular)
$g.DrawString('Hyderabad, India  ·  vishaldev2401@gmail.com  ·  github.com/vishaldev24', $urlFont, $mutedBrush, 72, 574)

$ogOut = Join-Path $root 'og-preview.png'
$bmp.Save($ogOut, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()

# 2. Generate crisp square PWA Icons (180, 192, 512) and maskable variants (192, 512)
# Maskable icons keep the portrait and full ring stroke inside the central 80% diameter safe zone (>=10% inset per side)
foreach ($spec in @(
  @{ name = 'apple-touch-icon.png'; size = 180; maskable = $false },
  @{ name = 'icon-192.png'; size = 192; maskable = $false },
  @{ name = 'icon-512.png'; size = 512; maskable = $false },
  @{ name = 'icon-192-maskable.png'; size = 192; maskable = $true },
  @{ name = 'icon-512-maskable.png'; size = 512; maskable = $true }
)) {
  $s = $spec.size
  $ib = New-Object System.Drawing.Bitmap($s, $s)
  $ig = [System.Drawing.Graphics]::FromImage($ib)
  $ig.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $ig.Clear([System.Drawing.Color]::FromArgb(248, 249, 251))

  $ringWidth = [Math]::Max(4, [int]($s * 0.032))
  if ($spec.maskable) {
    $pad = [float]($s * 0.11 + $ringWidth / 2.0)
  } else {
    $pad = [float]($s * 0.08)
  }
  $diam = [float]($s - $pad * 2)
  $cp = New-Object System.Drawing.Drawing2D.GraphicsPath
  $cp.AddEllipse($pad, $pad, $diam, $diam)
  $ist = $ig.Save()
  $ig.SetClip($cp)
  $sc = [Math]::Max($diam / $profileImg.Width, $diam / $profileImg.Height)
  $iw = $profileImg.Width * $sc
  $ih = $profileImg.Height * $sc
  $ig.DrawImage($profileImg, [float]($pad + ($diam - $iw) / 2), [float]($pad + ($diam - $ih) * 0.14), [float]$iw, [float]$ih)
  $ig.Restore($ist)

  $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(0, 119, 150), $ringWidth)
  $ig.DrawEllipse($ringPen, $pad, $pad, $diam, $diam)

  $ib.Save((Join-Path $root $spec.name), [System.Drawing.Imaging.ImageFormat]::Png)
  $ig.Dispose()
  $ib.Dispose()
}

$profileImg.Dispose()
Get-ChildItem $root -Filter '*.png' | Select-Object Name, Length
