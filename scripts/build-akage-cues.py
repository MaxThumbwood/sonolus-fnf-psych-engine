#!/usr/bin/env python3
"""Add deterministic Akage timing cues to a converted Sonolus chart."""
import gzip,json,math,sys
from pathlib import Path
chart=json.loads(Path(sys.argv[1]).read_text())['song']; p=Path(sys.argv[2]); data=json.loads(gzip.decompress(p.read_bytes()))
events=[(ms/1000,e) for ms,es in chart['events'] for e in es]
# cue types: zoom, reed animation restart, lyric index, white/black flash, camera focus.
cues={i:[] for i in range(1,7)}
cues[1].append((0,0.8,0)); cues[2].append((0,-100,0)); cues[3].append((0,-1,0)); cues[4].append((0,0,0)); cues[5].append((0,0,0))
lyric=0
for t,e in events:
 typ=e[0]
 if typ=='Set Cam Zoom' and e[1]: cues[1].append((t,float(e[1]),0))
 elif typ=='fuc': cues[2].append((t,t,0))
 elif typ=='Lyrics': cues[3].append((t,lyric,0)); lyric+=1
 elif typ=='Flash Camera': cues[4].append((t,t,float(e[1])))
 elif typ=='Flash Camera Black': cues[5].append((t,t,float(e[1])))
cues[1].extend([(1040/13,0.9,0),(1484/13,0.7,0)])
beats=0.0; last=None; begin=0.0; start=-0.08; target=-0.08
for sec in chart['notes']:
 t=beats*60/chart['bpm']; nxt=-0.08 if sec.get('mustHitSection') else 0.08
 if last is None: start=nxt; target=nxt; begin=t; last=nxt; cues[6].append((t,start,target))
 elif nxt != last:
  start=target+(start-target)*math.exp(-3.6*(t-begin));target=nxt;begin=t;last=nxt;cues[6].append((t,start,target))
 beats+=sec.get('sectionBeats',sec.get('lengthInSteps',16)/4)
data['entities']=[e for e in data['entities'] if e['archetype'] not in ('AkageCue','AkageBackground','AkageCharacters','AkageOverlay')]
for name in ['AkageBackground','AkageCharacters','AkageOverlay']:
 data['entities'].append({'archetype':name,'data':[]})
end_of_song=max(140, max(t for t,_ in events)+3, max(n[0]/1000 + (n[2] or 0)/1000 for sec in chart['notes'] for n in sec['sectionNotes'])+3)
for kind,entries in cues.items():
 unique={round(t,6):(t,v,w) for t,v,w in entries}; ordered=sorted(unique.values())
 for i,(t,v,w) in enumerate(ordered):
  end=ordered[i+1][0] if i+1<len(ordered) else end_of_song
  beat=lambda x: round(x*chart['bpm']/60,5)
  data['entities'].append({'archetype':'AkageCue','data':[{'name':'#BEAT','value':beat(t)},{'name':'endBeat','value':beat(end)},{'name':'kind','value':kind},{'name':'value1','value':v},{'name':'value2','value':w}]})
p.write_bytes(gzip.compress(json.dumps(data,separators=(',',':')).encode(),mtime=0)); print('Cue counts:',{k:len(v) for k,v in cues.items()},'lyrics:',lyric)
