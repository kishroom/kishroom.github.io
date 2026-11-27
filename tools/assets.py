"""Generate or check a game asset manifest. Requires Pillow for image metadata."""
import argparse,hashlib,json,wave
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
game=root/'games/rain-car-demo'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--write',action='store_true')
args=parser.parse_args()
entries=[]
ids=set()
hashes=set()
for p in sorted((game/'assets').rglob('*')):
    if not p.is_file():
        continue
    assert p.name==p.name.lower() and all(c.isascii() and (c.isalnum() or c in '.-') for c in p.name),p
    id='car' if p.stem=='car-night' else p.stem
    digest=hashlib.sha256(p.read_bytes()).hexdigest()
    assert id not in ids and digest not in hashes,p
    ids.add(id)
    hashes.add(digest)
    item=dict(id=id,path=p.relative_to(root).as_posix(),format=p.suffix[1:],bytes=p.stat().st_size,sha256=digest)
    assert 0<item['bytes']<=8_000_000,p
    if p.suffix=='.wav':
        with wave.open(str(p)) as f:
            item.update(hz=f.getframerate(),channels=f.getnchannels(),seconds=f.getnframes()/f.getframerate())
        item['source']='KISHROOM SOFT audio-library-v1 (a650dc5)'
    else:
        with Image.open(p) as im:
            im.verify()
            assert im.format.lower()==p.suffix[1:],p
            item.update(width=im.width,height=im.height)
        item['source']='Phase 2 original background' if id=='car' else 'KISHROOM SOFT Cinematic ADV fixture'
    item['use']='KISHROOM SOFT development fixture'
    entries.append(item)
manifest={'version':'1.0','assets':entries}
path=game/'assets.json'
if args.write:
    path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
else:
    assert manifest==json.loads(path.read_text()),'素材目録とファイルが一致しません'
print(f'{len(entries)} assets checked')
