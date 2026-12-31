import sys
from PIL import Image
# crop.py out k  file x0 y0 x1 y1 [file ...]  (tiles) side by side
o,k,*r=sys.argv[1:]; k=int(k); L=[]
for i in range(0,len(r),5):
    f=r[i]; b=[int(v)*16 for v in r[i+1:i+5]]; L.append(Image.open(f).convert('RGB').crop(b))
S=Image.new('RGB',(sum(i.width for i in L)*k+8*(len(L)-1),max(i.height for i in L)*k),'white'); x=0
for i in L: S.paste(i.resize((i.width*k,i.height*k),0),(x,0)); x+=i.width*k+8
S.save(o); print(S.size)
