"""Bundle the project into one self-contained HTML file (for sharing/embedding)."""
import re,sys,pathlib
root=pathlib.Path(__file__).parent
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="(.+?)">',lambda m:'<style>'+(root/m.group(1)).read_text()+'</style>',html)
html=re.sub(r'<script src="(.+?)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text()+'</script>',html)
import base64
def inline_assets(t):
    return re.sub(r'url\((?:\.\./)?assets/([\w.]+)\)',lambda m:'url(data:image/jpeg;base64,'+base64.b64encode((root/'assets'/m.group(1)).read_bytes()).decode()+')',t)
html=inline_assets(html)
out=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else root/'dist.html');out.write_text(html);print(out)
