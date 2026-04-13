# setup-git-identity.ps1
# Sets the local (per-repo) Git identity for the current contributor.
# Run this once after cloning the repository:
#   .\scripts\setup-git-identity.ps1

# Ensure we are inside a Git repository
$gitDir = git rev-parse --git-dir 2>$null
if (-not $gitDir) {
    Write-Error "❌  Not inside a Git repository. Please run this script from the repo root."
    exit 1
}

# Show current values (if any)
$CurrentName  = git config user.name  2>$null
$CurrentEmail = git config user.email 2>$null

if ($CurrentName -or $CurrentEmail) {
    Write-Host "ℹ️   Current Git identity: $CurrentName <$CurrentEmail>" -ForegroundColor Cyan
}

# Prompt for new values
$InputName  = Read-Host "Enter your Git user.name  [$CurrentName]"
$InputEmail = Read-Host "Enter your Git user.email [$CurrentEmail]"

$Name  = if ($InputName)  { $InputName }  else { $CurrentName }
$Email = if ($InputEmail) { $InputEmail } else { $CurrentEmail }

if (-not $Name -or -not $Email) {
    Write-Error "❌  Name and email are required."
    exit 1
}

git config --local user.name  $Name
git config --local user.email $Email

$SetName  = git config --local user.name
$SetEmail = git config --local user.email

Write-Host ""
Write-Host "✅  Local Git identity set:" -ForegroundColor Green
Write-Host "    user.name  = $SetName"
Write-Host "    user.email = $SetEmail"
Write-Host ""
Write-Host "ℹ️   This only affects THIS repository (stored in .git/config)." -ForegroundColor Cyan
Write-Host "    Your global ~\.gitconfig is unchanged."
