"""既知のCinematic ADV v1（無版JSON）を1.0へ移行する入口。Muse形式は別アダプターでマッピングする。"""
import argparse,json
from pathlib import Path
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('input',type=Path)
parser.add_argument('output',type=Path)
a=parser.parse_args()
data=json.loads(a.input.read_text(encoding='utf-8'))
if not isinstance(data,dict) or not {'id','start','nodes'}<=data.keys() or not isinstance(data['nodes'],dict) or data.get('schemaVersion') not in (None,'1.0'):
    parser.error('対応外の形式。id/start/nodesへの独自マッピングが必要です。')
data['schemaVersion']='1.0'
a.output.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
