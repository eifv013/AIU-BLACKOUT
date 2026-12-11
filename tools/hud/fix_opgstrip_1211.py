"""2026-12-11 돌발 임무 띠(drawOpgStrip): '남은' 글자 빼기, 시간 글씨를 상단 시간과 같은 글꼴(본문 글꼴, 700, 연보라 회색)로,
글과 진행 막대가 띠의 어두운 칸 밖(양끝 흐려지는 곳)으로 나가지 않게 어두운 칸을 넓히고 안쪽으로 들임. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
R=[("right='남은 '+fmtTime(Math.max(0,m.until-time))","right=fmtTime(Math.max(0,m.until-time))"),
 # 어두운 칸: 양끝 흐려짐을 짧게(18%→6%)
 ("shade.addColorStop(0,'#10121d00');shade.addColorStop(.18,'#10121db8');shade.addColorStop(.82,'#10121db8');shade.addColorStop(1,'#10121d00');ctx.fillStyle=shade;ctx.fillRect(x,y,w,26);",
  "shade.addColorStop(0,'#10121d00');shade.addColorStop(.06,'#10121dc4');shade.addColorStop(.94,'#10121dc4');shade.addColorStop(1,'#10121d00');ctx.fillStyle=shade;ctx.fillRect(x,y,w,28);"),
 ("ctx.font='bold 13px system-ui';ctx.textAlign='right';const rw=ctx.measureText(right).width;let fs=9;ctx.font='bold '+fs+'px system-ui';const room=w-18-rw-12;",
  "const TF='700 12px -apple-system,\"Noto Sans KR\",sans-serif',PAD=22;ctx.font=TF;ctx.textAlign='right';const rw=ctx.measureText(right).width;let fs=9;ctx.font='bold '+fs+'px system-ui';const room=w-PAD*2-rw-10;"),
 ("ctx.textAlign='left';ctx.fillStyle=tone;ctx.fillText(left,x+9,y+11);const lx=x+9+ctx.measureText(left+'  ').width;",
  "ctx.textAlign='left';ctx.fillStyle=tone;ctx.fillText(left,x+PAD,y+12);const lx=x+PAD+ctx.measureText(left+'  ').width;"),
 ("ctx.fillStyle='#f3e6d0';ctx.fillText(cnt,lx,y+11);ctx.font='bold 13px system-ui';ctx.textAlign='right';ctx.fillStyle='#f6eaff';ctx.fillText(right,x+w-9,y+13);const A=HUD_MIS_ART,bx=x+9,bw=w-18,by=y+16;",
  "ctx.fillStyle='#f3e6d0';ctx.fillText(cnt,lx,y+12);ctx.font=TF;ctx.textAlign='right';ctx.fillStyle='#cfc4e2';ctx.fillText(right,x+w-PAD,y+12.5);const A=HUD_MIS_ART,bx=x+PAD-4,bw=w-PAD*2+8,by=y+16;")]
R+=[("shade.addColorStop(0,'#10121d00');shade.addColorStop(.18,'#10121db8');shade.addColorStop(.82,'#10121db8');shade.addColorStop(1,'#10121d00');ctx.fillStyle=shade;ctx.fillRect(x,y,w,23);\n ctx.font='bold 9px system-ui';ctx.textAlign='left';ctx.fillStyle=tone;ctx.fillText(label,x+9,y+10);ctx.font='bold 13px system-ui';ctx.textAlign='right';ctx.fillStyle='#f6eaff';ctx.fillText(detail,x+w-9,y+15);\n if(!hudRaidArt(x+9,y+14,w-18,",
  "shade.addColorStop(0,'#10121d00');shade.addColorStop(.06,'#10121dc4');shade.addColorStop(.94,'#10121dc4');shade.addColorStop(1,'#10121d00');ctx.fillStyle=shade;ctx.fillRect(x,y,w,25);\n ctx.font='bold 9px system-ui';ctx.textAlign='left';ctx.fillStyle=tone;ctx.fillText(label,x+22,y+10);ctx.font='700 12px -apple-system,\"Noto Sans KR\",sans-serif';ctx.textAlign='right';ctx.fillStyle='#cfc4e2';ctx.fillText(detail,x+w-22,y+12.5);\n if(!hudRaidArt(x+18,y+14,w-36,")]
R+=[("{const bx=x+9,bw=w-18,by=y+18.5,bh=4,","{const bx=x+18,bw=w-36,by=y+18.5,bh=4,")]
n=0
for a,b in R:
    if a in s:s=s.replace(a,b);n+=1
    else:assert b in s,a[:60]
open(P,'w',encoding='utf-8').write(s);print('ok',n)
