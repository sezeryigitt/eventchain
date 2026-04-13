<#
.SYNOPSIS
    Scans a directory tree for Git repositories that have local user.name or
    user.email overrides that differ from the global Git configuration.

.DESCRIPTION
    Recursively searches for .git folders (and detects worktrees) under a root
    path. For each repository it compares the local git identity settings with
    the global ones and reports any differences. Results can be exported to a
    CSV file and, optionally, the local overrides can be removed so the repo
    falls back to the global values.

.PARAMETER RootPath
    The root directory to start the recursive search from.
    Defaults to the current directory if not specified.

.PARAMETER CsvPath
    Optional path to write the results as a CSV file.
    Example: -CsvPath "C:\results.csv"

.PARAMETER Unset
    When specified, removes local user.name and user.email overrides from every
    repository that has them, causing Git to fall back to the global values.
    You will be prompted to confirm before any changes are made.

.EXAMPLE
    # Scan the current directory and display a table
    .\Find-GitLocalOverrides.ps1

.EXAMPLE
    # Scan a specific folder and save results to CSV
    .\Find-GitLocalOverrides.ps1 -RootPath "C:\projects" -CsvPath "C:\overrides.csv"

.EXAMPLE
    # Scan and remove all local overrides (after confirmation)
    .\Find-GitLocalOverrides.ps1 -RootPath "C:\projects" -Unset
#>

[CmdletBinding(SupportsShouldProcess)]
param (
    [Parameter(Position = 0)]
    [string] $RootPath = (Get-Location).Path,

    [Parameter()]
    [string] $CsvPath,

    [Parameter()]
    [switch] $Unset
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

#region ── Helpers ──────────────────────────────────────────────────────────────

function Invoke-Git {
    <#
    .SYNOPSIS Runs a git command and returns stdout, or $null on failure.
    #>
    param([string[]] $Arguments)
    $output = git @Arguments 2>$null
    if ($LASTEXITCODE -ne 0) { return $null }
    return ($output | Out-String).Trim()
}

function Get-GlobalValue {
    <#
    .SYNOPSIS Returns the global git config value for a key, cached per session.
    #>
    param([string] $Key)
    if (-not $script:GlobalCache.ContainsKey($Key)) {
        $script:GlobalCache[$Key] = Invoke-Git @('config', '--global', '--get', $Key)
    }
    return $script:GlobalCache[$Key]
}

function Get-LocalValue {
    <#
    .SYNOPSIS Returns the local git config value for a key inside a repo path.
    #>
    param([string] $RepoPath, [string] $Key)
    return Invoke-Git @('-C', $RepoPath, 'config', '--local', '--get', $Key)
}

function Get-WorktreeRoot {
    <#
    .SYNOPSIS
        Given the path to a .git file (worktree pointer), resolves the real
        repository working-tree root and returns it. Returns $null if the .git
        item is a directory (normal repo – not a worktree pointer).
    #>
    param([string] $GitItem)
    if (Test-Path -LiteralPath $GitItem -PathType Leaf) {
        # .git is a file → linked worktree
        $content = Get-Content -LiteralPath $GitItem -Raw
        if ($content -match 'gitdir:\s*(.+)') {
            $gitdirTarget = $Matches[1].Trim()
            # Resolve relative paths
            if (-not [System.IO.Path]::IsPathRooted($gitdirTarget)) {
                $gitdirTarget = Join-Path (Split-Path $GitItem -Parent) $gitdirTarget
            }
            return [System.IO.Path]::GetFullPath($gitdirTarget)
        }
    }
    return $null
}

#endregion

#region ── Discovery ────────────────────────────────────────────────────────────

function Find-GitRepos {
    <#
    .SYNOPSIS
        Recursively finds Git repositories under $RootPath.
        Returns an array of working-tree directory paths (strings).
    #>
    param([string] $Root)

    $repos      = [System.Collections.Generic.List[string]]::new()
    $seenRoots  = [System.Collections.Generic.HashSet[string]]::new(
                      [System.StringComparer]::OrdinalIgnoreCase)

    # Use Get-ChildItem with -Force to include hidden .git items
    $gitItems = Get-ChildItem -LiteralPath $Root -Recurse -Force `
                    -Filter '.git' -ErrorAction SilentlyContinue

    foreach ($item in $gitItems) {
        $workingTree = $item.PSParentPath -replace '^Microsoft\.PowerShell\.Core\\FileSystem::',''

        # Skip if we already processed this working tree
        if (-not $seenRoots.Add($workingTree)) { continue }

        # Handle worktree pointer (.git file instead of directory)
        $worktreeTarget = Get-WorktreeRoot -GitItem $item.FullName
        if ($worktreeTarget) {
            # It's a linked worktree; add the working tree directory
            $repos.Add($workingTree) | Out-Null
            continue
        }

        if ($item.PSIsContainer) {
            $repos.Add($workingTree) | Out-Null
        }
    }

    return $repos
}

#endregion

#region ── Main logic ───────────────────────────────────────────────────────────

# Validate root path
if (-not (Test-Path -LiteralPath $RootPath -PathType Container)) {
    Write-Error "RootPath '$RootPath' does not exist or is not a directory."
    exit 1
}

# Verify git is available
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "git executable not found. Please install Git and ensure it is on PATH."
    exit 1
}

# Cache for global config values (avoid repeated git calls)
$script:GlobalCache = @{}

Write-Host "Scanning '$RootPath' for Git repositories …" -ForegroundColor Cyan

$repos = Find-GitRepos -Root $RootPath

if ($repos.Count -eq 0) {
    Write-Host "No Git repositories found under '$RootPath'." -ForegroundColor Yellow
    exit 0
}

Write-Host "Found $($repos.Count) repository/repositories. Checking identities …`n" `
    -ForegroundColor Cyan

$results = [System.Collections.Generic.List[PSCustomObject]]::new()

foreach ($repo in $repos) {
    $localName  = Get-LocalValue -RepoPath $repo -Key 'user.name'
    $localEmail = Get-LocalValue -RepoPath $repo -Key 'user.email'

    $globalName  = Get-GlobalValue -Key 'user.name'
    $globalEmail = Get-GlobalValue -Key 'user.email'

    $nameOverride  = $localName  -and ($localName  -ne $globalName)
    $emailOverride = $localEmail -and ($localEmail -ne $globalEmail)

    if ($nameOverride -or $emailOverride) {
        $results.Add([PSCustomObject]@{
            Repository   = $repo
            LocalName    = if ($localName)  { $localName }  else { '(not set)' }
            LocalEmail   = if ($localEmail) { $localEmail } else { '(not set)' }
            GlobalName   = if ($globalName)  { $globalName }  else { '(not set)' }
            GlobalEmail  = if ($globalEmail) { $globalEmail } else { '(not set)' }
            NameOverride  = $nameOverride
            EmailOverride = $emailOverride
        })
    }
}

#endregion

#region ── Output ───────────────────────────────────────────────────────────────

if ($results.Count -eq 0) {
    Write-Host "✅  No local identity overrides found. All repositories use global values." `
        -ForegroundColor Green
} else {
    Write-Host "⚠️   Found $($results.Count) repository/repositories with local overrides:`n" `
        -ForegroundColor Yellow

    # Display table
    $results | Format-Table -AutoSize -Property `
        Repository, LocalName, LocalEmail, GlobalName, GlobalEmail

    # CSV export
    if ($CsvPath) {
        $results | Export-Csv -Path $CsvPath -NoTypeInformation -Encoding UTF8
        Write-Host "📄  Results saved to: $CsvPath" -ForegroundColor Cyan
    }

    # Unset overrides
    if ($Unset) {
        Write-Host "`n⚠️  You are about to remove local user.name/user.email overrides from" `
            -ForegroundColor Yellow
        Write-Host "    $($results.Count) repository/repositories listed above." `
            -ForegroundColor Yellow
        $confirm = Read-Host "Type 'yes' to confirm"

        if ($confirm -eq 'yes') {
            foreach ($entry in $results) {
                $repoPath = $entry.Repository
                $changed  = @()

                if ($entry.NameOverride) {
                    Invoke-Git @('-C', $repoPath, 'config', '--local', '--unset', 'user.name') | Out-Null
                    $changed += 'user.name'
                }
                if ($entry.EmailOverride) {
                    Invoke-Git @('-C', $repoPath, 'config', '--local', '--unset', 'user.email') | Out-Null
                    $changed += 'user.email'
                }

                $changedStr = $changed -join ', '
                Write-Host "  ✔ Removed local override(s) for [$changedStr] in: $repoPath" `
                    -ForegroundColor Green
            }
            Write-Host "`n✅  Done. The affected repositories now use the global identity." `
                -ForegroundColor Green
        } else {
            Write-Host "Aborted. No changes were made." -ForegroundColor Red
        }
    }
}

#endregion
