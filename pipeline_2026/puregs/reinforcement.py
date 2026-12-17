"""Inventory additional real observations, keeping original captures read-only.

The contact sheets are review aids. The registration and training stages read
the native files or lossless full resolution keyframes, never the sheets.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import cv2
import numpy as np
from PIL import Image,ImageOps

PARK=(31.84455,120.71353)
SOURCE=Path('/mnt/work/AI/AI-Workspace/yonglianjingqu/12月17日支援')
SRT=r'FrameCnt:\s*(\d+),[^\n]*\n[^\n]*\n([^\n]+)'
FIELDS=('latitude','longitude','rel_alt','gb_yaw','gb_pitch','gb_roll','focal_len','dzoom_ratio','iso')


def field(name,s,default=np.nan):
    match=re.search(r'\b'+name+r': ([-\d.]+)',s)
    return float(match[1]) if match else default


def ok(ll):
    return 111200**2*((ll[0]-PARK[0])**2+(.85*(ll[1]-PARK[1]))**2)<1300**2


def telemetry(path):
    rows=[]
    for k,values in re.findall(SRT,path.read_text(encoding='utf-8-sig')):
        rows.append([int(k)-1,*[field(name,values) for name in FIELDS]])
    data=np.array(rows)
    assert np.all(data[:,0]==np.arange(len(data)))
    return data


def photo(f):
    with Image.open(f) as img:
        exif=img.getexif()
        exif_detail=exif.get_ifd(34665)
        width,height=img.size
    with f.open('rb') as fp:
        xmp=fp.read(64000).decode('latin1')
    names=('GpsLatitude','GpsLongitude','RelativeAltitude','GimbalYawDegree','GimbalPitchDegree','GimbalRollDegree')
    tags=dict(re.findall(r'drone-dji:(\w+)="([-+\d.]+)"',xmp))
    row=[float(tags[k]) for k in names if k in tags]
    allowed=ok(row) if len(row)==6 else None
    return dict(width=width,height=height,exif_35mm=exif_detail.get(41989),
        time=exif_detail.get(36867),aerial=row or None,near_park=allowed)


def video(f):
    data=telemetry(f.with_suffix('.SRT'))
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
        '-show_entries','stream=codec_name,width,height,avg_frame_rate,nb_frames,duration','-of','json',str(f)]))['streams'][0]
    flags=np.asarray([ok(v[1:]) for v in data])&np.isfinite(data).all(1)&(data[:,5]>=-91)&(data[:,5]<50)
    assert int(info['nb_frames'])==len(data)
    summary={k:[round(float(np.percentile(x,0)),6),round(float(np.percentile(x,100)),6)] for k,x in zip(FIELDS,data[flags,1:].T)}
    return dict(**info,valid=int(flags.sum()),rejected_telemetry=int((~flags).sum()),bounds=summary)


def sheet(frames,dest,width=296,cols=5):
    h=int(width*.5625)
    out=np.full((((len(frames)+cols-1)//cols)*(h+22),cols*width,3),31,dtype=np.uint8)
    for i,(desc,raw) in enumerate(frames):
        y,x=divmod(i,cols);x*=width;y*=h+22
        out[y:y+h,x:x+width]=cv2.resize(raw,(width,h),interpolation=cv2.INTER_AREA)
        cv2.putText(out,desc,(x+5,y+h+16),cv2.FONT_HERSHEY_SIMPLEX,.46,(237,244,237),1,cv2.LINE_AA)
    assert cv2.imwrite(str(dest),out,[cv2.IMWRITE_JPEG_QUALITY,90])


def run(src,out):
    out.mkdir(exist_ok=True,parents=True)
    report=[]
    for group,files in [('aerial',sorted(src.glob('*.JPG'))),('mobile',sorted((src/'手机拍').glob('*.jpg'))),
                        ('flight',sorted(src.glob('*.MP4')))]:
        slides=[]
        for i,f in enumerate(files):
            code='p%02d'%i if group=='mobile' else f.stem.split('_')[-2]
            record=dict(path=str(f.relative_to(src)),code=code,group=group,bytes=f.stat().st_size)
            if group=='flight':
                record.update(video(f))
                cap=cv2.VideoCapture(str(f),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,2])
                ids=np.unique(np.linspace(0,int(record['nb_frames'])-1,5,dtype=int))
                for k in ids:
                    cap.set(cv2.CAP_PROP_POS_FRAMES,int(k))
                    ok_,img=cap.read()
                    if ok_:slides.append((f'{code}  f{k}',cv2.resize(img,(576,324),interpolation=cv2.INTER_AREA)))
                cap.release()
                print(code,record['valid'],record['rejected_telemetry'],record['bounds']['rel_alt'],flush=True)
            else:
                record.update(photo(f))
                raw=cv2.imread(str(f),cv2.IMREAD_REDUCED_COLOR_4)
                slides.append((code+(' EXCLUDED' if record['near_park']==False else ''),raw))
            report.append(record)
        sheet(slides,out/(group+'.jpg'),width=252)
    (out/'inventory.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print('files',len(report),'size',sum(r['bytes'] for r in report))


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('out',type=Path)
    ap.add_argument('--source',type=Path,default=SOURCE)
    a=ap.parse_args()
    cv2.setNumThreads(2)
    run(a.source,a.out)
