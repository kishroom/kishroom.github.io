"""Build the portable demo and regenerate the browser globals from versioned JSON."""
import base64,json,mimetypes,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
target=root/'games/rain-car-demo'
schema=json.loads((root/'schemas/adv-1.0.schema.json').read_text())
demo=json.loads((target/'scenario.adv.json').read_text())
manifest=json.loads((target/'assets.json').read_text())
assets={entry['id']:entry['path'] for entry in manifest['assets']}
def js(name,obj):
    return 'window.'+name+'='+json.dumps(obj,ensure_ascii=False).replace('<','\\u003c')+';\n'
data=js('ADV_SCHEMA',schema)+js('DEMO',demo)+js('STUDIO_ASSETS',assets)
(target/'data.js').write_text(data)
html=(root/'adv.html').read_text().replace('<link rel="stylesheet" href="shared/adv-engine/style.css">','<style>'+(root/'shared/adv-engine/style.css').read_text()+'</style>')
packed={}
for path in assets.values():
    mime=mimetypes.guess_type(path)[0]
    if path.endswith('.wav'):
        mime='audio/wav'
    packed[path]='data:'+mime+';base64,'+base64.b64encode((root/path).read_bytes()).decode()
def inline(match):
    src=match[1]
    script=(root/src).read_text()
    if src=='games/rain-car-demo/data.js':
        script+=js('OfflineAssets',packed)
    return '<script>'+re.sub(r'</script',r'<\\/script',script,flags=re.I)+'</script>'
(root/'KISHROOM-ADV-Studio-offline.html').write_text(re.sub(r'<script src="([^"]+)"></script>',inline,html))
