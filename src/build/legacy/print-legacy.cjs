// Retain the learning engine, timing, gestures and semantic labels of the original labs.
// Replace their canvas drawing and add the book's shared paper and ink palette.
const fs=require('fs'),path=require('path')
module.exports=function print(s,id){
 if(s.includes('/* Figure controls use'))return s
 const css=fs.readFileSync(path.join(__dirname,'../../..','print-legacy.css'),'utf8')
 s=s.replace('</style>',()=>css+'</style>').replaceAll('#65dbff','#2659a0').replaceAll('#ff875b','#c54629')
 if(id==='learning'){
  s=s.replaceAll("front.strokeStyle='white'","front.strokeStyle='#23241f'")
  .replace("v<0?'#f1a78a':'#80cddd'","v<0?'#b63920':'#2659a0'")
  .replace("3.7,'#101319'","3.7,'#fffef9'")
  .replace("d.length-1?'#fff':'#bdcad9'","d.length-1?'#b63920':'#363730'")
  .replace("c.strokeStyle='#ffffff14'","c.strokeStyle='#d8d5c9'")
  .replace("c.strokeStyle='#57606c'","c.strokeStyle='#c9c6ba'")
  .replace("c.strokeStyle='#ced6df'","c.strokeStyle='#23241f'")
  .replace(/const g=c\.createLinearGradient\(0,0,0,h\);g\.addColorStop[^\n]+/,"const g='#2659a011'")
  .replace("6,'#ffffff2c');disk(c,x,y,3,'#ffffff'","5,'#fffef9');disk(c,x,y,3,'#b63920'")
  .replace(/  const light=Math\.max\(0,1-\.205[\s\S]*?bytes\[i\*4\+3\]=255;/,`  bytes[i*4]=255-q*(A?30:4)
  bytes[i*4+1]=254-q*(A?17:24)
  bytes[i*4+2]=249-q*(A?4:30)
  bytes[i*4+3]=255;`)
  .replace("back.fillStyle='#daeaff2e'","back.fillStyle='#5c5e572b'")
  .replace("back.strokeStyle='#bcd9ff16'","back.strokeStyle='#59595442'")
  .replace(/  if\(!level\)\{back.lineWidth[\s\S]*?function orb\(A\)\{[\s\S]*?const sprites=/,`  if(!level){back.lineWidth=1.85;back.strokeStyle='#23241f'}
  else{back.strokeStyle=level<0?'#2659a021':'#b6392020';back.lineWidth=.8}
  back.stroke()
 }
}
function inkDot(A){
 const c=document.createElement('canvas');c.width=c.height=96
 const d=c.getContext('2d')
 disk(d,48,48,12,'#fffef9')
 disk(d,48,48,10.4,A?coral:blue)
 return c
}
const sprites=`).replace('[orb(0),orb(1)]','[inkDot(0),inkDot(1)]')
  .replace('The white line marks a 50/50 prediction.','The boundary marks a 50/50 prediction.')
 }else{
  s=s.replace(/function glow\(ctx,[\s\S]*?function dot\(/,'let traceStart=null\nfunction dot(')
   .replace("window.addEventListener('resize',paint)",`window.addEventListener('resize',paint)
reduced.addEventListener('change',()=>{traceStart=null;if(data)paint()})`)
   .replace(' inspect();paint()\n}',` traceStart=$('app').classList.contains('walking')&&!state.grid&&!reduced.matches?performance.now():null
 inspect();paint()
}`)
   .replace("const cyan='87,217,255',orange='255,122,69'","const cyan='38,89,160',orange='197,70,41'")
   .replace(/ bg\.globalCompositeOperation='lighter'[\s\S]*?function animate\(now\)/,` const sequence=flow.slice().sort((a,b)=>a.amp-b.amp)
 for(const p of sequence){
  const {x,amp,active,col,i}=p
  const masked=state.mask&&i>q
  const a=stage===0?.3+.7*amp:amp
  bg.beginPath();bg.moveTo(width*.5,fromY)
  bg.bezierCurveTo(width/2,fromY+(toY-fromY)*.59,x,fromY+(toY-fromY)*.41,x,toY)
  bg.strokeStyle=masked?'#aca99e':'rgb('+col+')'
  bg.lineWidth=masked?1:stage===0?1+(small?4.5:8)*a*a:1+(small?6:11)*p.value
  bg.globalAlpha=masked?.68:active?.98:.40+.42*a
  bg.setLineDash(masked?[3,6]:[]);bg.stroke()
  bg.globalAlpha=1
  if(!masked){
   if(active)dot(bg,x,toY,small?7:9,'#23241f')
   dot(bg,x,toY,(active?1:0)+3.8+2*a,'#fffef9')
   dot(bg,x,toY,2.8+2*a,'rgb('+col+')')
  }
 }
 dot(bg,width*.5,fromY,7,'#fffef9');dot(bg,width*.5,fromY,5,'#2659a0')
 draw(performance.now())
}
function draw(now){
 if(state.grid)return
 c.clearRect(0,0,width,height);c.drawImage(cache,0,0,width,height)
 if(reduced.matches)return
 for(const p of flow){
  if((state.mask&&p.i>state.q)||p.amp<.13)continue
  const phase=(p.i*.287+now*.00031)%1
  const [x,y]=point(p,state.stage===0?phase:1-phase)
  dot(c,x,y,3.6,'#fffef9');dot(c,x,y,2.5,'rgb('+p.col+')')
 }
}
function animate(now)`)
   .replace(' if(reduced.matches)return\n for(const p of flow)',` if(reduced.matches)return
 if($('app').classList.contains('walking')){
  if(traceStart==null)return
  const t=clamp((now-traceStart)/1600)
  if(t>=1){traceStart=null;return}
  const u=t*t*(3-2*t),stage=state.stage
  // Show the query comparing keys, then trace weighted information back to it.
  let anchor
  for(const p of flow){
   if(state.mask&&p.i>state.q)continue
   const [x,y]=point(p,stage===0?u:1-u)
   if(p.win)anchor={x,y,p}
   else if(p.value>.001||stage===0){
    const r=2+2*p.amp
    dot(c,x,y,r+1,'#fffef9');dot(c,x,y,r,'#2659a0')
   }
  }
  if(!anchor)return
  const {x,y,p}=anchor
  dot(c,x,y,7,'#fffef9');dot(c,x,y,5,'#c54629')
  if(toY-fromY<72||t<.13||t>.87)return
  const h=current(),i=p.i
  const value=stage===0?fixed(h.scores[state.q][i]):stage===1?pct(p.value):fixed(p.value*h.v[i][state.dim],3)
  const word=tokens[i].length>14?tokens[i].slice(0,13)+'…':tokens[i]
  const label=word+' · '+value
  c.save()
  c.globalAlpha=clamp(Math.min(t-.13,.87-t)*9)
  c.font='600 '+(width<420?11:13)+'px -apple-system, Arial, sans-serif'
  const box=c.measureText(label).width+18
  const left=clamp(x<width/2?x+10:x-box-10,3,width-box-3)
  const top=clamp(y-13,fromY+7,toY-33)
  c.fillStyle='#97321e'
  c.beginPath();c.roundRect(left,top,box,26,4);c.fill()
  c.fillStyle='#fffef9';c.textBaseline='middle';c.fillText(label,left+9,top+13)
  c.restore()
  return
 }
 for(const p of flow)`)
   .replace('if(!state.grid&&!reduced.matches&&now-lastFrame>32',`if(!state.grid&&!reduced.matches&&(traceStart!==null||!$('app').classList.contains('walking'))&&now-lastFrame>25`)
   .replace("'174,140,255':j===best(i)?'255,124,74':'66,193,251'","'115,85,137':j===best(i)?'197,70,41':'38,89,160'")
   .replace("barred?'#ffffff04'","barred?'#efede7'")
   .replace('[14,26,38][k]','[255,254,249][k]')
   .replace("barred?'#adb7c6'","barred?'#616158'")
   .replace("x<0?'#ff8855':'#6ae0ff'","x<0?'#c54629':'#2659a0'")
   .replace('Brighter paths carry more weight.', 'Thicker lines carry more weight.')
   .replace('A bright connection alone','A strong connection alone')
 }
 return s
}
