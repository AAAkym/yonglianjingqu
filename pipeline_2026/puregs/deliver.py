"""Create a clean VR hand-off with reproducible checksums and same-model evidence."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import re
import selectors
import subprocess
from urllib.error import HTTPError
from urllib.request import build_opener,ProxyHandler
import zipfile
from publish import DATA,PROJECT,read,sha,verify

E=PROJECT/'evidence/validation/puregs'
WEB=PROJECT/'web'
EXTRA=['guide.js','sort-worker.js','volume-worker.js','style.css','yanxue_routes.json']
DECODER=['draco_decoder.js','draco_decoder.wasm','draco_wasm_wrapper.js']
ROOM=['workshops.glb','rooms.json','probe_tofu_workshop.hdr','probe_wine_workshop.hdr',
      *[p+'_'+n+'.webp' for p in ('ao','lm') for n in ('tofu_indoor','wine_indoor','workshop_courtyards')]]
TITLE={'full':'全园鸟瞰','route':'导航','workshop':'作坊街','skyline':'远景','canal':'低空运河','auto':'自动分级','park':'林带'}

def copy(src,out):
    if not src.is_file() or src.is_symlink():raise ValueError(src)
    out.parent.mkdir(exist_ok=True,parents=True)
    shutil.copy2(src,out)
    if sha(src)!=sha(out):raise IOError(src)

def write_json(file,content):
    file.parent.mkdir(exist_ok=True,parents=True)
    file.write_text(json.dumps(content,indent=2,ensure_ascii=False,allow_nan=False)+'\n')

def verify_launch(root):
    """Run the actual launcher from this directory, then fetch local runtime assets."""
    root=root.resolve()
    project=root/'web/public'
    command=['bash',str(root/'启动实景VR.sh'),'--no-open','--port','0']
    service=subprocess.Popen(command,cwd=root,stdout=subprocess.PIPE,text=True)
    checked={}
    opener=build_opener(ProxyHandler({}))
    try:
        with selectors.DefaultSelector() as sel:
            sel.register(service.stdout,selectors.EVENT_READ)
            if not sel.select(15):raise TimeoutError('launcher did not announce a port')
        msg=service.stdout.readline()
        url=re.search(r'http://127\.0\.0\.1:\d+/',msg)
        if url is None:raise RuntimeError('launcher failed')
        base=url[0]
        # The repository also contains a separate legacy application in
        # web/public. The loopback VR host deliberately serves a strict subset.
        runtime=[project/'pure.html',*(project/'draco').rglob('*'),*(project/'vr').rglob('*')]
        for file in sorted(runtime):
            if not file.is_file():continue
            name=file.relative_to(project).as_posix()
            with opener.open(base+('' if name=='pure.html' else name),timeout=15) as stream:
                if stream.status!=200:raise IOError(name)
                if name=='vr/site.json' and (project/'vr/park_gs_collider.bvh').is_file():
                    if stream.getheader('X-Collider-BVH')!='1':raise ValueError('missing acceleration manifest')
                digest=hashlib.file_digest(stream,'sha256').hexdigest()
                if digest!=sha(file):raise IOError(name)
                checked[name]=digest
        private=('manifest.json','evidence/validation/puregs/capture.json','DJI_0720.MP4',
                 'web/pure-server.mjs','data/yanxue_routes.json','index.html')
        for name in private:
            try:
                with opener.open(base+name,timeout=5) as stream:raise ValueError('private file exposed')
            except HTTPError as x:
                if x.code!=404:raise
        write_json(root/'验证记录/review/launcher.json',
                   dict(os='Linux',network='loopback only',runtime_files=len(checked),
                        bytes=sum((project/name).stat().st_size for name in checked),
                        private_paths_rejected=len(private),sha256=checked))
        print('Offline startup verified',len(checked),'files',flush=True)
    finally:
        if service.poll() is None:
            service.terminate()
            try:service.wait(5)
            except subprocess.TimeoutExpired:service.kill();service.wait()

def stage(data,evidence,destination):
    identity=verify(data)
    spec,mesh,site=[read(data/(key+'.json')) for key in ('stream','surface','site')]
    scores=read(evidence/'album/scores.json')
    ui=read(evidence/'review/walkthrough.json')
    photo=read(evidence/'review/album-qa.json')
    bridges=read(evidence/'review/bridges.json')
    fps=read(evidence/'performance/performance.json')
    full=read(evidence/'flight-audit.json') if (evidence/'flight-audit.json').exists() else None
    if not all(x==identity for x in (scores['sha256'],ui['model'],photo['hash'],fps['hash'])):
        raise ValueError('camera, browser and runtime must refer to one field')
    if full and full['sha256']!=identity:raise ValueError('audit belongs to another model')
    if not ui['passed'] or len(ui['steps'])<22 or not all(t['ok'] for t in ui['steps']):raise ValueError('walkthrough incomplete')
    if not (bridges['sha256']==mesh['glb_sha256'] and len(bridges['bridges'])>=2 and
            all(len(b['traversals'])==2 and all(r['complete'] for r in b['traversals'])
                and b['rail']=='rail' and b['closed']=='closed' for b in bridges['bridges'])):
        raise ValueError('bridge rejection')
    if (fps['pixels']!=[1920,1080] or len(fps['runs'])<5 or
        any(r['glError'] or r['fps']<45 for r in fps['runs'])):raise ValueError('frame rate')
    if (len(photo['views'])!=6 or photo['errors'] or photo['external'] or
        len(scores['views'])!=16 or min(min(t['browser_db'],t['cuda_db']) for t in scores['views'])<28.5):
        raise ValueError('album rejection')
    destination.mkdir(parents=True,exist_ok=False)
    vr=destination/'web/public/vr'
    for name in ['启动实景VR.sh','启动实景VR.cmd','web/pure-server.mjs','web/scripts/yanxue-sync.mjs','web/public/pure.html']:
        copy(PROJECT/name,destination/name)
    for name in EXTRA:copy(WEB/'public/vr'/name,vr/name)
    for name in ROOM:copy(WEB/'public/vr/rooms'/name,vr/'rooms'/name)
    for name in DECODER:copy(WEB/'public/draco'/name,vr.parent/'draco'/name)
    for name in ('three','three-mesh-bvh'):
        copy(WEB/'node_modules'/name/'LICENSE',destination/'licenses'/(name+'.txt'))
    copy(WEB/'node_modules/three/examples/jsm/libs/draco/README.md',destination/'licenses/draco.md')
    for name in DATA:
        if name!='tiles':copy(data/name,vr/name)
    for name in ['overview.gsz',*[str(t['id'])+'.'+str(i)+'.gsz' for t in spec['tiles'] for i in (1,2)]]:
        copy(data/'tiles'/name,vr/'tiles'/name)
    verify(vr)
    subprocess.run(['node',str(WEB/'scripts/bake-release-bvh.mjs'),str(vr)],check=True)
    album=destination/'六组原图对照'
    for name in ('index.html','scores.json'):copy(evidence/'album'/name,album/name)
    for i,row in enumerate([r for r in scores['views'] if r['hd']],1):
        for name,digest in ((f'original-{i:02}.jpg',row['input_sha256']),(f'webgl-{i:02}.png',row['webgl_sha256'])):
            copy(evidence/'album'/name,album/name)
            if sha(album/name)!=digest:raise ValueError(name)
    proof=destination/'验证记录'
    for folder in ('review','performance'):
        for file in (evidence/folder).glob('*.json'):copy(file,proof/folder/file.name)
    for file in (E/'tests').iterdir():
        if file.name in ('geometry.txt','web.tap','training.txt'):copy(file,proof/'tests'/file.name)
    for name in ('flight-audit.json','audit.json','sampling.json','render.json','scores.jsonl','trace.jsonl'):
        if (evidence/name).is_file():copy(evidence/name,proof/name)
    for name in ('metric.json','transfer.json','indoor-bake.json','depth_tracks.json'):
        copy(E/name,proof/name)
    for key in ('surface','stream','site'):
        copy(vr/(key+'.json'),proof/(key+'.json'))
    survey=site['survey']
    low=min(t['browser_db'] for t in scores['views'])
    timing='\n'.join(f"  {TITLE.get(r['mode'],r['mode'])}　{r['fps']:.2f} FPS　帧时 P95 为 {r['p95Ms']:.1f} 毫秒" for r in fps['runs'])
    audit=''
    if full:
        other=full['other']
        audit=f"另有 {other['count']:,} 个普通训练机位。云端整帧复测中位数为 {other['p0_p10_p50_p90_p100'][2]:.2f} dB，{other['above_28_5']} 个达到 28.5 dB。视频参考为传输后解码帧。"
    report=f"""永联农耕园 · 苏州江南农耕文化园
实拍三维导览与运营推演　｜　航拍体验版

开始使用
将整个压缩包解压至本地目录。请保留目录结构。需要 Node.js 18 或更新版本，以及支持 WebGL 2 和硬件加速的桌面浏览器。
Windows 双击「启动实景VR.cmd」。Linux 或 macOS 在解压目录运行 bash 启动实景VR.sh。
程序只监听本机，浏览器将自动打开。如未弹窗，打开终端显示的本机地址。关闭终端或按 Ctrl+C 停止服务。
浏览器直接双击「六组原图对照/index.html」即可查看原生 2000×1500 对照和同步拖动。实景应用不加载这些照片。
常规导览、自动规划、室内体验及模拟调度均可断网运行。研学平台同步由用户手动发起，离线时可使用内置路线或粘贴导入。

建议走查
1　鸟瞰与进店
拖动环顾、滚轮变焦，在「航拍机位」切换视点。从摩天轮一带打开「非遗工坊」，查看推荐并导航到传统豆腐坊或永联酒坊。推门后可看工艺与体验价目，出门回到进入前的外景。航拍版在无法确认安全落脚点时保留空中视角。
2　时间与预算
打开「AI 规划」输入同行人群、时长、预算与儿童身高，例如“带一个1米1的小朋友，2小时，预算200元”。查看收费口径和未核实费用，再试自动领航。按 WASD 接管。缺少地形支持的路线只能作导览参考。
3　过桥与避晒
打开「平坡林荫」，比较木栈桥、白拱桥和室内停靠。可在支持落脚的区域降落，再原地升空。行走受碰撞与观测范围限制。
4　团队调度
切换「运营调度」，模拟白拱桥拥堵、封桥和设施暂停，观察六个团队分流及漏斗。可在同一浏览器同源地址再开一个游客窗口观察改道。
运营人数、排队和调度为演示模拟。虚拟进店记录只代表页面互动。园内票价、身高政策及开放状态请以现场公示为准。

本版依据
室外使用实拍训练的 {spec['gaussians']:,} 个有效三维高斯，训练 {spec['steps']:,} 步。训练包含 1,500 张 1080p 视频关键帧和 6 张原生高清航拍。室内是独立烘焙模型。
碰撞来自同一模型的期望深度融合，透明网格 {mesh['triangles']:,} 个三角形。白拱桥和木栈桥已验证双向通行、护栏阻挡和模拟封桥。
16 个训练参考机位在 WebGL 整幅画面最低 {low:.2f} dB。该值只评价指定机位。{audit}
Playwright 已通过 {len(ui['steps'])} 项业务和碰撞走查。下列为该版在 RTX 4060 Laptop、1920×1080、连续移动 {fps['seconds']} 秒时的平均值。
{timing}
低空运动存在偶发慢帧。实机头显尚未验证。帧率会随显卡、并行任务和机位改变。

使用范围
航拍在近地、树冠下、河面反射、背面及建筑缝隙会缺少观测，可出现漂浮点、重影和空洞。此版没有覆盖全部行人视角。
路网共 {survey['nodes']} 个节点，{survey['measured_nodes']} 个有重建高度，{survey['canopy_nodes']} 个有林冠观测，{survey['slope_and_canopy_nodes']} 个同时有坡度和林冠。其余保留导览估值或缺测标记。林冠投影不等同于实时遮阴。不可据此认定无障碍通行或现场安全。
完整机位、帧时、碰撞和走查记录见「验证记录」。本包内容清单与文件校验值见 manifest.json。
模型 SHA-256　{identity}
"""
    (destination/'先读我.txt').write_text(report,encoding='utf-8-sig')
    print('Staged',destination,flush=True)

def seal(destination):
    verify_launch(destination)
    for path in (destination/'验证记录/tests').glob('*.txt'):
        path.write_text(path.read_text().replace(str(PROJECT)+'/',''))
    manifest=destination/'manifest.json'
    name=destination.name
    spec=read(destination/'web/public/vr/stream.json')
    payload={}
    for file in sorted(destination.rglob('*')):
        if file.is_symlink():raise ValueError(file)
        if not file.is_file() or file==manifest:continue
        rel=file.relative_to(destination).as_posix()
        if '.runtime' in rel or file.suffix in ('.pt','.mp4','.MP4','.db','.env'):raise ValueError(file)
        payload[rel]=dict(bytes=file.stat().st_size,sha256=sha(file))
    write_json(manifest,dict(model_sha256=spec['sha256'],files=payload))
    target=destination.with_name(name+'.zip')
    tmp=target.with_suffix('.zip.partial')
    with zipfile.ZipFile(tmp,'x',allowZip64=True) as z:
        for rel in [*payload,'manifest.json']:
            f=destination/rel
            method=zipfile.ZIP_DEFLATED if f.suffix in ('.js','.json','.glb','.mjs','.css','.txt','.html','.hdr') else zipfile.ZIP_STORED
            z.write(f,arcname=name+'/'+rel,compress_type=method,compresslevel=3 if method else None)
    with zipfile.ZipFile(tmp) as z:
        if len(z.infolist())!=len(payload)+1:raise ValueError('wrong file count')
        for rel,meta in payload.items():
            with z.open(name+'/'+rel) as body:
                if hashlib.file_digest(body,'sha256').hexdigest()!=meta['sha256']:raise IOError(rel)
        if z.read(name+'/manifest.json')!=manifest.read_bytes():raise ValueError('manifest')
    tmp.replace(target)
    checksum=sha(target)
    target.with_suffix('.zip.sha256').write_text(checksum+'  '+target.name+'\n')
    print('Checked',len(payload),'files',target.stat().st_size,'bytes',checksum,flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('destination',type=Path)
    p.add_argument('--data',type=Path)
    p.add_argument('--evidence',type=Path)
    p.add_argument('--seal',action='store_true')
    args=p.parse_args()
    if args.data and args.evidence:stage(args.data,args.evidence,args.destination)
    if args.seal:seal(args.destination)
