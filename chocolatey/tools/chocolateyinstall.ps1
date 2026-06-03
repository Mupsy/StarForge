$ErrorActionPreference = 'Stop'

$packageName = 'starforge'
$toolsDir = "$(Split-Path -parent $MyInvocation.MyCommand.Definition)"

# URL de l'installeur (a mettre a jour avec l'URL de release GitHub)
$url64 = 'https://github.com/starforge/starforge/releases/download/v1.0.0/StarForge-Setup-1.0.0.exe'
$checksum64 = 'ed436d915bb7226b53bc172486e7e1161a072ff331c411bb389ebd2925961baf' # A generer avec: Get-FileHash -Algorithm SHA256 <fichier>

$packageArgs = @{
  packageName    = $packageName
  unzipLocation  = $toolsDir
  fileType       = 'EXE'
  url64bit       = $url64
  softwareName   = 'StarForge*'
  checksum64     = $checksum64
  checksumType64 = 'sha256'
  silentArgs     = '/S'
  validExitCodes = @(0)
}

Install-ChocolateyPackage @packageArgs
