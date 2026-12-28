"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, CirclePlay,
  Compass, CreditCard, GraduationCap, HeartHandshake, Menu, ShieldCheck,
  Sparkles, Waves, X, CalendarDays, Clock3, LockKeyhole, LayoutDashboard,
  BookOpen, UserRound, Leaf, Globe2, MoveUpRight
} from "lucide-react";

const programmes = [
  { id: "growth", number: "01", title: "Personal Growth", sub: "Start with yourself.", desc: "Discover your values, strengthen self-awareness and build the practical habits that support a healthier, more intentional life.", tags: ["Self-awareness", "Emotional intelligence", "Stress management"], tone: "aqua", icon: Compass },
  { id: "counselling", number: "02", title: "Basic Counselling", sub: "Learn to listen deeply.", desc: "Develop compassionate helping skills, ethical boundaries and referral awareness to support people responsibly in your community.", tags: ["Active listening", "Empathy", "Ethical helping"], tone: "blue", icon: HeartHandshake },
  { id: "leadership", number: "03", title: "Leadership Development", sub: "Lead people forward.", desc: "Build emotionally intelligent leaders who communicate clearly, resolve conflict and create healthier teams and workplaces.", tags: ["Communication", "Team culture", "Coaching skills"], tone: "violet", icon: Sparkles },
];

const reveal = { hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: .7, ease: [.16,1,.3,1] } } };

function RiverField() {
  const calm = useReducedMotion();
  return <div className="river-field" aria-hidden="true">
    <div className="river-glow glow-a" /><div className="river-glow glow-b" />
    {!calm && Array.from({length: 34}, (_, i) => <i key={i} className="river-particle" style={{left: ((i*37)%100)+"%", top: ((i*61)%100)+"%", animationDelay: (i%11)*-.83+"s", animationDuration: (10+(i%9)*1.8)+"s", opacity: .18+(i%5)*.09}} />)}
    <svg className="river-lines" viewBox="0 0 1440 720" preserveAspectRatio="none"><path d="M-80 560 C 230 320 350 760 650 510 S 1050 260 1520 420" /><path d="M-80 610 C 240 370 390 790 680 555 S 1090 310 1520 465" /><path d="M-80 660 C 250 420 420 830 710 600 S 1120 360 1520 510" /></svg>
  </div>;
}

function Modal({kind, close}:{kind:string|null;close:()=>void}) {
  const [sent,setSent]=useState(false);
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [date,setDate]=useState("");
  const [slot,setSlot]=useState("10:00");
  const title = kind==="book" ? "Book a conversation" : kind==="login" ? "Your learning space" : "Join a programme";
  return <AnimatePresence>{kind && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
    <motion.div className="modal-card" initial={{opacity:0,y:24,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:16,scale:.98}} transition={{duration:.28}} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button className="modal-close" onClick={close} aria-label="Close"><X size={18}/></button>
      {!sent ? <>
        <span className="eyebrow"><span className="eyebrow-dot"/> DARIVA · PRIVATE PREVIEW</span>
        <h3 id="modal-title">{title}</h3>
        <p className="modal-copy">{kind==="book" ? "Choose a preferred time for an introductory conversation. This preview does not create a real appointment." : kind==="login" ? "This is a visual demonstration of the student portal. Authentication is not connected." : "Tell us where to send programme information. No payment will be collected in this preview."}</p>
        <form onSubmit={e=>{e.preventDefault();setSent(true)}}>
          <label>Full name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>
          <label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
          {kind!=="login" && <div className="form-row"><label>{kind==="book"?"Preferred date":"Programme"}{kind==="book"?<input required type="date" value={date} onChange={e=>setDate(e.target.value}/>:<select defaultValue="Personal Growth"><option>Personal Growth</option><option>Basic Counselling</option><option>Leadership Development</option></select>}</label>{kind==="book"&&<label>Time<select value={slot} onChange={e=>setSlot(e.target.value)}><option>09:00</option><option>10:00</option><option>11:30</option><option>14:00</option></select></label>}</div>}
          <button className="button button-primary form-submit" type="submit">{kind==="book"?"Request a time":kind==="login"?"Continue to demo":"Request information"} <ArrowRight size={16}/></button>
        </form>
        <p className="preview-note"><LockKeyhole size={13}/> Demo only · Details are not saved or transmitted.</p>
      </> : <div className="success-state"><div className="success-icon"><Check size={25}/></div><h3 id="modal-title">Preview interaction complete</h3><p>This is a demonstration only. No real booking, account or payment has been created.</p><button className="button button-primary" onClick={close}>Back to Dariva <ArrowRight size={16}/></button></div>}
    </motion.div>
  </motion.div>}</AnimatePresence>;
}

export default function ReviewExperience() {
  const [modal,setModal]=useState<string|null>(null);
  const [active,setActive]=useState("overview");
  const [mobileOpen,setMobileOpen]=useState(false);
  const [faq,setFaq]=useState<number|null>(0);
  const [dashboardTab,setDashboardTab]=useState("overview");
  const stats=useMemo(()=>[{n:"01",label:"Discover"},{n:"02",label:"Learn"},{n:"03",label:"Practice"},{n:"04",label:"Grow"}],[]);
  const nav=[["Our approach","#approach"],["Programmes","#programmes"],["Experience","#portal"],["Contact","#contact"]];
  return <main className="dariva-review">
    <div className="preview-ribbon"><span className="preview-pulse"/> PRIVATE DESIGN CONCEPT <span className="ribbon-divider"/> NOT LIVE · NOT APPROVED FOR PRODUCTION <a href="#review-note">Review notes <ArrowUpRight size={12}/></a></div>
    <header className="site-nav">
      <a href="#top" className="brand-lockup" aria-label="Dariva home"><span className="brand-symbol"><Waves size={23}/></span><span><strong>dariva<span>.</span></strong><small>Purpose · People · Planet</small></span></a>
      <nav className="desktop-nav">{nav.map(([label,href])=><a key={href} href={href}>{label}</a>)}</nav>
      <div className="nav-actions"><button className="nav-login" onClick={()=>setModal("login")}>Log in</button><button className="button button-primary nav-cta" onClick={()=>setModal("book")}>Book a session <ArrowUpRight size={15}/></button></div>
      <button className="mobile-toggle" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen?<X/>:<Menu/>}</button>
    </header>
    {mobileOpen&&<div className="mobile-menu">{nav.map(([label,href])=><a key={href} href={href} onClick={()=>setMobileOpen(false)}>{label}</a>)}<button onClick={()=>{setMobileOpen(false);setModal("login")}}>Student login</button></div>}
    <section className="hero" id="top">
      <RiverField/>
      <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      <div className="hero-content">
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:.7}} className="hero-kicker"><span className="kicker-line"/> WELLNESS · LEARNING · LEADERSHIP <span className="kicker-line"/></motion.div>
        <motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:.9,delay:.12,ease:[.16,1,.3,1]}}>Find your flow.<br/><em>Become your</em> <span>next.</span></motion.h1>
        <motion.p className="hero-sub" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.8,delay:.25}}>Practical mental wellness. Stronger communities. A more intentional way forward.</motion.p>
        <motion.div className="hero-actions" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.7,delay:.4}}><a className="button button-primary" href="#programmes">Explore programmes <ArrowUpRight size={16}/></a><button className="button button-ghost" onClick={()=>setModal("book")}><CirclePlay size={16}/> Start a conversation</button></motion.div>
        <motion.div className="hero-foot" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.9}}><span><span className="live-dot"/> A journey that moves with you</span><a href="#approach">SCROLL TO EXPLORE <ArrowDown size={13}/></a></motion.div>
      </div>
      <div className="hero-side-note">LEARN <b>·</b> GROW <b>·</b> LEAD</div>
    </section>
    <section className="trust-strip"><span>MADE FOR PEOPLE</span><i/><span>ROOTED IN COMMUNITY</span><i/><span>DESIGNED FOR REAL LIFE</span><i/><span>BASED IN NAMIBIA</span></section>
    <section className="intro section-pad" id="approach">
      <motion.div className="section-index" variants={reveal} initial="hidden" whileInView="show" viewport={{once:true}}><span>01 / THE DARIVA APPROACH</span><span className="index-line"/></motion.div>
      <div className="intro-grid"><motion.div variants={reveal} initial="hidden" whileInView="show" viewport={{once:true}}><p className="eyebrow"><span className="eyebrow-dot"/> A DIFFERENT KIND OF GROWTH</p><h2>Small shifts.<br/><em>Lasting</em> change.</h2></motion.div><motion.div variants={reveal} initial="hidden" whileInView="show" viewport={{once:true,delay:.12}}><p className="intro-copy">Wellbeing is more than a moment of support. It is a set of skills we can learn, practise and carry into every part of life.</p><p className="muted-copy">Dariva.co makes mental wellness practical through education, coaching, community counselling and leadership development — helping people build healthier relationships with themselves and each other.</p><a className="text-link" href="#portal">Discover the experience <ArrowUpRight size={15}/></a></motion.div></div>
      <div className="journey-grid">{stats.map((s,i)=><motion.div key={s.n} className="journey-step" variants={reveal} initial="hidden" whileInView="show" viewport={{once:true}} transition={{delay:i*.08}}><span>{s.n}</span><strong>{s.label}</strong><div className="journey-track"><i style={{width:(i+1)*25+"%"}}/></div></motion.div>)}</div>
    </section>
    <section className="programmes-section section-pad" id="programmes">
      <div className="section-head"><div><p className="eyebrow"><span className="eyebrow-dot"/> LEARN AT YOUR OWN PACE</p><h2>Room to <em>grow.</em></h2></div><p className="section-description">Three pathways. One shared belief: when people grow, the communities around them grow too.</p></div>
      <div className="programme-grid">{programmes.map((p,i)=>{const Icon=p.icon;return <motion.article key={p.id} className={"programme-card "+p.tone} variants={reveal} initial="hidden" whileInView="show" viewport={{once:true}} transition={{delay:i*.1}} whileHover={{y:-8,transition:{duration:.25}}}><div className="card-top"><span>{p.number} / PATHWAY</span><span className="card-icon"><Icon size={20}/></span></div><div className="card-copy"><p>{p.sub}</p><h3>{p.title}</h3><span>{p.desc}</span></div><div className="tag-list">{p.tags.map(t=><span key={t}>{t}</span>)}</div><button className="card-link" onClick={()=>setModal("join")}>Explore pathway <ArrowUpRight size={16}/></button><div className="card-watermark">{p.number}</div></motion.article>})}</div>
    </section>
    <section className="portal-section section-pad" id="portal">
      <div className="portal-intro"><div><p className="eyebrow"><span className="eyebrow-dot"/> YOUR PERSONAL LEARNING SPACE</p><h2>Growth that<br/><em>goes with you.</em></h2><p className="muted-copy">A clear place to find your learning, track your progress and keep moving forward.</p><button className="button button-primary" onClick={()=>setModal("login")}>Explore the student portal <ArrowUpRight size={16}/></button></div><div className="portal-stamp"><div className="stamp-ring">DARIVA · LEARN · GROW · LEAD · </div><Waves size={38}/><span>YOUR NEXT<br/>CHAPTER</span></div></div>
      <motion.div className="dashboard-shell" initial={{opacity:0,y:35}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:.8}}>
        <div className="dashboard-bar"><div className="dash-brand"><span className="brand-symbol small"><Waves size={15}/></span><b>dariva<span>.</span></b></div><span className="dash-demo-label">STUDENT SPACE · DEMO</span><div className="dash-avatar">J</div></div>
        <div className="dashboard-body"><aside className="dash-sidebar"><span className="dash-side-label">WORKSPACE</span>{[{id:"overview",icon:LayoutDashboard,label:"Overview"},{id:"courses",icon:BookOpen,label:"My learning"},{id:"bookings",icon:CalendarDays,label:"Bookings"},{id:"profile",icon:UserRound,label:"My profile"}].map(item=>{const Icon=item.icon;return <button key={item.id} className={dashboardTab===item.id?"active":""} onClick={()=>setDashboardTab(item.id)}><Icon size={15}/>{item.label}</button>})}<div className="dash-help"><ShieldCheck size={17}/><b>You're in control.</b><span>Your learning journey, in one place.</span></div></aside>
          <div className="dash-main"><div className="dash-welcome"><div><span className="eyebrow">MONDAY · YOUR LEARNING SPACE</span><h3>{dashboardTab==="overview"?"Welcome back, Julian.":dashboardTab==="courses"?"Your learning.":dashboardTab==="bookings"?"Your sessions.":"Your profile."}</h3><p>{dashboardTab==="overview"?"Every step forward is progress. Pick up where you left off.":"A simple overview of your personal development journey."}</p></div><span className="dash-date">DEMO ACCOUNT</span></div>
            {dashboardTab==="overview"? <><div className="dash-metrics"><div><span>LEARNING PROGRESS</span><strong>68<small>%</small></strong><div className="progress-line"><i/></div></div><div><span>MODULES COMPLETED</span><strong>08<small> / 12</small></strong><p>You're building momentum</p></div><div><span>NEXT SESSION</span><strong className="metric-date">12 <small>JUN</small></strong><p>Coaching · 10:00</p></div></div><div className="dash-course"><div className="course-art"><Waves size={28}/><span>MODULE 04</span></div><div className="course-info"><span className="eyebrow">CONTINUE LEARNING</span><h4>Emotional intelligence</h4><p>Understand your emotions. Respond with intention.</p><div className="progress-line"><i style={{width:"68%"}}/></div></div><button className="continue-btn" onClick={()=>setModal("login")}>Continue <ArrowRight size={15}/></button></div></>:<div className="dash-placeholder"><div className="placeholder-icon">{dashboardTab==="courses"?<BookOpen/>:dashboardTab==="bookings"?<CalendarDays/>:<UserRound/>}</div><h4>{dashboardTab==="courses"?"Your programmes and modules":dashboardTab==="bookings"?"Your upcoming coaching sessions":"Your personal details"}</h4><p>This is a sample interface. The production portal would connect to verified student accounts and programme data.</p><button className="text-link" onClick={()=>setModal("login")}>Preview account access <ArrowUpRight size={14}/></button></div>}
          </div></div>
      </motion.div>
      <div className="portal-features"><div><GraduationCap/><b>Structured learning</b><span>Courses and guided modules</span></div><div><Compass/><b>Visible progress</b><span>Know how far you've come</span></div><div><CalendarDays/><b>Coaching sessions</b><span>Keep your next step in view</span></div><div><ShieldCheck/><b>Private by design</b><span>Built around responsible access</span></div></div>
    </section>
    <section className="booking-band"><RiverField/><div className="booking-inner"><div><p className="eyebrow"><span className="eyebrow-dot"/> THE NEXT STEP IS YOURS</p><h2>Make space for<br/><em>what's possible.</em></h2><p>Start with a conversation. Find the pathway that meets you where you are.</p></div><div className="booking-actions"><button className="button button-primary" onClick={()=>setModal("book")}>Book an introduction <ArrowUpRight size={16}/></button><button className="button button-outline" onClick={()=>setModal("join")}>Explore programme options <ArrowRight size={15}/></button><span><Clock3 size={13}/> No pressure. Just a place to begin.</span></div></div></section>
    <section className="faq-section section-pad"><div><p className="eyebrow"><span className="eyebrow-dot"/> GOOD TO KNOW</p><h2>Questions,<br/><em>answered.</em></h2></div><div className="faq-list">{[{q:"Who are Dariva's programmes for?",a:"The programmes are designed for individuals, families, youth, graduates, community leaders, organisations, NGOs, churches and businesses."},{q:"Are the programmes online or in person?",a:"The concept supports a flexible learning experience. Actual delivery formats, dates and availability should be confirmed directly with Dariva."},{q:"Can I book a coaching session?",a:"The proposed platform includes appointment requests and scheduling. In this concept, booking is a demonstration and does not create a real appointment."},{q:"Can organisations enquire about training?",a:"Yes. Dariva's workplace wellness and leadership services can be presented as a dedicated organisational pathway. Contact the team to discuss requirements."}].map((item,i)=><div className={"faq-item "+(faq===i?"open":"")} key={item.q}><button onClick={()=>setFaq(faq===i?null:i)}><span>{item.q}</span><ChevronDown size={18}/></button><AnimatePresence initial={false}>{faq===i&&<motion.p initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}}>{item.a}</motion.p>}</AnimatePresence></div>)}</div></section>
    <footer className="site-footer" id="contact"><div className="footer-main"><div><a href="#top" className="brand-lockup footer-brand"><span className="brand-symbol"><Waves size={23}/></span><span><strong>dariva<span>.</span></strong><small>Purpose · People · Planet</small></span></a><p>Building stronger communities.<br/>Healthier workplaces. Better leaders.</p></div><div className="footer-col"><span>EXPLORE</span><a href="#approach">Our approach</a><a href="#programmes">Programmes</a><a href="#portal">Student space</a></div><div className="footer-col"><span>CONNECT</span><a href="mailto:dariva.co001@gmail.com">dariva.co001@gmail.com</a><a href="https://wa.me/264813404364" target="_blank" rel="noreferrer">WhatsApp · +264 81 340 4364</a><span className="footer-location"><Globe2 size={13}/> Namibia · Africa</span></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Dariva.co · Purpose, People, Planet</span><a href="#review-note">Concept review notes <ArrowUpRight size={12}/></a></div></footer>
    <section className="review-note" id="review-note"><div><span className="eyebrow"><span className="eyebrow-dot"/> FOR STAKEHOLDER REVIEW</span><h3>A design direction, not a production release.</h3><p>This independent concept demonstrates a possible Dariva digital experience. It is not connected to live accounts, student records, scheduling, payment providers or the production website. All booking, login and enrolment actions are simulated. Programme wording and operational details require Dariva's review and approval before implementation.</p></div><span className="concept-mark">CONCEPT<br/>01 / 01</span></section>
    <Modal kind={modal} close={()=>setModal(null)}/>
  </main>;
}
