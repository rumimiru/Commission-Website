const cv=$("fx"),x=cv.getContext("2d");let P=[],C=[],S=[],A=[],run=false,draggedArt=null,cursor={x:-999,y:-999,active:false,smoothX:-999,smoothY:-999};
const reducedMotion=matchMedia("(prefers-reduced-motion:reduce)");
const ART_BACKDROP=[
 "commission levels/head level/milo.jpg",
 "commission levels/bust level/AQUA.png",
 "commission levels/half-full body/FashionIna.png",
 "commission levels/half-full body/Pops Commission.png",
 "commission levels/sketches/ash.png"
];
function makeArt(){
 A=[];
 ART_BACKDROP.forEach((src,i)=>{
  const img=new Image();
  img.src=src;
  const w=Math.min(innerWidth<600?88:118,cv.width*.22);
  const art={img,x:cv.width*(.12+(i*.19)%1),y:cv.height*(.18+(i*.23)%1),vx:(Math.random()-.5)*.12,vy:(Math.random()-.5)*.12,w,h:w*1.25,rot:(i-2)*.08,dragOffsetX:0,dragOffsetY:0};
  img.onload=()=>{
   if(img.naturalWidth&&img.naturalHeight){
    art.w=w;art.h=w*(img.naturalHeight/img.naturalWidth);
   }
  };
  A.push(art);
 });
}
function makeStars(){
 S=[];
 const count=innerWidth<600?34:58;
 for(let i=0;i<count;i++){
  S.push({x:Math.random()*cv.width,y:Math.random()*cv.height,vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18,r:5+Math.random()*8,phase:Math.random()*Math.PI*2,color:["#f1e4d4","#fffdf5","#764043","#c99a83"][i%4]});
 }
}
function size(){cv.width=cv.clientWidth;cv.height=cv.clientHeight;if(!S.length)makeStars();if(!A.length)makeArt()}
size();addEventListener("resize",()=>{size();makeStars();makeArt();x.clearRect(0,0,cv.width,cv.height);drawStars();drawArt()});
function commissionConfetti(xPos,yPos){
 const colors=["#ff6b6b","#ffd93d","#6bcb77","#4d96ff","#845ef7","#ff70b7","#fff"];
 for(let i=0;i<70;i++){
  C.push({
   x:xPos+(Math.random()*16-8),y:yPos+(Math.random()*10-5),
   vx:(Math.random()*3-1.5),vy:-Math.random()*3.5-1.2,
   r:3+Math.random()*4,l:1,c:colors[i%colors.length],
   rot:Math.random()*Math.PI,vr:Math.random()*0.09-.045,
   delay:i<12?0:Math.random()*45
  });
 }
 if(!run){run=true;requestAnimationFrame(tick)}
}
function spark(e){
 for(let i=0;i<2;i++)P.push({x:e.clientX+Math.random()*14-7,y:e.clientY+Math.random()*14-7,vx:Math.random()-.5,vy:Math.random()*.8-.2,r:3+Math.random()*5,l:1,c:["#e8a93c","#ff9eb5","#ffd978"][Math.random()*3|0]});
 if(!run){run=true;requestAnimationFrame(tick)}
}
function drawStar(s){
 x.save();x.translate(s.x,s.y);x.rotate(s.phase);
 x.globalAlpha=.42;
 x.fillStyle=s.color;
 x.beginPath();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,r=i%2?s.r*.38:s.r;
  const px=Math.cos(a)*r,py=Math.sin(a)*r;
  i?x.lineTo(px,py):x.moveTo(px,py);
 }
 x.closePath();x.fill();x.restore();
}
function updateStars(){
 if(cursor.active&&!reducedMotion.matches){
  if(cursor.smoothX<0){cursor.smoothX=cursor.x;cursor.smoothY=cursor.y}
  cursor.smoothX+=(cursor.x-cursor.smoothX)*.16;
  cursor.smoothY+=(cursor.y-cursor.smoothY)*.16;
 }
 for(const s of S){
  s.x+=s.vx;s.y+=s.vy;
  s.vx*=.985;s.vy*=.985;
  if(cursor.active&&!reducedMotion.matches){
   const dx=s.x-cursor.smoothX,dy=s.y-cursor.smoothY,d=Math.hypot(dx,dy)||1;
   if(d<150){
    const force=(150-d)/150*.055;
    s.vx+=dx/d*force;s.vy+=dy/d*force;
   }
  }
  if(s.x<s.r||s.x>cv.width-s.r){s.vx*=-.85;s.x=Math.max(s.r,Math.min(cv.width-s.r,s.x))}
  if(s.y<s.r||s.y>cv.height-s.r){s.vy*=-.85;s.y=Math.max(s.r,Math.min(cv.height-s.r,s.y))}
 }
 for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){
  const a=S[i],b=S[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,min=a.r+b.r;
  if(d<min){
   const nx=dx/d,ny=dy/d,overlap=(min-d)/2;
   a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
   const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
   if(rv<0){a.vx+=rv*nx*.55;a.vy+=rv*ny*.55;b.vx-=rv*nx*.55;b.vy-=rv*ny*.55}
  }
 }
}
function drawArt(){
 for(const art of A){
  if(!art.img.complete||!art.img.naturalWidth)continue;
  x.save();
  x.globalAlpha=draggedArt===art?0.26:0.16;
  x.translate(art.x,art.y);
  x.rotate(art.rot||0);
  x.drawImage(art.img,-art.w/2,-art.h/2,art.w,art.h);
  x.restore();
 }
}
function updateArt(){
 for(const art of A){
  if(draggedArt===art)continue;
  art.x+=art.vx;art.y+=art.vy;
  art.rot+=art.rotVelocity||0;
  art.rotVelocity=(art.rotVelocity||0)*.94;
  if(Math.abs(art.rot)>0.18)art.rotVelocity-=art.rot*.008;
  art.vx*=.988;art.vy*=.988;
  if(cursor.active&&!reducedMotion.matches){
   const dx=art.x-cursor.smoothX,dy=art.y-cursor.smoothY,d=Math.hypot(dx,dy)||1;
   if(d<190){
    const force=(190-d)/190*.035;
    art.vx+=dx/d*force;art.vy+=dy/d*force;
   }
  }
  art.x=Math.max(art.w/2,Math.min(cv.width-art.w/2,art.x));
  art.y=Math.max(art.h/2,Math.min(cv.height-art.h/2,art.y));
  if(art.x<=art.w/2||art.x>=cv.width-art.w/2){art.vx*=-.85;art.rotVelocity+=(art.vy||1)*.002}
  if(art.y<=art.h/2||art.y>=cv.height-art.h/2){art.vy*=-.85;art.rotVelocity+=(art.vx||1)*.002}
 }
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){
  const a=A[i],b=A[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
  const min=(a.w+b.w)*.38;
  if(d<min){
   const nx=dx/d,ny=dy/d,overlap=(min-d)/2;
   if(draggedArt!==a){a.x-=nx*overlap;a.y-=ny*overlap}
   if(draggedArt!==b){b.x+=nx*overlap;b.y+=ny*overlap}
   const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
   if(rv<0&&!draggedArt){a.vx+=rv*nx*.45;a.vy+=rv*ny*.45;b.vx-=rv*nx*.45;b.vy-=rv*ny*.45}
   if(!draggedArt){
    const impact=Math.min(.018,Math.abs(rv)*.001);
    a.rotVelocity-=impact*(b.vy-a.vy)/Math.max(1,d);
    b.rotVelocity+=impact*(b.vy-a.vy)/Math.max(1,d);
   }
  }
 }
}
function drawStars(){for(const s of S)drawStar(s)}
function tick(){
 x.clearRect(0,0,cv.width,cv.height);
 if(!reducedMotion.matches){updateStars();updateArt()}
 drawStars();
 drawArt();
 P=P.filter(p=>(p.l-=.022)>0);
 C=C.filter(p=>{
  if(p.delay>0){p.delay--;return true}
  p.l-=.004;
  return p.l>0;
 });
 for(const p of P){
  p.x+=p.vx;p.y+=p.vy;const r=p.r*p.l;
  x.globalAlpha=p.l;x.fillStyle=p.c;x.beginPath();x.moveTo(p.x,p.y-r);
  [[r,0],[0,r],[-r,0],[0,-r]].forEach(([a,b])=>x.quadraticCurveTo(p.x,p.y,p.x+a,p.y+b));
  x.fill();
 }
 for(const p of C){
  if(p.delay>0)continue;
  p.vy+=.045;p.vx*=.992;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;
  const reveal=Math.min(1,(1-p.l)*8);
  x.globalAlpha=Math.min(1,p.l*1.8)*reveal;x.fillStyle=p.c;x.save();x.translate(p.x,p.y);x.rotate(p.rot);
  x.fillRect(-p.r,-p.r*.45,p.r*2,p.r*.9);x.restore();
 }
 x.globalAlpha=1;
 if(P.length||C.length||(!reducedMotion.matches&&(S.length||A.length))){run=true;requestAnimationFrame(tick)}else run=false;
}
if(!run){run=true;requestAnimationFrame(tick)}
addEventListener("pointermove",e=>{
 cursor.x=e.clientX;cursor.y=e.clientY;
 if(cursor.smoothX<0){cursor.smoothX=cursor.x;cursor.smoothY=cursor.y}
 cursor.active=true;
 if(draggedArt){
  const now=performance.now();
  const dx=e.clientX-draggedArt.lastPointerX;
  draggedArt.x=e.clientX-draggedArt.dragOffsetX;
  draggedArt.y=e.clientY-draggedArt.dragOffsetY;
  const dt=Math.max(8,now-draggedArt.lastPointerTime);
  const vx=(e.clientX-draggedArt.lastPointerX)/dt*16;
  const vy=(e.clientY-draggedArt.lastPointerY)/dt*16;
  draggedArt.throwVx=draggedArt.throwVx*.35+vx*.65;
  draggedArt.throwVy=draggedArt.throwVy*.35+vy*.65;
  draggedArt.lastPointerX=e.clientX;
  draggedArt.lastPointerY=e.clientY;
  draggedArt.lastPointerTime=now;
 }
 spark(e);
});
addEventListener("pointerleave",()=>cursor.active=false);
addEventListener("touchmove",e=>{const t=e.touches[0];cursor.x=t.clientX;cursor.y=t.clientY;if(cursor.smoothX<0){cursor.smoothX=cursor.x;cursor.smoothY=cursor.y}cursor.active=true;if(draggedArt){const now=performance.now(),dx=t.clientX-draggedArt.lastPointerX,dt=Math.max(8,now-draggedArt.lastPointerTime);draggedArt.x=t.clientX-draggedArt.dragOffsetX;draggedArt.y=t.clientY-draggedArt.dragOffsetY;draggedArt.throwVx=draggedArt.throwVx*.35+(dx/dt*16)*.65;draggedArt.throwVy=draggedArt.throwVy*.35+((t.clientY-draggedArt.lastPointerY)/dt*16)*.65;draggedArt.lastPointerX=t.clientX;draggedArt.lastPointerY=t.clientY;draggedArt.lastPointerTime=now}spark(t)},{passive:true});
addEventListener("touchend",()=>{cursor.active=false;releaseDraggedArt()});
addEventListener("pointerdown",e=>{
 for(let i=A.length-1;i>=0;i--){
  const art=A[i];
  if(Math.abs(e.clientX-art.x)<=art.w/2&&Math.abs(e.clientY-art.y)<=art.h/2){
   draggedArt=art;art.dragOffsetX=e.clientX-art.x;art.dragOffsetY=e.clientY-art.y;
   art.lastPointerX=e.clientX;art.lastPointerY=e.clientY;
   art.lastPointerTime=performance.now();art.throwVx=0;art.throwVy=0;
   break;
  }
 }
 spark(e);
});
function releaseDraggedArt(){
 if(draggedArt){
  draggedArt.vx=Math.max(-18,Math.min(18,draggedArt.throwVx||0));
  draggedArt.vy=Math.max(-18,Math.min(18,draggedArt.throwVy||0));
 }
 draggedArt=null;
}
addEventListener("pointerup",releaseDraggedArt);
addEventListener("pointercancel",releaseDraggedArt);
addEventListener("philippines-confetti",e=>{
 const colors=["#0038a8","#ce1126","#fffdf5","#fcd116"];
 for(let i=0;i<70;i++){
  C.push({x:e.detail.x+(Math.random()*20-10),y:e.detail.y+(Math.random()*12-6),vx:(Math.random()-.5)*1.8,vy:-Math.random()*3-1,r:3+Math.random()*4,l:1,c:colors[i%colors.length],rot:Math.random()*Math.PI,vr:(Math.random()-.5)*.08,delay:Math.random()*35|0});
 }
 if(!run){run=true;requestAnimationFrame(tick)}
});
reducedMotion.addEventListener("change",()=>{if(!reducedMotion.matches&&!run){run=true;requestAnimationFrame(tick)}});
