# Sinh bộ icon app từ logo 1B (két vàng): Android adaptive + đơn sắc + PNG cũ, iOS 1024, file nguồn design/logo.
# Cần google-chrome (render SVG) + Pillow. Chạy trong thư mục tạm: cd $(mktemp -d) && python3 <repo>/design/logo/gen_icon.py <repo>
import os, subprocess, json, sys
from PIL import Image
ROOT=sys.argv[1]; OUT=os.getcwd()
NAVY='#14304F'; GOLD='#F5B400'; COIN='#FFD35C'
SCALE_ANDROID=0.72
def rr(x,y,w,h,r): return f'M{x+r},{y} h{w-2*r} a{r},{r} 0 0 1 {r},{r} v{h-2*r} a{r},{r} 0 0 1 {-r},{r} h{-(w-2*r)} a{r},{r} 0 0 1 {-r},{-r} v{-(h-2*r)} a{r},{r} 0 0 1 {r},{-r} z'
def ci(cx,cy,r): return f'M{cx-r},{cy} a{r},{r} 0 1 0 {2*r},0 a{r},{r} 0 1 0 {-2*r},0 z'
BODY=rr(27,43,54,40,8); FEET=rr(33,82,8,5,2)+' '+rr(67,82,8,5,2)
DOOR=rr(33,49,42,28,4); DIAL=ci(54,63,7); TICK='M54,56 L54,59.5'; SLOT=rr(42,43,24,3.5,1.75)
COINP=ci(54,31,9); MARK='M54,26.5 L54,35.5'
# Đơn sắc: khoét viền cửa, vòng núm, khe bằng even-odd
MONO_BODY=' '.join([BODY, rr(31.75,47.75,44.5,30.5,5.25), rr(34.25,50.25,39.5,25.5,2.75), ci(54,63,8.5), ci(54,63,5.5), SLOT])
# (fill, stroke, strokeWidth, path, cap)
COLOR=[(GOLD,None,0,BODY),(GOLD,None,0,FEET),(None,NAVY,2.5,DOOR),(None,NAVY,3,DIAL),(None,NAVY,3,TICK),(NAVY,None,0,SLOT),(COIN,None,0,COINP),(None,NAVY,2.5,MARK)]
MONO=[('#FFFFFF',None,0,MONO_BODY,'evenOdd'),('#FFFFFF',None,0,FEET),('#FFFFFF',None,0,COINP)]
def svg_paths(items):
    o=''
    for it in items:
        f,s,w,d=it[:4]; ev=len(it)>4
        o+=f'<path d="{d}" fill="{f or "none"}"'+(f' stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if s else '')+(' fill-rule="evenodd"' if ev else '')+'/>'
    return o
def vd(items, bg=None):
    o='<?xml version="1.0" encoding="utf-8"?>\n<!-- [luongket] Logo 1B (két vàng). Nguồn: design/logo/logo.svg -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android"\n    android:width="108dp"\n    android:height="108dp"\n    android:viewportWidth="108"\n    android:viewportHeight="108">\n'
    o+=f'    <group\n        android:pivotX="54"\n        android:pivotY="54"\n        android:scaleX="{SCALE_ANDROID}"\n        android:scaleY="{SCALE_ANDROID}">\n'
    for it in items:
        f,s,w,d=it[:4]; ev=len(it)>4
        o+='        <path\n'
        if f: o+=f'            android:fillColor="{f}"\n'
        if ev: o+='            android:fillType="evenOdd"\n'
        if s: o+=f'            android:strokeWidth="{w}"\n            android:strokeColor="{s}"\n            android:strokeLineCap="round"\n            android:strokeLineJoin="round"\n'
        o+=f'            android:pathData="{d}" />\n'
    return o+'    </group>\n</vector>\n'
def full_svg(scale=1.0, mono=False, bg=True):
    g=svg_paths(MONO if mono else COLOR)
    t=f'translate({54*(1-scale)} {54*(1-scale)}) scale({scale})'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="108" height="108" viewBox="0 0 108 108">'+(f'<rect width="108" height="108" fill="{NAVY}"/>' if bg else '')+f'<g transform="{t}">{g}</g></svg>'
def render(svg, size, name, css=''):
    html=f'<html><body style="margin:0;background:transparent"><div style="width:{size}px;height:{size}px;overflow:hidden;{css}">{svg.replace("<svg ",f"<svg style=\"display:block;width:{size}px;height:{size}px\" ",1)}</div></body></html>'
    p=f'{OUT}/r.html'; open(p,'w').write(html)
    subprocess.run(['google-chrome','--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--default-background-color=00000000',f'--screenshot={OUT}/{name}',f'--window-size={size},{size}',f'file://{p}'],capture_output=True)
    return Image.open(f'{OUT}/{name}').convert('RGBA')
res=f'{ROOT}/android/app/src/main/res'
# 1) Android adaptive
os.makedirs(f'{res}/mipmap-anydpi-v26',exist_ok=True)
ad='''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />
</adaptive-icon>
'''
for n in ('ic_launcher','ic_launcher_round'): open(f'{res}/mipmap-anydpi-v26/{n}.xml','w').write(ad)
open(f'{res}/drawable/ic_launcher_foreground.xml','w').write(vd(COLOR))
open(f'{res}/drawable/ic_launcher_monochrome.xml','w').write(vd(MONO))
open(f'{res}/values/ic_launcher_background.xml','w').write(f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <!-- [luongket] Nền logo 1B -->\n    <color name="ic_launcher_background">{NAVY}</color>\n</resources>\n')
# 2) Android PNG cũ (API < 26): vuông bo góc + tròn
big_sq=render(full_svg(0.9),768,'sq.png','border-radius:18%')
big_rd=render(full_svg(0.9),768,'rd.png','border-radius:50%')
for d,s in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():
    big_sq.resize((s,s),Image.LANCZOS).save(f'{res}/mipmap-{d}/ic_launcher.png',optimize=True)
    big_rd.resize((s,s),Image.LANCZOS).save(f'{res}/mipmap-{d}/ic_launcher_round.png',optimize=True)
# 3) iOS 1024, không trong suốt
ios=f'{ROOT}/ios/LuongKet/Images.xcassets/AppIcon.appiconset'
for f in os.listdir(ios):
    if f.endswith('.png'): os.remove(f'{ios}/{f}')
render(full_svg(1.0),1024,'ios.png').convert('RGB').save(f'{ios}/AppIcon-1024.png',optimize=True)
json.dump({"images":[{"filename":"AppIcon-1024.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}},open(f'{ios}/Contents.json','w'),indent=2)
# 4) File nguồn
os.makedirs(f'{ROOT}/design/logo',exist_ok=True)
open(f'{ROOT}/design/logo/logo.svg','w').write(full_svg(1.0))
open(f'{ROOT}/design/logo/logo-mono.svg','w').write(full_svg(1.0,mono=True,bg=False).replace('#FFFFFF','#14304F'))
render(full_svg(1.0),512,'store.png').convert('RGB').save(f'{ROOT}/design/logo/play-store-512.png',optimize=True)
# 5) Ảnh xem trước kiểu launcher Android (vùng 72/108 giữa, mask tròn)
pv=full_svg(SCALE_ANDROID).replace('viewBox="0 0 108 108"','viewBox="18 18 72 72"')
render(pv,300,'pv_android.png','border-radius:50%')
render(full_svg(SCALE_ANDROID,mono=True,bg=False).replace('viewBox="0 0 108 108"','viewBox="18 18 72 72"').replace('#FFFFFF','#0B3D6E'),300,'pv_mono.png','border-radius:50%;background:#FBE7B0')
print('ok')
# 6) Logo cho splash (react-native-bootsplash): chỉ két + xu, nền trong suốt, viewBox sát hình.
# Sinh lại splash: yarn react-native-bootsplash generate design/logo/logo-splash.svg --platforms=android,ios --background=14304F --logo-width=100 --assets-output=assets/bootsplash
open(f'{ROOT}/design/logo/logo-splash.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="60" height="70" viewBox="24 19 60 70">{svg_paths(COLOR)}</svg>')
