const categories=window.CATS;
const params=new URLSearchParams(location.search);
const category=categories[params.get("category")]||categories.head;
document.getElementById("categoryTitle").textContent=category.name;
document.getElementById("categoryPrice").textContent=category.price;
const art=document.getElementById("categoryArt");
const nextArt=document.getElementById("categoryArtNext");
const artList=category.art&&category.art.length?category.art:[params.get("art")||"images/dog.png"];
let artIndex=Math.max(0,artList.indexOf(params.get("art")));
art.src=artList[artIndex]||artList[0];
art.alt=category.name;
nextArt.alt="";

const categoryKeys=["head","bust","full","sketch"];
function switchCategory(direction){
 const current=categoryKeys.indexOf(params.get("category"));
 const next=(current<0?0:(current+direction+categoryKeys.length)%categoryKeys.length);
 const key=categoryKeys[next];
 params.set("category",key);
 params.set("art",categories[key].art[0]);
 location.search=params.toString();
}
document.querySelector(".category-prev").addEventListener("click",()=>switchCategory(-1));
document.querySelector(".category-next").addEventListener("click",()=>switchCategory(1));

const dog=document.querySelector(".dog-note");
const dogSqueak=document.getElementById("dogSqueak");
dog.addEventListener("click",()=>{
 dog.classList.remove("is-bouncing");
 void dog.offsetWidth;
 dog.classList.add("is-bouncing");
 dogSqueak.currentTime=0;
 dogSqueak.play().catch(()=>{});
});
dog.addEventListener("animationend",()=>dog.classList.remove("is-bouncing"));

if(!matchMedia("(prefers-reduced-motion:reduce)").matches&&artList.length>1){
 setInterval(()=>{
  const following=(artIndex+1)%artList.length;
  nextArt.src=artList[following];
  nextArt.onload=()=>{
   nextArt.style.opacity="1";
   art.style.opacity="0";
   setTimeout(()=>{
    art.src=artList[following];
    art.style.opacity="1";
    nextArt.style.opacity="0";
    artIndex=following;
   },1900);
  };
 },3000);
}
