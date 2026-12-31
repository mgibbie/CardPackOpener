# backface_train.py: makes backface.json, the small net tools/sprites/backface.mjs uses to see a face in a back-facing row.
# It learns from the sheets themselves: Down and DownRight are fronts, UpRight and Up are backs, in Idle, Walk and Attack of the
# real SpriteCollab sheets (micasurvivor/assets, node tools/cloud/fetch-assets.mjs) and the made "-polished" ones.
# Only the weights are kept, none of the pictures. One quarter of the creatures (crc32 of the number, % 4 == 2; Feliger -127 is
# among them) is held out and scored at the end. Needs numpy, pillow and torch (CPU is enough: about 4 minutes).
#   python tools/sprites/backface_train.py          (writes tools/sprites/backface.json)
import base64, json, os, zlib
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from PIL import Image
C = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')) + '/'
N = 28; FOLD = 2; K = 4; EP = 9
def prep(fr):
    a=np.asarray(fr,dtype=np.float32);m=a[...,3]>=128
    if m.sum()<20:return None
    ys,xs=np.where(m);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=a.shape[:2];s=N/max(h,w)
    th,tw=max(1,round(h*s)),max(1,round(w*s));yi=np.minimum(h-1,((np.arange(th)+.5)*h/th).astype(int));xi=np.minimum(w-1,((np.arange(tw)+.5)*w/tw).astype(int))
    b=a[yi][:,xi];o=np.zeros((N,N,4),np.float32);oy,ox=N-th,(N-tw)//2;o[oy:oy+th,ox:ox+tw]=b
    al=(o[...,3]>=128)*1.;o=o/255*al[...,None];o[...,3]=al;return o
X=[];M=[]
def add(d,a,tag,n):
    for an in ('Walk','Idle','Attack'):
        p=f'{d}/{an}.png'
        if an not in a or not os.path.exists(p) or a[an].get('r',8)!=8:continue
        im=Image.open(p).convert('RGBA');w,h,k=a[an]['w'],a[an]['h'],a[an]['n']
        for r in (0,1,3,4):
            for c in ([0,k//4,k//2] if tag=='real' else range(k)):
                q=prep(im.crop((c*w,r*h,c*w+w,r*h+h)))
                if q is not None:X.append(q);M.append((tag,n,an,r,c))
R = json.loads(os.popen(f'node -e "const G={{}};global.G=G;require(\'{C}micasurvivor/js/data/sprites-meta.js\');console.log(JSON.stringify(G.SPRITE_META))"').read())
for n,m in R.items():
    if m.get('src') or 'a' not in m:continue
    d=C+'micasurvivor/assets/pokemon/'+n
    if os.path.exists(d+'/Walk.png'):add(d,m['a'],'real',n)
S=C+'spritelab/sets/'
for s in sorted(os.listdir(S)):
    if s.endswith('-polished'):
        for n,m in json.load(open(S+s+'/meta.json')).items():add(S+s+'/'+n,m['a'],s,n)
X = torch.tensor(np.stack(X).transpose(0, 3, 1, 2).astype(np.float32))
torch.manual_seed(1)
g=np.array([zlib.crc32((m[1]).encode())% K for m in M]);y=torch.tensor([1. if m[3] in(0,1) else 0. for m in M]);
tr=torch.tensor(np.where(g!=FOLD)[0])
class Net(nn.Module):
    def __init__(s):
        super().__init__();c=[4,20,32,48,64];s.c=nn.ModuleList([nn.Conv2d(c[i],c[i+1],3,padding=1,bias=False) for i in range(4)]);s.b=nn.ModuleList([nn.BatchNorm2d(c[i+1]) for i in range(4)]);s.f=nn.Linear(64*9,32);s.o=nn.Linear(32,1)
    def forward(s,x):
        for i in range(4):
            x=F.relu(s.b[i](s.c[i](x)));x=F.max_pool2d(x,2) if i<3 else x
        x=F.dropout(x.flatten(1),.4,s.training);return s.o(F.dropout(F.relu(s.f(x)),.2,s.training))[:,0]
n=Net();op=torch.optim.AdamW(n.parameters(),2e-3,weight_decay=1e-2);B=128;T=EP*(len(tr)//B);sch=torch.optim.lr_scheduler.OneCycleLR(op,6e-3,total_steps=T+1)
def aug(x):
    if torch.rand(1)<.5:x=x.flip(3)
    p=torch.where(torch.rand(len(x),1)<.5,torch.tensor([[0,1,2]]),torch.stack([torch.randperm(3) for _ in range(len(x))]));r=torch.gather(x[:,:3],1,p[:,:,None,None].expand(-1,-1,28,28))   # colours swapped about: shape and contrast, not hue
    r=r*(.7+.5*torch.rand(len(x),1,1,1));x=torch.cat([r.clamp(0,1),x[:,3:]],1)
    return torch.roll(x,(int(torch.randint(-1,2,(1,))),int(torch.randint(-1,2,(1,)))),(2,3))
for e in range(EP):
    p=tr[torch.randperm(len(tr))]
    for i in range(len(tr)//B):
        j=p[i*B:i*B+B];l=F.binary_cross_entropy_with_logits(n(aug(X[j])),y[j]*.94+.03);op.zero_grad();l.backward();op.step();sch.step()
n.eval()
with torch.no_grad():
    te=np.where(g==FOLD)[0];o=torch.cat([(n(X[k])+n(X[k].flip(3)))/2 for k in torch.tensor(te).split(512)]).numpy()
yy = y.numpy()[te] > 0
print('held-out creatures, one frame at a time: right', ((o > 0) == yy).mean().round(3))
d = n.state_dict(); L=[]
def q(a):
    a=a.numpy();s=float(np.abs(a).max()/127);return [s,base64.b64encode(np.round(a/s).astype(np.int8).tobytes()).decode()]
f=lambda a:[round(float(v),5) for v in a]
for i in range(4):
    W=d[f'c.{i}.weight'];g=d[f'b.{i}.weight']/torch.sqrt(d[f'b.{i}.running_var']+1e-5);b=d[f'b.{i}.bias']-g*d[f'b.{i}.running_mean']
    L.append({'conv':list(W.shape[:2]),'w':q(W*g[:,None,None,None]),'b':f(b),'pool':i<3})
for k in 'fo':L.append({'dense':list(d[k+'.weight'].shape),'w':q(d[k+'.weight']),'b':f(d[k+'.bias'])})
json.dump({'made':'2026-12-31','size':28,'layers':L},open(C + 'tools/sprites/backface.json','w'))

