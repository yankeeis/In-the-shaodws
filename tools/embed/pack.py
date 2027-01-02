import os,sys,re,json,base64,shutil,glob,mimetypes
A,O=sys.argv[1],sys.argv[2];os.makedirs(O,exist_ok=True)
used=set(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'assets.json'))))
for d in 'heroes skills fx zones stage1 interactives boss-graves item-icons menu'.split():
    used|={os.path.relpath(f,A) for f in glob.glob(f'{A}/assets/{d}/*') if os.path.isfile(f)}
img=sorted(u for u in used if re.search(r'\.(png|webp|gif)$',u) and os.path.exists(f'{A}/{u}'))
def uri(p):return 'data:%s;base64,%s'%('font/ttf' if p.endswith('ttf') else 'image/'+p.rsplit('.',1)[1],base64.b64encode(open(p,'rb').read()).decode())
js={os.path.basename(f):f for f in glob.glob(A+'/assets/*.js')};html=open(A+'/index.html').read()
print(js.keys());need=re.findall(r'(?:src|href)="\./assets/([^"]+)"',html);print(need)
for n in need:
    t=open(f'{A}/assets/{n}').read()
    if n.endswith('.css'):
        t=re.sub(r'url\(([^)]+)\)',lambda m:(lambda u:m[0] if u.startswith('data:') else 'url('+uri(os.path.normpath(f'{A}/assets/{u}'))+')')(m[1].strip('"\'')),t)
    open(f'{O}/{n}','w').write(t)
packs=[];cur={};size=0
for i in img:
    u=uri(f'{A}/{i}')
    if len(cur)>=90 or size+len(u)>6_000_000:packs.append(cur);cur={};size=0
    cur[i]=u;size+=len(u)
packs.append(cur)
for k,c in enumerate(packs):open(f'{O}/pack-{k+1}.js','w').write('Object.assign(window.__pack||(window.__pack={}),'+json.dumps(c)+');')
html=re.sub(r'\s*<link rel="(manifest|icon|apple-touch-icon)"[^>]*>','',html).replace(', viewport-fit=cover','').replace(' crossorigin','').replace('./assets/','./')
hook='''<script>
(() => {
  const lookup = (path) => { try { return window.__pack?.[decodeURIComponent(path).replace(/^\\.?\\//, '')]; } catch { return undefined; } };
  window.__asset = lookup;
  const inner = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  Object.defineProperty(Element.prototype, 'innerHTML', { ...inner, set(html) {
    inner.set.call(this, typeof html === 'string' && html.includes('assets/')
      ? html.replace(/assets\\/[^"')]+?\\.(?:png|webp|gif)/g, (path) => lookup(path) || path) : html);
  } });
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(value) { src.set.call(this, (typeof value === 'string' && lookup(value)) || value); } });
})();
</script>
'''+''.join(f'<script defer src="./pack-{k+1}.js"></script>\n' for k in range(len(packs)))
html=html.replace('<title>In the Shadows</title>','<title>In the Shadows</title>\n<meta name="claude:search" content="Tamsus pikselinis veiksmo RPG žaidimas lietuvių kalba. Žaidėjas renkasi asasiną, lankininką arba magą, bėga per tamsias zonas ir du miestus, vykdo užduotis ir kovoja su devyniais bosais. Side-scrolling pixel art action RPG, platformer, browser game.">\n'+hook)
html=re.sub(r'url\([\'"]?(?:\./|/)?(assets/menu/boot[a-z-]*\.(?:webp|png))[\'"]?\)',lambda m:'url('+uri(f'{A}/{m[1]}')+')',html)
open(f'{O}/index.html','w').write(html)
m=[f for f in os.listdir(O) if f.startswith('main')]
print(len(img),[(f,os.path.getsize(f'{O}/{f}')//1024) for f in sorted(os.listdir(O))])
