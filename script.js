/* SUJAL SALUNKHE — REFERENCE-LED CINEMATIC MOTION */
document.addEventListener("DOMContentLoaded",()=>{
 const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const actor=document.querySelector(".character-wrap");
 const scenes=[...document.querySelectorAll(".story-scene")];
 const links=[...document.querySelectorAll(".navbar nav a")];
 if(!reduce&&!sessionStorage.getItem("sujal-reference-intro")){
  const loader=document.createElement("div");loader.className="intro-loader";
  loader.innerHTML='<span class="loader-label">SUJAL SALUNKHE / PORTFOLIO</span><strong class="loader-number">00</strong><span class="loader-line"><span></span></span><span class="loader-foot">BUILDING INTELLIGENCE. CREATING IMPACT.</span>';
  document.body.appendChild(loader);const n=loader.querySelector(".loader-number"),bar=loader.querySelector(".loader-line span");
  if(window.gsap){const count={v:0};gsap.to(count,{v:100,duration:1.15,ease:"power2.inOut",onUpdate:()=>n.textContent=String(Math.round(count.v)).padStart(2,"0")});gsap.to(bar,{width:"100%",duration:1.15,ease:"power2.inOut"});gsap.to(loader,{yPercent:-105,delay:1.35,duration:.85,ease:"power4.inOut",onComplete:()=>{loader.remove();sessionStorage.setItem("sujal-reference-intro","1");}});}
  else{let v=0;const timer=setInterval(()=>{v+=5;n.textContent=String(Math.min(v,100)).padStart(2,"0");bar.style.width=v+"%";if(v>=100){clearInterval(timer);loader.remove();sessionStorage.setItem("sujal-reference-intro","1");}},35);}
 }
 if(window.gsap&&window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  if(!reduce){
   gsap.timeline({defaults:{ease:"power4.out"}}).from(".hero-kicker",{y:18,autoAlpha:0,duration:.5}).from(".hero-index",{y:25,autoAlpha:0,duration:.55},"-=.2").from(".reference-title .hero-line",{yPercent:115,autoAlpha:0,stagger:.14,duration:.85},"-=.25").from(".hero-role,.hero-tagline",{y:24,autoAlpha:0,stagger:.12,duration:.6},"-=.35").from(".hero-actions a",{y:16,autoAlpha:0,stagger:.1,duration:.45},"-=.25").from(".hero-bottom>*",{y:12,autoAlpha:0,stagger:.08,duration:.4},"-=.2");
   if(actor){
    /*
      One continuous scroll-driven choreography controls the cutout.
      The reference moves the person between the left, right and centre
      of the composition; a single interpolated track avoids competing
      ScrollTrigger tweens fighting over the same transform.
    */
    const poses=[
     {id:"home",align:"right",scale:1.02,rotation:0,y:0},
     {id:"about",align:"left",scale:1.08,rotation:-.7,y:0},
     {id:"projects",align:"right",scale:.98,rotation:.6,y:0},
     {id:"achievements",align:"left",scale:1.02,rotation:-.5,y:0},
     {id:"leadership",align:"left",scale:1.04,rotation:-.35,y:0},
     {id:"events",align:"right",scale:.96,rotation:.45,y:0},
     {id:"certifications",align:"right",scale:.94,rotation:.25,y:0},
     {id:"orbit",align:"center",scale:1.04,rotation:0,y:0},
     {id:"number-strip",align:"right",scale:.96,rotation:.25,y:0},
     {id:"skills",align:"left",scale:.98,rotation:-.35,y:0},
     {id:"contact",align:"center",scale:1.08,rotation:0,y:0}
    ];
    const actorWidth=()=>actor.getBoundingClientRect().width;
    const xFor=align=>{
     const rect=actor.getBoundingClientRect(),w=rect.width;
     const target=align==="left"?innerWidth*.045:
      align==="center"?(innerWidth-w)/2:innerWidth-w-innerWidth*.045;
     return target-rect.left;
    };
    let stops=[];
    const measure=()=>{
     stops=poses.map(p=>{
      const el=document.getElementById(p.id);
      return {...p,at:el?el.getBoundingClientRect().top+scrollY+el.offsetHeight*.3:0};
     }).filter(p=>document.getElementById(p.id));
     stops.sort((a,b)=>a.at-b.at);
     render();
    };
    const render=()=>{
     if(!stops.length)return;
     const y=scrollY;
     let a=stops[0],b=stops[stops.length-1],t=0;
     if(y<=a.at){b=a;}
     else if(y>=b.at){a=b;}
     else{
      for(let i=0;i<stops.length-1;i++){
       if(y>=stops[i].at&&y<=stops[i+1].at){a=stops[i];b=stops[i+1];break;}
      }
      t=b.at===a.at?0:(y-a.at)/(b.at-a.at);
     }
     const mix=(v1,v2)=>gsap.utils.interpolate(v1,v2,t);
     const align=t<.5?a.align:b.align;
     const x1=xFor(a.align),x2=xFor(b.align);
     gsap.set(actor,{
      x:mix(x1,x2),y:mix(a.y,b.y),
      scale:mix(a.scale,b.scale),
      rotation:mix(a.rotation,b.rotation),
      opacity:innerWidth>680?1:.22,
      transformOrigin:"50% 100%",force3D:true
     });
    };
    gsap.set(actor,{x:0,y:0,scale:1,rotation:0,transformOrigin:"50% 100%",force3D:true});
    if(innerWidth>680){
     measure();
     ScrollTrigger.create({trigger:document.body,start:"top top",end:"bottom bottom",onUpdate:render,onRefresh:measure});
     addEventListener("resize",measure,{passive:true});
    }else{
     gsap.set(actor,{x:0,scale:.72,opacity:.2});
    }
   }
   scenes.forEach(section=>{const items=section.querySelectorAll(".eyebrow,h2,.about-intro p,.about-detail,.about-stats>div,.project,.achievement-card,.leadership-copy p,.leadership-facts>div,.skill-list span,.certificate-card,.orbit-tag,.number-cards article,.social-links a");gsap.from(items,{y:38,autoAlpha:0,stagger:.055,duration:.75,ease:"power3.out",clearProps:"all",scrollTrigger:{trigger:section,start:"top 72%",once:true}});});
   gsap.utils.toArray("#projects .project").forEach((card,i)=>{card.dataset.index=String(i+1).padStart(2,"0");gsap.fromTo(card,{clipPath:"inset(0 0 100% 0)",y:25},{clipPath:"inset(0 0 0% 0)",y:0,duration:.85,ease:"power3.out",scrollTrigger:{trigger:card,start:"top 88%",once:true}});});
   const bar=document.querySelector(".number-strip-bar span");if(bar)gsap.to(bar,{scaleX:1,ease:"none",scrollTrigger:{trigger:".number-strip",start:"top 80%",end:"bottom 65%",scrub:true}});
   gsap.to(".orbit-ring.ring-a",{rotation:360,duration:36,ease:"none",repeat:-1});gsap.to(".orbit-ring.ring-b",{rotation:-360,duration:52,ease:"none",repeat:-1});
   gsap.utils.toArray(".manifesto-band h2,#orbit .orbit-heading h2").forEach(el=>gsap.fromTo(el,{y:55},{y:0,ease:"none",scrollTrigger:{trigger:el,start:"top bottom",end:"center center",scrub:.8}}));
   scenes.forEach(section=>ScrollTrigger.create({trigger:section,start:"top 48%",end:"bottom 48%",onEnter:()=>setActive(section.id),onEnterBack:()=>setActive(section.id)}));
   if(matchMedia("(hover:hover) and (pointer:fine)").matches){const cursor=document.createElement("div");cursor.className="custom-cursor";cursor.setAttribute("aria-hidden","true");document.body.appendChild(cursor);addEventListener("pointermove",e=>gsap.to(cursor,{x:e.clientX,y:e.clientY,duration:.14,overwrite:true}),{passive:true});document.querySelectorAll("a,button").forEach(el=>{el.addEventListener("pointerenter",()=>cursor.classList.add("cursor-active"));el.addEventListener("pointerleave",()=>cursor.classList.remove("cursor-active"));});}
  }
  ScrollTrigger.refresh();addEventListener("load",()=>ScrollTrigger.refresh(),{once:true});if(document.fonts?.ready)document.fonts.ready.then(()=>ScrollTrigger.refresh());
 }
 function setActive(id){links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+id));}
 const progress=document.createElement("div");progress.id="scroll-progress";document.body.appendChild(progress);
 const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+"%";};update();addEventListener("scroll",update,{passive:true});addEventListener("resize",()=>{update();if(window.ScrollTrigger)ScrollTrigger.refresh();});
 const buttons=document.querySelectorAll("[data-certificate-image]");
 if(buttons.length){const box=document.createElement("div");box.className="certificate-lightbox";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.innerHTML='<button class="certificate-lightbox-close" type="button">CLOSE ✕</button><img alt="Expanded certificate preview">';document.body.appendChild(box);const img=box.querySelector("img"),close=box.querySelector("button");let last=null;const shut=()=>{box.classList.remove("is-open");document.body.style.overflow="";last?.focus();};buttons.forEach(btn=>btn.addEventListener("click",()=>{last=btn;img.src=btn.dataset.certificateImage;img.alt=btn.querySelector("img")?.alt||"Certificate";box.classList.add("is-open");document.body.style.overflow="hidden";close.focus();}));close.addEventListener("click",shut);box.addEventListener("click",e=>{if(e.target===box)shut();});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&box.classList.contains("is-open"))shut();});}
 const counts=document.querySelectorAll(".about-stats strong,.leadership-facts strong,.number-cards [data-count-to]");
 if("IntersectionObserver"in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;const el=entry.target,target=Number(el.dataset.countTo||el.textContent.trim());if(!reduce&&Number.isFinite(target)){const start=performance.now(),duration=1100;const tick=now=>{const t=Math.min((now-start)/duration,1);el.textContent=String(Math.round(target*(1-Math.pow(1-t,3))));if(t<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);}observer.unobserve(el);}),{threshold:.6});counts.forEach(el=>observer.observe(el));}
 const footer=document.querySelector("footer p");if(footer)footer.textContent="© "+new Date().getFullYear()+" SUJAL SALUNKHE";
});
