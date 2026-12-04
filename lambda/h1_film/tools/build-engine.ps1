param(
    [Parameter(Mandatory)][string]$Source,
    [Parameter(Mandatory)][string]$BuildDirectory,
    [Parameter(Mandatory)][string]$Port,
    [switch]$Combat,
    [switch]$NetworkReplayFixes,
    [switch]$DamageAttribution,
    [switch]$DamageAttributionV2,
    [switch]$FiniteWorldObjects,
    [switch]$RosterRecovery,
    [switch]$ClientView,
    [switch]$Gameplay,
    [switch]$PistolCounters,
    [switch]$Melee,
    [switch]$RemoteMelee,
    [switch]$PlayerCamoAmount,
    [switch]$SpawnEvents,
    [switch]$SniperKills,
    [switch]$SniperEvidence,
    [switch]$SniperDamageGraph,
    [switch]$VerifiedPovRecovery,
    [switch]$KillFeedAwards,
    [switch]$StuckGrenades,
    [int]$Jobs = 12,
    [string]$Volume = 'halospawns-h1-engine-builds'
)
$ErrorActionPreference = 'Stop'
if ($KillFeedAwards -and ($Port -ne 'beta9' -or -not $Gameplay)) { throw 'Native kill awards require Beta 9 gameplay export.' }
if ($StuckGrenades -and ($Port -eq 'beta9' -or -not $Combat -or -not ($SniperEvidence -or $SniperDamageGraph))) { throw 'Reconstructed sticks require pre-Beta 9 combat and lethal body evidence.' }
if ($VerifiedPovRecovery -and (-not $ClientView -or $Port -notin @('beta6','beta7','beta8','beta9'))) { throw 'Verified POV recovery requires an embedded-client engine.' }
if ($RemoteMelee -and -not $Melee) { throw 'Remote melee requires melee evidence.' }
if ($SpawnEvents -and -not $Combat) { throw 'Spawn events require observational export.' }
if ($PlayerCamoAmount -and -not $Combat) { throw 'Player camo amount requires the observational export build.' }
if ($Melee -and (-not $Gameplay -or $Port -notin @('beta5', 'beta6', 'beta7', 'beta8','beta9'))) { throw 'Melee evidence requires Beta 5/6/7 gameplay export.' }
if ($DamageAttributionV2 -and ($Port -notin @('beta5', 'beta6', 'beta7', 'beta8','beta9') -or -not $DamageAttribution)) { throw 'Damage graph v2 requires beta5 or beta6 damage attribution.' }
if ($ClientView -and ($Port -notin @('beta5', 'beta6', 'beta7', 'beta8','beta9') -or -not $NetworkReplayFixes)) { throw 'Client view requires beta5 network replay fixes.' }
if ($RosterRecovery -and ($Port -ne 'beta5' -or -not $NetworkReplayFixes)) { throw 'Roster recovery requires beta5 network replay fixes.' }
if ($FiniteWorldObjects -and $Port -notin @('beta4', 'beta5', 'beta6', 'beta7', 'beta8','beta9')) { throw 'Finite world object filtering requires beta4 or beta5.' }
if ($NetworkReplayFixes -and $Port -notin @('beta4', 'beta5', 'beta6', 'beta7', 'beta8','beta9')) { throw 'Network replay corrections require beta4 or beta5.' }
if ($DamageAttribution -and ($Port -notin @('beta4', 'beta5', 'beta6', 'beta7', 'beta8','beta9') -or -not $Combat)) { throw 'Damage attribution requires beta4 or beta5 combat export.' }
$sourcePath = (Resolve-Path -LiteralPath $Source).Path
$worker = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$buildPath = [IO.Path]::GetFullPath($BuildDirectory)
if (Test-Path -LiteralPath $buildPath) { throw 'Use a new candidate directory; existing engines are never replaced.' }
if ($Volume -notmatch '^[a-zA-Z0-9][a-zA-Z0-9_.-]+$') { throw 'Invalid Docker build volume name.' }
$inputJson = & node (Join-Path $PSScriptRoot 'describe-build.mjs') --source $sourcePath --port $Port
if ($LASTEXITCODE) { throw 'Source/port fingerprint failed.' }
$inputs = $inputJson | ConvertFrom-Json
$image = $inputs.port.toolchain_image
$sourceStage = "/cache/sources/$($inputs.source.sha256)"
$variant = if ($Combat) { 'combat-v1' } else { 'standard' }
if ($NetworkReplayFixes) { $variant += '-network-replay-v1' }
if ($DamageAttribution) { $variant += '-damage-attribution-v1' }
if ($DamageAttributionV2) { $variant += '-damage-attribution-v2' }
if ($FiniteWorldObjects) { $variant += '-finite-world-objects-v1' }
if ($RosterRecovery) { $variant += '-roster-recovery-v1' }
if ($ClientView) { $variant += '-client-view-v1' }
if ($Gameplay) { $variant += '-gameplay-v1' }
if ($PistolCounters) { $variant += '-pistol-counters-v1' }
if ($Melee) { $variant += '-melee-v1' }
if ($RemoteMelee) { $variant += '-remote-melee-v1' }
if ($PlayerCamoAmount) { $variant += '-player-camo-amount-v1' }
if ($SpawnEvents) { $variant += '-spawn-events-v1' }
if ($SniperKills) { $variant += '-sniper-kills-v1' }
if ($SniperEvidence) { $variant += '-sniper-evidence-v2' }
if ($SniperDamageGraph) { $variant += '-sniper-damage-graph-v1' }
if ($VerifiedPovRecovery) { $variant += '-verified-pov-recovery-v1' }
if ($KillFeedAwards) { $variant += '-kill-feed-awards-v1' }
if ($StuckGrenades) { $variant += '-stuck-grenades-v1' }
if ($variant.Length -gt 240) {
    $variant = 'features-' + [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData(
        [Text.Encoding]::UTF8.GetBytes($variant))).ToLowerInvariant()
}
$cacheBuild = "/cache/builds/$Port/$($inputs.source.sha256)/$($inputs.port_source.sha256)/$variant"
New-Item -ItemType Directory -Path $buildPath | Out-Null
$inputJson | Set-Content -LiteralPath (Join-Path $buildPath 'build-inputs.json') -Encoding utf8
$mounts = @('--rm', '--mount', "type=bind,source=$sourcePath,target=/source,readonly",
    '--mount', "type=bind,source=$worker,target=/worker,readonly",
    '--mount', "type=bind,source=$buildPath,target=/work",
    '--mount', "type=volume,source=$Volume,target=/cache", '-w', '/work')
& docker volume create $Volume | Out-Null
if ($LASTEXITCODE) { throw "Build volume creation failed: $LASTEXITCODE" }
& docker run @mounts $image mkdir -p $sourceStage $cacheBuild
if ($LASTEXITCODE) { throw "Cache directory creation failed: $LASTEXITCODE" }
$sourceEntries = if ($inputs.port.source_entries) { @($inputs.port.source_entries) } else { @('CMakeLists.txt', 'engine', 'host') }
$sourceFiles = @($sourceEntries | ForEach-Object { "/source/$_" })
& docker run @mounts $image cp -a @sourceFiles $sourceStage
if ($LASTEXITCODE) { throw "Source staging failed: $LASTEXITCODE" }
$revisionArguments = if ($inputs.source.git_commit) { @("-DH1_SOURCE_COMMIT=$($inputs.source.git_commit)", "-DH1_SOURCE_DATE=$($inputs.source.git_date)") } else { @() }
$combatFlag = if ($Combat) { 'ON' } else { 'OFF' }
[string[]]$networkReplayArguments = if ($NetworkReplayFixes) { @('-DH1_NETWORK_REPLAY_FIXES=ON') } else { @() }
[string[]]$damageArguments = if ($DamageAttribution) { @('-DH1_DAMAGE_ATTRIBUTION=ON') } else { @() }
if ($DamageAttributionV2) { $damageArguments += '-DH1_DAMAGE_ATTRIBUTION_V2=ON' }
[string[]]$finiteArguments = if ($FiniteWorldObjects) { @('-DH1_FINITE_WORLD_OBJECTS=ON') } else { @() }
[string[]]$rosterArguments = if ($RosterRecovery) { @('-DH1_ROSTER_RECOVERY=ON') } else { @() }
[string[]]$clientViewArguments = if ($ClientView) { @('-DH1_CLIENT_VIEW=ON') } else { @() }
[string[]]$gameplayArguments = if ($Gameplay) { @('-DH1_GAMEPLAY_EXPORT=ON') } else { @() }
if ($PistolCounters) { $gameplayArguments += '-DH1_PISTOL_COUNTERS=ON' }
if ($Melee) { $gameplayArguments += '-DH1_MELEE_EXPORT=ON' }
if ($RemoteMelee) { $gameplayArguments += '-DH1_REMOTE_MELEE_EXPORT=ON' }
if ($PlayerCamoAmount) { $gameplayArguments += '-DH1_PLAYER_CAMO_AMOUNT=ON' }
if ($SpawnEvents) { $gameplayArguments += '-DH1_SPAWN_EVENTS=ON' }
if ($SniperKills) { $gameplayArguments += '-DH1_SNIPER_KILLS=ON' }
if ($SniperEvidence) { $gameplayArguments += '-DH1_SNIPER_KILLS=ON','-DH1_SNIPER_EVIDENCE=ON' }
if ($SniperDamageGraph) { $gameplayArguments += '-DH1_SNIPER_KILLS=ON','-DH1_SNIPER_EVIDENCE=ON','-DH1_SNIPER_DAMAGE_GRAPH=ON' }
if ($VerifiedPovRecovery) { $gameplayArguments += '-DH1_VERIFIED_POV_RECOVERY=ON' }
if ($KillFeedAwards) { $gameplayArguments += '-DH1_KILL_FEED_AWARDS=ON' }
if ($StuckGrenades) { $gameplayArguments += '-DH1_STUCK_GRENADE_KILLS=ON' }
& docker run @mounts $image emcmake cmake -S "/worker/engines/$Port/wasm" -B $cacheBuild -G 'Unix Makefiles' "-DH1_SOURCE=$sourceStage" "-DH1_COMBAT_EXPORT=$combatFlag" @networkReplayArguments @damageArguments @finiteArguments @rosterArguments @clientViewArguments @gameplayArguments @revisionArguments
if ($LASTEXITCODE) { throw "WASM configure failed: $LASTEXITCODE" }
$log = Join-Path $buildPath ('build-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.log')
& docker run @mounts $image cmake --build $cacheBuild --parallel $Jobs -- -k *> $log
$buildExit = $LASTEXITCODE
Get-Content -LiteralPath $log -Tail 100
if ($buildExit) { throw "WASM build failed: $buildExit. See $log" }
& docker run @mounts $image cp "$cacheBuild/h1-film.js" "$cacheBuild/h1-film.wasm" "$cacheBuild/engine.map" /work/
if ($LASTEXITCODE) { throw "Artifact copy failed: $LASTEXITCODE" }
$afterJson = & node (Join-Path $PSScriptRoot 'describe-build.mjs') --source $sourcePath --port $Port
if ($LASTEXITCODE -or (($afterJson | ConvertFrom-Json | ConvertTo-Json -Depth 8 -Compress) -ne
    ($inputs | ConvertTo-Json -Depth 8 -Compress))) { throw 'Build inputs changed during compilation; candidate is not verified.' }
@{
    schema = 'halospawns.h1EngineBuildCandidate.v1'
    status = 'candidate_requires_native_parity_and_profile_registration'
    inputs = $inputs
    combat_contract = if ($Combat) { 'halospawns.h1CombatSource.v1' } else { $null }
    network_replay_fixes = [bool]$NetworkReplayFixes
    damage_attribution = [bool]$DamageAttribution
    damage_attribution_v2 = [bool]$DamageAttributionV2
    finite_world_objects = [bool]$FiniteWorldObjects
    roster_recovery = [bool]$RosterRecovery
    client_view = [bool]$ClientView
    gameplay = [bool]$Gameplay
    pistol_counters = [bool]$PistolCounters
    melee = [bool]$Melee
    remote_melee = [bool]$RemoteMelee
    player_camo_amount = [bool]$PlayerCamoAmount
    spawn_events = [bool]$SpawnEvents
    sniper_kills = [bool]$SniperKills
    sniper_evidence = [bool]$SniperEvidence
    sniper_damage_graph = [bool]$SniperDamageGraph
    verified_pov_recovery = [bool]$VerifiedPovRecovery
    kill_feed_awards = [bool]$KillFeedAwards
    wasm_sha256 = (Get-FileHash -LiteralPath (Join-Path $buildPath 'h1-film.wasm')).Hash.ToLowerInvariant()
    glue_sha256 = (Get-FileHash -LiteralPath (Join-Path $buildPath 'h1-film.js')).Hash.ToLowerInvariant()
} | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath (Join-Path $buildPath 'build-candidate.json') -Encoding utf8
