import json, sys
sys.argv=[sys.argv[0],'/home/claude/kinfold/public/garments']
src=open('cut.py').read()
head=src.split('# ---- Women: front and back views')[0]
exec(head)
im=Image.open('vell-products.png').convert('RGBA')
k=im.width/960
items=[("feather-jacket",26,224,28,214),("satin-wide-trouser",304,412,22,236),("sage-pleated-gown",530,666,12,242),
("satin-wrap-dress",70,176,246,466),("billow-blouse",508,688,240,452),("powder-long-coat",64,178,484,698),
("sculpted-ruffle-top",530,672,508,682),("pleated-maxi-skirt",754,916,484,700)]
for name,x0,x1,y0,y1 in items:
    save(im.crop((round(x0*k)-10,round(y0*k)-10,round(x1*k)+10,round(y1*k)+10)),f"women/{name}.webp",False)
for r in records: print(json.dumps(r))
