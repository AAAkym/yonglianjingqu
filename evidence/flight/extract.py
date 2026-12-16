from pathlib import Path
from datetime import datetime, timedelta
import cv2,numpy as np,hashlib,struct,csv
from PIL import Image
root=Path(__file__).parent
src=root/'原片.mp4'
shot=root.parents[1]/'assets/scene.jpg'
content=src.read_bytes()
i=content.find(b'mvhd')
if i!=-1:
 print('mvhd',struct.unpack('>II',content[i+8:i+16]))
for needle in [b'GPS',b'location',b'DJI',b'udta',b'lavc',b'Lavf',b'text',b'uuid']:
 print(needle,content.rfind(needle))
print(hashlib.sha256(content).hexdigest())
cap=cv2.VideoCapture(str(src))
fps=cap.get(5)
outdir=root/'frames'
outdir.mkdir(exist_ok=True)
target=cv2.cvtColor(np.array(Image.open(shot)),cv2.COLOR_RGB2GRAY)
target=cv2.resize(target,(160,90))
pre=None
rows=[];thumbs=[];n=0
while cap.grab():
 if n%int(fps)==0:
  ok,frame=cap.retrieve()
  assert ok
  t=int(n/fps)
  small=cv2.resize(cv2.cvtColor(frame,cv2.COLOR_BGR2GRAY),(160,90),interpolation=cv2.INTER_AREA)
  err=cv2.absdiff(small,target).mean()
  diff=0 if pre is None else cv2.absdiff(pre,small).mean()
  pre=small
  rows.append([t,n,round(diff,2),round(err,2)])
  if t%5==0:
   (outdir/f'{t:03}.jpg').write_bytes(cv2.imencode('.jpg',frame,[1,96])[1].tobytes())
   thumb=cv2.resize(frame,(320,180),interpolation=cv2.INTER_AREA)
   cv2.rectangle(thumb,(0,0),(66,22),(0,0,0),-1)
   cv2.putText(thumb,f'{t//60:02}:{t%60:02}',(4,16),cv2.FONT_HERSHEY_SIMPLEX,.55,(255,255,255),1,cv2.LINE_AA)
   thumbs.append(thumb)
 n+=1
cap.release()
with (root/'sample.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['sec','frame','deltaGray1s','deltaGrayJpg']); w.writerows(rows)
print('decoded',n,'near jpg',sorted(rows,key=lambda r:r[3])[:6],'high diffs',sorted(rows,key=lambda r:-r[2])[:10])
for page,idx in enumerate(range(0,len(thumbs),20)):
 part=thumbs[idx:idx+20]
 while len(part)%4:part.append(np.zeros_like(part[0]))
 result=np.vstack([np.hstack(part[j:j+4]) for j in range(0,len(part),4)])
 (root/f'contact-{page+1}.jpg').write_bytes(cv2.imencode('.jpg',result,[1,92])[1].tobytes())
