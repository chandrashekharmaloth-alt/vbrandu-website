{
const CATS=window.CATS,R=window.R,HERO=window.HERO;
/* Videos and covers are hosted on the media site (Netlify Drop). Change this one line if that address changes. */
const M=window.MEDIA||"https://neon-biscochitos-6bd32c.netlify.app/";
const CLIENTS=["SKYHY Live","Jammin Junction","Pa Pa Ya","Kaya World Cuisine","Vanam South Kitchen","Andhra Paris","Lune Café","Raccha Klub & Kitchen","Vault Brewery","NSalon Luxe","Maéra Academy","HealthOnUs","Klyra Hotels","Midori Inn","Elevate 3D Printing","Bob's Bar District","SKYHY Super Club","Kinnu's Kitchen","Lisha Farm House","Mahaa Events"];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const key=id=>id.replace(/[^A-Za-z0-9]/g,"x");
/* items with h:1 are hosted with the site itself (root folder) instead of the media site */
const V=r=>r.h?`/${key(r.id)}.mp4`:`${M}v/${key(r.id)}.mp4`,P=r=>r.h?`/${key(r.id)}.jpg`:`${M}p/${key(r.id)}.jpg`;
const $=id=>document.getElementById(id);
const byId=Object.fromEntries(R.map(r=>[r.id,r]));
$("yr").textContent=new Date().getFullYear();

/* nav */
const nav=$("nav"),menu=$("menu");
menu.addEventListener("click",()=>{const o=nav.classList.toggle("open");menu.setAttribute("aria-expanded",o)});
$("links").addEventListener("click",e=>{if(e.target.closest("a")){nav.classList.remove("open");menu.setAttribute("aria-expanded",false)}});

/* clients */
const half=Math.ceil(CLIENTS.length/2),row=a=>a.map(c=>`<span>${esc(c)}</span>`).join("");
$("t1").innerHTML=row(CLIENTS.slice(0,half)).repeat(2);
$("t2").innerHTML=row(CLIENTS.slice(half)).repeat(2);

/* tiles */
const SND=`<svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>`;
const tile=(r,list)=>{const k=key(r.id);
 const media=r.img?`<img src="${P(r)}" alt="" loading="lazy">`:`<video muted loop playsinline preload="none" poster="${P(r)}" data-src="${V(r)}"></video>`;
 return `<article class="tile" data-id="${r.id}" data-list="${list}">${media}<span class="shade"></span>${r.img?'<span class="tag">Post</span>':''}<button class="open" aria-label="Watch ${esc(r.c)}: ${esc(r.t)} full screen"></button><span class="meta"><span class="cl">${esc(r.c)}</span><span class="tt">${esc(r.t)}</span></span>${r.img?'':`<button class="snd" aria-pressed="false" aria-label="Sound for ${esc(r.c)}">${SND}</button>`}</article>`};
$("wall").innerHTML=HERO.filter(id=>byId[id]).map(id=>tile(byId[id],"hero")).join("");
const lists={hero:HERO.filter(id=>byId[id]).map(id=>byId[id])};
const live=CATS.filter(c=>R.some(r=>r.k===c.k));
$("chips").innerHTML=live.map(c=>`<a href="#c-${c.k}">${esc(c.n)}</a>`).join("");
$("rows").innerHTML=live.map(c=>{const it=R.filter(r=>r.k===c.k);lists[c.k]=it;
 return `<div class="row" id="c-${c.k}"><div class="rh"><div><h3 class="wide">${esc(c.n)}</h3><p>${esc(c.d)}</p></div><div class="arrows"><button class="ar" data-d="-1" aria-label="Scroll ${esc(c.n)} back">←</button><button class="ar" data-d="1" aria-label="Scroll ${esc(c.n)} forward">→</button></div></div><div class="strip">${it.map(r=>tile(r,c.k)).join("")}</div>${c.also?`<p class="also">${esc(c.also)}</p>`:""}</div>`}).join("");
$("rows").addEventListener("click",e=>{const a=e.target.closest(".ar");if(!a)return;const s=a.closest(".row").querySelector(".strip");s.scrollBy({left:a.dataset.d*s.clientWidth*.8,behavior:"smooth"})});

/* hide floating button over the reels so it never covers a sound button */
const fab=document.querySelector('.fab');new IntersectionObserver(es=>{for(const e of es)fab.classList.toggle('hide',e.isIntersecting)},{rootMargin:'-10% 0px -10% 0px'}).observe($('work'));
/* current chip */
const chipIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){for(const a of $("chips").children){const on=a.getAttribute("href")==="#"+e.target.id;a.classList.toggle("cur",on);if(on)a.scrollIntoView({block:"nearest",inline:"nearest"})}}},{rootMargin:"-45% 0px -50% 0px"});
for(const r of document.querySelectorAll(".row"))chipIO.observe(r);

/* autoplay in view, one sound at a time */
let audible=null,viewerOpen=false;
const vids=[...document.querySelectorAll(".tile video")];
const setBtn=(v,on)=>{const b=v.parentElement.querySelector(".snd");if(b)b.setAttribute("aria-pressed",on)};
const silence=v=>{v.muted=true;setBtn(v,false);if(audible===v)audible=null};
const loadIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&!e.target.src){e.target.src=e.target.dataset.src;e.target.preload="metadata";loadIO.unobserve(e.target)}},{rootMargin:"600px 600px"});
const playIO=new IntersectionObserver(es=>{for(const e of es){const v=e.target;v._vis=e.isIntersecting;if(viewerOpen)continue;if(v._vis){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else{v.pause();if(audible===v)silence(v)}}},{threshold:.55});
for(const v of vids){loadIO.observe(v);playIO.observe(v)}
document.addEventListener("click",e=>{
 const b=e.target.closest(".snd");
 if(b){const v=b.parentElement.querySelector("video");
  if(audible===v){silence(v);return}
  if(audible)silence(audible);
  if(!v.src)v.src=v.dataset.src;
  v.muted=false;audible=v;setBtn(v,true);v.play().catch(()=>{silence(v)});return}
 const o=e.target.closest(".tile .open");
 if(o){const t=o.parentElement,l=lists[t.dataset.list];openV(l,l.findIndex(r=>r.id===t.dataset.id))}
});

/* slow auto-scroll of every reel row; pauses while a reel has sound, while touched/hovered, or when a viewer is open */
const rails=[...document.querySelectorAll(".strip"),$("wall")];
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
for(const el of rails){el._x=el.scrollLeft;el._hold=0;el._on=false;
 new IntersectionObserver(es=>{for(const e of es)el._on=e.isIntersecting}).observe(el);
 const hold=ms=>{el._hold=Date.now()+ms};
 el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")el._hover=true});
 el.addEventListener("pointerleave",()=>{el._hover=false;el._x=el.scrollLeft});
 el.addEventListener("touchstart",()=>hold(1e9),{passive:true});
 el.addEventListener("touchend",()=>{hold(4000);el._x=el.scrollLeft},{passive:true});
 el.addEventListener("wheel",()=>{hold(4000);setTimeout(()=>el._x=el.scrollLeft,60)},{passive:true});
 el.addEventListener("click",()=>{hold(6000);el._x=el.scrollLeft});
}
let last=performance.now();
function glide(t){const dt=Math.min(64,t-last);last=t;
 if(!reduce&&!viewerOpen&&$("bk").hidden)for(const el of rails){
  const max=el.scrollWidth-el.clientWidth;
  if(max<4||!el._on||el._hover||Date.now()<el._hold||(audible&&el.contains(audible)))continue;
  if(Math.abs(el.scrollLeft-el._x)>2)el._x=el.scrollLeft;
  el._x+=dt*.028;
  if(el._x>=max){el._x=0;el.scrollTo({left:0,behavior:"smooth"});el._hold=Date.now()+1500;continue}
  el.scrollLeft=el._x}
 requestAnimationFrame(glide)}
requestAnimationFrame(glide);

/* viewer */
const vw=$("vw"),vv=$("vv"),vi=$("vi");let list=[],at=0,lastFocus=null;
function load(){const r=list[at],k=key(r.id);
 if(r.img){vv.pause();vv.removeAttribute("src");vv.hidden=true;vi.hidden=false;vi.src=P(r)}
 else{vi.hidden=true;vv.hidden=false;vv.src=V(r);vv.poster=P(r);vv.muted=false;vv.play().catch(()=>{})}
 $("vcl").textContent=r.c;$("vti").textContent=r.t;$("vno").textContent=r.d||"";
 $("vig").hidden=r.ig===0;$("vig").href=`https://www.instagram.com/${r.img?"p":"reel"}/${r.id}/`;
 $("vc").textContent=`${at+1} / ${list.length}`}
function openV(l,i){list=l;at=i;lastFocus=document.activeElement;viewerOpen=true;if(audible)silence(audible);for(const v of vids)v.pause();vw.hidden=false;document.body.style.overflow="hidden";load();$("vx").focus()}
function closeV(){vv.pause();vv.removeAttribute("src");vv.load();vw.hidden=true;viewerOpen=false;document.body.style.overflow="";for(const v of vids)if(v._vis)v.play().catch(()=>{});if(lastFocus)lastFocus.focus()}
const step=d=>{at=(at+d+list.length)%list.length;load()};
$("vx").addEventListener("click",closeV);$("vp").addEventListener("click",()=>step(-1));$("vn").addEventListener("click",()=>step(1));
vw.addEventListener("click",e=>{if(e.target===vw)closeV()});
vv.addEventListener("ended",()=>{if(list.length>1)step(1)});
document.addEventListener("keydown",e=>{if(vw.hidden)return;if(e.key==="Escape")closeV();if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1)});
let sx=null;vw.addEventListener("touchstart",e=>{sx=e.target===vv?null:e.touches[0].clientX},{passive:true});
vw.addEventListener("touchend",e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>60)step(dx<0?1:-1);sx=null});
/* booking popup */
const NEEDS=["Social media management","Reels & content","Meta / Google ads","Branding & positioning","Influencer marketing","Event promotion","Website / AI","Team & hospitality training","Something else"];
$("needs").innerHTML=NEEDS.map(n=>`<label><input type="checkbox" name="need" value="${esc(n)}"><span>${esc(n)}</span></label>`).join("");
const bk=$("bk"),bkf=$("bkf");let bkFrom=null;
function openBk(){bkFrom=document.activeElement;if(audible)silence(audible);bk.hidden=false;document.body.style.overflow="hidden";bkf.hidden=false;$("bkd").hidden=true;$("bke").textContent="";setTimeout(()=>bkf.elements.name.focus(),50)}
function closeBk(){bk.hidden=true;document.body.style.overflow="";if(bkFrom)bkFrom.focus()}
document.addEventListener("click",e=>{const b=e.target.closest(".book");if(b){e.preventDefault();nav.classList.remove("open");openBk()}},true);
$("bkx").addEventListener("click",closeBk);
bk.addEventListener("click",e=>{if(e.target===bk)closeBk()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!bk.hidden)closeBk()});
bkf.addEventListener("submit",async e=>{e.preventDefault();const f=bkf.elements,v=n=>f[n].value.trim();
 const phone=v("phone").replace(/[^0-9+]/g,"");
 if(!v("name")){$("bke").textContent="Please enter your name.";f.name.focus();return}
 if(phone.replace(/\D/g,"").length<10){$("bke").textContent="Please enter a valid mobile number.";f.phone.focus();return}
 if(!v("biz")){$("bke").textContent="Please enter your business name.";f.biz.focus();return}
 const needs=[...bkf.querySelectorAll('input[name=need]:checked')].map(i=>i.value);
 f.looking_for.value=needs.join(", ");
 const msg=["Hi VBRANDU, I'd like to book a free strategy call.","","Name: "+v("name"),v("role")?"Designation: "+v("role"):"","Mobile: "+phone,"Business: "+v("biz"),v("about")?"About: "+v("about"):"",needs.length?"Looking for: "+needs.join(", "):""].filter((x,i)=>x||i===1).join("\n");
 $("bkw").href="https://wa.me/919000636056?text="+encodeURIComponent(msg);
 $("bkm").href="mailto:admin@vbrandu.com?subject="+encodeURIComponent("Strategy call request: "+v("biz"))+"&body="+encodeURIComponent(msg);
 const sb=bkf.querySelector("button[type=submit]");sb.disabled=true;sb.textContent="Sending…";
 let saved=false;
 try{const fd=new FormData(bkf);fd.delete("need");const r=await fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(fd).toString()});saved=r.ok}catch(err){saved=false}
 sb.disabled=false;sb.textContent="Submit";
 const first=v("name").split(" ")[0];
 if(saved){$("bkdt").textContent="Thank you, "+first+"!";$("bkdp").textContent="We've received your details. Our team will call you back soon. Want a quicker reply? Message us on WhatsApp too.";$("bkw").textContent="Message us on WhatsApp";$("bkm").hidden=true;bkf.reset()}
 else{$("bkdt").textContent="Thanks, "+first+"!";$("bkdp").textContent="Your details are ready. Send them to our team on WhatsApp and we'll call you back.";$("bkw").textContent="Send on WhatsApp";$("bkm").hidden=false}
 bkf.hidden=true;$("bkd").hidden=false;$("bkw").focus()});
}
