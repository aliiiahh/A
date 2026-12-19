#!/usr/bin/env python3
"""Safe CSS tidy: drops declarations that a later rule with the *same selector in the same condition* overrides,
drops rules whose selectors mention classes/ids that exist nowhere in the sources, removes empty rules.
Usage: python3 scripts/css-tidy.py app.css [sources...]"""
import re,sys
def strip_comments(s): return re.sub(r'/\*.*?\*/','',s,flags=re.S)
def parse(s,i=0,top=True):
    nodes=[];n=len(s)
    while i<n:
        while i<n and s[i].isspace(): i+=1
        if i>=n: break
        if s[i]=='}':
            return nodes,i+1
        j=i;depth=0
        while j<n and s[j] not in '{;}':
            if s[j] in '"\'' :
                q=s[j];j+=1
                while j<n and s[j]!=q: j+=2 if s[j]=='\\' else 1
            if s[j:j+4]=='url(' :
                k=s.index(')',j);j=k
            j+=1
        head=s[i:j].strip()
        if j>=n: break
        if s[j]==';': nodes.append(('stmt',head));i=j+1;continue
        if s[j]=='}': i=j;continue
        if head.startswith('@') and not head.startswith('@font-face') and not head.startswith('@keyframes') and not head.startswith('@-webkit-keyframes'):
            ch,i=parse(s,j+1,False);nodes.append(('at',head,ch))
        else:
            k=j+1;d=1
            while k<n and d:
                if s[k]=='{':d+=1
                elif s[k]=='}':d-=1
                elif s[k] in '"\'':
                    q=s[k];k+=1
                    while k<n and s[k]!=q:k+=2 if s[k]=='\\' else 1
                elif s[k:k+4]=='url(':k=s.index(')',k)
                k+=1
            body=s[j+1:k-1].strip()
            if head.startswith('@'): nodes.append(('raw',head,body))
            else: nodes.append(('rule',re.sub(r'\s+',' ',head),decls(body)))
            i=k
    return nodes,i
def decls(b):
    out=[];cur='';q=None;p=0
    for ch in b+';':
        if q:
            cur+=ch
            if ch==q:q=None
            continue
        if ch in '"\'':q=ch;cur+=ch;continue
        if ch=='(':p+=1
        if ch==')':p-=1
        if ch==';' and p==0:
            if ':' in cur:
                k,v=cur.split(':',1);k=k.strip();v=v.strip();imp=bool(re.search(r'!\s*important\s*$',v))
                v=re.sub(r'\s*!\s*important\s*$','',v)
                out.append([k,v,imp])
            cur=''
        else:cur+=ch
    return out
def flat(nodes,cond=''):
    for nd in nodes:
        if nd[0]=='rule':yield cond,nd
        elif nd[0]=='at':
            yield from flat(nd[2],cond+'@'+re.sub(r'\s+',' ',nd[1]))
css=strip_comments(open(sys.argv[1]).read())
src=''.join(open(f).read() for f in sys.argv[2:])
nodes,_=parse(css)
rules=list(flat(nodes))
# 1) override pruning
seen={}
removed=0
for cond,nd in reversed(rules):
    key=(cond,nd[1]);m=seen.setdefault(key,{})
    keep=[]
    for d in reversed(nd[2]):
        prop=d[0];later=m.get(prop)
        if later is not None and later>=d[2]:removed+=1;continue
        m[prop]=max(d[2],m.get(prop,False)) if later is not None else d[2]
        keep.append(d)
    nd[2][:]=list(reversed(keep))
# 2) dead selectors
def dead(sel):
    for t in re.findall(r'[.#]([A-Za-z_][\w-]*)',re.sub(r'\[[^\]]*\]|:[a-z-]+\([^)]*\)','',sel)):
        if len(t)>=4 and t not in src and not re.fullmatch(r'[0-9a-fA-F]{3,8}',t):return True
    return False
deadn=0
def clean(nodes):
    global deadn
    out=[]
    for nd in nodes:
        if nd[0]=='rule':
            sels=[x.strip() for x in re.split(r',(?![^(]*\))',nd[1])]
            live=[x for x in sels if not dead(x)]
            deadn+=len(sels)-len(live)
            if not live or not nd[2]:continue
            nd=('rule',', '.join(live),nd[2])
        elif nd[0]=='at':
            ch=clean(nd[2])
            if not ch:continue
            nd=('at',nd[1],ch)
        out.append(nd)
    return out
nodes=clean(nodes)
def emit(nodes,ind=''):
    o=[]
    for nd in nodes:
        if nd[0]=='rule':o.append(ind+nd[1]+'{'+';'.join(k+':'+v+(' !important' if i else '') for k,v,i in nd[2])+'}')
        elif nd[0]=='at':o.append(ind+nd[1]+'{\n'+emit(nd[2],ind+' ')+'\n'+ind+'}')
        elif nd[0]=='raw':o.append(ind+nd[1]+'{'+nd[2]+'}')
        else:o.append(ind+nd[1]+';')
    return '\n'.join(o)
res=emit(nodes)+'\n'
open(sys.argv[1],'w').write(res)
print('removed overridden decls:',removed,'dead selectors:',deadn,'bytes',len(css),'->',len(res))
