const canvas=document.getElementById("commissionStars");
const ctx=canvas.getContext("2d");
const reducedMotion=matchMedia("(prefers-reduced-motion:reduce)");
let stars=[],pointer={x:-999,y:-999,active:false};
const moon={x:innerWidth*.72,y:innerHeight*.22,vx:.18,vy:.08,r:44,dragging:false,offsetX:0,offsetY:0,lastX:0,lastY:0,lastTime:0,throwX:0,throwY:0};

function resizeStars(){
 const dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;
 canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const count=innerWidth<600?28:46;
 moon.x=Math.min(innerWidth-moon.r,Math.max(moon.r,moon.x));
 moon.y=Math.min(innerHeight-moon.r,Math.max(moon.r,moon.y));
 stars=Array.from({length:count},()=>({
  x:Math.random()*innerWidth,y:Math.random()*innerHeight,
  vx:(Math.random()-.5)*.28,vy:(Math.random()-.5)*.28,
  r:3+Math.random()*5,rotation:Math.random()*Math.PI,
  color:["#fffdf5","#f1e4d4","#764043","#c99a83"][Math.floor(Math.random()*4)]
 }));
}
function drawStar(star){
 ctx.save();ctx.translate(star.x,star.y);ctx.rotate(star.rotation);
 ctx.globalAlpha=.55;ctx.fillStyle=star.color;
 ctx.beginPath();
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4,r=i%2?star.r*.38:star.r;
  const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
  i?ctx.lineTo(x,y):ctx.moveTo(x,y);
 }
 ctx.closePath();ctx.fill();ctx.restore();
}
function drawMoon(){
 ctx.save();ctx.translate(moon.x,moon.y);
 ctx.shadowColor="#fffdf555";ctx.shadowBlur=18;
 ctx.fillStyle="#f1e4d4";ctx.beginPath();ctx.arc(0,0,moon.r,0,Math.PI*2);ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle="#764043";ctx.globalAlpha=.78;
 ctx.beginPath();ctx.arc(moon.r*.26,-moon.r*.12,moon.r*.82,0,Math.PI*2);ctx.fill();
 ctx.restore();
}
function updateMoon(){
 if(moon.dragging)return;
 moon.x+=moon.vx;moon.y+=moon.vy;
 moon.vx*=.992;moon.vy*=.992;
 if(moon.x<moon.r||moon.x>innerWidth-moon.r){moon.vx*=-.82;moon.x=Math.max(moon.r,Math.min(innerWidth-moon.r,moon.x))}
 if(moon.y<moon.r||moon.y>innerHeight-moon.r){moon.vy*=-.82;moon.y=Math.max(moon.r,Math.min(innerHeight-moon.r,moon.y))}
 for(const star of stars){
  const dx=star.x-moon.x,dy=star.y-moon.y,d=Math.hypot(dx,dy)||1,min=moon.r+star.r;
  if(d<min){
   const nx=dx/d,ny=dy/d,overlap=min-d;
   star.x+=nx*overlap;star.y+=ny*overlap;
   moon.vx-=nx*.12;moon.vy-=ny*.12;
   star.vx+=nx*.16;star.vy+=ny*.16;
  }
 }
}
function updateStars(){
 for(const star of stars){
  star.x+=star.vx;star.y+=star.vy;
  star.vx*=.992;star.vy*=.992;
  if(pointer.active&&!reducedMotion.matches){
   const dx=star.x-pointer.x,dy=star.y-pointer.y,d=Math.hypot(dx,dy)||1;
   if(d<120){const force=(120-d)/120*.075;star.vx+=dx/d*force;star.vy+=dy/d*force}
  }
  if(star.x<star.r||star.x>innerWidth-star.r){star.vx*=-.86;star.x=Math.max(star.r,Math.min(innerWidth-star.r,star.x))}
  if(star.y<star.r||star.y>innerHeight-star.r){star.vy*=-.86;star.y=Math.max(star.r,Math.min(innerHeight-star.r,star.y))}
 }
 for(let i=0;i<stars.length;i++)for(let j=i+1;j<stars.length;j++){
  const a=stars[i],b=stars[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,min=a.r+b.r;
  if(d<min){
   const nx=dx/d,ny=dy/d,overlap=(min-d)/2;
   a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
   const relative=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
   if(relative<0){
    a.vx+=relative*nx*.55;a.vy+=relative*ny*.55;
    b.vx-=relative*nx*.55;b.vy-=relative*ny*.55;
   }
  }
 }
}
function animate(){
 ctx.clearRect(0,0,innerWidth,innerHeight);
 if(!reducedMotion.matches){updateStars();updateMoon()}
 stars.forEach(drawStar);
 drawMoon();
 if(!reducedMotion.matches)requestAnimationFrame(animate);
}
addEventListener("pointerdown",e=>{
 const dx=e.clientX-moon.x,dy=e.clientY-moon.y;
 if(Math.hypot(dx,dy)<=moon.r){moon.dragging=true;moon.offsetX=dx;moon.offsetY=dy;moon.lastX=e.clientX;moon.lastY=e.clientY;moon.lastTime=performance.now()}
});
addEventListener("pointermove",e=>{
 if(!moon.dragging)return;
 const now=performance.now(),dt=Math.max(8,now-moon.lastTime);
 moon.vx=(e.clientX-moon.lastX)/dt*16;moon.vy=(e.clientY-moon.lastY)/dt*16;
 moon.x=e.clientX-moon.offsetX;moon.y=e.clientY-moon.offsetY;
 moon.x=Math.max(moon.r,Math.min(innerWidth-moon.r,moon.x));moon.y=Math.max(moon.r,Math.min(innerHeight-moon.r,moon.y));
 moon.lastX=e.clientX;moon.lastY=e.clientY;moon.lastTime=now;
});
addEventListener("pointerup",()=>{if(moon.dragging){moon.dragging=false;moon.vx=Math.max(-15,Math.min(15,moon.vx));moon.vy=Math.max(-15,Math.min(15,moon.vy))}});
addEventListener("pointercancel",()=>moon.dragging=false);
addEventListener("resize",()=>{resizeStars();if(reducedMotion.matches){ctx.clearRect(0,0,innerWidth,innerHeight);stars.forEach(drawStar)}});
addEventListener("pointermove",e=>{pointer={x:e.clientX,y:e.clientY,active:true}});
document.documentElement.addEventListener("pointerleave",()=>pointer.active=false);
reducedMotion.addEventListener("change",()=>{if(reducedMotion.matches){ctx.clearRect(0,0,innerWidth,innerHeight);stars.forEach(drawStar)}else animate()});
resizeStars();animate();
