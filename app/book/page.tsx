"use client";
import "../review/review.css";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import DarivaPublicShell from "@/components/layout/DarivaPublicShell";
import { dbRequest, readSession } from "@/lib/supabase-browser";

const times=["09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00"];
const sessions=[
 {value:"20-minute discovery call",label:"20 min · Discovery call",description:"Find out whether Dariva is the right fit before committing."},
 {value:"30-minute cohort conversation",label:"30 min · Join the next cohort",description:"Discuss the programme, fees, subsidised access and next steps."},
 {value:"30-minute workplace wellness conversation",label:"30 min · Workplace wellness",description:"Discuss employee wellbeing, burnout prevention and leadership."},
 {value:"30-minute partnership conversation",label:"30 min · Partnership conversation",description:"For NGOs, schools, churches, donors and organisations."}
];
const empty={name:"",email:"",phone:"",session_type:"",date:"",time:"",format:"Online",notes:""};
type Step=1|2|3;

function namibiaDate(){
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Windhoek",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const part=(type:string)=>parts.find(x=>x.type===type)?.value||"";
 return part("year")+"-"+part("month")+"-"+part("day");
}
function namibiaTime(){
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Windhoek",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date());
 const part=(type:string)=>parts.find(x=>x.type===type)?.value||"00";
 return part("hour")+":"+part("minute");
}
function makeReference(date:string){
 const bytes=new Uint8Array(3);
 window.crypto.getRandomValues(bytes);
 const suffix=Array.from(bytes).map(x=>x.toString(16).padStart(2,"0")).join("").toUpperCase();
 return "DR-"+date.replace(/-/g,"")+"-"+suffix;
}

export default function BookPage(){
 const [form,setForm]=useState(empty);
 const [step,setStep]=useState<Step>(1);
 const [consent,setConsent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [sent,setSent]=useState(false);
 const [reference,setReference]=useState("");
 const today=namibiaDate();
 const currentTime=namibiaTime();
 const availableTimes=form.date===today?times.filter(time=>time>currentTime):times;

 function continueStep(){
  setError("");
  if(step===1&&!form.session_type){setError("Choose the type of session you want to discuss.");return;}
  if(step===2){
   if(!form.date){setError("Choose your preferred date.");return;}
   if(form.date<today){setError("Choose a date from today onwards.");return;}
   if(!form.time){setError("Choose an available preferred time.");return;}
   if(form.date===today&&form.time<=currentTime){setError("That time has already passed in Namibia. Choose a later time or another day.");return;}
  }
  setStep(step===1?2:3);
 }
 async function submit(e:FormEvent){
  e.preventDefault();
  if(step!==3)return;
  setBusy(true);setError("");
  try{
   if(!consent)throw new Error("Please confirm that Dariva may use your details to respond.");
   if(!form.date||form.date<today)throw new Error("Choose a valid date from today onwards.");
   if(!form.time||(form.date===today&&form.time<=currentTime))throw new Error("Choose a future preferred time in Namibia.");
   const requestId=makeReference(today);
   const details=[
    "Coaching session booking request",
    "Booking reference: "+requestId,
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
   setReference(requestId);setSent(true);setForm(empty);setConsent(false);setStep(1);
  }catch(err){setError(err instanceof Error?err.message:"Your booking request could not be sent. Please try again.");}
  finally{setBusy(false);}
 }
 return <DarivaPublicShell><main className="dr-route-page">
  <div className="dr-route-hero"><span className="dr-kicker">COACHING & WELLNESS · NAMIBIA</span><h1>Make space for <em>your next step.</em></h1><p>Choose the conversation you need, suggest a time, and share your contact details. Dariva will check availability and confirm your appointment directly.</p></div>
  <div className="dr-route-grid" style={{maxWidth:1080,margin:"0 auto"}}>
   <section className="dr-route-card">
    {sent?<div className="dr-apply-success" aria-live="polite"><CheckCircle2 size={42}/><h2>Request received.</h2><p>Your session request has been sent to the Dariva team. Your appointment is not confirmed until the team contacts you and agrees the time.</p><div className="dr-booking-reference"><span>YOUR REQUEST REFERENCE</span><strong>{reference}</strong></div><a className="dr-route-submit" href="/">Return to Dariva <ArrowRight size={15}/></a></div>:<>
     <span className="dr-kicker">REQUEST A SESSION</span><h2 style={{fontSize:26,color:"#122e49",margin:"12px 0 20px"}}>Let's arrange a conversation.</h2>
     <div className="dr-booking-stepper" aria-label="Booking request progress">
      {([{id:1,label:"What"},{id:2,label:"When"},{id:3,label:"Your details"}] as const).map(item=><div key={item.id} className={"dr-booking-step "+(step===item.id?"active":step>item.id?"complete":"")} aria-current={step===item.id?"step":undefined}><span>{step>item.id?"✓":"0"+item.id}</span><b>{item.label}</b></div>)}
     </div>
     {error&&<div className="dr-route-alert error" role="alert">{error}</div>}
     <form className="dr-route-form" onSubmit={submit}>
      {step===1&&<>
       <label>What would you like to talk about?<select required value={form.session_type} onChange={e=>setForm({...form,session_type:e.target.value})}><option value="">Choose a session</option>{sessions.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
       {form.session_type&&<p className="dr-booking-hint">{sessions.find(item=>item.value===form.session_type)?.description}</p>}
       <label>How would you prefer to meet?<select value={form.format} onChange={e=>setForm({...form,format:e.target.value})}><option>Online</option><option>In person (Windhoek, subject to confirmation)</option><option>Phone call</option></select></label>
       <div className="dr-booking-actions"><span></span><button type="button" className="dr-route-submit" onClick={continueStep}>Choose a time <ArrowRight size={16}/></button></div>
      </>}
      {step===2&&<>
       <div className="dr-route-grid"><label>Preferred date<input required type="date" min={today} value={form.date} onChange={e=>setForm({...form,date:e.target.value,time:""})}/></label><label>Preferred time (CAT)<select required value={form.time} onChange={e=>setForm({...form,time:e.target.value})}><option value="">Choose a time</option>{availableTimes.map(time=><option key={time} value={time}>{time}</option>)}</select></label></div>
       {form.date===today&&availableTimes.length===0&&<p className="dr-route-alert">There are no remaining suggested times today. Choose another date.</p>}
       <p className="dr-booking-hint"><Clock3 size={14}/> Times are shown in Namibia time (CAT, UTC+2). These are preferred times, not live availability.</p>
       <div className="dr-booking-actions"><button type="button" className="dr-route-back" onClick={()=>{setError("");setStep(1)}}><ArrowLeft size={15}/> Back</button><button type="button" className="dr-route-submit" onClick={continueStep}>Your details <ArrowRight size={16}/></button></div>
      </>}
      {step===3&&<>
       <label>Full name<input required autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
       <div className="dr-route-grid"><label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Phone / WhatsApp<input required autoComplete="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label></div>
       <label>Anything else the team should know? (optional)<textarea rows={3} maxLength={1000} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Keep this brief. Do not include private medical details or emergency information."/></label>
       <label className="dr-apply-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I consent to Dariva using these details to respond to my session request.</label>
       <div className="dr-booking-actions"><button type="button" className="dr-route-back" onClick={()=>{setError("");setStep(2)}}><ArrowLeft size={15}/> Back</button><button type="submit" className="dr-route-submit" disabled={busy}>{busy?"Sending request…":"Send session request"} <ArrowRight size={16}/></button></div>
      </>}
     </form>
    </>}
   </section>
   <aside className="dr-route-card dr-apply-aside"><span className="dr-kicker">WHAT HAPPENS NEXT</span><h2>A clear, respectful process.</h2>
    <div className="dr-fee-detail"><b>1. Choose your conversation</b><p>Select a discovery call, cohort conversation, workplace wellness discussion or partnership meeting.</p><b>2. Suggest a time</b><p>Choose a preferred date and time. The Dariva team checks availability before confirming.</p><b>3. Receive confirmation</b><p>Your appointment is only booked once Dariva confirms it directly. No payment is taken on this page.</p></div>
    <div className="dr-apply-subsidy"><b><ShieldCheck size={16}/> Privacy and scope</b><p>Use this form for non-clinical coaching and mental wellness enquiries. It is not an emergency service or a substitute for care from a registered health professional. Please do not submit sensitive health information.</p></div>
    <p className="dr-route-muted"><Clock3 size={13}/> All displayed times use Namibia time (CAT, UTC+2). Session availability is confirmed by the Dariva team.</p>
    <p className="dr-route-muted">Need help? <a href="mailto:dariva.co001@gmail.com">dariva.co001@gmail.com</a> · <a href="https://wa.me/264813404364">WhatsApp Dariva</a></p>
   </aside>
  </div>
 </main></DarivaPublicShell>;
}