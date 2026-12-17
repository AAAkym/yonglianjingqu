"""Decode corrected camera RGB directly to random-access NVMe pages while SfM runs."""
from pathlib import Path
from field import cache_images
import json

wd=Path.cwd()
meta=json.loads((wd/'capture.json').read_text())
views=[dict(name=d['name'],width=1920,height=1080,fx=1495.2620590044528,radial=-0.00058173482624273719)
       for d in meta['frames']]
views.extend(dict(name=d['name'],width=2000,height=1500,radial=0.) for d in meta['hd'])
cache_images(wd,views)
print('cached',len(views),'full-resolution RGB arrays')
