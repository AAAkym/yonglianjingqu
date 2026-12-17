"""Resect missing turning frames against the joint dense tracks; no interpolations."""
import json
import sqlite3
import sys
from pathlib import Path

import numpy as np
import pycolmap as c

MAXID=2147483647


def recover(work):
    directory=work/'joint'
    model=c.Reconstruction(directory/'models/0')
    db=sqlite3.connect(f'file:{work/"colmap.db"}?mode=ro',uri=True)
    ids=dict(db.execute('SELECT image_id,name FROM images'))
    registered=set(model.reg_image_ids())
    missing={i for i,name in ids.items() if i not in registered and name.startswith('video/')}
    links={i:[] for i in missing}
    for key,rows in db.execute('SELECT pair_id,rows FROM two_view_geometries WHERE rows>=15'):
        a,b=divmod(key,MAXID)
        if a in missing: links[a].append((key,b,False))
        if b in missing: links[b].append((key,a,True))
    tracked={}
    found=[]
    def observations(i):
        if i not in tracked:
            im=model.image(i)
            src=np.full(im.num_points2D(),-1,np.int64)
            for idx in im.get_observation_point2D_idxs():
                src[idx]=im.point2D(idx).point3D_id
            tracked[i]=src
        return tracked[i]
    for _ in range(4):
        progress=False
        for i in sorted(missing):
            pairs=[]
            for key,j,reverse in links[i]:
                if j not in registered: continue
                blob=db.execute('SELECT data FROM two_view_geometries WHERE pair_id=?',(key,)).fetchone()[0]
                indices=np.frombuffer(blob,np.uint32).reshape(-1,2)
                if reverse: indices=indices[:,::-1]
                matches=np.column_stack([indices[:,0],observations(j)[indices[:,1]]])
                pairs.append(matches[matches[:,1]>=0])
            if not pairs: continue
            paired=np.unique(np.concatenate(pairs),axis=0)
            if len(paired)<25: continue
            paired=paired[np.unique(paired[:,1],return_index=True)[1]]
            paired=paired[np.unique(paired[:,0],return_index=True)[1]]
            data=db.execute('SELECT rows,cols,data FROM keypoints WHERE image_id=?',(i,)).fetchone()
            uv=np.frombuffer(data[2],np.float32).reshape(data[:2])[:,:2].astype('d')
            points=np.stack([model.point3D(pid).xyz for pid in paired[:,1]])
            result=c.estimate_and_refine_absolute_pose(uv[paired[:,0]],points,model.camera(1),
                 c.AbsolutePoseEstimationOptions(ransac={'max_error':3.,'random_seed':7210,'confidence':.9999}))
            if result is None or result['num_inliers']<25 or result['num_inliers']<.35*len(points): continue
            pose=result['cam_from_world']
            adjacent=[n for n in registered if abs(n-i)<=16]
            if not adjacent: continue
            baseline=min(np.linalg.norm(pose.inverse().translation-model.image(n).projection_center()) for n in adjacent)
            if baseline>.65: continue
            if model.exists_image(i):
                model.frame(model.image(i).frame_id).set_cam_from_world(1,pose)
                model.register_frame(model.image(i).frame_id)
            else:
                model.add_image_with_trivial_frame(c.Image(name=ids[i],keypoints=uv,camera_id=1,image_id=i),pose)
            for idx,pid in paired[np.asarray(result['inlier_mask']).astype(bool)]:
                model.add_observation(int(pid),c.TrackElement(i,int(idx)))
            registered.add(i);missing.remove(i)
            found.append(dict(name=ids[i],tracks=len(points),inliers=result['num_inliers']))
            print('recovered',found[-1],flush=True)
            progress=True
        if not progress: break
    assert model.is_valid()
    export=directory/'recovered'
    export.mkdir(exist_ok=True)
    model.write(export)
    (directory/'recovered.json').write_text(json.dumps(dict(registered=found,missing=[ids[i] for i in sorted(missing)]),indent=2))
    print(model.summary(),'missing',len(missing))


if __name__=='__main__': recover(Path(sys.argv[1]).resolve())
