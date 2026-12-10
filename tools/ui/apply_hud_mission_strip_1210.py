"""2026-12-10 돌발 임무 진행도를 레이드 띠처럼 화면 위 가는 띠로(상태 줄 글자에서 뺌), 상단 보급품 설명 줄 없앰. 여러 번 실행해도 같은 결과."""
import re,sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
S0,S1=float(sys.argv[2]) if len(sys.argv)>2 else .06,float(sys.argv[3]) if len(sys.argv)>3 else .94
s=open(P,encoding='utf-8').read()
# 1) 상태 줄(보스 상태)에서 돌발 임무 글자 빼기 — 띠로 옮김
s=re.sub(r"if\(m\)return '돌발 임무 / '\+OPG_MISSION_NAME\[m\.type\][^;]*;","",s,count=1)
s=re.sub(r"/\*OPGX\*/if\(m\)return OPG_MISSION_NAME\[m\.type\][^;]*;","/*OPGX*/",s,count=1)
# 2) 띠 그리기
FN=("/* 2026-12-10 돌발 임무 띠: 레이드 띠와 같은 자리, 같은 짜임(왼쪽 이름, 오른쪽 남은 시간, 아래 진행 막대). 레이드가 떠 있으면 그 아래 */"
"const HUD_MIS_ART=(()=>{const t=new Image(),f=new Image();t.src='hud/mis2_track.webp';f.src='hud/mis2_full.webp';return {t,f}})();"
"function drawOpgStrip(){if(mode!=='play'||!p||typeof gaugeMode!=='function'||!gaugeMode())return;const m=opg().mission;if(!m)return;"
"const raidOn=!!p.wave?.active||(raidCue?.run===p&&raidCue.kind==='success'&&time-raidCue.at<3.5);let y=Math.max(36,syncHudCover()+8)+(raidOn?34:0);const w=Math.min(W-28,290),x=(W-w)/2;if(y+26>H-75)return;"
"const tone='#e0aa63',name=OPG_MISSION_NAME[m.type]||'돌발 임무',cnt=m.type==='hold'?Math.round(Math.min(1,m.prog/m.need)*100)+'%':m.type==='escort'?Math.round((m.pct||0)*100)+'%':Math.floor(m.prog)+' / '+m.need,left='돌발 임무 / '+name,right='남은 '+fmtTime(Math.max(0,m.until-time)),fr=m.type==='escort'?Math.min(1,m.pct||0):Math.min(1,(m.prog||0)/Math.max(1,m.need));"
"ctx.save();const shade=ctx.createLinearGradient(x,0,x+w,0);shade.addColorStop(0,'#10121d00');shade.addColorStop(.18,'#10121db8');shade.addColorStop(.82,'#10121db8');shade.addColorStop(1,'#10121d00');ctx.fillStyle=shade;ctx.fillRect(x,y,w,26);"
"ctx.textBaseline='alphabetic';ctx.font='bold 13px system-ui';ctx.textAlign='right';const rw=ctx.measureText(right).width;let fs=9;ctx.font='bold '+fs+'px system-ui';const room=w-18-rw-12;let lw=ctx.measureText(left+'  '+cnt).width;while(lw>room&&fs>7){fs-=.5;ctx.font='bold '+fs+'px system-ui';lw=ctx.measureText(left+'  '+cnt).width}"
"ctx.textAlign='left';ctx.fillStyle=tone;ctx.fillText(left,x+9,y+11);const lx=x+9+ctx.measureText(left+'  ').width;ctx.fillStyle='#f3e6d0';ctx.fillText(cnt,lx,y+11);"
"ctx.font='bold 13px system-ui';ctx.textAlign='right';ctx.fillStyle='#f6eaff';ctx.fillText(right,x+w-9,y+13);"
"const A=HUD_MIS_ART,bx=x+9,bw=w-18,by=y+16;if(A.t.complete&&A.t.naturalWidth&&A.f.complete&&A.f.naturalWidth){const bh=bw*A.t.naturalHeight/A.t.naturalWidth;ctx.drawImage(A.t,bx,by,bw,bh);if(fr>0){ctx.beginPath();ctx.rect(bx,by-2,bw*(%S0%+fr*(%S1%-%S0%)),bh+4);ctx.clip();ctx.drawImage(A.f,bx,by,bw,bh)}}else{ctx.fillStyle='#0008';ctx.fillRect(bx,by+1,bw,4);ctx.fillStyle=tone;ctx.fillRect(bx,by+1,bw*fr,4)}ctx.restore()}"
).replace('%S0%',str(S0)).replace('%S1%',str(S1))
s=re.sub(r"/\* 2026-12-10 돌발 임무 띠:.*?ctx\.restore\(\)\}(?=function drawRaidScreen)","",s,count=1,flags=re.S)
s=s.replace('function drawRaidScreen(){',FN+'function drawRaidScreen(){',1)
if 'try{drawOpgStrip()}catch' not in s:
    s=s.replace('function drawRaidScreen(){','function drawRaidScreen(){try{drawOpgStrip()}catch(_){}',1)
# 3) 상단 보급품 설명 줄 없앰
CSS='<style id="hudNoItem1210">html body #hud #itemHud{display:none!important}</style>'
if 'id="hudNoItem1210"' not in s:
    i=s.index('id="barArt1210b"');i=s.index('</style>',i)+len('</style>');s=s[:i]+CSS+s[i:]
open(P,'w',encoding='utf-8').write(s)
print('ok','drawOpgStrip' in s, "'돌발 임무 / '+OPG_MISSION_NAME" in s)
