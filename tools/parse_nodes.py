import re,json,sys
HERBS="Peacebloom Silverleaf Earthroot Mageroyal Briarthorn Stranglekelp Bruiseweed Wild Steelbloom|Grave Moss|Kingsblood|Liferoot|Fadeleaf|Goldthorn|Khadgar's Whisker|Wintersbite|Firebloom|Purple Lotus|Arthas' Tears|Sungrass|Blindweed|Ghost Mushroom|Gromsblood|Golden Sansam|Dreamfoil|Mountain Silversage|Plaguebloom|Icecap|Black Lotus".split('|')
HERBS=HERBS[0].split(' ')[:7]+HERBS[1:]  # first chunk space separated
HERBS=[h for h in HERBS]
HERBS[0:7]=["Peacebloom","Silverleaf","Earthroot","Mageroyal","Briarthorn","Stranglekelp","Bruiseweed"]
HERBS.insert(7,"Wild Steelbloom")
ORES=["Copper Vein","Tin Vein","Silver Vein","Iron Deposit","Gold Vein","Mithril Deposit","Truesilver Deposit","Small Thorium Vein","Rich Thorium Vein","Dark Iron Deposit","Incendicite Mineral Vein","Lesser Bloodstone Deposit","Indurium Mineral Vein"]
want=set(HERBS)|set(ORES)
def parse(s,i):
    s_=s
    while s[i]==' ':i+=1
    c=s[i]
    if c=='{':
        i+=1;arr=[];d={};
        while True:
            while s[i] in ' ,':i+=1
            if s[i]=='}':return (d if d else arr),i+1
            if s[i]=='[':
                j=s.index(']',i);k=int(s[i+1:j]);i=s.index('=',j)+1
                v,i=parse(s,i);d[k]=v
            else:
                v,i=parse(s,i);arr.append(v)
    if c=='"':
        j=i+1
        while s[j]!='"':
            j+= 2 if s[j]=='\\' else 1
        return s[i+1:j],j+1
    m=re.match(r'nil|true|false|-?[\d.]+(e-?\d+)?',s[i:])
    t=m.group(0);i+=len(t)
    return (None if t=='nil' else t=='true' if t in('true','false') else float(t)),i
out={}
for line in open(sys.argv[1],encoding='utf-8'):
    m=re.match(r'\[(\d+)\] = ',line)
    if not m:continue
    nm=re.match(r'\[\d+\] = \{"([^"]*)"',line)
    if not nm or nm.group(1) not in want:continue
    v,_=parse(line,m.end())
    sp=v[3] if len(v)>3 else None
    if not sp:continue
    n=v[0]
    for z,pts in sp.items():
        out.setdefault(n,{}).setdefault(z,[]).extend([[round(p[0],1),round(p[1],1)] for p in pts if p and p[0]>=0])
json.dump(out,open(sys.argv[2],'w'),separators=(',',':'))
zones={}
for n,zs in out.items():
    for z,p in zs.items():zones[z]=zones.get(z,0)+len(p)
print(sorted(zones.items(),key=lambda x:-x[1]))
for n in HERBS+ORES: print(n, sum(len(p) for p in out.get(n,{}).values()), len(out.get(n,{})))
