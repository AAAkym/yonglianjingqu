"""Independent, native-resolution COLMAP for the support flight and stills.

GPS and gimbal orientation propose loop closures. They do not create tracks
or replace bundle-adjusted poses. All final cameras require geometric matches.
"""
import argparse
from contextlib import closing
import fcntl
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
import time
import numpy as np
import pycolmap as c

CODES=('0025','0026','0031','0032','0050','0051')


def extract(work,group,names,threads):
    if not names:return
    with (work/'features.lock').open('w') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        _extract(work,group,names,threads)


def _extract(work,group,names,threads):
    db=work/'december.db'
    if db.exists():
        # End the SQLite read transaction *and close the handle* before
        # entering COLMAP's separate C++ SQLite library on the same WAL.
        with closing(sqlite3.connect('file:'+str(db)+'?mode=ro',uri=True)) as conn:
            known=dict(conn.execute('select name,camera_id from images join descriptors using(image_id)'))
    else:known={}
    missing=[n for n in names if n not in known]
    if not missing:return
    prefix='air/' if group=='air' else '0'
    previous=next((i for k,i in known.items() if k.startswith(prefix)),None)
    width,height=(4032,2268) if group=='air' else (3840,2160)
    opts=c.ImageReaderOptions(camera_model='SIMPLE_RADIAL',camera_params=f'{width*24/36},{width/2},{height/2},0')
    if previous is not None:opts=c.ImageReaderOptions(existing_camera_id=previous)
    print('initialising',group,len(missing),'camera',previous,flush=True)
    c.extract_features(db,work/'images',missing,camera_mode=c.CameraMode.SINGLE,reader_options=opts,
        extraction_options=c.FeatureExtractionOptions(num_threads=threads,max_image_size=4096,
        sift={'max_num_features':14500 if group=='air' else 6800,'first_octave':0}),device=c.Device.cpu)


def ingest(work,groups,threads):
    """Consume atomic PNGs as they appear. The extractor writes *.partial.png
    until a file is complete. The final manifest is rechecked by run()."""
    deadline=time.monotonic()+3600
    for group in groups:
        if group=='air':continue
        scope=work/'images'/group
        loaded=set()
        while not (work/(group+'.json')).exists():
            pending=sorted({group+'/'+p.name for p in scope.glob('f?????.png')}-loaded)
            if len(pending)>=24:
                names=pending[:60]
                # Bound SIFT resident memory and release all native handles
                # before the next 4K chunk opens the database.
                subprocess.run([sys.executable,str(Path(__file__).resolve()),str(work),'batch',
                    '--threads',str(threads),'--groups',group,'--names',*names],check=True)
                loaded.update(names)
                continue
            if time.monotonic()>deadline:raise TimeoutError('Waiting for '+group)
            time.sleep(3)


def priors(frames):
    P=np.array([f['aerial'] for f in frames])
    ctr=np.stack([(P[:,1]-120.712)*94649.,(P[:,0]-31.8454)*110880.,P[:,2]],1)
    yaw,pitch=np.deg2rad(P[:,3:5]).T
    vec=np.stack([np.sin(yaw)*np.cos(pitch),np.cos(yaw)*np.cos(pitch),np.sin(pitch)],1)
    return ctr,vec


def links(frames):
    pairs=set()
    P,F=priors(frames)
    code=np.array([f['code'] if f['frame'] is not None else 'air' for f in frames])
    video=code!='air'
    for s in CODES:
        ids=np.flatnonzero(code==s)
        for distance in (1,2,5,10,18):
            for i,j in zip(ids,ids[distance:]):pairs.add((int(i),int(j)))
    air=np.flatnonzero(~video)
    for i in air:
        for j in air:
            if i<j:pairs.add((int(i),int(j)))
    for i in [*air,*np.flatnonzero(video)[::4]]:
        h=max(6.,P[i,2])
        length=min(550.,h/max(.10,-F[i,2]))
        samples=P[i]+F[i]*np.asarray([.46,.74,1.,1.3,1.65])[:,None]*length
        ray=samples[None]-P[:,None]
        delta=np.linalg.norm(ray,axis=2)
        cone=1.-np.sum(ray*F[:,None],axis=2)/np.maximum(delta,.01)
        score=np.min(cone+.04*abs(np.log(np.maximum(.01,delta)/length)),axis=1)+.14*(1.-F@F[i])
        selected=[]
        for j in np.argsort(score):
            if not video[j] or (code[i]==code[j] and abs(i-j)<28):continue
            if any(abs(j-k)<6 for k in selected):continue
            selected.append(j)
            pairs.add(tuple(sorted((int(i),int(j)))))
            if len(selected)>=(6 if video[i] else 23):break
    return sorted(pairs)


def match(work,threads,cuda=False):
    db=work/'december.db'
    options=c.FeatureMatchingOptions(num_threads=threads)
    if cuda:
        assert c.has_cuda
        options.gpu_index='0'
        options.max_num_matches=16384
    print('SIFT matching device', 'CUDA' if cuda else 'CPU',flush=True)
    c.match_image_pairs(db,matching_options=options,
        pairing_options=c.ImportedPairingOptions(block_size=55,match_list_path=work/'loops.txt'),
        device=c.Device.cuda if cuda else c.Device.cpu)


def accelerate_match(work,threads):
    # Run in a separate process: the CUDA 12 COLMAP wheel must not shadow
    # PyTorch's CUDA 13 libraries or the CPU-only reconstruction environment.
    gpu_env=work.parent/'.colmapcuda/bin/python'
    if gpu_env.exists():
        try:
            free=int(subprocess.check_output(['nvidia-smi','--query-gpu=memory.free',
                '--format=csv,noheader,nounits']).splitlines()[0])
            if free>2050:
                cmd=[str(gpu_env),str(Path(__file__).resolve()),str(work),'gpu-match','--threads',str(threads)]
                gpu=subprocess.run(cmd)
                if gpu.returncode==0:return
                print('GPU matcher returned',gpu.returncode,'resume verified pairs on CPU',flush=True)
        except (OSError,ValueError,subprocess.SubprocessError) as exc:
            print('CUDA unavailable',exc,flush=True)
    match(work,threads)


def run(work,stages,groups,threads,compact=False):
    db=work/'december.db'
    if 'ingest' in stages:ingest(work,groups,threads)
    if 'gpu-match' in stages:match(work,threads,True)
    if 'extract' in stages:
        if 'air' in groups:
            names=sorted('air/'+p.name for p in (work/'images/air').glob('*.jpg'))
            if len(names)!=34:raise ValueError(len(names))
            extract(work,'air',names,threads)
        for code in groups:
            if code=='air':continue
            frames=json.loads((work/(code+'.json')).read_text())
            extract(work,code,[f['name'] for f in frames],threads)
    if 'match' in stages:
        frames=json.loads((work/'capture.json').read_text())['frames']
        names=[f['name'] for f in frames]
        with closing(sqlite3.connect('file:'+str(db)+'?mode=ro',uri=True)) as conn:
            actual={r[0] for r in conn.execute('select name from images join descriptors using(image_id)')}
            assert set(names)==actual
            print('input cameras',list(conn.execute('select camera_id,width,height from cameras')),flush=True)
        pairs=links(frames)
        pairfile=work/'loops.txt'
        pairfile.write_text(''.join(f'{names[i]} {names[j]}\n' for i,j in pairs))
        print('matching',len(pairs),flush=True)
        accelerate_match(work,threads)
    if 'map' in stages:
        output=work/'models'
        output.mkdir(exist_ok=True)
        options=c.GlobalPipelineOptions(num_threads=threads,random_seed=1217,min_model_size=14)
        options.mapper.num_threads=threads
        options.mapper.random_seed=1217
        options.mapper.keep_max_num_tracks=425000
        options.mapper.track_required_tracks_per_view=1150
        options.mapper.bundle_adjustment.refine_principal_point=False
        options.mapper.bundle_adjustment.refine_extra_params=True
        if compact:
            # Solve the global camera graph on a spatially balanced subset of
            # tracks. Keep the complete feature and correspondence database for
            # subsequent triangulation, including all native resolution images.
            options.mapper.keep_max_num_tracks=171000
            options.mapper.track_required_tracks_per_view=530
            options.mapper.ba_num_iterations=2
            options.mapper.skip_retriangulation=True
            options.mapper.bundle_adjustment.ceres.solver_options.max_num_iterations=65
            options.mapper.bundle_adjustment.ceres.solver_options.num_threads=threads
        models=c.global_mapping(db,work/'images',output,options=options)
        for key,model in models.items():
            print('model',key,model.summary(),[cam.params for cam in model.cameras.values()],flush=True)
        if not models:raise RuntimeError('No connected reconstruction')


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('work',type=Path)
    p.add_argument('stages',nargs='+',choices=['extract','match','map','ingest','gpu-match','batch'])
    p.add_argument('--names',nargs='+')
    p.add_argument('--groups',nargs='+',choices=('air',*CODES),default=['air',*CODES])
    p.add_argument('--threads',type=int,default=7)
    p.add_argument('--compact',action='store_true')
    a=p.parse_args()
    if a.stages==['batch']:extract(a.work.resolve(),a.groups[0],a.names,a.threads)
    else:run(a.work.resolve(),a.stages,a.groups,a.threads,a.compact)
