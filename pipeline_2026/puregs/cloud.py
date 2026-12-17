"""Bounded, resumable transport through the dedicated Colab CLI registry only."""
import argparse
import concurrent.futures
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

DIR = Path(__file__).resolve().parent
WORK = DIR.parents[1] / '.runtime/puregs'
REGISTRY = WORK / 'sessions.json'
SESSION = 'yonglian-vr-gs'
CLI = ['/home/wang/.local/bin/colab', '--config', str(REGISTRY)]
REMOTE = '/content/puregs/'
BLOCK = 4 * 1024**2


def run(command, *args, stdin=None, timeout=70, retries=4):
    for trial in range(retries):
        state = json.loads(REGISTRY.read_text())
        if list(state) != [SESSION] or state[SESSION]['name'] != SESSION:
            raise RuntimeError('Not the dedicated registry')
        try:
            proc = subprocess.run([*CLI, command, '-s', SESSION, *map(str, args)], input=stdin,
                                  text=True, capture_output=True, timeout=timeout)
            if proc.returncode == 0:
                return proc.stdout
            msg = (proc.stderr or proc.stdout).strip().splitlines()
            err = re.sub(r'https?://\S+|[a-zA-Z0-9_=-]{64,}', '[redacted]', msg[-1])[:200] if msg else 'no output'
        except subprocess.TimeoutExpired:
            err = 'timeout'
        print(command, trial+1, err, file=sys.stderr, flush=True)
        if trial + 1 < retries:
            time.sleep(min(10, trial * 3 + 1))
    raise RuntimeError(command + ' failed: ' + err)


def execute(body):
    return run('exec', '--timeout', '45', stdin='from pathlib import Path\nbase=Path("/content/puregs")\nbase.mkdir(exist_ok=True)\n' + body + '\n')


def job(name, script):
    # A retry cannot start a second copy if the connection dropped after exec.
    if not re.fullmatch('[a-zA-Z0-9_-]+', name):
        raise ValueError(name)
    return execute(f'''
import subprocess
tag={name!r}
launched=base/(tag+'.started')
if not launched.exists():
    (base/(tag+'.sh')).write_text({script!r})
    launched.touch(exist_ok=False)
    p=subprocess.Popen(['bash','-c',f'bash -e {{tag}}.sh >{{tag}}.log 2>&1; echo $? >{{tag}}.exit'],cwd=base,stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT,start_new_session=True)
    launched.write_text(str(p.pid))
print(tag,launched.read_text(),'launched')
''')


def sha(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def transfer(path, download, workers, prepared=False):
    name = path.name
    if not re.fullmatch(r'[\w.\-]+', name):
        raise ValueError(name)
    if download and prepared:
        path.parent.mkdir(exist_ok=True, parents=True)
        manifest = path.with_name(name + '.parts.json')
        run('download', REMOTE + manifest.name, manifest)
        metadata = json.loads(manifest.read_text())
        goal = metadata['sha256']
        hashes = metadata['parts']
        if not hashes or not all(re.fullmatch(r'[a-f0-9]{64}', h) for h in [goal, *hashes]):
            raise ValueError('Malformed SHA256 manifest')
        parts = list(enumerate(hashes))
    elif download:
        result = execute(f'''
import hashlib
with (base/{name!r}).open('rb') as f:
    print('SHA',hashlib.file_digest(f,'sha256').hexdigest())
    f.seek(0)
    i=0
    while data:=f.read({BLOCK}):
        (base/f"{name}.{{i:04d}}.part").write_bytes(data)
        print('PART',i,hashlib.sha256(data).hexdigest())
        i+=1
''')
        goal = re.search('SHA ([a-f0-9]{64})', result)[1]
        parts = re.findall(r'PART (\d+) ([a-f0-9]{64})', result)
    else:
        goal = sha(path)
        parts = []
        with path.open('rb') as f:
            while data := f.read(BLOCK):
                parts.append((str(len(parts)), hashlib.sha256(data).hexdigest()))
    cache = WORK / 'transfer' / goal
    cache.mkdir(exist_ok=True, parents=True)
    print('Transfer', name, goal, len(parts), 'chunks', flush=True)
    def piece(pair):
        i, check = pair
        part = cache / f'{name}.{int(i):04d}.part'
        if download:
            if not part.is_file() or sha(part) != check:
                run('download', REMOTE + part.name, part, timeout=160, retries=6)
            if sha(part) != check:
                raise ValueError(f'bad block {i}')
        else:
            receipt = part.with_suffix('.ok')
            session_key = hashlib.sha256(json.loads(REGISTRY.read_text())[SESSION]['endpoint'].encode()).hexdigest()
            if not receipt.is_file() or receipt.read_text() != session_key:
                with path.open('rb') as f:
                    f.seek(int(i) * BLOCK)
                    part.write_bytes(f.read(BLOCK))
                run('upload', part, REMOTE + part.name, timeout=160, retries=6)
                receipt.write_text(session_key)
                part.unlink()
        return part
    with concurrent.futures.ThreadPoolExecutor(workers) as pool:
        files = []
        for i, part in enumerate(pool.map(piece, parts)):
            print(i+1, '/', len(parts), part.name, flush=True)
            files.append(part)
    if download:
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(path.suffix + '.tmp')
        with tmp.open('wb') as f:
            for part in files:
                f.write(part.read_bytes())
        assert sha(tmp) == goal
        tmp.replace(path)
    else:
        response = execute(f'''
import hashlib
out=base/{name!r}
with out.open('wb') as f:
    for i in range({len(parts)}):
        f.write((base/f"{name}.{{i:04d}}.part").read_bytes())
with out.open('rb') as f: print('SHA',hashlib.file_digest(f,'sha256').hexdigest())
''')
        if 'SHA ' + goal not in response:
            raise RuntimeError('Upload checksum mismatch')
    print('Verified', goal, flush=True)


def follow(name):
    """Stream real training stdout. The job survives a lost reader."""
    if not re.fullmatch(r'[a-zA-Z0-9_-]+', name):
        raise ValueError(name)
    state = json.loads(REGISTRY.read_text())
    if list(state) != [SESSION] or state[SESSION]['name'] != SESSION:
        raise RuntimeError('Not the dedicated registry')
    code = f"""
from pathlib import Path
import time
base=Path({REMOTE!r})
log=base/({name!r}+'.log')
status=base/({name!r}+'.exit')
with log.open() as stream:
    while True:
        line=stream.readline()
        if line: print(line,end='',flush=True)
        elif status.exists():
            print('exit',status.read_text())
            break
        else: time.sleep(1)
"""
    with subprocess.Popen([*CLI, 'exec', '-s', SESSION, '--timeout', '300'],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                          text=True, bufsize=1) as proc:
        proc.stdin.write(code)
        proc.stdin.close()
        for line in proc.stdout:
            print(re.sub(r'https?://\S+|[a-zA-Z0-9_=-]{64,}', '[redacted]', line), end='', flush=True)
        if proc.wait() != 0:
            raise RuntimeError('Lost the training log reader')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('op', choices=['exec', 'job', 'log', 'upload', 'download', 'follow'])
    p.add_argument('file', nargs='?')
    p.add_argument('--workers', type=int, default=3)
    p.add_argument('--prepared', action='store_true', help='download pre-split training checkpoints')
    args = p.parse_args()
    if args.op == 'exec':
        print(execute(sys.stdin.read()))
    elif args.op == 'job':
        print(job(args.file, sys.stdin.read()))
    elif args.op == 'follow':
        follow(args.file)
    elif args.op == 'log':
        print(execute(f'''
for k in ['log','exit']:
    p=base/({args.file!r}+'.'+k)
    if p.exists(): print(k,p.read_text(errors='replace')[-2800:])
'''))
    else:
        transfer(Path(args.file), args.op == 'download', args.workers, args.prepared)
