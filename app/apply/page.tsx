"use client";
import "../review/review.css";
import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, LockKeyhole } from "lucide-react";
import DarivaPublicShell from "@/components/layout/DarivaPublicShell";
import { dbRequest, validSession } from "@/lib/supabase-browser";

type Programme={id:string;title:string;fee_nad:number;admin_fee_nad:number;summary:string|null};
const empty={full_name:"",email:"",phone:"",town:"",motivation:"",contact_preference:"email"};
export default function ApplyPage(){
 const [programmes,setProgrammes]=useState<Programme[]>([]);
 const [programmeId,setProgrammeId]=useState("");
 const [form,setForm]=useState(empty);
 const [consent,setConsent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState(""),[programmeError,setProgrammeError]=useState("");
 const [success,setSuccess]=useState(false);
 useEffect(()=>{let active=true;dbRequest<Programme[]>("programmes?select=id,title,fee_nad,admin_fee_nad,summary&is_published=eq.true",null).then(rows=>{if(!active)return;setProgrammes(rows);if(rows[0])setProgrammeId(rows[0].id);else setProgrammeError("There are no programmes open for applications right now.")}).catch(err=>{if(active){setProgrammes([]);setProgrammeError(err instanceof Error?err.message:"Programme information is temporarily unavailable.")}});return()=>{active=false}},[]);
 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setError("");
  try{
   if(!consent) throw new Error("Please confirm that Dariva may use your details to process this application.");
   const session=await validSession();
   await dbRequest("applications",session,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({
    full_name:form.full_name.trim(),email:form.email.trim(),phone:form.phone.trim()||null,
    town:form.town.trim()||null,motivation:form.motivation.trim()||null,
    contact_preference:form.contact_preference,programme_id:programmeId||null,
    applicant_user_id:session?.user.id||null,consented_at:new Date().toISOString()
   })});
   setSuccess(true);setForm(empty);setConsent(false);
  }catch(err){setError(err instanceof Error?err.message:"Your application could not be submitted. Please try again.");}
  finally{setBusy(false);}
 }
 return <DarivaPublicShell><main className="dr-route-page">
  <div className="dr-route-hero"><span className="dr-kicker">TAKE THE NEXT STEP</span><h1>Apply to <em>grow, learn and lead.</em></h1><p>Complete this short application. The Dariva team will review it, confirm cohort availability and contact you with the next steps.</p></div>
  <div className="dr-route-grid" style={{maxWidth:1080,margin:"0 auto"}}>
   <section className="dr-route-card">
    {success?<div className="dr-apply-success"><CheckCircle2 size={42}/><h2>Application received.</h2><p>Thank you for applying to Dariva. Your application has been recorded for review. The team will contact you using your preferred method.</p><p className="dr-route-muted">Please do not make a payment until Dariva has confirmed your place and provided official payment instructions.</p><a className="dr-route-submit" href="/portal">Open your learning account <ArrowRight size={15}/></a></div>:<>
     <div className="dr-kicker">PROGRAMME APPLICATION</div><h2 style={{fontSize:26,color:"#112b45",margin:"12px 0 20px"}}>Your details</h2>
     {error&&<div className="dr-route-alert error" role="alert">{error}</div>}{programmeError&&<div className="dr-route-alert error" role="alert">{programmeError}</div>}
     <form className="dr-route-form" onSubmit={submit}>
      <label>Full name<input required autoComplete="name" value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></label>
      <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
      <div className="dr-route-grid"><label>Phone / WhatsApp<input autoComplete="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Town / Region<input value={form.town} onChange={e=>setForm({...form,town:e.target.value})}/></label></div>
      <label>Programme<select value={programmeId} onChange={e=>setProgrammeId(e.target.value)} required><option value="">Select a programme</option>{programmes.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
      <label>What would you like to gain from the programme?<textarea rows={4} maxLength={2000} value={form.motivation} onChange={e=>setForm({...form,motivation:e.target.value})} placeholder="Share your learning goals. Please do not include private medical or crisis details."/></label>
      <label>Preferred contact method<select value={form.contact_preference} onChange={e=>setForm({...form,contact_preference:e.target.value})}><option value="email">Email</option><option value="phone">Phone call</option><option value="whatsapp">WhatsApp</option></select></label>
      <label className="dr-apply-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I consent to Dariva Community Counselling using these details to review and respond to my application.</label>
      <button className="dr-route-submit" disabled={busy||!programmes.length}>{busy?"Submitting…":"Submit application"} <ArrowRight size={16}/></button>
     </form>
    </>}
   </section>
   <aside className="dr-route-card dr-apply-aside"><span className="dr-kicker">PROGRAMME INFORMATION</span><h2>Clear fees. No surprises.</h2>
    {programmes.map(p=><div key={p.id} className="dr-fee-detail"><b>{p.title}</b><div><strong>{"N$"+Number(p.fee_nad).toLocaleString("en-NA")}</strong><span>Full three-month programme</span></div><p>{"N$"+Number(p.fee_nad/3).toLocaleString("en-NA")} per month for three months.</p><div><strong>{"N$"+Number(p.admin_fee_nad).toLocaleString("en-NA")}</strong><span>Separate, once-off, non-refundable administration fee.</span></div></div>)}
    <div className="dr-apply-subsidy"><b>Subsidised access</b><p>A subsidised rate is available for eligible pensioners, persons with disabilities and underprivileged households on proof of limited funds. The team will confirm eligibility.</p></div>
    <div className="dr-apply-subsidy"><b>How payment works</b><p>Payment is made directly to Dariva by EFT or e-wallet. Dariva verifies payment and manually activates course access. Official payment instructions are provided after application review.</p></div>
    <p className="dr-route-muted"><LockKeyhole size={13}/> Your application is not an enrolment confirmation. Do not send bank PINs, passwords or confidential medical information.</p>
   </aside>
  </div>
 </main></DarivaPublicShell>;
}
