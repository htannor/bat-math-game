"""Bundle the project into one self-contained HTML file (for sharing/embedding)."""
import base64, mimetypes, pathlib, re, sys

root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text()
html = re.sub(r'<link rel="stylesheet" href="(.+?)">', lambda m: '<style>' + (root / m.group(1)).read_text() + '</style>', html)
html = re.sub(r'<script src="(.+?)"></script>', lambda m: '<script>' + (root / m.group(1)).read_text() + '</script>', html)

def data_uri(fname):
    mime = mimetypes.guess_type(fname)[0] or 'image/jpeg'
    b64 = base64.b64encode((root / 'assets' / fname).read_bytes()).decode()
    return f'data:{mime};base64,{b64}'

html = re.sub(r'url\((?:\.\./)?assets/([\w.]+)\)', lambda m: f'url({data_uri(m.group(1))})', html)
html = re.sub(r'src="assets/([\w.]+)"', lambda m: f'src="{data_uri(m.group(1))}"', html)

out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / 'dist.html')
out.write_text(html)
print(out)
