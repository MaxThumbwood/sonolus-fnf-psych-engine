#!/usr/bin/env python3
"""Sanity checks for a locally generated AKAGE port; not a substitute for app testing."""
import gzip,json,re,sys
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]; draft=Path(sys.argv[1]); source=Path(sys.argv[2])
chart=json.loads((source/'data/AKAGE/AKAGE.json').read_text())['song']
data=json.loads(gzip.decompress((draft/'level/akage.LevelData').read_bytes()))
notes=[n for sec in chart['notes'] for n in sec['sectionNotes'] if 0<=n[1]<=7]
counts={name:sum(e['archetype']==name for e in data['entities']) for name in ['TapNote','HoldHead','OpponentNote']}
assert sum(counts.values())==len(notes),(counts,len(notes))
alt=sum(1 for e in data['entities'] if e['archetype']=='OpponentNote' and any(v.get('name')=='alternate' and v.get('value')==1 for v in e['data']))
assert alt==144,alt
skin=json.loads(gzip.decompress((draft/'skin/fnf-stage-data.gz').read_bytes()))
base=json.loads(gzip.decompress((root/'assets/skin/fnf-classic-data.gz').read_bytes()))
assert skin['sprites'][:len(base['sprites'])]==base['sprites']
assert len({s['name'] for s in skin['sprites']})==len(skin['sprites'])
image=Image.open(draft/'skin/fnf-stage-texture.png'); assert image.size==(4096,4096)
for s in skin['sprites']:
 assert 0<=s['x'] and 0<=s['y'] and s['x']+s['w']<=image.width and s['y']+s['h']<=image.height,s['name']
fields=re.findall(r"ak_\w+: '([^']+)'", (root/'shared/src/engine/data/akageSprites.ts').read_text())
pos={v:i for i,v in enumerate(fields)}
for prefix,poses in [('BF',['IDLE','LEFT','DOWN','UP','RIGHT']),('TETO',['IDLE','LEFT','DOWN','UP','RIGHT','ALTLEFT','ALTDOWN','ALTUP','ALTRIGHT'])]:
 for p,pose in enumerate(poses):
  for f in range(2):
   for color,suffix in enumerate(['','_BLACK','_WHITE']):
    assert pos[f'AK_{prefix}_{pose}_{f}{suffix}']==pos[f'AK_{prefix}_IDLE_0']+(p*2+f)*3+color
for p,pose in enumerate(['IDLE','LEFT','DOWN','UP','RIGHT']):
 for f in range(14): assert pos[f'AK_MIKU_{pose}_{f}']==pos['AK_MIKU_IDLE_0']+p*14+f
for i in range(44): assert pos[f'AK_LYRIC_{i}']==pos['AK_LYRIC_0']+i
for i in range(8): assert pos[f'AK_REED_{i}']==pos['AK_REED_0']+i
for i in range(2): assert pos[f'AK_CHIMERA_IDLE_{i}']==pos['AK_CHIMERA_IDLE_0']+i
for mode in ['play/src/engine/playData','watch/src/engine/watchData']:
 scene=(root/mode/'akage.ts').read_text()
 assert 'akLyricIndex' in scene and 'akFlashStart' in scene
 assert '79.230769' in scene and '114.153846' in scene
assert len([e for _,es in chart['events'] for e in es if e[0]=='Lyrics'])==44
for name in ['AkageBackground','AkageCharacters','AkageOverlay']:
 assert sum(e['archetype']==name for e in data['entities']) == 1, name
cues=[e for e in data['entities'] if e['archetype']=='AkageCue']
bykind={i:[] for i in range(1,7)}
for e in cues:
 d={item['name']:item['value'] for item in e['data']}; bykind[d['kind']].append(d)
for kind,rows in bykind.items():
 rows.sort(key=lambda d:d['#BEAT'])
 assert rows and all(r['#BEAT']<r['endBeat'] for r in rows)
 assert all(rows[i]['endBeat']==rows[i+1]['#BEAT'] for i in range(len(rows)-1))
assert len(bykind[3])==45
assert [r['value1'] for r in bykind[3][1:]]==list(range(44))
for kind,name in [(2,'fuc'),(3,'Lyrics'),(4,'Flash Camera'),(5,'Flash Camera Black')]:
 expected=[round(t/1000*195/60,5) for t,es in chart['events'] for e in es if e[0]==name]
 actual=[r['#BEAT'] for r in bykind[kind][1:]]
 assert actual==expected,(kind,len(actual),len(expected))
assert max(r['endBeat'] for r in bykind[1]) <= 455

print('PASS: 695 source notes, 144 alternate notes, sprite bounds and ordering, both scene scripts, 44 lyric cues.')
