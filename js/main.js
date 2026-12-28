// MAIN PAGE SETTINGS — slot count and social overrides.
const SLOTS="3/3", FACEBOOK="", TIKTOK="";
// Commission names, prices, and style images are maintained in js/categories.js.
const CATS=window.CATS;
const $=id=>document.getElementById(id);
$("slots").textContent=SLOTS;
document.querySelectorAll(".philippines-trigger").forEach(trigger=>{
 trigger.addEventListener("click",()=>{
  const rect=trigger.getBoundingClientRect();
  dispatchEvent(new CustomEvent("philippines-confetti",{detail:{x:rect.left+rect.width/2,y:rect.top+rect.height/2}}));
 });
 trigger.addEventListener("keydown",e=>{
  if(e.key==="Enter"||e.key===" "){e.preventDefault();trigger.click()}
 });
});
const tosColumns=document.querySelector(".tos-columns");
const normalTos=tosColumns?.innerHTML;
const simplifiedTos=`<div>
 <h3>1. Payment</h3>
 <ul><li>Pay in full once you approve the sketch. I start the final art after payment.</li><li>PayPal, Wise, Gcash.</li></ul>
 <h3>2. Turnaround</h3>
 <ul><li>Usually 1–2 weeks after payment, depending on complexity and workload.</li><li>I’ll tell you early about any delays.</li></ul>
 <h3>3. Revisions</h3>
 <ul><li>Request changes during the sketch stage.</li><li>Major changes after approval may cost extra.</li></ul>
 <h3>4. Refunds</h3>
 <ul><li>No refunds once final art has started.</li><li>If I can’t finish your commission, you’ll be refunded.</li></ul>
</div>
<div>
 <h3>5. Requests</h3>
 <ul><li>NSFW, sketches and special requests are negotiable.</li><li>I may decline any request.</li></ul>
 <h3>6. Your Part</h3>
 <ul><li>Send clear references and details.</li><li>Late replies or missing references may cause delays.</li></ul>
 <h3>7. Usage Rights</h3>
 <ul><li>Personal use only. Ask first for commercial use.</li><li>Don’t claim, resell, redistribute or edit my art.</li><li>I may post it in my portfolio and socials unless we agree otherwise.</li></ul>
 <h3>8. Communication</h3>
 <ul><li>I’ll keep you updated. Please be patient and respectful.</li><li>Chats stay private, except for serious concerns, disputes, misconduct or legal matters.</li></ul>
</div>`;
let tosSimplified=false;
document.querySelector(".tos-summary")?.addEventListener("click",()=>{
 if(!tosColumns)return;
 tosSimplified=!tosSimplified;
 const tosSection=tosColumns.closest(".tos-section");
 const sectionHeight=tosSection?.getBoundingClientRect().height;
 tosColumns.innerHTML=tosSimplified?simplifiedTos:normalTos;
 if(tosSection&&sectionHeight)tosSection.style.minHeight=`${sectionHeight}px`;
 document.querySelector(".tos-summary strong").textContent=tosSimplified?"Read full terms!":"Click me!";
 document.querySelector(".tos-summary").setAttribute("aria-pressed",String(tosSimplified));
});
const tosDog=document.querySelector(".tos-dog");
const tosDogButton=document.querySelector(".tos-dog-button");
const tosDogSqueak=document.querySelector(".tos-dog-squeak");
tosDogButton?.addEventListener("click",()=>{
 tosDog.classList.remove("is-bouncing");
 void tosDog.offsetWidth;
 tosDog.classList.add("is-bouncing");
 if(tosDogSqueak){tosDogSqueak.currentTime=0;tosDogSqueak.play().catch(()=>{})}
});
tosDog?.addEventListener("animationend",()=>tosDog.classList.remove("is-bouncing"));
const donateButton=document.querySelector(".donate-button"),walletPage=document.querySelector(".wallet-page"),walletBack=document.querySelector(".wallet-back");
donateButton?.addEventListener("click",()=>{
 document.getElementById("home").hidden=true;
 walletPage.hidden=false;
 const box=walletPage.querySelector(".wallet-qr"),image=box.querySelector("img");
 box.classList.remove("has-qr");image.removeAttribute("src");
 walletPage.scrollIntoView();
});
walletBack?.addEventListener("click",()=>{
 walletPage.hidden=true;
 document.getElementById("home").hidden=false;
 document.getElementById("donate").scrollIntoView();
});
walletPage?.querySelectorAll("[data-qr]").forEach(button=>{
 button.addEventListener("click",()=>{
  const box=walletPage.querySelector(".wallet-qr"),image=box.querySelector("img");
  image.src=encodeURI(button.dataset.qr);image.alt=button.getAttribute("aria-label");
  box.classList.add("has-qr");
 });
});
const commissionBand=$("commissionBand");
if(commissionBand){
 commissionBand.innerHTML=[...commissionBand.textContent].map(char=>char===" "
  ?'<span class="commission-letter space">&nbsp;</span>'
  :`<span class="commission-letter">${char}</span>`).join("");
 let confettiTriggered=false;
 commissionBand.addEventListener("pointermove",e=>{
  const rect=commissionBand.getBoundingClientRect();
  const atEnd=e.clientX>=rect.right-rect.width*.16;
  if(atEnd&&!confettiTriggered){
   confettiTriggered=true;
   commissionConfetti(rect.right-8,e.clientY);
  }else if(!atEnd){
   confettiTriggered=false;
  }
 });
 commissionBand.addEventListener("pointerleave",()=>confettiTriggered=false);
}
[["fb",FACEBOOK],["tt",TIKTOK]].forEach(([i,u])=>{if(u){$(i).href=u;$(i).target="_blank"}});
const pic=(src,alt)=>`<div class="ph">${src?`<img src="${src}" alt="${alt}" loading="lazy">`:"image here"}</div>`;
const row=$("row"),thumb=$("thumb"),track=$("track");
row.innerHTML=Object.entries(CATS).map(([k,c])=>`<a class="card category-card" href="#${k}" data-category="${k}">${pic(c.main||c.art[0],c.name)}<b>${c.name}</b><small>${c.price}</small></a>`).join("");
const overlay=$("categoryOverlay"),dialog=overlay.querySelector(".category-dialog"),closeOverlay=overlay.querySelector(".category-close");
const categoryGrid=overlay.querySelector(".category-grid"),categoryTrack=overlay.querySelector(".category-track"),categoryThumb=overlay.querySelector(".category-thumb");
let categoryCarouselTimer=null,categoryCarouselPaused=false;
function updateCategoryCardFades(){
 const gridRect=categoryGrid.getBoundingClientRect();
 const center=gridRect.left+gridRect.width/2;
 categoryGrid.querySelectorAll(":scope > .card").forEach(card=>{
  const rect=card.getBoundingClientRect();
  const cardCenter=rect.left+rect.width/2;
  const distance=Math.abs(cardCenter-center);
  const fade=Math.max(.22,1-distance/(gridRect.width*.72));
  card.style.opacity=fade.toFixed(2);
 });
}
function categoryBar(){
 const ratio=Math.min(1,categoryGrid.clientWidth/categoryGrid.scrollWidth||1),max=categoryGrid.scrollWidth-categoryGrid.clientWidth;
 categoryThumb.style.width=`${ratio*100}%`;
 categoryThumb.style.left=`${(max>0?categoryGrid.scrollLeft/max:0)*(1-ratio)*100}%`;
 updateCategoryCardFades();
}
categoryGrid.addEventListener("scroll",categoryBar);
categoryGrid.addEventListener("mouseenter",()=>categoryCarouselPaused=true);
categoryGrid.addEventListener("mouseleave",()=>categoryCarouselPaused=false);
categoryGrid.addEventListener("pointerdown",()=>categoryCarouselPaused=true);
categoryGrid.addEventListener("pointerup",()=>categoryCarouselPaused=false);
categoryGrid.addEventListener("wheel",e=>{
 const delta=e.deltaY||e.deltaX;
 if(!delta)return;
 e.preventDefault();
 categoryGrid.scrollLeft+=delta;
},{passive:false});
addEventListener("resize",categoryBar);
function dragCategory(e){
 const r=categoryTrack.getBoundingClientRect();
 const ratio=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
 categoryGrid.style.scrollSnapType="none";
 categoryGrid.scrollLeft=ratio*(categoryGrid.scrollWidth-categoryGrid.clientWidth);
}
categoryTrack.addEventListener("pointerdown",e=>{categoryTrack.setPointerCapture(e.pointerId);dragCategory(e)});
categoryTrack.addEventListener("pointermove",e=>{if(categoryTrack.hasPointerCapture(e.pointerId))dragCategory(e)});
categoryTrack.addEventListener("lostpointercapture",()=>categoryGrid.style.scrollSnapType="x mandatory");
function stopCategoryCarousel(){
 if(categoryCarouselTimer){clearTimeout(categoryCarouselTimer);categoryCarouselTimer=null}
}
function startCategoryCarousel(){
 stopCategoryCarousel();
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const step=()=>{
  if(!overlay.hidden&&!categoryCarouselPaused){
   const cards=[...categoryGrid.querySelectorAll(":scope > .card")];
   if(cards.length>1){
    const gridRect=categoryGrid.getBoundingClientRect();
    let nearest=0,best=Infinity;
    cards.forEach((card,i)=>{
     const rect=card.getBoundingClientRect();
     const distance=Math.abs(rect.left+rect.width/2-(gridRect.left+gridRect.width/2));
     if(distance<best){best=distance;nearest=i}
    });
    const next=(nearest+1)%cards.length;
    cards[next].scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"});
   }
  }
  categoryCarouselTimer=setTimeout(step,3000);
 };
 categoryCarouselTimer=setTimeout(step,3000);
}
function openCategory(key){
 const c=CATS[key];if(!c)return;
 $("categoryTitle").textContent=c.name;
 overlay.querySelector(".category-price").textContent=c.price;
 overlay.querySelector(".category-commission").dataset.category=key;
 overlay.querySelector(".category-grid").innerHTML=c.art.map((a,i)=>`<div class="card"><button class="art-open" type="button" data-src="${a}" data-alt="${c.name} style ${i+1}" aria-label="View ${c.name} style ${i+1} full size">${pic(a,c.name+" style "+(i+1))}</button><b>Style ${i+1}</b></div>`).join("");
 overlay.hidden=false;
 document.body.classList.add("overlay-open");
 closeOverlay.focus();
 categoryGrid.scrollLeft=0;
 requestAnimationFrame(()=>{categoryBar();startCategoryCarousel()});
}
function closeCategory(){
 overlay.hidden=true;
 document.body.classList.remove("overlay-open");
 stopCategoryCarousel();
}
row.addEventListener("click",e=>{
 const card=e.target.closest(".category-card");
 if(!card)return;
 e.preventDefault();
 openCategory(card.dataset.category);
});
closeOverlay.addEventListener("click",closeCategory);
overlay.addEventListener("click",e=>{if(e.target===overlay)closeCategory()});
addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!commissionOverlay.hidden){commissionBack.click();return}
 if(e.key==="Escape"&&!overlay.hidden)closeCategory();
});
const commissionOverlay=$("commissionOverlay"),commissionBack=commissionOverlay.querySelector(".commission-back");
overlay.querySelector(".category-commission").addEventListener("click",e=>{
 const c=CATS[e.currentTarget.dataset.category];if(!c)return;
 const params=new URLSearchParams({category:e.currentTarget.dataset.category,art:c.main||c.art[0]});
 location.href=`commission.html?${params}`;
});
commissionBack.addEventListener("click",()=>{
 commissionOverlay.hidden=true;document.body.classList.remove("commission-open");
 overlay.hidden=false;document.body.classList.add("overlay-open");
 closeOverlay.focus();
});
commissionOverlay.addEventListener("click",e=>{if(e.target===commissionOverlay)commissionBack.click()});
const lightbox=$("artLightbox"),lightboxImage=lightbox.querySelector("img"),lightboxClose=lightbox.querySelector(".lightbox-close"),lightboxScroll=lightbox.querySelector(".lightbox-scroll");
categoryGrid.addEventListener("click",e=>{
 const button=e.target.closest(".art-open");if(!button)return;
 e.stopPropagation();
 lightboxImage.src=button.dataset.src;
 lightboxImage.alt=button.dataset.alt;
 lightboxScroll.classList.remove("original");
 lightbox.hidden=false;
 document.body.classList.add("lightbox-open");
 lightboxClose.focus();
});
function closeLightbox(){lightbox.hidden=true;lightboxImage.removeAttribute("src");document.body.classList.remove("lightbox-open")}
lightboxClose.addEventListener("click",closeLightbox);
lightbox.addEventListener("click",e=>{if(e.target===lightbox||e.target.classList.contains("lightbox-scroll"))closeLightbox()});
addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!lightbox.hidden){closeLightbox();return}
 if(e.key==="Escape"&&!overlay.hidden)closeCategory();
});
function bar(){
 const ratio=Math.min(1,row.clientWidth/row.scrollWidth||1),max=row.scrollWidth-row.clientWidth;
 thumb.style.width=`${ratio*100}%`;
 thumb.style.left=`${(max>0?row.scrollLeft/max:0)*(1-ratio)*100}%`;
}
row.addEventListener("scroll",bar);addEventListener("resize",bar);
function drag(e){
 const r=track.getBoundingClientRect();
 row.style.scrollSnapType="none";
 row.scrollLeft=(e.clientX-r.left)/r.width*row.scrollWidth-row.clientWidth/2;
}
track.onpointerdown=e=>{track.setPointerCapture(e.pointerId);drag(e)};
track.onpointermove=e=>{if(track.hasPointerCapture(e.pointerId))drag(e)};
track.onlostpointercapture=()=>row.style.scrollSnapType="";

function route(){
 const h=location.hash.slice(1);
 if(CATS[h]){openCategory(h);history.replaceState(null,"",location.pathname+location.search)}
 else if(h&&$(h))$(h).scrollIntoView();
 bar();
}
addEventListener("hashchange",route);bar();

