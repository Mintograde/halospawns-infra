"""Relink one private observation build in a disposable copy of a pinned WASM build."""
import json
import os
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

port, build, destination = sys.argv[1:]
build = Path(build).resolve()
out = Path(destination).resolve() / port
out.mkdir(exist_ok=True, parents=True)
os.chdir(build)
code = Path('/worker/engines/beta3')
commands = json.loads(Path('compile_commands.json').read_text())
export, = [row for row in commands if row['file'].endswith('/beta3/export.c')]
args = shlex.split(export['command'])
assert '-DH1_SNIPER_EVIDENCE=1' in args
if port != 'beta9':
    args.insert(1, '-DH1_STUCK_GRENADE_KILLS=1')


def replace_once(text, old, new):
    assert text.count(old) == 1, old
    return text.replace(old, new)


# The scoring callback is nested within the ownerless melee swing, even
# when the attacking player's unit has already died in this tick.
hook = (code / 'combat.h').read_text()
swing = 'void unit_cause_player_melee_damage(int unit)\n{'
hook = replace_once(hook, swing, 'static int observed_swing = -1;\n' + swing +
                    '\n    int save_swing = observed_swing;\n    observed_swing = unit;')
call = '    hs_original_unit_cause_player_melee_damage(unit);'
hook = replace_once(hook, call, call + '\n    observed_swing = save_swing;')
anchor = '    if (kind == 0 && death->killer >= 0) hs_award_eligible'
hook = replace_once(hook, anchor, '#include "observe.h"\n' + anchor)
Path('combat.h').write_text(hook)
shutil.copyfile(Path(__file__).with_name('observe.h'), 'observe.h')
source = (code / 'export.c').read_text()
# Keep the same tick, roster, combat and verification hooks without a second viewer.
source = replace_once(source, '#if defined(H1_STUCK_GRENADE_KILLS) && !defined(__EMSCRIPTEN__)',
                      '#if 1')
source = replace_once(source, 'getenv("H1_EXPORT_STUCK_ONLY") != NULL', '1')
Path('observer.c').write_text(source)
args[args.index(export['file'])] = str(build / 'observer.c')
args.insert(1, '-I' + str(code))
assert not Path(args[args.index('-o')+1]).is_symlink()
subprocess.run(args, check=True)
link, = [p for p in build.glob('CMakeFiles/*/link.txt') if 'h1-film.js' in p.read_text()]
subprocess.run(['cmake', '-E', 'cmake_link_script', str(link)], check=True)
shutil.copyfile('h1-film.js', out / 'h1-film.cjs')
subprocess.run(['wasm-opt', 'h1-film.wasm', '--all-features', '--strip-debug',
                '--strip-dwarf', '-o', str(out / 'h1-film.wasm')], check=True)
print('ready', port, flush=True)
