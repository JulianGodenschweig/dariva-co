"use client";
import "../review/review.css";
import { FormEvent, useState } from "react";
import { ArrowRight, CalendarDays, Clock3, ShieldCheck } from "lucide-react";
import DarivaPublicShell from "@/components/layout/DarivaPublicShell";
import { dbRequest, readSession } from "@/lib/supabase-browser";

const times=["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00"];
const empty={name:"",email:"",phone:"",session_type:"Individual coaching enquiry",date:"",time:"",format:"Online",notes:""};
export default function BookPage(){
 const [form,setForm]=useState(empty);
 const [consent,setConsent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [sent,setSent]=useState(false);
 const today=new Date().toLocaleDateString("en-CA");
 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setError("");
  try{
   if(!consent)throw new Error("Please confirm that Dariva may use your details to respond.");
   if(form.date<today)throw new Error("Choose a date from today onwards.");
   const details=[
    "Coaching session booking request",
    "Contact phone: "+form.phone.trim(),
    "Session type: "+form.session_type,
    "Preferred date: "+form.date,
    "Preferred time: "+form.time+" (Namibia time, CAT)",
    "Preferred format: "+form.format,
    "Additional note: "+(form.notes.trim()||"None")
   ].join("\n");
   await dbRequest("contact_messages",readSession(),{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({
    name:form.name.trim(),email:form.email.trim(),organisation:null,topic:"coaching_booking",
    message:details,consented_at:new Date().toISOString(),status:"new",assigned_to:null
   })});
   setSent(true);setForm(empty);setConsent(false);
  }catch(err){setError(err instanceof Error?err.message:"Your booking request could not be sent. Please try again.");}
  finally{setBusy(false);}
 }
 return <DarivaPublicShell><main className="dr-route-page">
  <div className="dr-route-hero"><span className="dr-kicker">COACHING & WELLNESS</span><h1>Make space for <em>your next step.</em></h1><p>Request an introductory coaching or mental wellness session with Dariva. Choose a preferred date and time; the team will contact you to confirm availability.</p></div>
  <div className="dr-route-grid" style={{maxWidth:1080,margin:"0 auto"}}>
   <section className="dr-route-card">
    {sent?<div className="dr-apply-success"><CalendarDays size={40}/><h2>Request received.</h2><p>Your preferred slot has been sent to the Dariva team. This is a booking request, not a confirmed appointment. Dariva will contact you to confirm availability.</p><a className="dr-route-submit" href="/">Return to Dariva <ArrowRight size={15}/></a></div>:<>
     <span className="dr-kicker">REQUEST A SESSION</span><h2 style={{fontSize:26,color:"#122e49",margin:"12px 0 20px"}}>Your preferred appointment</h2>
     {error&&<div className="dr-route-alert error" role="alert">{error}</div>}
     <form className="dr-route-form" onSubmit={submit}>
      <label>Full name<input required autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
      <div className="dr-route-grid"><label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Phone / WhatsApp<input required autoComplete="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label></div>
      <label>Session type<select value={form.session_type} onChange={e=>setForm({...form,session_type:e.target.value})}><option>Individual coaching enquiry</option><option>Community mental wellness session</option><option>Workplace wellness enquiry</option><option>Group / organisation session</option></select></label>
      <div className="dr-route-grid"><label>Preferred date<input required type="date" min={today} value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Preferred time (Namibia)<select required value={form.time} onChange={e=>setForm({...form,time:e.target.value})}><option value="">Choose a time</option>{times.map(t=><option key={t} value={t}>{t}</option>)}</select></label></div>
      <label>Session format<select value={form.format} onChange={e=>setForm({...form,format:e.target.value})}><option>Online</option><option>In person (Windhoek, subject to confirmation)</option><option>Phone call</option></select></label>
      <label>Anything the team should know? (optional)<textarea rows={3} maxLength={1000} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Keep this brief. Do not include private medical details or emergency information."/></label>
      <label className="dr-apply-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I consent to Dariva using these details to respond to my session request.</label>
      <button className="dr-route-submit" disabled={busy}>{busy?"Sending request…":"Request this session"} <ArrowRight size={16}/></button>
     </form>
    </>}
   </section>
   <aside className="dr-route-card dr-apply-aside"><span className="dr-kicker">WHAT HAPPENS NEXT</span><h2>A clear, respectful process.</h2>
    <div className="dr-fee-detail"><b>1. Send your preferred slot</b><p>Choose a date, time and session format that works for you.</p><b>2. Dariva checks availability</b><p>The team reviews the request and contacts you to confirm or suggest another time.</p><b>3. Receive confirmation</b><p>Your appointment is only booked once Dariva confirms it directly.</p></div>
    <div className="dr-apply-subsidy"><b><ShieldCheck size={16}/> Privacy and scope</b><p>Use this form for non-clinical coaching and mental wellness enquiries. It is not an emergency service or a substitute for care from a registered health professional. Please do not submit sensitive health information.</p></div>
    <p className="dr-route-muted"><Clock3 size={13}/> All displayed times use Namibia time (CAT, UTC+2). Session availability is confirmed by the Dariva team.</p>
    <p className="dr-route-muted">Need help? <a href="mailto:dariva.co001@gmail.com">dariva.co001@gmail.com</a> · <a href="https://wa.me/264813404364">WhatsApp Dariva</a></p>
   </aside>
  </div>
 </main></DarivaPublicShell>;
}
