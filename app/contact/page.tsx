"use client";
import "../review/review.css";
import { FormEvent, useState } from "react";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import DarivaPublicShell from "@/components/layout/DarivaPublicShell";
import { dbRequest, readSession } from "@/lib/supabase-browser";
import "../review/review.css";
export default function ContactPage(){
 const [form,setForm]=useState({name:"",email:"",organisation:"",topic:"general",message:""});
 const [consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[sent,setSent]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError("");try{
  if(!consent)throw new Error("Please confirm that Dariva may use your details to respond.");
  await dbRequest("contact_messages",readSession(),{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({name:form.name.trim(),email:form.email.trim(),organisation:form.organisation.trim()||null,topic:form.topic,message:form.message.trim(),consented_at:new Date().toISOString(),status:"new",assigned_to:null})});
  setSent(true);setForm({name:"",email:"",organisation:"",topic:"general",message:""});setConsent(false);
 }catch(e){setError(e instanceof Error?e.message:"Your message could not be submitted.")}finally{setBusy(false)}}
 return <DarivaPublicShell><main className="dr-route-page">
  <div className="dr-route-hero"><span className="dr-kicker">START A CONVERSATION</span><h1>Let's make a <em>meaningful connection.</em></h1><p>Ask about programmes, workplace wellness, partnership, volunteering or the youth opportunity pilot. The Dariva team will respond to your enquiry.</p></div>
  <div className="dr-route-grid" style={{maxWidth:1080,margin:"0 auto"}}>
   <section className="dr-route-card"><span className="dr-kicker">SEND AN ENQUIRY</span><h2 style={{fontSize:26,color:"#122e49",margin:"12px 0 20px"}}>How can Dariva help?</h2>
    {sent?<div className="dr-apply-success"><Mail size={38}/><h2>Message received.</h2><p>Thank you for contacting Dariva. Your enquiry has been recorded for the team to review.</p><a className="dr-route-submit" href="/">Return to the website <ArrowRight size={15}/></a></div>:<>
    {error&&<div className="dr-route-alert error" role="alert">{error}</div>}
    <form className="dr-route-form" onSubmit={submit}>
     <label>Your name<input required autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
     <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
     <label>Organisation (optional)<input value={form.organisation} onChange={e=>setForm({...form,organisation:e.target.value})}/></label>
     <label>What is your enquiry about?<select value={form.topic} onChange={e=>setForm({...form,topic:e.target.value})}><option value="general">General enquiry</option><option value="programme">Programme application</option><option value="workplace">Workplace wellness</option><option value="partnership">Partnership / donor enquiry</option><option value="opportunity">Youth opportunity network</option><option value="volunteer">Volunteering</option></select></label>
     <label>Message<textarea required minLength={8} maxLength={4000} rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell us what you would like to discuss. Please do not include private medical or crisis information."/></label>
     <label className="dr-apply-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I consent to Dariva using these details to respond to my enquiry.</label>
     <button className="dr-route-submit" disabled={busy}>{busy?"Sending…":"Send enquiry"} <ArrowRight size={16}/></button>
    </form></>}
   </section>
   <aside className="dr-route-card"><span className="dr-kicker">CONTACT DARIVA</span><h2>Let's talk.</h2><div className="dr-contact-detail"><Mail/><div><b>Email</b><a href="mailto:dariva.co001@gmail.com">dariva.co001@gmail.com</a></div></div><div className="dr-contact-detail"><Phone/><div><b>Phone / WhatsApp</b><a href="tel:+264813404364">+264 81 340 4364</a></div></div><div className="dr-contact-detail"><MapPin/><div><b>Location</b><span>Windhoek, Namibia</span></div></div><div className="dr-apply-subsidy"><b>Need immediate crisis support?</b><p>Dariva's website enquiry form is not a crisis service. For immediate danger or urgent mental-health support, contact emergency services or a registered professional.</p></div><p className="dr-route-muted">Dariva Community Counselling · Dariva.co · PURPOSE, PEOPLE, PLANET.</p></aside>
  </div>
 </main></DarivaPublicShell>;
}
