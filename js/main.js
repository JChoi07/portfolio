{
const works=[
  {t:"UBC Venture Funds Microsite",g:"UX Design, UI Design, Interaction Design, Branding"},
  {t:"Helping New Users in Less than 5 minutes",g:"Product Design, Interaction Design"},
  {t:"FME AI Chat Assist",g:"Product Design, Interaction Design"},
  {t:"Design Systems Collection",g:"Product Design"},
  {t:"Academic Archive",g:"UX Design, UI Design, Interaction Design, Speculative Design"}
];
const pad=n=>String(n).padStart(2,"0");
const $=id=>document.getElementById(id);
const itemHTML=i=>`<button class="item" data-i="${i}"><span class="ttl"><span class="num">${pad(i+1)}</span><span class="tx"><span>${works[i].t}</span><span class="tags">${works[i].g}</span></span></span></button>`;
// Works lists: the home list and the archive projects' pages show all five; each new case study leaves itself out
const LISTS=[["list","works","pv",-1],["list2","moreWorks","pv2",-1],["list3","moreWorksNyt","pv3",-1],["list4","moreWorksWatg","pv4",-1],["list5","moreWorksGen","pv5",-1],
  ["list6","moreWorks6","pv6",0],["list7","moreWorks7","pv7",1],["list8","moreWorks8","pv8",2],["list9","moreWorks9","pv9",3],["list10","moreWorks10","pv10",4]];
LISTS.forEach(([id,,,ex])=>{const e=$(id);if(e)e.innerHTML=works.map((w,i)=>i).filter(i=>i!==ex).map(itemHTML).join("")});

/* hover previews, in works order */
const art=["img/pv-ubc.jpg","img/pv-safe.jpg","img/pv-safe.jpg","img/pv-safe-nokia.jpg","img/pv-archive.gif"]; // hover preview per work, in works order (the archive one cycles through the four school projects)
const setupPreview=(list,sec,pv)=>{
  pv.innerHTML=art.map((s,i)=>s?`<img alt="" src="${s}" data-i="${i}">`:"").join("");
  const imgs=[...pv.children];
  let tx=0,ty=0,cx=0,cy=0,vx=0,raf=0,active=-1;
  const loop=()=>{
    const dx=tx-cx,dy=ty-cy;cx+=dx*.18;cy+=dy*.18;vx=vx*.9+dx*.008;
    pv.style.setProperty("--x",cx+"px");pv.style.setProperty("--y",cy+"px");
    pv.style.setProperty("--r",Math.max(-2.5,Math.min(2.5,vx)).toFixed(2)+"deg");
    raf=(Math.abs(dx)+Math.abs(dy)>.3||active>=0)?requestAnimationFrame(loop):0;
  };
  const setPos=(e,snap)=>{const r=sec.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;if(snap){cx=tx;cy=ty}if(!raf)raf=requestAnimationFrame(loop)};
  list.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse")return;
    const b=e.target.closest(".item");if(!b)return;
    const i=+b.dataset.i;
    if(active<0)setPos(e,true);else setPos(e);
    if(!art[i]){if(active>=0)hide();return}
    if(i!==active){active=i;imgs.forEach(im=>im.classList.toggle("cur",+im.dataset.i===i));pv.classList.add("on")}
  });
  const hide=()=>{active=-1;pv.classList.remove("on")};
  list.addEventListener("pointerleave",hide);
  window.addEventListener("scroll",()=>{if(active>=0)hide()},{passive:true});
};
LISTS.forEach(([l,sec,pv])=>{if($(l))setupPreview($(l),$(sec),$(pv))});

/* hamburger menu (narrow screens) */
const hdr=document.querySelector("header"),burger=$("burger");
const setMenu=o=>{hdr.classList.toggle("menu-open",o);burger.setAttribute("aria-expanded",o);burger.setAttribute("aria-label",o?"Close menu":"Menu")};
burger.onclick=()=>setMenu(!hdr.classList.contains("menu-open"));
$("mainnav").addEventListener("click",e=>{if(e.target.closest("a"))setMenu(false)});
document.addEventListener("click",e=>{if(!hdr.contains(e.target))setMenu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&hdr.classList.contains("menu-open")){setMenu(false);burger.focus()}});
matchMedia("(min-width:601px)").addEventListener("change",m=>{if(m.matches)setMenu(false)});

/* dark mode toggle — clock icon */
const rootEl=document.documentElement,modeBtn=$("mode");
const mq=matchMedia("(prefers-color-scheme: dark)");
const isDark=()=>{if(rootEl.dataset.mode)return rootEl.dataset.mode==="dark";const cs=getComputedStyle(rootEl).colorScheme.trim();return cs==="dark"?true:cs==="light"?false:mq.matches};
const syncMode=()=>{const d=isDark();morphTo(d?1:0);modeBtn.setAttribute("aria-pressed",d);modeBtn.setAttribute("aria-label",d?"Switch to light mode":"Switch to dark mode")};
try{const saved=localStorage.getItem("jc-mode");if(saved==="dark"||saved==="light")rootEl.dataset.mode=saved}catch(e){}
modeBtn.addEventListener("pointerleave",()=>modeBtn.classList.remove("rest"));
modeBtn.onclick=()=>{modeBtn.classList.add("rest");const next=isDark()?"light":"dark";rootEl.dataset.mode=next;try{localStorage.setItem("jc-mode",next)}catch(e){}requestAnimationFrame(syncMode)};
new MutationObserver(()=>requestAnimationFrame(syncMode)).observe(rootEl,{attributes:true,attributeFilter:["data-theme","data-mode"]});
mq.addEventListener("change",syncMode);

/* icon morph: light = small purple circle, dark = red star (same 8-segment cubic path) */
const morph=$("morph");
const starPts=[[12.4766,2.81294],[14.0971,7.1924],[18.4766,8.81294],[14.0971,10.4335],[12.4766,14.8129],[10.856,10.4335],[6.47656,8.81294],[10.856,7.1924]];
const segs=(pts,ctrl)=>pts.map((p,i)=>{const q=pts[(i+1)%pts.length];return ctrl(p,q,i)});
const STAR=segs(starPts,(p,q)=>[p[0]+(q[0]-p[0])/3,p[1]+(q[1]-p[1])/3,p[0]+2*(q[0]-p[0])/3,p[1]+2*(q[1]-p[1])/3,q[0],q[1]]).flat();
const CX=13,CY=6.8,R=4.2,K=4/3*Math.tan(Math.PI/16)*R;
const ang=i=>-Math.PI/2+i*Math.PI/4;
const cpt=a=>[CX+R*Math.cos(a),CY+R*Math.sin(a)];
const CIRC=[0,1,2,3,4,5,6,7].map(i=>{const a0=ang(i),a1=ang(i+1),p=cpt(a0),q=cpt(a1);
  return [p[0]-K*Math.sin(a0),p[1]+K*Math.cos(a0),q[0]+K*Math.sin(a1),q[1]-K*Math.cos(a1),q[0],q[1]]}).flat();
const START_S=starPts[0],START_C=cpt(ang(0));
const RED=[255,7,7],PURPLE=[0,91,244];
const lerp=(a,b,t)=>a+(b-a)*t;
let mt=null,mtarget=0,manim=0;
const drawMorph=t=>{ // t: 0 = circle (light), 1 = star (dark)
  const n=CIRC.map((v,i)=>lerp(v,STAR[i],t).toFixed(3));
  let d=`M${lerp(START_C[0],START_S[0],t).toFixed(3)} ${lerp(START_C[1],START_S[1],t).toFixed(3)}`;
  for(let i=0;i<n.length;i+=6)d+=`C${n[i]} ${n[i+1]} ${n[i+2]} ${n[i+3]} ${n[i+4]} ${n[i+5]}`;
  morph.setAttribute("d",d+"Z");
  morph.setAttribute("fill",`rgb(${PURPLE.map((c,i)=>Math.round(lerp(c,RED[i],t))).join(",")})`);
};
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
const morphTo=target=>{
  if(mt===null||reduceMotion.matches){mt=target;mtarget=target;drawMorph(mt);return}
  if(target===mtarget)return;mtarget=target;
  const from=mt,start=performance.now(),dur=450;cancelAnimationFrame(manim);
  const step=now=>{const k=Math.min(1,(now-start)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    mt=lerp(from,target,e);drawMorph(mt);if(k<1)manim=requestAnimationFrame(step)};
  manim=requestAnimationFrame(step);
};

syncMode();

/* live Vancouver clock */
const fmt=new Intl.DateTimeFormat("en-CA",{hour:"2-digit",minute:"2-digit",hour12:false,timeZone:"America/Vancouver"});
const tick=()=>{$("time").textContent=fmt.format(new Date())};tick();setInterval(tick,15000);

/* toast */
let tt;const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("show"),2400)};

/* case-study panel */
const root=$("cs"),panel=root.querySelector(".panel");let cur=-1,lastFocus=null;
let openHash="";
const CASES={0:"ubc",1:"fmestart",2:"fmeai",3:"designsys",4:"archive"};
const show=i=>{
  i=(i+works.length)%works.length;
  if(CASES[i]){if(root.classList.contains("open"))close();go(FILES[CASES[i]]);return}
  cur=i;const w=works[cur];
  $("pkicker").textContent="Case study";$("pnum").textContent=pad(cur+1);$("ptitle").textContent=w.t;$("ptags").textContent=w.g;
  $("pnote").textContent="Case study content isn't in the Figma file yet. This panel is where the project write-up, process and final visuals will go.";
  $("prev").hidden=$("next").hidden=false;open();
  try{history.replaceState(null,"","#work-"+(cur+1))}catch(e){}
};
const open=()=>{if(!root.classList.contains("open")){lastFocus=document.activeElement;openHash=location.hash}root.classList.add("open");panel.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";$("close").focus()};
const close=()=>{root.classList.remove("open");panel.setAttribute("aria-hidden","true");document.body.style.overflow="";cur=-1;try{history.replaceState(null,"",openHash||location.pathname+location.search)}catch(e){};lastFocus&&lastFocus.focus()};
LISTS.map(x=>x[0]).forEach(id=>$(id)&&$(id).addEventListener("click",e=>{const b=e.target.closest(".item");if(b)show(+b.dataset.i)}));
$("close").onclick=close;$("scrim").onclick=close;
$("prev").onclick=()=>show(cur-1);$("next").onclick=()=>show(cur+1);
document.addEventListener("keydown",e=>{
  if(!root.classList.contains("open"))return;
  if(e.key==="Escape")close();
  if(cur>=0&&e.key==="ArrowRight")show(cur+1);
  if(cur>=0&&e.key==="ArrowLeft")show(cur-1);
});


/* work history: drop the slash and stack when both roles can't fit on one line */
const prevRow=$("prevRoles");
const fitPrev=()=>{
  prevRow.classList.remove("stacked");prevRow.classList.add("measure");
  const box=prevRow.getBoundingClientRect(),need=prevRow.lastElementChild.getBoundingClientRect().right-box.left;
  prevRow.classList.remove("measure");prevRow.classList.toggle("stacked",need>box.width+.01);
};
if(prevRow){const prevRO=new ResizeObserver(fitPrev);prevRO.observe(prevRow.parentElement);
document.fonts&&document.fonts.ready.then(fitPrev)}

/* footer links: not set in design */
/* email: opens the mail app, and also copies the address in case no mail app is set up */
$("mailLink").addEventListener("click",()=>{const addr="jonathanhychoi@gmail.com";
  try{navigator.clipboard.writeText(addr).then(()=>toast("Email address copied: "+addr),()=>toast(addr))}catch(e){toast(addr)}});

/* scroll reveal: fade in + slide up as content enters the view */
if(!reduceMotion.matches&&"IntersectionObserver" in window){
  const groups=[[".hero .hello",".hero .big"],[".works .label"],[".item"],[".about .label"],[".photo",".bio",".hist>div"],[".chead",".chero .cimg",".desc>div"],[".sbreak"],[".row>*",".quote",".full>*",".two>*",".blk>div>.p",".blk>.p",".pil",".three>div",".links-out",".ghead",".stw",".oc"],[".card"]];
  groups.forEach(g=>document.querySelectorAll(g.join(",")).forEach(el=>el.classList.add("rv")));
  rootEl.classList.add("rv-on");
  const rvIO=new IntersectionObserver(es=>{es.filter(en=>en.isIntersecting).map(en=>en.target).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1).forEach((el,k)=>{el.style.setProperty("--d",(k*.12).toFixed(2)+"s");el.classList.add("in");rvIO.unobserve(el)})},{rootMargin:"0px 0px -8% 0px",threshold:.1});
  document.querySelectorAll(".rv").forEach(el=>rvIO.observe(el));
}

/* pages: each page is its own file. Links to another page fade this one out first;
   every page fades in as it loads. Section links on the home page scroll smoothly. */
const PAGE=document.body.dataset.page; // home | ubc | fmestart | fmeai | designsys | archive | galaxy
const pageMain=document.querySelector("main");
const FILES={ubc:"ubc.html",fmestart:"fme-start.html",fmeai:"fme-ai.html",designsys:"design-systems.html",archive:"academic-archive.html",galaxy:"galaxy.html",
  lcs:"academic-archive.html",nyt:"academic-archive.html",watg:"academic-archive.html",gen:"academic-archive.html"}; // the four older case studies now live in the Academic Archive
// links from the single-page version (index.html#ubc, #work-2, #lcs …) still land on the right file
const oldLink=()=>{if(PAGE!=="home")return;const h=location.hash.slice(1),wm=h.match(/^work-(\d)$/),dest=FILES[h]||(wm&&CASES[+wm[1]-1]&&FILES[CASES[+wm[1]-1]]);if(dest)location.replace(dest)};
oldLink();addEventListener("hashchange",oldLink);
let leaving=false;
const go=url=>{if(leaving)return;if(reduceMotion.matches){location.href=url;return}leaving=true;
  const a=pageMain.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-12px)"}],{duration:220,easing:"ease-in",fill:"forwards"});
  a.onfinish=()=>{location.href=url}};
// coming back with the browser's Back button can restore the faded-out page: show it again
addEventListener("pageshow",e=>{if(e.persisted){leaving=false;pageMain.getAnimations().forEach(a=>a.cancel())}});
if(!reduceMotion.matches)pageMain.animate([{opacity:0,transform:"translateY(40px)"},{opacity:1,transform:"none"}],{duration:700,easing:"cubic-bezier(.2,.8,.2,1)"});
const samePath=(a,b)=>{const n=p=>p.replace(/index\.html$/,"").replace(/\.html$/,"");return n(a)===n(b)};
const scrollToId=(id,behavior)=>{const el=id&&id!=="top"?$(id):null;if(el)el.scrollIntoView({behavior});else scrollTo({top:0,behavior})};
document.addEventListener("click",e=>{
  const a=e.target.closest("a[href]");
  if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==="_blank"||a.hasAttribute("download"))return;
  const u=new URL(a.getAttribute("href"),location.href);
  if(u.origin!==location.origin||!(/\.html$/.test(u.pathname)||/\/$/.test(u.pathname)))return;
  e.preventDefault();
  if(samePath(u.pathname,location.pathname)){const id=u.hash.slice(1);
    scrollToId(id,reduceMotion.matches?"instant":"smooth");
    try{history.replaceState(null,"",id&&id!=="top"?"#"+id:location.pathname+location.search)}catch(_){}
    return}
  go(u.href)});
// arriving at index.html#works or #about: land on that section, and stay on it while images and fonts above it
// finish loading (they can push it down), unless the visitor has started scrolling themselves
if(PAGE==="home"&&/^#(works|about)$/.test(location.hash)){
  const id=location.hash.slice(1);let userMoved=false;
  const stop=()=>{userMoved=true};["wheel","touchstart","keydown","pointerdown"].forEach(t=>addEventListener(t,stop,{once:true,passive:true}));
  const settle=()=>{if(!userMoved&&location.hash==="#"+id)scrollToId(id,"instant")};
  requestAnimationFrame(settle);document.fonts&&document.fonts.ready.then(settle);addEventListener("load",settle);
  document.querySelectorAll("main img").forEach(im=>{if(!im.complete)im.addEventListener("load",settle,{once:true})});
  setTimeout(settle,800);
}

/* expandable cards + collapsible process section */
document.querySelectorAll(".case button.dd[aria-controls]").forEach(btn=>{
  const fold=$(btn.getAttribute("aria-controls"));
  btn.onclick=()=>{const o=btn.getAttribute("aria-expanded")!=="true";btn.setAttribute("aria-expanded",o);fold.classList.toggle("open",o);
    if(btn.closest(".lab"))btn.setAttribute("aria-label",(o?"Collapse ":"Expand ")+btn.closest(".lab").querySelector(".label").textContent)};
});
document.querySelectorAll(".case [data-to]").forEach(b=>b.onclick=e=>{e.preventDefault();const lab=$(b.dataset.to).querySelector(".lab");let y=0;for(let n=lab;n;n=n.offsetParent)y+=n.offsetTop;window.scrollTo({top:y-hdr.offsetHeight-40,behavior:reduceMotion.matches?"instant":"smooth"})});

/* looping videos (card demos + animations): autoplay muted while on screen, controls always hidden by default.
   If autoplay is off (reduced motion) or blocked by the browser, a click/tap plays or pauses instead. */
const loops=[...document.querySelectorAll(".loopvid")];
loops.forEach(v=>{v.controls=false;
  v.addEventListener("click",e=>{if(v.controls)return;e.preventDefault();if(v.paused){const p=v.play();p&&p.catch(()=>{})}else v.pause()});
});
if(!reduceMotion.matches&&"IntersectionObserver" in window){
  const lio=new IntersectionObserver(es=>es.forEach(en=>{const v=en.target;if(en.isIntersecting){const p=v.play();p&&p.catch(()=>{})}else v.pause()}),{threshold:.25});
  loops.forEach(v=>lio.observe(v));
}

const ICON_MIN='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/></svg>';
/* lightbox: images expand from their spot; click outside (or Esc) to close */
{
  const lb=$("lb");let srcEl=null,big=null,anim=null,busy=false;
  const zoomables=[...document.querySelectorAll(".case img.cimg, .case .fitbox img")].filter(im=>!im.closest(".chero"));
  zoomables.forEach(im=>{im.classList.add("zoomable");im.tabIndex=0;im.setAttribute("role","button");im.setAttribute("aria-label","Expand image: "+(im.alt||"image"));
    im.addEventListener("click",()=>openLB(im));
    im.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openLB(im)}})});
  // rect of the visible picture inside its element (handles object-fit: contain)
  const shownRect=im=>{const r=im.getBoundingClientRect(),fit=getComputedStyle(im).objectFit,iw=im.naturalWidth,ih=im.naturalHeight;
    if(fit!=="contain"||!iw)return {l:r.left,t:r.top,w:r.width,h:r.height};
    const k=Math.min(r.width/iw,r.height/ih),w=iw*k,h=ih*k;return {l:r.left+(r.width-w)/2,t:r.top+(r.height-h)/2,w,h}};
  const target=im=>{const vw=innerWidth,vh=innerHeight,iw=im.naturalWidth||16,ih=im.naturalHeight||9,k=Math.min(vw*.92/iw,vh*.88/ih);const w=iw*k,h=ih*k;return {l:(vw-w)/2,t:(vh-h)/2,w,h}};
  const place=(el,r)=>{el.style.left=r.l+"px";el.style.top=r.t+"px";el.style.width=r.w+"px";el.style.height=r.h+"px"};
  const frames=(a,b)=>[{left:a.l+"px",top:a.t+"px",width:a.w+"px",height:a.h+"px"},{left:b.l+"px",top:b.t+"px",width:b.w+"px",height:b.h+"px"}];
  const DUR=reduceMotion.matches?0:450,EASE="cubic-bezier(.2,.8,.2,1)";
  function openLB(im){
    if(busy||big)return;busy=true;srcEl=im;
    big=new Image();big.src=im.currentSrc||im.src;big.alt=im.alt;
    lb.innerHTML="";lb.appendChild(big);const xb=document.createElement("button");xb.type="button";xb.className="lbx";xb.setAttribute("aria-label","Minimize image");xb.innerHTML=ICON_MIN;xb.onclick=e=>{e.stopPropagation();closeLB()};lb.appendChild(xb);lb.hidden=false;
    const from=shownRect(im),to=target(im);place(big,to);
    im.style.visibility="hidden";document.body.style.overflow="hidden";
    requestAnimationFrame(()=>lb.classList.add("show"));
    anim=big.animate(frames(from,to),{duration:DUR,easing:EASE});
    anim.onfinish=()=>{busy=false};
    xb.focus({preventScroll:true});
  }
  function closeLB(){
    if(!big||busy)return;busy=true;
    const to=shownRect(srcEl),from=target(srcEl);
    lb.classList.remove("show");
    const a=big.animate(frames(from,to),{duration:DUR,easing:EASE,fill:"forwards"});
    a.onfinish=()=>{srcEl.style.visibility="";lb.hidden=true;lb.innerHTML="";big=null;busy=false;document.body.style.overflow="";srcEl.focus({preventScroll:true})};
  }
  lb.addEventListener("click",e=>{if(e.target!==big)closeLB()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&big)closeLB()});
  addEventListener("resize",()=>{if(big&&!busy)place(big,target(srcEl))});
  addEventListener("hashchange",()=>{if(big){srcEl.style.visibility="";lb.hidden=true;lb.innerHTML="";big=null;busy=false;document.body.style.overflow=""}});
}

/* card videos: controls hidden until hover / tap / keyboard focus */
document.querySelectorAll(".hovctl").forEach(v=>{
  v.tabIndex=0;
  const on=()=>{v.controls=true},off=()=>{if(document.activeElement!==v)v.controls=false};
  v.addEventListener("mouseenter",on);v.addEventListener("mouseleave",off);
  v.addEventListener("focus",on);v.addEventListener("blur",()=>{if(!v.matches(":hover"))off()});
  v.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")on()});
});

/* The Galaxy: tiles shift with the pointer at different depths */
{const gal=$("gal");
 if(gal&&!reduceMotion.matches){
  $("galaxy").addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||gal.querySelector(".dragging"))return;const r=gal.getBoundingClientRect();
    gal.style.setProperty("--px",((e.clientX-r.left)/r.width-.5).toFixed(3));gal.style.setProperty("--py",((e.clientY-r.top)/r.height-.5).toFixed(3))});
  $("galaxy").addEventListener("pointerleave",()=>{gal.style.setProperty("--px",0);gal.style.setProperty("--py",0)});
 }}

/* The Galaxy: click a photo to expand it with its description; click outside (or Esc) to close */
const openG=(()=>{
  const box=$("gbox");let src=null,big=null,desc=null,phase=null,anims=[],lastFocus=null; // phase: opening | open | closing
  const DUR=()=>reduceMotion.matches?0:480,EASE="cubic-bezier(.2,.8,.2,1)";
  const rectOf=el=>{const r=el.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}};
  // centre the photo + description as one group in the space below the header
  const layout=(im,d)=>{
    const vw=innerWidth,vh=innerHeight,pad=Math.max(20,vw*.0375),hb=Math.max(0,hdr.getBoundingClientRect().bottom),top=hb+pad,bottom=vh-pad,availH=bottom-top;
    const iw=im.naturalWidth||4,ih=im.naturalHeight||3;
    const dh=w=>{if(!d)return 0;d.style.width=w+"px";return d.offsetHeight};
    if(vw>820){
      const gap=Math.max(28,vw*.025),dw=Math.min(567,vw*.3),maxW=Math.min(vw*.56,vw-2*pad-gap-dw);
      const k=Math.min(maxW/iw,availH/ih),w=iw*k,h=ih*k,left=(vw-(w+gap+dw))/2,it=top+(availH-h)/2,hD=dh(dw);
      return {img:{l:left,t:it,w,h},desc:{l:left+w+gap,t:Math.max(top,it+(h-hD)/2),w:dw}};
    }
    const dw=vw-2*pad,hD=dh(dw),k=Math.min(dw/iw,Math.max(160,availH-hD-20)/ih,(vh*.6)/ih),w=iw*k,h=ih*k,gt=top+Math.max(0,(availH-(h+20+hD))/2);
    return {img:{l:(vw-w)/2,t:gt,w,h},desc:{l:pad,t:gt+h+20,w:dw}};
  };
  const place=(el,r)=>{el.style.left=r.l+"px";el.style.top=r.t+"px";if(r.w!=null)el.style.width=r.w+"px";if(r.h!=null)el.style.height=r.h+"px"};
  const dimsOf=t=>{const im=t.querySelector("img");if(!t.classList.contains("stack"))return im;
    const n=t.querySelectorAll(".sc").length,c=+(t.dataset.cols||2);return {naturalWidth:(im.naturalWidth||1)*c,naturalHeight:(im.naturalHeight||1)*Math.ceil(n/c)}};
  // stacked tiles open as a grid; each card flies between the stack and its cell
  const gridGap=r=>{big.style.gap=Math.round(Math.max(8,Math.min(16,r.w*.02)))+"px"};
  const flyCards=(stackR,toStack,cb,cur)=>{const cards=[...big.children];let left=cards.length;anims=[];
    const scs=src.querySelectorAll(".sc");
    // end exactly where each card sits in the tile: move centre to centre, apply the card's own offset/tilt (read live), then size to the stack
    cards.forEach((c,i)=>{const r=c.getBoundingClientRect(),sx=stackR.w/r.width,sy=stackR.h/r.height,sc=scs[+c.dataset.k],m=sc?getComputedStyle(sc).transform:"none",
        k=`translate(${stackR.l+stackR.w/2-(r.left+r.width/2)}px,${stackR.t+stackR.h/2-(r.top+r.height/2)}px) ${m==="none"?"":m} scale(${sx},${sy})`,
        f=toStack?[{transform:cur?cur[i]:"none"},{transform:k}]:[{transform:k},{transform:"none"}],
        d=cur?0:toStack?(cards.length-1-(+c.dataset.k))*40:(+c.dataset.k)*55;
      c.style.zIndex=cards.length-(+c.dataset.k);
      const a=c.animate(f,{duration:DUR(),delay:d,easing:EASE,fill:toStack?"forwards":"backwards"});a.onfinish=()=>{if(--left===0)cb()};anims.push(a)})};
  const fr=(a,b)=>[{left:a.l+"px",top:a.t+"px",width:a.w+"px",height:a.h+"px"},{left:b.l+"px",top:b.t+"px",width:b.w+"px",height:b.h+"px"}];
  const open=t=>{
    if(big)return;const im=t.querySelector("img");if(!im)return;phase="opening";src=t;lastFocus=document.activeElement;
    box.innerHTML="";const stack=t.classList.contains("stack");
    if(stack){big=document.createElement("div");big.className="ggrid";big.setAttribute("role","group");big.setAttribute("aria-label",t.dataset.alt||"");
      const ims=[...t.querySelectorAll(".sc img")],cols=+(t.dataset.cols||2),ord=t.dataset.order?t.dataset.order.split(",").map(Number):ims.map((_,k)=>k);big.style.gridTemplateColumns=`repeat(${cols},1fr)`;big.style.gridTemplateRows=`repeat(${Math.ceil(ims.length/cols)},1fr)`;ord.forEach(k=>{const s=ims[k];if(!s)return;const c=new Image();c.src=s.currentSrc||s.src;c.alt=s.alt;c.dataset.k=k;big.appendChild(c)})}
    else{big=new Image();big.src=im.currentSrc||im.src;big.alt=im.alt}
    desc=document.createElement("div");desc.className="gdesc";
    const h=document.createElement("h2");h.id="gtitle";h.textContent=t.dataset.title||"";
    const p=document.createElement("p");p.textContent=t.dataset.desc||"Description coming soon.";if(!t.dataset.desc)p.className="tbd";
    desc.append(h,p);const xb=document.createElement("button");xb.type="button";xb.className="lbx";xb.setAttribute("aria-label","Minimize image");xb.innerHTML=ICON_MIN;xb.onclick=e=>{e.stopPropagation();close()};xb.style.top=Math.max(20,hdr.getBoundingClientRect().bottom+16)+"px";box.append(big,desc,xb);box.hidden=false;
    const L=layout(dimsOf(t),desc),from=rectOf(t.querySelector(".st"));place(big,L.img);place(desc,L.desc);
    t.querySelector(".st").style.visibility="hidden";document.body.style.overflow="hidden";
    requestAnimationFrame(()=>box.classList.add("show"));
    const opened=()=>{if(phase==="opening")phase="open"};
    if(stack){gridGap(L.img);flyCards(from,false,opened)}
    else{const a=big.animate(fr(from,L.img),{duration:DUR(),easing:EASE});a.onfinish=opened;anims=[a]}
    if(!DUR())phase="open";
    xb.focus({preventScroll:true});
  };
  const close=()=>{
    if(!big||phase==="closing")return;
    // closing mid-open: freeze where things are right now and head back from there (no jump)
    const wasOpening=phase==="opening",isGrid=big.classList.contains("ggrid");phase="closing";
    let cur=null,curR=null;
    if(wasOpening){if(isGrid)cur=[...big.children].map(c=>getComputedStyle(c).transform);else curR=rectOf(big);anims.forEach(a=>a.cancel());anims=[]}
    const L=layout(dimsOf(src),desc),to=rectOf(src.querySelector(".st"));
    // phones/tablets: fade the stack's photo-count chip in while the photos fly back, above them, in its exact spot
    const chip=src.querySelector(".scount");
    if(chip&&DUR()&&getComputedStyle(chip).display!=="none"){const r=chip.getBoundingClientRect(),c=chip.cloneNode(true);
      Object.assign(c.style,{position:"fixed",left:r.left+"px",top:r.top+"px",right:"auto",bottom:"auto",zIndex:4,visibility:"visible"});box.appendChild(c);
      c.animate([{opacity:0},{opacity:1}],{duration:DUR()*.5,delay:DUR()*.45,easing:"ease-out",fill:"both"})}
    box.classList.remove("show");
    const done=()=>{src.querySelector(".st").style.visibility="";box.hidden=true;box.innerHTML="";big=desc=null;phase=null;anims=[];document.body.style.overflow="";
      if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})};
    if(!DUR()){done();return}
    if(isGrid){flyCards(to,true,done,cur);return}
    const a=big.animate(fr(curR||L.img,to),{duration:DUR(),easing:EASE,fill:"forwards"});a.onfinish=done;anims=[a];
  };
  box.addEventListener("click",e=>{if((big&&big.contains(e.target))||(desc&&desc.contains(e.target)))return;close()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&big)close()});
  addEventListener("resize",()=>{if(big&&phase==="open"){const L=layout(dimsOf(src),desc);place(big,L.img);place(desc,L.desc);if(big.classList.contains("ggrid"))gridGap(L.img)}});
  addEventListener("hashchange",()=>{if(big){anims.forEach(a=>a.cancel());anims=[];src.querySelector(".st").style.visibility="";box.hidden=true;box.innerHTML="";big=desc=null;phase=null;document.body.style.overflow=""}});
  return open;
})();

/* The Galaxy: drag tiles anywhere; release to throw them with momentum that eases off (they bounce softly off the edges) */
if($("gal")){const gal=$("gal"),tiles=[...gal.querySelectorAll(".stw")],wide=matchMedia("(min-width:821px)");let zTop=10;
 const home=tiles.map(t=>({l:t.style.left,t:t.style.top}));
 const sync=()=>{gal.classList.toggle("free",wide.matches);tiles.forEach(t=>{if(wide.matches){t.tabIndex=0;t.setAttribute("aria-roledescription","draggable image");t.setAttribute("aria-label",(t.dataset.alt||"Image")+". Drag, or use the arrow keys, to move it")}else{t.removeAttribute("tabindex")}})};
 sync();wide.addEventListener("change",sync);
 const bounds=t=>{const gw=gal.clientWidth,gh=gal.clientHeight,w=t.offsetWidth,h=t.offsetHeight;return {x0:0,x1:gw-w,y0:-h*.25,y1:gh-h*.75}};
 const setPx=(t,x,y)=>{t.style.left=(x/gal.clientWidth*100).toFixed(3)+"%";t.style.top=(y/gal.clientHeight*100).toFixed(3)+"%"};
 const clampPx=(t,x,y)=>{const b=bounds(t);return [Math.max(b.x0,Math.min(b.x1,x)),Math.max(b.y0,Math.min(b.y1,y))]};
 // per-tile physics state
 const S=new Map(tiles.map(t=>[t,{x:0,y:0,vx:0,vy:0,raf:0,drag:false}]));
 const FRICTION=0.92, BOUNCE=0.5, MAXV=3; // friction per 16ms frame; px/ms cap
 const glide=t=>{const st=S.get(t);cancelAnimationFrame(st.raf);let last=performance.now();
   const step=now=>{const dt=Math.min(40,now-last);last=now;
     st.x+=st.vx*dt;st.y+=st.vy*dt;
     const b=bounds(t);
     if(st.x<b.x0){st.x=b.x0;st.vx=-st.vx*BOUNCE}else if(st.x>b.x1){st.x=b.x1;st.vx=-st.vx*BOUNCE}
     if(st.y<b.y0){st.y=b.y0;st.vy=-st.vy*BOUNCE}else if(st.y>b.y1){st.y=b.y1;st.vy=-st.vy*BOUNCE}
     const f=Math.pow(FRICTION,dt/16);st.vx*=f;st.vy*=f;setPx(t,st.x,st.y);
     if(Math.hypot(st.vx,st.vy)>0.01)st.raf=requestAnimationFrame(step);else st.raf=0};
   st.raf=requestAnimationFrame(step)};
 tiles.forEach(t=>{
  const st=S.get(t);let sx=0,sy=0,ox=0,oy=0,id=null,lx=0,ly=0,lt=0,t0=0;
  t.addEventListener("pointerdown",e=>{
    if(!wide.matches||e.button!==0||gal.classList.contains("resetting"))return;
    e.preventDefault();id=e.pointerId;t.setPointerCapture(id);cancelAnimationFrame(st.raf);
    sx=lx=e.clientX;sy=ly=e.clientY;lt=t0=e.timeStamp;ox=t.offsetLeft;oy=t.offsetTop;st.vx=st.vy=0;
    t.style.zIndex=++zTop;t.classList.add("dragging");
  });
  t.addEventListener("pointermove",e=>{if(e.pointerId!==id)return;
    const dt=Math.max(1,e.timeStamp-lt),k=.35; // smoothed pointer velocity (px/ms)
    st.vx=st.vx*(1-k)+((e.clientX-lx)/dt)*k;st.vy=st.vy*(1-k)+((e.clientY-ly)/dt)*k;lx=e.clientX;ly=e.clientY;lt=e.timeStamp;
    [st.x,st.y]=clampPx(t,ox+e.clientX-sx,oy+e.clientY-sy);setPx(t,st.x,st.y);
    if(Math.hypot(e.clientX-sx,e.clientY-sy)>=6)$("greset").classList.add("on")});
  const end=e=>{if(e.pointerId!==id)return;id=null;t.classList.remove("dragging");
    // a quick press with no real movement is a click: open the photo instead of dragging
    if(e.type==="pointerup"&&Math.hypot(e.clientX-sx,e.clientY-sy)<6&&e.timeStamp-t0<450){st.vx=st.vy=0;setPx(t,ox,oy);openG(t);return}
    if(e.timeStamp-lt>80){st.vx=st.vy=0} // held still before letting go: no throw
    const sp=Math.hypot(st.vx,st.vy);if(sp>MAXV){st.vx*=MAXV/sp;st.vy*=MAXV/sp}
    if(!reduceMotion.matches&&sp>0.05)glide(t)};
  t.addEventListener("pointerup",end);t.addEventListener("pointercancel",end);
  t.addEventListener("click",()=>{if(!wide.matches)openG(t)});
  t.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" "){e.preventDefault();openG(t);return}
    const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k||!wide.matches)return;
    e.preventDefault();$("greset").classList.add("on");const step=e.shiftKey?60:15;t.style.zIndex=++zTop;const [x,y]=clampPx(t,t.offsetLeft+k[0]*step,t.offsetTop+k[1]*step);setPx(t,x,y);
  });
 });
 // Reset the Galaxy: stop every tile and ease them back to their original spots
 $("greset").onclick=()=>{
   $("greset").classList.remove("on");
   tiles.forEach(t=>{const st=S.get(t);cancelAnimationFrame(st.raf);st.vx=st.vy=0;t.style.zIndex=""});zTop=10;
   if(reduceMotion.matches){tiles.forEach((t,i)=>{t.style.left=home[i].l;t.style.top=home[i].t});return}
   gal.classList.add("resetting");tiles.forEach((t,i)=>{t.style.left=home[i].l;t.style.top=home[i].t});
   clearTimeout(gal._rt);gal._rt=setTimeout(()=>gal.classList.remove("resetting"),950);
 };
}

/* header: slides away when scrolling down, comes back when scrolling up */
{let lastY=scrollY,ticking=false;
 const onScroll=()=>{const y=scrollY,dy=y-lastY;
   if(y<80||hdr.classList.contains("menu-open")||hdr.querySelector(":focus-visible"))hdr.classList.remove("hide");
   else if(dy>6)hdr.classList.add("hide");
   else if(dy<-6)hdr.classList.remove("hide");
   if(Math.abs(dy)>6||y<80)lastY=y;ticking=false};
 addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
 hdr.addEventListener("focusin",()=>hdr.classList.remove("hide"));
 addEventListener("hashchange",()=>{if(!location.hash||location.hash==="#top")hdr.classList.remove("hide")});
}

/* Footer: centred links by default; switch to left-aligned links only if the credit line would otherwise wrap */
{const f=document.querySelector("footer"),links=f.querySelector(".links"),upd=f.querySelector(".upd"),mq=matchMedia("(min-width:821px)");
 const fit=()=>{if(!mq.matches){f.classList.remove("tight");return}
   const cs=getComputedStyle(f),inner=f.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
   const ws=upd.style.whiteSpace;upd.style.whiteSpace="nowrap";const rg=document.createRange();rg.selectNodeContents(upd);const need=rg.getBoundingClientRect().width;upd.style.whiteSpace=ws;
   const side=(inner-links.getBoundingClientRect().width-2*16)/2;
   f.classList.toggle("tight",need>side+0.5)};
 new ResizeObserver(fit).observe(f);mq.addEventListener("change",fit);document.fonts&&document.fonts.ready.then(fit);fit()}

/* image stacks: a stack icon + photo count shown on phones and tablets */
document.querySelectorAll(".gal .stack .stk").forEach(st=>{const n=st.querySelectorAll(".sc").length;if(n<2||st.querySelector(".scount"))return;
  const c=document.createElement("span");c.className="scount";c.setAttribute("aria-hidden","true");c.innerHTML='<svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><rect x="1" y="3.5" width="7.5" height="7.5" rx="1.2"/><path d="M3.5 1h6.3c.66 0 1.2.54 1.2 1.2v6.3"/></svg><span>'+n+'</span>';st.appendChild(c)});

/* Refresh keeps your place: remember which element was at the top of the screen (not a raw pixel position),
   then return to it and hold it there while images and fonts above it finish loading. This stops the page
   drifting further down on each refresh. */
{try{history.scrollRestoration="manual"}catch(_){}
 const KEY="jc-scroll:"+location.pathname+location.hash,all=()=>document.body.getElementsByTagName("*");
 const ltop=el=>{let t=0;for(let e=el;e;e=e.offsetParent)t+=e.offsetTop;return t};
 const save=()=>{try{const y=scrollY;if(y<4){sessionStorage.removeItem(KEY);return}
   const hb=(document.querySelector("header")||{}).offsetHeight||0;let el=document.elementFromPoint(innerWidth/2,hb+8);
   while(el&&el!==document.body&&(el.offsetHeight<8||!("offsetTop" in el)))el=el.parentElement;
   if(!el||el===document.body||el===document.documentElement){sessionStorage.setItem(KEY,JSON.stringify({y}));return}
   const list=all();let i=-1;for(let k=0;k<list.length;k++)if(list[k]===el){i=k;break}
   sessionStorage.setItem(KEY,JSON.stringify({i,off:ltop(el)-y,y}))}catch(_){}};
 addEventListener("pagehide",save);addEventListener("beforeunload",save);
 let st=null;try{st=JSON.parse(sessionStorage.getItem(KEY)||"null")}catch(_){}
 const nav=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];
 if(st&&(!nav||nav.type==="reload"||nav.type==="back_forward")){
   let stop=false;const quit=()=>{stop=true};["wheel","touchstart","keydown","pointerdown"].forEach(t=>addEventListener(t,quit,{once:true,passive:true}));
   const go=()=>{if(stop)return;const el=st.i>=0?all()[st.i]:null;
     const y=el&&el.isConnected?ltop(el)-st.off:st.y;if(Math.abs(scrollY-y)>.5)window.scrollTo({top:Math.max(0,y),behavior:"instant"})};
   go();requestAnimationFrame(go);document.fonts&&document.fonts.ready.then(go);addEventListener("load",go);
   document.querySelectorAll("img,video").forEach(m=>{m.addEventListener("load",go,{once:true});m.addEventListener("loadedmetadata",go,{once:true})});
   setTimeout(()=>{go();stop=true},2500);
 }}

}
