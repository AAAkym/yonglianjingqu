"""Build the local Chinese handbook from the four versioned documents. Needs Python-Markdown."""
from pathlib import Path
import re
import markdown

dest = Path(__file__).resolve().parents[1] / 'docs'
pages = [
    ('walk', '漫游与下一步', '当前状态与下一步'),
    ('prd', '产品需求', '产品需求文档'),
    ('survey', '实景调研', '实景调研与补拍清单'),
    ('credits', '素材记录', '素材来源与许可')
]
nav = ''.join(f'<a href="#{ident}">{label}</a>' for ident,label,_ in pages)
sections = []
for index,(ident,label,title) in enumerate(pages, 1):
    src = dest / (title + '.md')
    html = markdown.markdown(src.read_text('utf8'), extensions=['tables','fenced_code','sane_lists'])
    for anchor, _, filename in pages:
        html = html.replace(f'href="{filename}.md"', f'href="#{anchor}"')
    html = re.sub(r'<table>(.*?)</table>', r'<div class="grid"><table>\1</table></div>',html,flags=re.S)
    sections.append(f'<section id="{ident}"><small>0{index}　/　{label}</small>{html}</section>')
layout="""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>永联农耕园 · 三维漫游项目手册</title>
<style>
:root{color-scheme:light;--ink:#183b32;--line:#d6ded5;--bg:#faf9f4}
*{box-sizing:border-box}html{scroll-padding-top:70px}body{font:16px/1.86 "Microsoft YaHei","PingFang SC",sans-serif;color:#293d38;background:var(--bg);margin:0}
a{color:#00695b;text-underline-offset:4px}a:hover{color:#a74c2a}header{background:linear-gradient(90deg,#102e28e8 0,#102e28aa 36%,#102e280e),url('../renders/final/A00.png') center 53%/cover;min-height:310px;color:white;display:flex;align-items:center}
header>div,nav>div,main{width:min(1080px,92vw);margin:auto}header h1{color:white;font-size:clamp(32px,4vw,52px);margin:.18em 0}header a{color:#fff;text-decoration:none;display:inline-block;border-bottom:1px solid #fff;margin-right:20px}header a:hover{color:#ffe1a1}
nav{background:#fff;position:sticky;top:0;border-bottom:1px solid var(--line);box-shadow:0 6px 22px #173a3010}nav>div{display:flex;gap:clamp(16px,4vw,48px);white-space:nowrap;overflow:auto}nav a{text-decoration:none;padding:15px 0;font-weight:600}
section{padding:48px 0 20px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}small{letter-spacing:.12em;color:#91603c;font-weight:bold}h1,h2,h3{color:var(--ink);line-height:1.45}h1{font-size:30px;margin:10px 0 24px}h2{font-size:23px;margin-top:36px}li{margin:8px 0}code{font: .92em Consolas,monospace;background:#e7eee7;padding:.16em .38em;border-radius:4px}
.grid{overflow:auto;border:1px solid var(--line);border-radius:8px;margin-bottom:22px}table{border-collapse:collapse;width:100%;min-width:640px;font-size:15px;line-height:1.7;background:white}th,td{padding:12px 14px;text-align:left;border-bottom:1px solid #e3e9df;vertical-align:top}th{background:#e1ebe2;color:var(--ink)}tr:last-child td{border:0}td:first-child{min-width:105px}blockquote{background:#eef2e8;margin:18px 0;border-left:4px solid #366f59;padding:4px 22px}
footer{padding:30px 0 60px}img{max-width:100%}@media(max-width:650px){body,nav a{font-size:14px}header{min-height:250px}h1{font-size:25px}h2{font-size:20px}section{padding-top:30px}blockquote{padding:2px 14px}}
@media print{nav{display:none}header{background:white;color:var(--ink);min-height:0}header h1,header a{color:inherit}section+section{break-before:page}table{min-width:0;font-size:10pt}tr{break-inside:avoid}.grid{overflow:visible}}
</style></head><body id="top">
<header><div>苏州江南农耕文化园　 /　 BLENDER 4.5 LTS<h1>永联 · 三维漫游手册</h1>
<a href="../打开离线导览.html">离线导览 ↗</a><a href="航拍对照图册.html">航拍图册 ↗</a><a href="模型资产对照.csv">资产对照表 ↗</a></div></header>
<nav><div>{{NAV}}<a href="#top">回到顶部 ↑</a></div></nav><main>{{BODY}}
<footer>本地资料可离线查阅。访问外部报道、论文和代码仓库时需要联网。</footer></main></body></html>
"""
(dest/'项目手册.html').write_text(layout.replace('{{NAV}}',nav).replace('{{BODY}}','\n'.join(sections)),'utf8')
print(len(pages),'chapters',sum(s.count('<table>') for s in sections),'tables')
