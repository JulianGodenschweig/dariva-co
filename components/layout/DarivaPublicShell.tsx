"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";

const links=[
 {href:"/",label:"Home"},
 {href:"/#programmes",label:"Programmes"},
 {href:"/#workplace",label:"Workplace"},
 {href:"/news",label:"News"},
 {href:"/opportunities",label:"Opportunities"},
 {href:"/book",label:"Book a session"},
 {href:"/contact",label:"Contact"}
];
export default function DarivaPublicShell({children}:{children:ReactNode}){
 const [open,setOpen]=useState(false);
 return <div className="dr-public-site">
  <header className="dr-public-header">
   <Link href="/" className="dr-public-logo" aria-label="Dariva.co home"><img src="/dariva-logo.svg" alt="Dariva.co"/><span>PURPOSE · PEOPLE · PLANET</span></Link>
   <nav className="dr-public-nav" aria-label="Main navigation">{links.map(link=><Link href={link.href} key={link.href}>{link.label}</Link>)}</nav>
   <div className="dr-public-actions"><Link className="dr-public-login" href="/portal">Learning hub</Link><Link className="dr-public-apply" href="/apply">Apply now <ArrowRight size={15}/></Link></div>
   <button className="dr-public-menu" onClick={()=>setOpen(!open)} aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open}>{open?<X/>:<Menu/>}</button>
  </header>
  {open&&<nav className="dr-public-mobile" aria-label="Mobile navigation">{links.map(link=><Link href={link.href} key={link.href} onClick={()=>setOpen(false)}>{link.label}</Link>)}<Link href="/portal" onClick={()=>setOpen(false)}>Learning hub</Link><Link className="primary" href="/apply" onClick={()=>setOpen(false)}>Apply now <ArrowRight size={15}/></Link></nav>}
  {children}
  <footer className="dr-public-footer">
   <div className="dr-public-footer-grid">
    <div className="dr-public-footer-brand"><Link href="/"><img src="/dariva-logo.svg" alt="Dariva.co"/></Link><p>Practical mental wellness, learning and community opportunity across Namibia.</p><span>PURPOSE · PEOPLE · PLANET</span></div>
    <div><b>Explore</b><Link href="/#programmes">Programmes</Link><Link href="/#workplace">Workplace wellness</Link><Link href="/news">News & updates</Link><Link href="/opportunities">Youth opportunities</Link></div>
    <div><b>Take part</b><Link href="/apply">Apply for a programme</Link><Link href="/portal">Learner portal</Link><a href="/book" target="_blank" rel="noreferrer">Book a coaching session</a><Link href="/contact">Partner or volunteer</Link></div>
    <div><b>Contact Dariva</b><Link href="/contact">Send an enquiry</Link><a href="mailto:dariva.co001@gmail.com">dariva.co001@gmail.com</a><a href="tel:+264813404364">+264 81 340 4364</a><a href="https://wa.me/264813404364" target="_blank" rel="noreferrer">WhatsApp</a><span>Windhoek, Namibia</span></div>
   </div>
   <div className="dr-public-footer-bottom"><span>© {new Date().getFullYear()} Dariva Community Counselling. All rights reserved.</span><span>Dariva.co · PURPOSE, PEOPLE, PLANET</span><a href="mailto:dariva.co001@gmail.com">Contact</a></div>
  </footer>
 </div>;
}
