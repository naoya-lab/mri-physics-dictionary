"""python tools/audit.py < dictionary.json > audit.csv"""
import sys,json,csv,re
rows=[]
for d in json.load(sys.stdin):
 l=d.get('learning',{})
 steps=d.get('steps',[])
 symbols=d.get('symbols',{})
 tex=d.get('latex',[])+[s['latex'] for s in steps]
 intro=l.get('intro','')
 scores=[
 min(8,len(intro)//15)+2*bool(l.get('quiz')),
 4*bool(l.get('prerequisites'))+6*bool(l.get('prior')),
 min(6,3*len(re.findall('とは|という|（',intro)))+4*bool(l.get('terms')),
 round(7*sum(bool(re.search('[(（]|無次元',v)) for v in symbols.values())/max(1,len(symbols)))+3*bool(l.get('dimension')),
 min(5,len(steps))+round(5*sum(len(s['text'])>=28 and not re.match('出発式|式を整理|代入・計算',s['text']) for s in steps)/max(1,len(steps))),
 3*bool(re.search('[0-9]',d.get('example','')))+3*(len(d.get('example',''))>=45)+4*bool(d.get('worked')),
 3*bool(d.get('figure'))+2*bool(d.get('diagram'))+5*bool(d.get('visual')),
 min(10,len(l.get('clinical',''))//5),
 3*bool(d.get('source') and '未実施' not in d['source'])+3*bool(l.get('conditions'))+4*bool(d.get('reviewedSource')),
 (6 if max(map(len,tex),default=0)<=38 else 2)+4*bool(d.get('mobileChecked'))]
 rows.append([sum(scores),d['id'],d['title'],*scores])
w=csv.writer(sys.stdout,lineterminator='\n')
w.writerow('合計 ID 名称 初級 前提 用語 記号 導出 計算 図 臨床 根拠 携帯'.split())
w.writerows(sorted(rows))
