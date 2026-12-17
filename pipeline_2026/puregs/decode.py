"""Unpack a checked single-stream capture on local or Colab storage."""
import hashlib
import json
import subprocess
import sys
import tarfile
from pathlib import Path

from PIL import Image


def sha(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def decode(root):
    with tarfile.open(root/'flight.tar') as tar:
        wanted = {'capture.json', 'flight.mp4'}
        for item in tar:
            if not item.isfile() or (item.name not in wanted and not item.name.startswith('images/hd/')):
                raise ValueError(item.name)
            if item.name in wanted and (root/item.name).exists() and (root/item.name).stat().st_size == item.size:
                continue
            tar.extract(item, path=root, filter='data')
    meta = json.loads((root/'capture.json').read_text())
    assert 1200 <= meta['count'] <= 1600 and len(meta['hd']) == 6
    assert sha(root/'flight.mp4') == meta['transport_sha256']
    images = root/'images'
    (images/'video').mkdir(exist_ok=True)
    for d in meta['hd']:
        assert sha(images/d['name']) == d['sha256']
        assert Image.open(images/d['name']).size == (2000, 1500)
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', str(root/'flight.mp4'),
                    '-start_number', '0', '-threads', '4', '-compression_level', '1',
                    str(images/'video/v%04d.png')], check=True)
    assert len(list((images/'video').glob('*.png'))) == meta['count']
    for f in meta['frames']:
        assert Image.open(images/f['name']).size == (1920, 1080)
    print('Verified native frames',meta['count'],'HD',len(meta['hd']), 'HEVC SHA256',meta['transport_sha256'])


if __name__ == '__main__':
    decode(Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd())
