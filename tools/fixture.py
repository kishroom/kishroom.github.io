"""独立した架空のテスト人物。実作品の表情素材とは別管理。"""
from pathlib import Path
from PIL import Image, ImageDraw
out=Path(__file__).resolve().parents[1]/'games/rain-car-demo/assets/images/characters'
moods={
 'neutral':(0,0,0,0), 'smile':(0,0,-3,0), 'happy':(0,0,-8,0),
 'sad':(0,3,6,0), 'angry':(0,-6,3,0), 'surprise':(0,-5,0,0),
 'puzzled':(1,-2,2,0), 'shy':(2,0,-2,1),
 'down':(0,4,0,0), 'away':(5,0,0,0), 'closed':(0,0,0,0)
}
base=Image.new('RGBA',(360,440))
d=ImageDraw.Draw(base)
d.ellipse((84,25,276,274),fill='#302b37')
d.rounded_rectangle((42,247,318,439),radius=65,fill='#765b66')
d.rectangle((150,215,210,270),fill='#c49d82')
d.ellipse((110,55,250,242),fill='#e6baa1')
d.polygon([(100,106),(111,62),(158,45),(214,49),(253,74),(249,106),(211,85),(148,105)], fill='#302b37')
base.save(out/'test-body.png')
for name,(look,eye,mouth,blush) in moods.items():
 f=Image.new('RGBA',base.size);g=ImageDraw.Draw(f)
 for x in (149,211):
  y=134
  g.line((x-13,y-19,x+13,y-19+(7 if name=='angry' and x<180 else -6 if name in ('sad','puzzled') else 0)),fill='#4a3337',width=3)
  if name=='closed':
   g.arc((x-12,y-5,x+12,y+5),0,180,fill='#4a3337',width=4)
  else:
   h=12 if name=='surprise' else 6
   g.ellipse((x-12,y-h,x+12,y+h),fill='#fcf0e9')
   g.ellipse((x-4+look,y-5+eye/2,x+4+look,y+5+eye/2),fill='#413948')
  if blush:g.ellipse((x-13,157,x+13,166),fill='#d7908c')
 if name in ('happy','surprise'):g.ellipse((172,188,188,196+(6 if name=='surprise' else 2)),fill='#7b4e56')
 else:g.line([(167,194+mouth),(180,194),(193,194+mouth)],fill='#7b4e56',width=3)
 f.save(out/f'test-face-{name}.png')
 if name in ('neutral','happy'):
  Image.alpha_composite(base,f).save(out/f'test-full-{name}.png')
