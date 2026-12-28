"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, Github, Linkedin, Instagram, Mail, Menu, X } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const projects = [
  { n:"01", type:"AI & AGRICULTURE", name:"KrishiMitra AI", desc:"An intelligent assistant for farmers, bringing together AI chat, voice assistance, crop disease detection, fair-price prediction and market information.", stack:"PYTHON · FLASK · AI/ML · MYSQL", url:"https://krishimitra-ai-tybb.onrender.com" },
  { n:"02", type:"SMART CITY", name:"CiviSense", desc:"A sanitation risk prediction engine analysing citizen complaints, rainfall and historical records to estimate ward-level sanitation risks.", stack:"PYTHON · RANDOM FOREST · NEXT.JS · POSTGRESQL · LEAFLET" },
  { n:"03", type:"HEALTHCARE", name:"MediQueue AI", desc:"A hospital queue management platform designed to improve patient flow, queue visibility and the waiting experience.", stack:"REACT · SUPABASE · AI" },
  { n:"04", type:"EDUCATION", name:"Question Bank Generator", desc:"A web platform that generates structured question banks based on academic patterns for focused exam preparation.", stack:"REACT · VITE · FLASK · SUPABASE", url:"https://question-bank-frontend-tswz.vercel.app/" },
  { n:"05", type:"CYBERSECURITY", name:"AegisVision", desc:"An AI-powered approach to voice-cloning detection and identifying potentially manipulated audio.", stack:"AI · MACHINE LEARNING · AUDIO ANALYSIS" },
  { n:"06", type:"ROAD SAFETY", name:"AI Road Guardian", desc:"An intelligent road-safety system focused on risk detection and AI-assisted monitoring.", stack:"AI · MACHINE LEARNING · COMPUTER VISION" },
  { n:"07", type:"BLOCKCHAIN & IDENTITY", name:"Secure Identity & Digital Asset Management", desc:"A blockchain-based platform for secure identity access control and digital asset management.", stack:"BLOCKCHAIN · IDENTITY MANAGEMENT · SECURITY" }
];

const certificates = [
 ["aws-student-community-day-kolhapur-2026.webp","AWS Student Community Day","Participation · November 2026"],
 ["adcet-hackathon-season-3.webp","ADCET Hackathon Season 3","Team CODE MONKS · Participation"],
 ["techvision-sdg-prototype-competition-2026.webp","Techvision 2026","National-Level Prototype Presentation"],
 ["startupx-hackathon-2026.webp","StartupX Hackathon 2026","Certificate of Participation"],
 ["sih-internal-hackathon-2026.webp","Smart India Hackathon 2026","Internal Hackathon Participation"],
 ["artificial-intelligence-professional-certificate.webp","Artificial Intelligence Professional","Unified Mentor · August 2026"],
 ["it-specialist-javascript.webp","IT Specialist — JavaScript","Pearson VUE · July 2026"],
 ["it-specialist-html-css.webp","IT Specialist — HTML & CSS","Pearson VUE · January 2026"],
 ["wordcamp-kolhapur-2026-workshop.webp","WordCamp Kolhapur 2026","Building E-commerce Websites with WordPress"]
];

const skills = ["C","C++","Python","Java","HTML","CSS","JavaScript","React","Next.js","Flask","AI / Machine Learning","Generative AI","MySQL","PostgreSQL","Supabase","Git & GitHub","WordPress"];

export default function Home() {
  const actor = useRef<HTMLDivElement>(null);
  const [menuOpen,setMenuOpen] = useState(false);
  const [activeCert,setActiveCert] = useState<string|null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time:number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults:{ ease:"power4.out" } });
      intro.from(".nav",{y:-24,autoAlpha:0,duration:.7})
        .from(".hero-kicker",{y:20,autoAlpha:0,duration:.5},"-=.3")
        .from(".hero-title .line",{yPercent:115,autoAlpha:0,stagger:.13,duration:.9},"-=.2")
        .from(".hero-sub,.hero-actions",{y:22,autoAlpha:0,stagger:.12,duration:.6},"-=.4")
        .from(".hero-foot > *",{y:14,autoAlpha:0,stagger:.1,duration:.45},"-=.25");

      const poses = [
        {id:"hero",x:"right",s:1.02,r:0},{id:"about",x:"left",s:1.08,r:-.6},
        {id:"projects",x:"right",s:.98,r:.5},{id:"milestones",x:"left",s:1.02,r:-.4},
        {id:"community",x:"left",s:1.04,r:-.3},{id:"certificates",x:"right",s:.95,r:.3},
        {id:"orbit",x:"center",s:1.03,r:0},{id:"skills",x:"left",s:.98,r:-.3},
        {id:"contact",x:"center",s:1.08,r:0}
      ];
      const el = actor.current;
      if (el && window.innerWidth > 760) {
        const getX = (side:string) => {
          const width = el.getBoundingClientRect().width;
          const base = window.innerWidth - width - window.innerWidth*.045;
          const target = side==="left" ? window.innerWidth*.045 : side==="center" ? (window.innerWidth-width)/2 : window.innerWidth-width-window.innerWidth*.045;
          return target-base;
        };
        const measure = () => {
          const points = poses.map(p => {
            const section = document.getElementById(p.id);
            return section ? {...p,at:section.offsetTop + section.offsetHeight*.28} : null;
          }).filter(Boolean) as (typeof poses[number] & {at:number})[];
          const draw = () => {
            const y = window.scrollY;
            let a=points[0], b=points[points.length-1], t=0;
            if(y<=a.at)b=a;
            else if(y>=b.at)a=b;
            else for(let i=0;i<points.length-1;i++) if(y>=points[i].at&&y<=points[i+1].at){a=points[i];b=points[i+1];t=(y-a.at)/(b.at-a.at);break;}
            const mix=(v:number,w:number)=>gsap.utils.interpolate(v,w,t);
            gsap.set(el,{x:mix(getX(a.x),getX(b.x)),scale:mix(a.s,b.s),rotation:mix(a.r,b.r),transformOrigin:"50% 100%"});
          };
          draw();
          ScrollTrigger.create({trigger:document.body,start:"top top",end:"bottom bottom",onUpdate:draw,onRefresh:draw});
        };
        measure();
        ScrollTrigger.addEventListener("refreshInit",measure);
      }

      gsap.utils.toArray<HTMLElement>(".reveal").forEach(node => {
        gsap.from(node,{y:48,autoAlpha:0,duration:.85,ease:"power3.out",scrollTrigger:{trigger:node,start:"top 84%",once:true}});
      });
      gsap.utils.toArray<HTMLElement>(".project-row").forEach((node,i) => {
        gsap.from(node,{clipPath:"inset(0 0 100% 0)",y:25,duration:.8,delay:i*.035,ease:"power3.out",scrollTrigger:{trigger:node,start:"top 88%",once:true}});
      });
      gsap.to(".orbit-ring.one",{rotation:360,duration:42,ease:"none",repeat:-1});
      gsap.to(".orbit-ring.two",{rotation:-360,duration:58,ease:"none",repeat:-1});
      gsap.utils.toArray<HTMLElement>(".stat-number").forEach(node => {
        const end=Number(node.dataset.value||0);
        ScrollTrigger.create({trigger:node,start:"top 88%",once:true,onEnter:()=>{
          const value={n:0};gsap.to(value,{n:end,duration:1.4,ease:"power2.out",onUpdate:()=>node.textContent=String(Math.round(value.n))});
        }});
      });
    });
    return () => { ctx.revert(); gsap.ticker.remove(raf); lenis.destroy(); };
  }, []);

  const closeMenu=()=>setMenuOpen(false);

  return <>
    <div className="grain" aria-hidden="true" />
    <div className="portrait" ref={actor} aria-hidden="true"><Image src="/assets/sujal-walk-cycle.webp" alt="" fill priority sizes="(max-width:760px) 48vw, 34vw" /></div>
    <header className="nav">
      <a href="#hero" className="brand">SUJAL<span>.</span></a>
      <nav className={menuOpen?"nav-links open":"nav-links"}>
        {["About","Projects","Milestones","Community","Certificates","Contact"].map(item=><a key={item} href={`#${item.toLowerCase()}`} onClick={closeMenu}>{item}</a>)}
      </nav>
      <a href="#contact" className="nav-cta">LET'S TALK <ArrowUpRight size={14}/></a>
      <button className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen?<X/>:<Menu/>}</button>
    </header>

    <main>
      <section id="hero" className="hero section-pad">
        <div className="hero-kicker"><span className="pulse"/> PORTFOLIO / 2026 — 2029</div>
        <div className="hero-copy">
          <p className="hero-index">HELLO, I'M SUJAL SALUNKHE</p>
          <h1 className="hero-title"><span className="line">SUJAL</span><span className="line accent">SALUNKHE<span className="period">.</span></span></h1>
          <p className="hero-sub">AI/ML DEVELOPER<br/><em>BUILDER & COMMUNITY LEADER</em></p>
          <p className="hero-tag">Building intelligence. Creating impact.</p>
          <div className="hero-actions"><a className="btn-fill" href="#projects">VIEW SELECTED WORK <ArrowUpRight size={16}/></a><a className="btn-line" href="#about">DISCOVER MORE <ArrowDown size={15}/></a></div>
        </div>
        <div className="hero-foot"><span>AI / MACHINE LEARNING<br/>WEB DEVELOPMENT</span><span>SCROLL TO EXPLORE ↓</span><span>DYP-ATU<br/>2025 — 2029</span></div>
        <span className="hero-index-bg">01</span>
      </section>

      <section className="manifesto section-pad"><div className="eyebrow">01 / THE MINDSET</div><h2>IDEAS INTO<br/><span>IMPACT.</span></h2><div className="manifesto-foot"><p>Curiosity into code.<br/>Ideas into things people can use.</p><span>SCROLL TO DISCOVER ↘</span></div></section>

      <section id="about" className="section-pad section about">
        <div className="eyebrow reveal">01 / ABOUT ME</div>
        <div className="about-grid">
          <div className="about-copy"><h2 className="display reveal">Curious mind.<br/><span>Practical builder.</span></h2>
            <p className="lead reveal">I'm Sujal Salunkhe — an Artificial Intelligence and Machine Learning student who enjoys turning ideas into useful, real-world technology.</p>
            <p className="reveal">I study B.Tech in AIML at Dr. D. Y. Patil Agriculture and Technical University, Talsande, Kolhapur. I work across programming, web development and applied AI, learning by building projects, collaborating in hackathons and solving practical problems.</p>
            <p className="reveal">Outside the code, I founded and lead the AWS Student Builder Group at my university, bringing students together to learn, build and collaborate.</p>
            <div className="social-row reveal"><a href="https://github.com/sujalsalunkhe158" target="_blank" rel="noreferrer"><Github/> GITHUB</a><a href="https://www.linkedin.com/in/sujal-salunkhe212121/" target="_blank" rel="noreferrer"><Linkedin/> LINKEDIN</a></div>
          </div>
          <div className="about-facts"><article className="fact reveal"><small>01 / EDUCATION</small><h3>B.Tech — AIML</h3><p>Dr. D. Y. Patil Agriculture and Technical University</p></article><article className="fact reveal"><small>02 / INTERESTS</small><h3>AI · ML · Development</h3><p>Building practical software and exploring intelligent systems.</p></article><article className="fact reveal"><small>03 / LEADERSHIP</small><h3>AWS Student Builder Group</h3><p>Founder & Captain · DYP-ATU</p></article></div>
        </div>
        <div className="about-stats"><div><strong className="stat-number" data-value="18">0</strong><span>CORE TEAM MEMBERS</span></div><div><strong className="stat-number" data-value="120">0</strong><span>COMMUNITY MEMBERS</span></div><div><strong className="stat-number" data-value="3">0</strong><span>FACULTY COORDINATORS</span></div></div>
      </section>

      <section id="projects" className="section-pad section projects"><div className="eyebrow reveal">02 / SELECTED WORK</div><h2 className="display reveal">Ideas turned into <span>experiments.</span></h2><p className="section-intro reveal">A selection of projects exploring practical problems through software and AI.</p>
        <div className="project-list">{projects.map(p=><article className="project-row" key={p.n}><div className="project-no">{p.n}</div><div className="project-body"><small>{p.type}</small><h3>{p.name}</h3><p>{p.desc}</p><div className="project-bottom"><span>{p.stack}</span>{p.url&&<a href={p.url} target="_blank" rel="noreferrer">VIEW PROJECT <ArrowUpRight size={14}/></a>}</div></div><div className="project-mark">{p.n}</div></article>)}</div>
      </section>

      <section id="milestones" className="section-pad section milestones"><div className="eyebrow reveal">03 / MILESTONES</div><h2 className="display reveal">Progress through<br/><span>participation.</span></h2><div className="milestone-grid">
        <article className="milestone-feature reveal"><small>HACKATHON · 2026</small><h3>Startup X</h3><p>Selected among the top 65 teams from 3,951 registered teams.</p><strong>TOP 65 <span>/ 3,951 TEAMS</span></strong></article>
        <article className="milestone reveal"><small>HACKATHON · 2026</small><h3>Hack to Skill</h3><p>Participated with Team Innov8ors, collaborating on technology-driven problem solving.</p></article>
        <article className="milestone reveal"><small>HACKATHON · 2026</small><h3>Smart India Hackathon</h3><p>Participated in the college internal selection process; the team did not advance to the next stage.</p></article>
        <article className="milestone reveal"><small>SPORTS</small><h3>State-Level Cricket</h3><p>Represented at state level, building discipline, teamwork and competitive focus.</p></article>
        <article className="milestone reveal"><small>TECHNICAL LEARNING</small><h3>HTML & CSS Examination</h3><p>Global Level Examination score: 927/1000.</p></article>
      </div></section>

      <section id="community" className="section-pad section community"><div className="eyebrow reveal">04 / COMMUNITY & LEADERSHIP</div><div className="community-grid"><div><h2 className="display reveal">Build together.<br/><span>Grow together.</span></h2><p className="lead reveal">Founder & Captain of the AWS Student Builder Group at Dr. D. Y. Patil Agriculture and Technical University.</p><p className="reveal">I started the campus community to bring students together around cloud technology, peer learning, hands-on projects and technical events.</p></div><div className="community-stats"><div className="reveal"><strong>18</strong><span>CORE TEAM MEMBERS</span></div><div className="reveal"><strong>120</strong><span>COMMUNITY MEMBERS</span></div><div className="reveal"><strong>3</strong><span>FACULTY COORDINATORS</span></div></div></div><p className="community-note reveal">Building a student-led space for learning, collaboration and practical technology experience.</p><div className="events reveal"><small>COMMUNITY EXPERIENCES</small><span>WordCamp Asia</span><span>WordCamp Kolhapur</span><span>AWS Student Community Day</span></div></section>

      <section id="certificates" className="section-pad section certificates"><div className="eyebrow reveal">05 / CERTIFICATIONS</div><h2 className="display reveal">Proof of <span>learning.</span></h2><p className="section-intro reveal">Selected certificates from technical learning, community events and competitions.</p><div className="certificate-grid">{certificates.map(([file,title,sub])=><button className="certificate-card reveal" key={file} onClick={()=>setActiveCert(file)}><Image src={`/assets/certificates/${file}`} alt={title} width={720} height={510} loading="lazy"/><span>{title}</span><small>{sub}</small><b>VIEW CERTIFICATE ↗</b></button>)}</div></section>

      <section id="orbit" className="orbit section-pad"><div className="orbit-copy"><div className="eyebrow reveal">06 / MY WORLD</div><h2 className="display reveal">EVERYTHING<br/><em>IN ORBIT.</em></h2><p className="reveal">Ideas, tools and interests that keep me building.</p></div><div className="orbit-stage"><div className="orbit-ring one"/><div className="orbit-ring two"/><div className="orbit-core"><strong>SUJAL</strong><small>BUILD · LEARN · REPEAT</small></div><span className="orbit-tag t1">ARTIFICIAL INTELLIGENCE</span><span className="orbit-tag t2">WEB DEVELOPMENT</span><span className="orbit-tag t3">COMMUNITY</span><span className="orbit-tag t4">PROBLEM SOLVING</span></div></section>

      <section id="skills" className="section-pad section skills"><div className="eyebrow reveal">07 / TOOLKIT</div><h2 className="display reveal">Curiosity, <span>equipped.</span></h2><div className="skill-grid">{skills.map(s=><span className="reveal" key={s}>{s}</span>)}</div></section>

      <section id="contact" className="section-pad contact"><div className="eyebrow reveal">08 / WHAT'S NEXT?</div><h2 className="reveal">LET'S BUILD<br/><span>WHAT'S NEXT.</span></h2><p className="reveal">AI/ML · SOFTWARE · COMMUNITY · COLLABORATION</p><div className="contact-links reveal"><a href="mailto:sujalsalunkhe158@gmail.com"><Mail/> EMAIL</a><a href="https://www.linkedin.com/in/sujal-salunkhe212121/" target="_blank" rel="noreferrer"><Linkedin/> LINKEDIN</a><a href="https://github.com/sujalsalunkhe158" target="_blank" rel="noreferrer"><Github/> GITHUB</a><a href="https://www.instagram.com/isujal.salunkhe/" target="_blank" rel="noreferrer"><Instagram/> INSTAGRAM</a></div><span className="contact-mark">SS.</span></section>
    </main>
    <footer><span>© {new Date().getFullYear()} SUJAL SALUNKHE</span><span>DESIGNED TO KEEP MOVING ↗</span></footer>
    {activeCert&&<div className="lightbox" role="dialog" aria-modal="true" onClick={()=>setActiveCert(null)}><button onClick={()=>setActiveCert(null)} aria-label="Close certificate">CLOSE ✕</button><Image src={`/assets/certificates/${activeCert}`} alt="Certificate preview" width={1400} height={1000}/></div>}
  </>;
}