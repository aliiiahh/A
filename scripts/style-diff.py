import json,sys
a=json.load(open(sys.argv[1]));b=json.load(open(sys.argv[2]));n=0
for k in a:
    if len(a[k])!=len(b[k]):print(k,'len',len(a[k]),len(b[k]));n+=1;continue
    for x,y in zip(a[k],b[k]):
        if x!=y:
            n+=1
            if n<8:
                xs=x.split('|');ys=y.split('|');print(k,xs[0],[(i,p,q) for i,(p,q) in enumerate(zip(xs,ys)) if p!=q][:4])
print('diffs',n)
