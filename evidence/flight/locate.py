"""Compare the supplied JPG against the video without assuming they are identical."""
import cv2,numpy as np,csv
from pathlib import Path
root=Path(__file__).parent
src=root/'原片.mp4'
ref=root.parents[1]/'assets/scene.jpg'
def load(f):
 return cv2.imdecode(np.fromfile(f,np.uint8),0)
img=load(ref)
img=cv2.resize(img,(720,400),interpolation=cv2.INTER_AREA)
cv2.setNumThreads(4)
det=cv2.SIFT_create(nfeatures=1700)
match=cv2.BFMatcher()
kp,desc=det.detectAndCompute(img,None)
def score(im,t):
 im=cv2.resize(im,(720,400),interpolation=cv2.INTER_AREA)
 kp2,desc2=det.detectAndCompute(im,None)
 if desc2 is None or len(kp2)<3:return None
 good=[m for m,n in match.knnMatch(desc,desc2,k=2) if m.distance<0.73*n.distance]
 if len(good)<8:return None
 a=np.float32([kp[m.queryIdx].pt for m in good])
 b=np.float32([kp2[m.trainIdx].pt for m in good])
 H,mask=cv2.findHomography(a,b,cv2.RANSAC,2.5)
 if H is None or mask.sum()<8:return None
 close=mask[:,0]==1
 delta=np.linalg.norm(a[close]-b[close],axis=1)
 p=cv2.perspectiveTransform(a[:,None,:],H)[:,0]
 return [t,len(good),int(mask.sum()),round(float(np.median(delta)),2),round(float(np.median(np.linalg.norm(p-b,axis=1)[close])),3)]
rows=[row for f in sorted((root/'frames').glob('*.jpg')) if (row:=score(load(f),int(f.stem)))]
print('coarse',sorted(rows,key=lambda r:-r[2])[:8])
best=max(rows,key=lambda r:r[2])[0]
v=cv2.VideoCapture(str(src))
fps=v.get(5)
v.set(1,round((best-4)*fps))
for i in range(round(8*fps)):
 ok,im=v.read()
 if not ok:break
 row=score(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),round((v.get(1)-1)/fps,4))
 if row:rows.append(row)
with (root/'jpg-video.csv').open('w',newline='') as f:
 w=csv.writer(f); w.writerow(['t','matches','inliers','median_raw_px_at_720','median_aligned_px_at_720']);w.writerows(rows)
print('fine',sorted(rows,key=lambda r:-r[2])[:5],sorted([r for r in rows if r[2]>30],key=lambda r:r[3])[:5])
