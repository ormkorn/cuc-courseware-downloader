Add-Type -AssemblyName System.Drawing
foreach($n in 16,32,48,128){
$b=[Drawing.Bitmap]::new(512,512)
$g=[Drawing.Graphics]::FromImage($b)
$g.SmoothingMode='AntiAlias'
$g.ScaleTransform(4,4)
$p=[Drawing.Drawing2D.GraphicsPath]::new()
$p.AddArc(0,0,60,60,180,90)
$p.AddArc(68,0,60,60,270,90)
$p.AddArc(68,68,60,60,0,90)
$p.AddArc(0,68,60,60,90,90)
$p.CloseFigure()
$g.FillPath([Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#3649ED')),$p)
function Draw-Leaf($points,$color) {
$g.FillPolygon([Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($color)),[Drawing.Point[]]$(foreach($pair in $points){[Drawing.Point]::new($pair[0],$pair[1])}))
}
Draw-Leaf @(@(16,57),@(58,75),@(58,108),@(16,90)) '#FFFFFF'
Draw-Leaf @(@(70,75),@(112,57),@(112,90),@(70,108)) '#CBFA74'
$pen=[Drawing.Pen]::new([Drawing.Color]::White,12)
$pen.StartCap='Round';$pen.EndCap='Round';$pen.LineJoin='Round'
$g.DrawLine($pen,64,22,64,53)
$g.DrawLines($pen,[Drawing.Point[]]@([Drawing.Point]::new(46,39),[Drawing.Point]::new(64,56),[Drawing.Point]::new(82,39)))
$o=[Drawing.Bitmap]::new($n,$n);$d=[Drawing.Graphics]::FromImage($o);$d.InterpolationMode='HighQualityBicubic';$d.DrawImage($b,0,0,$n,$n)
$o.Save("$PSScriptRoot\extension\icons\$n.png",[Drawing.Imaging.ImageFormat]::Png)
$d.Dispose();$o.Dispose();$g.Dispose();$b.Dispose()
}

