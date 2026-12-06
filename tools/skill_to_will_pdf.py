"""スキル instagram-post から、ウィルと共有するMDとPDFを作る。使い方：python3 tools/skill_to_will_pdf.py（PDFは node と playwright を使う）"""
import re, html, os, subprocess, tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(ROOT,'.claude/skills/instagram-post/SKILL.md'),encoding='utf-8').read()
body=src.split('---',2)[2].strip()
body=body.replace('# @nozomi.ai.wand の投稿づくり（カルーセル・リール共通）','# @nozomi.ai.wand 投稿づくりの決まり（ウィルと共有）')
body=body.replace('もとの記録：docs/instagram-strategy-2026-12.md（アドバイスの全文の要点・決めたこと）','もとになったもの：コンサルの方（（株）オモロー Instagramサポート）のアドバイス（2026-12-02）と、希とClaudeの作戦会議（12/5〜6）')
lines=body.split('\n')
lines.insert(1,'\n> この文書は、Claude が毎回読んでいる決まり（スキル「instagram-post」）と同じ内容です。決まりが変わったら、Claude が作り直して希が共有します。\n> **ウィルにお願いしたいこと**は「役割」の節にあります。台本はClaudeが書くので、ウィルは調べる・試す・測るをお願いします。\n')
md='\n'.join(lines)+'\n'
open(os.path.join(ROOT,'docs/instagram-rules-for-will.md'),'w',encoding='utf-8').write(md)
def inl(x):
    x=html.escape(x); return re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',x)
out=[];table=[]
def flush():
    global table
    if table:
        rows=[r for r in table if not re.match(r'^\|[-| ]+\|$',r)]
        h='<table>'+''.join('<tr>'+''.join(f'<{"th" if i==0 else "td"}>{inl(c.strip())}</{"th" if i==0 else "td"}>' for c in r.strip('|').split('|'))+'</tr>' for i,r in enumerate(rows))+'</table>'
        out.append(h); table=[]
for t in md.split('\n'):
    t=t.rstrip()
    if t.startswith('|'): table.append(t); continue
    flush()
    m=re.match(r'^(#+) (.*)',t)
    if m: out.append(f'<h{len(m.group(1))}>{inl(m.group(2))}</h{len(m.group(1))}>'); continue
    m=re.match(r'^(\s*)(- \[ \] |- |\d+\. |\d+〜\d+\. )(.*)',t)
    if m:
        mark=m.group(2); pre='☐ ' if '[ ]' in mark else ('・' if mark=='- ' else mark)
        out.append(f'<div class="li{" sub" if m.group(1) else ""}">{inl(pre+m.group(3))}</div>'); continue
    if t.startswith('>'): out.append(f'<div class="note">{inl(t[1:].strip())}</div>'); continue
    if t.strip(): out.append(f'<p>{inl(t)}</p>')
flush()
h='<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>投稿づくりの決まり</title><style>@page{size:A4;margin:13mm}body{font-family:"IPAPGothic","IPAGothic","IPA Pゴシック",sans-serif;font-size:9.6pt;line-height:1.55;color:#1d1d1f}h1{font-size:14pt;margin:0 0 6px}h2{font-size:11pt;border-left:4px solid #b4507a;padding-left:7px;margin:14px 0 5px}h3{font-size:10pt;margin:10px 0 3px}.li{margin:1px 0 1px .4em}.li.sub{margin-left:2em}.note{background:#f7f0f4;border:1px solid #e7d3dd;padding:5px 8px;margin:4px 0;font-size:9pt}p{margin:3px 0}table{border-collapse:collapse;width:100%;margin:4px 0}th,td{border:1px solid #d8c9d0;padding:3px 6px;text-align:left;vertical-align:top}th{background:#f3e9ee}</style></head><body>'+'\n'.join(out)+'</body></html>'
d=tempfile.mkdtemp(); hp=os.path.join(d,'will.html'); open(hp,'w',encoding='utf-8').write(h)
js=os.path.join(d,'pdf.js'); open(js,'w').write("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.argv[2]);await p.pdf({path:process.argv[3],format:'A4',printBackground:true});await b.close();})();")
subprocess.run(['node',js,hp,os.path.join(ROOT,'docs/instagram-rules-for-will.pdf')],check=True)
print('ok')
