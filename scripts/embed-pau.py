"""Inject the verified public OSM snapshot into the standalone game without runtime network."""
import pathlib,json,hashlib
root=pathlib.Path(__file__).resolve().parents[1]
game=root/'games/pau-overdrive/index.html'
snapshot=root/'games/pau-overdrive/pau-map.json'
raw=snapshot.read_text()
data=json.loads(raw)
assert data['name']=='Pau, France' and data['license']=='ODbL 1.0'
assert len(data['data']['elements'])>500
text=game.read_text()
marker='const EMBEDDED_MAP=null; // BUILD_PAU_SNAPSHOT'
assert text.count(marker)==1
# Escape HTML parser boundaries and U+2028/2029 safely in JS literal.
packed=json.dumps(data,ensure_ascii=True,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
game.write_text(text.replace(marker,'const EMBEDDED_MAP='+packed+'; // BUILD_PAU_SNAPSHOT'))
print('PASS embedded OSM snapshot sha256:',hashlib.sha256(snapshot.read_bytes()).hexdigest())
