#!/usr/bin/env python3
"""Make the GitHub Pages copy of Greywater from the game's source folder.

    python3 tools/build.py <game folder>

Copies index.html and the scripts it loads, serves three.js from this site
instead of a CDN, and rewords the few lines that mention Claude, which is not
available here. Stops if the game's wording has changed, so nothing is missed.
"""
import pathlib, re, shutil, sys

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(__file__).resolve().parent.parent
CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'

SWAPS = {
    'index.html': [
        (CDN, 'vendor/three.min.js'),
        ('<meta name="claude:search"', '<meta name="description"'),
        (' Say or type anything to a character and Claude answers as them.', ''),
    ],
    'game.js': [
        (', or <b>T</b> to say something of your own. Characters answer you themselves, using your Claude account.</p>', '.</p>'),
    ],
}

def swap(name, text):
    for old, new in SWAPS.get(name, []):
        if text.count(old) != 1:
            sys.exit(f'{name}: expected once, found {text.count(old)} times: {old[:70]}')
        text = text.replace(old, new)
    return text

page = (src / 'index.html').read_text()
# most scripts are tags in the page; the big sound files are loaded later by game.js
names = set(re.findall(r'src="([\w-]+\.js)"', page))
names |= {n for n in re.findall(r"['\"`]([\w-]+\.js)['\"`]", (src / 'game.js').read_text())}
missing = [n for n in names if not (src / n).is_file()]
if missing:
    sys.exit(f'missing scripts: {missing}')
for old in out.glob('*.js'):
    if old.name not in names:
        old.unlink()
for n in sorted(names | {'index.html'}):
    if n in SWAPS:
        (out / n).write_text(swap(n, (src / n).read_text()))
    else:
        shutil.copyfile(src / n, out / n)
    if n == 'retinue.js':  # may already be reworded in the game
        (out / n).write_text((out / n).read_text().replace("Stephen's rule: whoever", 'The rule: whoever'))
# this copy is public, so no personal names in the code
named = [p.name for p in out.glob('*.js') if re.search(r'\bstephen\b', p.read_text(), re.I)]
if named:
    sys.exit(f'personal name in: {named}')
print(f'{len(names)} scripts and index.html written to {out}')
