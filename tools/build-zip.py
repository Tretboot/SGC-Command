# SGC Command · tools/build-zip.py — Release-Archiv nach v0.56-Konvention
# Nutzung: python tools/build-zip.py <version>  (z. B. 0.62)
# Ausschuss: blog/screenshots (6.6 MB), references/*.png, tools/blender|sources,
#            midi, personas, scratch, release, .git — Floppy-Budget 1.44 MB.
import zipfile, hashlib, os, sys

ver = sys.argv[1] if len(sys.argv) > 1 else '0.62'
root_files = ['index.html', 'hub.html', 'portal.html', 'test-browser.js', 'CHANGELOG.md',
              'HANDOFF.md', 'LICENSE', 'README.md', 'ROADMAP.md',
              'ART-ANFORDERUNGEN.md', 'ART-TOOLCHAIN.md', 'QUEST-ENGINE-SPEC.md',
              'INVENTAR-SPEC.md', 'LEVELEDITOR-SPEC.md', 'KONFERENZ.md', 'KONZEPT-v3.md']
files = []
for f in root_files:
    if os.path.exists(f):
        files.append(f)
for d in ('game', 'content'):
    for dp, dn, fn in os.walk(d):
        for f in fn:
            files.append(os.path.join(dp, f).replace('\\', '/'))
for dp, dn, fn in os.walk('blog'):
    if 'screenshots' in dp.replace('\\', '/'):
        continue
    for f in fn:
        if f.endswith(('.md', '.txt')):
            files.append(os.path.join(dp, f).replace('\\', '/'))
if os.path.isdir('references'):
    for f in os.listdir('references'):
        if f.endswith(('.md', '.txt')):
            files.append('references/' + f)
if os.path.isdir('tools'):
    for f in os.listdir('tools'):
        fp = os.path.join('tools', f)
        if os.path.isfile(fp) and f.endswith(('.js', '.sh', '.ps1', '.html', '.py')):
            files.append('tools/' + f)

os.makedirs('release', exist_ok=True)
out = 'release/SGC-Command-' + ver + '.zip'
zf = zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9)
for f in files:
    zf.write(f, f)
zf.close()
size = os.path.getsize(out)
h = hashlib.sha256(open(out, 'rb').read()).hexdigest()
with open(out + '.sha256', 'w') as fh:
    fh.write(h + '  SGC-Command-' + ver + '.zip\n')
print('ZIP:', out, size, 'bytes =', round(size / 1024 / 1024, 3), 'MB | entries:', len(files))
print('FLOPPY (1.44 MB = 1507328 B):', 'OK' if size < 1507328 else 'ZU GROSS')
print('SHA256:', h)