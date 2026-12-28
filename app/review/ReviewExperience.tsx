"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Check, ChevronDown, HeartHandshake, Menu,
  BookOpen, Users, ShieldCheck, ChartNoAxesCombined, CalendarDays,
  GraduationCap, Building2, HandHeart, Mail, Phone, MapPin, X,
  LockKeyhole
} from "lucide-react";

const BOOK_URL = "https://dariva.co/book";
const WHATSAPP_URL = "https://wa.me/264813404364";
const EMAIL = "dariva.co001@gmail.com";

const modules = [
  {
    number: "01", month: "Month one", title: "Mental Wellness & Personal Growth",
    intro: "Develop the person.",
    body: "Build self-awareness, understand your values and emotions, and develop practical habits for wellbeing.",
    topics: ["Self-awareness", "Identity and values", "Emotional regulation", "Stress management", "Resilience", "Personal wellness planning"],
    image: "/images/portrait-woman.jpg"
  },
  {
    number: "02", month: "Month two", title: "Basic Counselling Skills",
    intro: "Equip the coach.",
    body: "Learn to listen with empathy, communicate responsibly, maintain boundaries and recognise when referral is needed.",
    topics: ["Active listening", "Empathy and questioning", "Rapport-building", "Confidentiality", "Ethical boundaries", "Referral awareness"],
    image: "/images/group-talk.jpg"
  },
  {
    number: "03", month: "Month three", title: "Leadership & Integrity",
    intro: "Develop the leader.",
    body: "Strengthen leadership, integrity, communication, conflict resolution and accountability in your community or workplace.",
    topics: ["Integrity", "Communication", "Conflict resolution", "Decision-making", "Accountability", "Community leadership"],
    image: "/images/seminar.jpg"
  }
];

const audience = [
  { title: "Communities & individuals", desc: "Personal growth, basic counselling & coaching, and the route to becoming a community coach.", image: "/images/community-joy.jpg", icon: Users },
  { title: "Workplaces & government", desc: "Employee wellness, burnout prevention and emotionally intelligent leadership.", image: "/images/partnership.jpg", icon: Building2 },
  { title: "Faith, schools & NGOs", desc: "Practical helping skills for the people communities already turn to first.", image: "/images/seminar.jpg", icon: HeartHandshake }
];

const roles = {
  learner: {
    label: "Learner workspace", icon: GraduationCap,
    heading: "A clear path through every module.",
    description: "Learners will access course materials, guided activities, assessments, feedback and certificates in one place.",
    items: ["Three-month learning path", "Lessons and downloadable resources", "Assignments and knowledge checks", "Progress and completion record"]
  },
  coach: {
    label: "Coach workspace", icon: Users,
    heading: "Support cohorts with structure.",
    description: "Coaches will manage assigned cohorts, monitor participation and provide feedback within Dariva's defined non-clinical scope.",
    items: ["Assigned cohort overview", "Attendance and participation", "Assessment feedback", "Safeguarding and referral guidance"]
  },
  admin: {
    label: "Administration", icon: ShieldCheck,
    heading: "One operational view of the programme.",
    description: "Authorised administrators will oversee applications, enrolments, cohorts, payments and impact reporting.",
    items: ["Application and enrolment pipeline", "Cohort and trainer management", "Fee status and receipts", "Monitoring, evaluation and learning reports"]
  }
};

function ReviewModal({ open, close }: { open: boolean; close: () => void }) {
  const [amount, setAmount] = useState("1500");
  const [frequency, setFrequency] = useState("Once-off");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [purpose, setPurpose] = useState("Support a subsidised training place");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = encodeURIComponent("Dariva.co contribution enquiry");
    const body = encodeURIComponent(
      "Hello Dariva.co,\n\nI would like information about supporting your work.\n\nName: " + name +
      "\nEmail: " + email + "\nContribution interest: N$" + amount +
      "\nFrequency: " + frequency + "\nPurpose: " + purpose +
      "\n\nPlease send verified contribution and payment details.\n"
    );
    window.location.href = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;
    close();
  };
  return <AnimatePresence>
    {open && <motion.div className="dr-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <motion.section className="dr-modal" role="dialog" aria-modal="true" aria-labelledby="donate-title" initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: .22 }}>
        <button className="dr-modal-close" onClick={close} aria-label="Close donation enquiry"><X size={19}/></button>
        <span className="dr-kicker">SUPPORT DARIVA.CO</span>
        <h2 id="donate-title">Help make a place possible.</h2>
        <p className="dr-muted">Contributions can help widen access to mental wellness training, including subsidised places for people who qualify.</p>
        <form onSubmit={submit} className="dr-form">
          <label>Your name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Full name"/></label>
          <label>Email address<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
          <div className="dr-form-grid">
            <label>Contribution interest (N$)<input required type="number" min="1" value={amount} onChange={e => setAmount(e.target.value)}/></label>
            <label>Frequency<select value={frequency} onChange={e => setFrequency(e.target.value)}><option>Once-off</option><option>Monthly</option></select></label>
          </div>
          <label>What would you like to support?<select value={purpose} onChange={e => setPurpose(e.target.value)}><option>Support a subsidised training place</option><option>Community mental wellness activities</option><option>Workplace wellness programmes</option><option>General Dariva.co operations</option></select></label>
          <button className="dr-button dr-button-primary dr-button-full" type="submit">Request verified payment details <ArrowRight size={17}/></button>
        </form>
        <p className="dr-small-note"><LockKeyhole size={13}/> This opens an email enquiry. No payment is taken on this preview and no contribution is recorded until Dariva confirms its payment channel.</p>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}

function PortalPreview() {
  const [active, setActive] = useState<keyof typeof roles>("learner");
  const [tab, setTab] = useState<"overview" | "learning" | "assessment" | "operations">("overview");
  const [answer, setAnswer] = useState("");
  const [showRubric, setShowRubric] = useState(false);
  const current = roles[active];
  const tabs = [
    ["overview", "Overview"],
    ["learning", "Learning space"],
    ["assessment", "Assessment"],
    ["operations", "Operations"]
  ] as const;
  return <div className="dr-portal">
    <div className="dr-portal-top">
      <div className="dr-portal-brand"><span className="dr-portal-mark">D</span><span><b>Dariva</b><small>LEARNING & COACHING HUB</small></span></div>
      <span className="dr-demo-pill"><i/> INTERACTIVE PLATFORM PREVIEW</span>
    </div>
    <div className="dr-portal-body">
      <aside className="dr-portal-sidebar">
        <span className="dr-sidebar-label">WORKSPACES</span>
        {(Object.keys(roles) as Array<keyof typeof roles>).map(key => {
          const ItemIcon = roles[key].icon;
          return <button key={key} className={active === key ? "dr-role-active" : ""} onClick={() => { setActive(key); setTab("overview"); }} aria-pressed={active === key}><ItemIcon size={17}/><span>{roles[key].label}</span>{active === key && <ArrowUpRight size={14}/>}</button>;
        })}
        <div className="dr-sidebar-foot"><LockKeyhole size={15}/><span>Role-based permissions<br/>planned for launch</span></div>
      </aside>
      <div className="dr-portal-main">
        <div className="dr-portal-welcome"><div><span className="dr-kicker">DARIVA DIGITAL PLATFORM</span><h3>{current.heading}</h3><p>{current.description}</p></div><div className="dr-portal-avatar">D</div></div>
        <div className="dr-portal-cards">
          <div><span>COURSE CONTENT</span><b>16 presentations</b><small>Per course, per month</small></div>
          <div><span>LEARNING FORMAT</span><b>Slides & PDFs</b><small>With selected video resources</small></div>
          <div><span>ASSESSMENT</span><b>100-point tests</b><small>Auto and facilitator marking</small></div>
        </div>
        <div className="dr-portal-tabs" role="tablist" aria-label="Platform preview sections">
          {tabs.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={tab === key} className={tab === key ? "dr-portal-tab-active" : ""} onClick={() => setTab(key)}>{label}</button>)}
        </div>
        {tab === "overview" && <div className="dr-portal-panel">
          <div className="dr-portal-panel-head"><div><span className="dr-kicker">YOUR WORKSPACE</span><h4>{current.label}</h4></div><span className="dr-preview-tag">Planned workflow</span></div>
          <div className="dr-feature-list">{current.items.map((item, index) => <div key={item}><span className="dr-feature-number">0{index + 1}</span><span>{item}</span><Check size={16}/></div>)}</div>
          <div className="dr-pathway"><span>THE THREE-MONTH PATHWAY</span><div><b>01</b><span><strong>Personal Growth</strong><small>Develop the person</small></span></div><div><b>02</b><span><strong>Basic Counselling Skills</strong><small>Equip the coach</small></span></div><div><b>03</b><span><strong>Leadership & Integrity</strong><small>Develop the leader</small></span></div></div>
        </div>}
        {tab === "learning" && <div className="dr-portal-panel">
          <div className="dr-portal-panel-head"><div><span className="dr-kicker">LEARNER EXPERIENCE</span><h4>Course materials & presentations</h4></div><span className="dr-preview-tag">Sample course structure</span></div>
          <div className="dr-course-summary"><div><span>SELECTED COURSE</span><b>Mental Wellness & Personal Growth</b><small>Month 1 · 16 presentations</small></div><span className="dr-course-status">Course outline</span></div>
          <div className="dr-lesson-list">{["Welcome & programme orientation","Self-awareness and identity","Values, strengths and self-concept","Understanding emotions","Emotional regulation","Stress management","Resilience and healthy coping","Personal wellness planning"].map((lesson, i) => <div key={lesson}><span className="dr-lesson-index">{String(i + 1).padStart(2,"0")}</span><span><b>{lesson}</b><small>{i === 0 ? "Presentation · PDF resource" : "Presentation · Slides and PDF"}</small></span><span className="dr-resource-type">{i === 0 ? "START" : "PDF"}</span></div>)}</div>
          <p className="dr-portal-disclaimer">The full curriculum is planned for 16 presentations per course each month. Sheena's prepared PowerPoint and PDF materials are intended to be uploaded by an authorised administrator; selected video content may also be included.</p>
        </div>}
        {tab === "assessment" && <div className="dr-portal-panel">
          <div className="dr-portal-panel-head"><div><span className="dr-kicker">ASSESSMENT PREVIEW</span><h4>Module 1 · Personal Development</h4></div><span className="dr-preview-tag">100-point test model</span></div>
          <div className="dr-quiz-question"><span>QUESTION 1.1 · SHORT WRITTEN RESPONSE · 4 POINTS</span><b>Name the four steps in accepting and managing emotions and feelings.</b><p>This sample is based on the Module 1 test Sheena supplied. Write your answer, then reveal the facilitator's marking guide.</p>
            <textarea className="dr-quiz-response" value={answer} onChange={e => { setAnswer(e.target.value); setShowRubric(false); }} placeholder="Write your four steps here..." rows={4} aria-label="Sample written assessment response"/>
            <button type="button" className="dr-quiz-check" onClick={() => setShowRubric(true)} disabled={!answer.trim()}>View sample marking guide</button>
            {showRubric && <div className="dr-answer-feedback dr-answer-correct"><b>Facilitator marking guide · 4 points</b><ol><li>Recognise or identify the feeling (name the feeling).</li><li>Experience and express the emotion.</li><li>Make choices about how to respond.</li><li>Get to the underlying feeling.</li></ol><small>In the live platform, written responses are submitted for facilitator marking.</small></div>}
          </div>
          <div className="dr-marking-grid"><div><b>Auto-marked</b><span>Multiple-choice and true/false items can receive instant marks when configured by the lecturer.</span></div><div><b>Facilitator-marked</b><span>Written responses are reviewed against the lecturer's marking guide and awarded points.</span></div></div>
        </div>}
        {tab === "operations" && <div className="dr-portal-panel">
          <div className="dr-portal-panel-head"><div><span className="dr-kicker">ADMINISTRATOR WORKFLOW</span><h4>Manage learning, access & results</h4></div><span className="dr-preview-tag">Planned workflow</span></div>
          <div className="dr-admin-workflow">{[["01","Upload prepared materials","PowerPoint, PDF and selected video resources"],["02","Create assessments","Multiple choice, true/false and written questions · 100 points"],["03","Verify payment","Record EFT or e-wallet payment received directly by Dariva"],["04","Activate learner access","Grant each learner a personal login after manual approval"],["05","Review & export results","Facilitator marking plus Excel and PDF result exports"],["06","Issue completion certificates","Track course completion and certificate eligibility"]].map(([n,title,desc]) => <div key={n}><b>{n}</b><span><strong>{title}</strong><small>{desc}</small></span><Check size={15}/></div>)}</div>
          <p className="dr-portal-disclaimer">Payment is made directly to Dariva by EFT or e-wallet. The platform records the status; an authorised Dariva administrator grants access manually after verification. No payment gateway is assumed.</p>
        </div>}
        <p className="dr-portal-disclaimer dr-portal-global-note">Interactive design preview only. There is no live sign-in, student database, file upload, payment recording, grading service or certificate issuing on this review page. No participant data is used.</p>
      </div>
    </div>
  </div>;
}

export default function ReviewExperience() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(0);

  const reduceMotion = useReducedMotion();
  const navItems: Array<[string, string]> = [
    ["About", "#about"], ["Programmes", "#programmes"], ["Workplace", "#workplace"],
    ["Youth opportunities", "/opportunities"], ["Impact", "#impact"], ["News", "/news"], ["Partners", "#partner"]
  ];
  const faq: Array<[string, string]> = [
    ["Is Dariva.co a therapy or crisis service?", "No. Dariva.co provides education and non-clinical mental wellness coaching. Coaches are trained to recognise the limits of their role and encourage referral to qualified professionals when needed."],
    ["How long is the programme?", "The Mental Wellness Coaching programme runs for three months: Mental Wellness & Personal Growth, Basic Counselling Skills, then Leadership & Integrity."],
    ["Can I study online?", "Dariva's cohorts run in person and fully online. Apply and the team can advise on the next cohort and available places."],
    ["Who qualifies for the subsidised rate?", "The subsidised rate is intended for pensioners, persons with disabilities and underprivileged households, subject to proof of limited funds."]
  ];
  const reveal = reduceMotion ? {} : { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .12 }, transition: { duration: .5 } };

  return <div className="dariva-review" id="top">
    <div className="dr-preview-strip"><span className="dr-preview-dot"/> DARIVA COMMUNITY COUNSELLING <span className="dr-strip-divider"/> PURPOSE · PEOPLE · PLANET <a href="/opportunities">Explore youth opportunities <ArrowUpRight size={12}/></a></div>
    <header className="dr-header">
      <a href="#top" className="dr-logo-wrap" aria-label="Dariva.co home"><img loading="eager" fetchPriority="high" decoding="async" src="/dariva-logo.svg" alt="Dariva.co — Purpose, People, Planet"/></a>
      <nav className="dr-nav" aria-label="Main navigation">{navItems.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
      <div className="dr-header-actions"><a className="dr-login-link" href="/portal">Learning hub <ArrowUpRight size={14}/></a><button className="dr-donate-header" onClick={() => setDonateOpen(true)}>Donate</button><a className="dr-button dr-button-primary dr-header-cta" href="/apply">Apply now <ArrowUpRight size={15}/></a></div>
      <button className="dr-mobile-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>
    <AnimatePresence>{menuOpen && <motion.nav className="dr-mobile-menu" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} aria-label="Mobile navigation">{navItems.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}<ArrowUpRight size={15}/></a>)}<a href="/portal" onClick={() => setMenuOpen(false)}>Learning hub<ArrowUpRight size={15}/></a><a href="/apply" onClick={() => setMenuOpen(false)}>Apply now<ArrowUpRight size={15}/></a><a href={BOOK_URL} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Book a Coaching Session<ArrowUpRight size={15}/></a><button onClick={() => { setMenuOpen(false); setDonateOpen(true); }}>Donate to Dariva.co<HeartHandshake size={15}/></button></motion.nav>}</AnimatePresence>

    <main id="main">
      <section className="dr-hero">
        <div className="dr-hero-copy">
          <span className="dr-eyebrow"><i/> MENTAL WELLNESS · NAMIBIA · AFRICA</span>
          <h1>Healthier people.<br/><em>Stronger communities.</em></h1>
          <p className="dr-hero-lede">Mental wellness starts with one person. Building stronger communities, healthier workplaces and better leaders through practical skills that help people grow, support one another and recognise when professional help is needed.</p>
          <div className="dr-hero-actions"><a className="dr-button dr-button-primary" href="#programmes">Explore the programme <ArrowRight size={17}/></a><button className="dr-button dr-button-light" onClick={() => setDonateOpen(true)}>Support the work <HeartHandshake size={17}/></button></div>
          <div className="dr-hero-trust"><span><ShieldCheck size={16}/> Prevention-led</span><span><Users size={16}/> Community-rooted</span><span><ChartNoAxesCombined size={16}/> Measured learning</span></div>
        </div>
        <div className="dr-hero-visual">
          <div className="dr-hero-photo"><img src="/images/community-children.jpg" alt="Children together in a community" fetchPriority="high" decoding="async"/><div className="dr-photo-caption"><span>THE DARIVA APPROACH</span><b>Wellness that flows from one person to many.</b></div></div>
          <div className="dr-float-card dr-float-top"><span className="dr-float-icon"><HeartHandshake size={18}/></span><span><b>People first</b><small>Skills that strengthen everyday life</small></span></div>
          <div className="dr-float-card dr-float-bottom"><span className="dr-float-number">03</span><span><b>One course</b><small>Three months · one clear progression</small></span></div>
          <div className="dr-hero-orbit" aria-hidden="true"/>
        </div>
      </section>

      <section className="dr-metrics" aria-label="Dariva pilot and goals">
        <div><b>88%</b><span>improvement in a pilot graduate's assessment</span></div>
        <div><b>10</b><span>participants in the national pilot</span></div>
        <div><b>7</b><span>Namibian towns represented</span></div>
        <div><b>10,000</b><span>five-year ambition for people reached</span></div>
        <p>Early pilot evidence and organisational ambitions are shown separately; results are not presented as independently verified population outcomes.</p>
      </section>

      <section className="dr-section dr-about" id="about">
        <motion.div className="dr-about-image" {...reveal}><img loading="lazy" decoding="async" src="/images/coaching.jpg" alt="A coaching conversation"/><div className="dr-image-note"><span>WHY DARIVA</span><b>Prevention is more powerful than intervention.</b></div></motion.div>
        <motion.div className="dr-about-copy" {...reveal}>
          <span className="dr-kicker">ABOUT DARIVA.CO</span>
          <h2>A river flows, connects <em>and nourishes.</em></h2>
          <p className="dr-lead">Because when people become emotionally healthier, households, businesses and communities become stronger. That is the idea behind Dariva: mental wellness should flow into everyday life, not only be addressed when someone reaches crisis.</p>
          <p>Dariva.co is a Namibia-based social enterprise developing front-line mental wellness coaching. We equip people with practical skills, support responsible community care and connect individuals to professional services when a situation is beyond a coach's scope.</p>
          <div className="dr-mission-card"><span>OUR MISSION</span><b>Make mental wellness accessible, practical and sustainable through education, coaching, community support and leadership development.</b></div>
          <a className="dr-text-link" href="#approach">See how the model works <ArrowRight size={16}/></a>
        </motion.div>
      </section>

      <section className="dr-section dr-approach" id="approach">
        <div className="dr-section-heading"><div><span className="dr-kicker">WHO WE SERVE</span><h2>Nine audiences.<br/><em>Three doors.</em></h2></div><p>Different settings. One shared goal: practical mental wellness skills that help people and the organisations around them thrive.</p></div>
        <div className="dr-audience-grid">{audience.map((item, i) => { const Icon = item.icon; return <motion.a href="#programmes" className="dr-audience-card" key={item.title} {...reveal}><div className="dr-audience-image"><img loading="lazy" decoding="async" src={item.image} alt=""/><span>0{i+1}</span></div><div className="dr-audience-content"><Icon size={21}/><h3>{item.title}</h3><p>{item.desc}</p><span className="dr-card-link">Explore programmes <ArrowUpRight size={15}/></span></div></motion.a>; })}</div>
        <div className="dr-audience-tags"><span>Communities</span><span>Businesses</span><span>Government</span><span>Schools</span><span>Churches</span><span>NGOs</span><span>Youth</span><span>Graduates</span><span>Community leaders</span></div>
      </section>

      <section className="dr-programmes" id="programmes">
        <div className="dr-section-heading dr-programme-heading"><div><span className="dr-kicker">THE MENTAL WELLNESS COACHING PROGRAMME</span><h2>One course.<br/><em>Three months.</em></h2></div><p>Participants follow the same progression: develop the person, equip the coach, develop the leader. Cohorts run in person and fully online.</p></div>
        <div className="dr-module-list">{modules.map((module, i) => <motion.article className="dr-module" key={module.number} {...reveal}><div className="dr-module-image"><img loading="lazy" decoding="async" src={module.image} alt={module.title}/><span>{module.number} / 03</span></div><div className="dr-module-content"><span className="dr-module-month">{module.month.toUpperCase()}</span><h3>{module.title}</h3><b className="dr-module-intro">{module.intro}</b><p>{module.body}</p><ul>{module.topics.map(topic => <li key={topic}><Check size={14}/>{topic}</li>)}</ul></div></motion.article>)}</div>
        <div className="dr-programme-foot"><span><GraduationCap size={19}/> Train-the-Trainer model</span><span><Users size={19}/> 15 participants per trainer</span><span><BookOpen size={19}/> Peer review and mentorship throughout</span></div>
      </section>

      <section className="dr-cohort">
        <div className="dr-cohort-copy"><span className="dr-kicker">COHORTS SO FAR</span><h2>Local roots.<br/><em>National reach.</em></h2><p>Dariva's pilot work is building the evidence and delivery experience for a model that can grow across Namibia.</p><div className="dr-timeline"><div><span>May 2026 · Lüderitz, //Kharas Region</span><b>Pilot cohort launched. First graduation conducted in July 2026.</b></div><div><span>July 2026 · National pilot</span><b>10 participants from 7 Namibian towns.</b></div></div><p className="dr-cohort-note">Cohorts run at 15 participants to a trainer in our Train-the-Trainer programme, so places are limited.</p><a className="dr-button dr-button-primary" href="/apply">Apply for a place <ArrowRight size={16}/></a></div>
        <div className="dr-cohort-image"><img loading="lazy" decoding="async" src="/images/workshop.jpg" alt="Participants in a training workshop"/><div><span>LEARN · PRACTISE · GROW</span><b>Building local capacity for lasting change.</b></div></div>
      </section>

      <section className="dr-pricing" id="apply">
        <div className="dr-pricing-intro"><span className="dr-kicker">WHAT IT COSTS</span><h2>One fee.<br/><em>Two ways to pay it.</em></h2><p>Transparent programme fees help participants plan and help partners understand what it takes to make training accessible.</p><div className="dr-admin-fee"><span>ADMINISTRATIVE FEE</span><b>N$190</b><small>Non-refundable, separate from the training fee and paid once up front.</small></div></div>
        <div className="dr-price-card"><span className="dr-price-label">FULL COURSE FEE</span><div className="dr-price">N$3,000</div><p>For the 3-month programme</p><div className="dr-price-rule"/><p className="dr-price-monthly">Or N$1,000 per month for three months</p><ul><li><Check size={16}/> 3-month Mental Wellness Coaching programme</li><li><Check size={16}/> Month 1 Personal Growth · Month 2 Basic Counselling · Month 3 Leadership</li><li><Check size={16}/> Peer review and mentorship throughout</li></ul><a className="dr-button dr-button-primary dr-button-full" href="/apply">Apply for the programme <ArrowRight size={17}/></a><p className="dr-price-subsidy">A subsidised rate of N$1,500 (or N$500/month) is available for pensioners, persons with disabilities and underprivileged households on proof of limited funds.</p></div>
      </section>

      <section className="dr-workplace" id="workplace">
        <div className="dr-workplace-photo"><img loading="lazy" decoding="async" src="/images/partnership.jpg" alt="Professional partnership conversation"/></div>
        <div className="dr-workplace-copy"><span className="dr-kicker">WORKPLACE & INSTITUTIONAL WELLNESS</span><h2>Healthier teams build <em>stronger organisations.</em></h2><p>Dariva works with businesses, government departments, schools, churches and NGOs to bring practical mental wellness, communication and leadership development into everyday organisational life.</p><div className="dr-workplace-points"><span><Check size={16}/> Employee wellbeing and burnout prevention</span><span><Check size={16}/> Emotionally intelligent leadership</span><span><Check size={16}/> Communication and conflict resolution</span><span><Check size={16}/> Tailored training and partnership delivery</span></div><a className="dr-text-link" href="mailto:dariva.co001@gmail.com?subject=Workplace%20wellness%20enquiry">Discuss a workplace programme <ArrowUpRight size={16}/></a></div>
      </section>

      <section className="dr-impact" id="impact">
        <div className="dr-impact-head"><span className="dr-kicker">IMPACT & ACCOUNTABILITY</span><h2>Measured,<br/><em>not claimed.</em></h2><p>Dariva tracks who is reached, what participants learn, how skills are applied and whether community capacity grows over time.</p></div>
        <div className="dr-impact-grid"><div className="dr-impact-feature"><b>88%</b><span>improvement recorded for one Lüderitz pilot graduate across self-awareness, personal development and Basic Counselling Skills assessments.</span><small>Dariva pilot assessment · July 2026</small></div><div className="dr-impact-detail"><span>01 · REACH</span><b>10 participants</b><p>National pilot spanning 7 Namibian towns.</p></div><div className="dr-impact-detail"><span>02 · DEMAND</span><b>3 organisations</b><p>Active institutional discussions reported in the 2026 business plan.</p></div><div className="dr-impact-detail"><span>03 · AMBITION</span><b>10,000 people</b><p>Five-year ambition for direct reach—not a result already achieved.</p></div></div>
        <p className="dr-impact-note">Pilot figures are early organisational evidence and are presented with their context. Longer-term outcomes will require ongoing monitoring and evaluation.</p>
      </section>

      <section className="dr-platform" id="platform">
        <div className="dr-platform-heading"><div><span className="dr-kicker">THE DIGITAL LEARNING & COACHING HUB</span><h2>More than a website.<br/><em>A connected platform.</em></h2></div><p>A digital home for learning, coach support and accountable programme delivery—designed around the three-month Dariva model.</p></div>
        <div className="dr-platform-launch">
          <div className="dr-platform-window">
            <div className="dr-platform-window-top"><span className="dr-platform-brand-mark">D</span><div><b>Dariva Learning Hub</b><small>YOUR LEARNING & COMMUNITY WORKSPACE</small></div><span className="dr-platform-secure"><LockKeyhole size={13}/> Protected access</span></div>
            <div className="dr-platform-window-body">
              <div className="dr-platform-window-intro"><span>LEARN · GROW · LEAD</span><b>A clear pathway from personal growth to community leadership.</b></div>
              <div className="dr-platform-path-row"><span>01</span><div><b>Mental Wellness & Personal Growth</b><small>Self-awareness · Emotional wellbeing · Resilience</small></div><BadgeCheck size={18}/></div>
              <div className="dr-platform-path-row"><span>02</span><div><b>Basic Counselling Skills</b><small>Listening · Boundaries · Referral awareness</small></div><BadgeCheck size={18}/></div>
              <div className="dr-platform-path-row"><span>03</span><div><b>Leadership & Integrity</b><small>Communication · Accountability · Community impact</small></div><BadgeCheck size={18}/></div>
            </div>
          </div>
          <div className="dr-platform-launch-copy"><span className="dr-kicker">ONE CONNECTED PLACE</span><h3>Built for the learner, the coach and the people running the programme.</h3><p>Approved learners access their course. Coaches support assigned cohorts. Administrators control applications, enrolment, payments, learning content and programme reporting.</p><a className="dr-button dr-button-primary" href="/portal">Enter the Dariva platform <ArrowRight size={16}/></a></div>
        </div>
        <div className="dr-platform-capabilities"><div><BookOpen size={20}/><b>Learning management</b><span>Modules, resources, assessments and certificates.</span></div><div><Users size={20}/><b>Cohort operations</b><span>Applications, enrolments, attendance and coaching support.</span></div><div><ChartNoAxesCombined size={20}/><b>Impact reporting</b><span>Reach, capability, application and longer-term outcomes.</span></div><div><ShieldCheck size={20}/><b>Responsible access</b><span>Role-based permissions, privacy and referral boundaries.</span></div></div>
        <a className="dr-button dr-button-primary" href="/portal">Open the live learner portal <ArrowRight size={16}/></a><p className="dr-platform-note">The connected Dariva platform is being released in stages. Accounts, programme applications and the protected database foundation are connected; course materials, assessment workflows, payment verification and certificates are being completed before participant records are brought online. Payments remain directly payable to Dariva and are manually verified.</p>
      </section>

      <section className="dr-opportunity-bridge">
        <div className="dr-opportunity-bridge-copy">
          <span className="dr-kicker">FROM LEARNING TO LIVELIHOODS</span>
          <h2>Skills should open <em>real doors.</em></h2>
          <p>Dariva is building a responsible Namibian pilot that connects learning and community contribution with verified opportunities from participating employers, NGOs and training partners.</p>
          <a className="dr-button dr-button-primary" href="/opportunities">Explore opportunities <ArrowRight size={16}/></a>
        </div>
        <div className="dr-opportunity-bridge-grid">
          <a href="/opportunities?type=job"><span>01</span><b>Employment</b><small>Entry-level jobs and work pathways</small></a>
          <a href="/opportunities?type=internship"><span>02</span><b>Internships</b><small>Practical experience and work exposure</small></a>
          <a href="/opportunities?type=volunteer"><span>03</span><b>Volunteering</b><small>Community contribution and experience</small></a>
          <a href="/opportunities?type=mentorship"><span>04</span><b>Mentorship</b><small>Guidance, networks and skills growth</small></a>
        </div>
      </section>

      <section className="dr-news-bridge">
        <div><span className="dr-kicker">NEWS & FIELD NOTES</span><h2>Progress worth <em>sharing.</em></h2><p>Programme updates, community stories, partner announcements and opportunities published by the Dariva team.</p></div>
        <a className="dr-button dr-button-outline" href="/news">Read Dariva updates <ArrowUpRight size={16}/></a>
      </section>

      <section className="dr-partner" id="partner">
        <div className="dr-partner-copy"><span className="dr-kicker">PARTNER WITH DARIVA</span><h2>Make mental wellness <em>accessible to more people.</em></h2><p>We welcome partnerships with government, NGOs, businesses, schools, churches, donors and international organisations.</p><a className="dr-button dr-button-primary" href="mailto:dariva.co001@gmail.com?subject=Dariva.co%20partnership%20enquiry">Start a partnership conversation <ArrowRight size={16}/></a></div>
        <div className="dr-partner-uses"><span>WHERE PARTNERSHIP SUPPORT CAN GO</span><div><b>01</b><p>Subsidised training places for people who qualify.</p></div><div><b>02</b><p>Building a wellness coach network for households and businesses.</p></div><div><b>03</b><p>Developing community learning and support centres in towns where Dariva works.</p></div></div>
      </section>

      <section className="dr-donate" id="donate">
        <div><span className="dr-kicker">SUPPORT THE MOVEMENT</span><h2>Help a community<br/><em>grow stronger.</em></h2><p>Support can help make mental wellness training more accessible and strengthen the people who support others.</p></div>
        <div className="dr-donate-action"><div className="dr-donate-icon"><HandHeart size={29}/></div><b>Back a subsidised place.</b><span>Ask Dariva how to support a participant who would otherwise struggle to access training.</span><button className="dr-button dr-button-blue" onClick={() => setDonateOpen(true)}>Enquire about donating <ArrowRight size={17}/></button><small>Online payment checkout is not currently connected. Dariva will provide verified payment instructions directly.</small></div>
      </section>

      <section className="dr-faq">
        <div><span className="dr-kicker">GOOD TO KNOW</span><h2>Questions, <em>answered.</em></h2><p>Clear boundaries and transparent information are part of responsible community support.</p></div>
        <div className="dr-faq-list">{faq.map(([q, a], i) => <div className="dr-faq-item" key={q}><button onClick={() => setFaqOpen(faqOpen === i ? -1 : i)} aria-expanded={faqOpen === i}><span>{q}</span><ChevronDown className={faqOpen === i ? "dr-chevron-open" : ""} size={19}/></button><AnimatePresence>{faqOpen === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>{a}</motion.p>}</AnimatePresence></div>)}</div>
      </section>

      <section className="dr-final-cta" id="book">
        <div><span className="dr-kicker">IT ALL STARTS WITH ONE PERSON.</span><h2>Ready to take<br/><em>the next step?</em></h2><p>Interested in becoming a Part-Time or Full-Time Mental Wellness Coach for your Community or Business? Reach out by applying.</p><div className="dr-final-actions"><a className="dr-button dr-button-primary" href="/apply">Apply now <ArrowRight size={16}/></a><a className="dr-button dr-button-outline" href={BOOK_URL} target="_blank" rel="noreferrer">Book a coaching session <CalendarDays size={16}/></a></div><p className="dr-session-note">Want to have a Mental Wellness Session with one of our Coaches? Book a session by following the link.</p></div>
        <div className="dr-final-image"><img loading="lazy" decoding="async" src="/images/hands-together.jpg" alt="Hands joined together in a circle"/><div><span>PURPOSE · PEOPLE · PLANET</span><b>Learn. Grow. Lead.</b></div></div>
      </section>
    </main>

    <footer className="dr-footer">
      <div className="dr-footer-main"><div className="dr-footer-brand"><img src="/dariva-logo.svg" alt="Dariva.co — Purpose, People, Planet"/><p>Building emotionally resilient, self-sustaining communities throughout Namibia and Africa.</p><div className="dr-social-links"><a href={WHATSAPP_URL} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Phone size={17}/></a><a href={"mailto:" + EMAIL} aria-label="Email"><Mail size={17}/></a></div></div>
        <div><span className="dr-footer-label">DARIVA.CO</span><a href="#about">About Dariva.co</a><a href="#programmes">Programmes</a><a href="#workplace">Workplace</a><a href="#impact">Impact</a><a href="/apply">Apply</a><a href={BOOK_URL} target="_blank" rel="noreferrer">Book a Coaching Session</a><a href="#partner">Partner with us</a></div>
        <div><span className="dr-footer-label">GET INVOLVED</span><a href="#partner">Partner with us</a><a href="https://dariva.co/resources" target="_blank" rel="noreferrer">Resources</a><a href="https://dariva.co/contact" target="_blank" rel="noreferrer">Contact</a><button onClick={() => setDonateOpen(true)}>Support Dariva.co</button></div>
        <div><span className="dr-footer-label">CONTACT</span><a href={"mailto:" + EMAIL}>{EMAIL}</a><a href="tel:+264813404364">+264 81 340 4364</a><a href={WHATSAPP_URL} target="_blank" rel="noreferrer">WhatsApp</a><span className="dr-address"><MapPin size={14}/> P.O. Box 21287, Windhoek, Namibia, Africa</span></div>
      </div>
      <div className="dr-footer-bottom"><span>© 2027 Dariva Community Counselling. All rights reserved.</span><span>Purpose, People, Planet</span><a href="https://dariva.co/photography-credits" target="_blank" rel="noreferrer">Photography credits</a></div>
      <p className="dr-crisis">Dariva.co provides education and coaching, not therapy or crisis care. If you or someone you know is in immediate danger or crisis, contact emergency services or a registered mental health professional.</p>
    </footer>
    <ReviewModal open={donateOpen} close={() => setDonateOpen(false)}/>
  </div>;
}
