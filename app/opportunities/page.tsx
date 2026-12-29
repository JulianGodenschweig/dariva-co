"use client";
import "../review/review.css";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, MapPin, X } from "lucide-react";
import DarivaPublicShell from "@/components/layout/DarivaPublicShell";
import { dbRequest, readSession, validSession } from "@/lib/supabase-browser";
type Opportunity={id:string;title:string;slug:string;opportunity_type:string;summary:string;description:string;location:string|null;region:string|null;is_remote:boolean;employment_type:string|null;skills:string[];closes_at:string|null;partner_organisations?:{name:string}|{name:string}[]|null};
const types=[["all","All opportunities"],["job","Jobs"],["internship","Internships"],["volunteer","Volunteering"],["mentorship","Mentorship"],["training","Training"],["entrepreneurship","Enterprise"]];
export default function OpportunitiesPage(){
 const [items,setItems]=useState<Opportunity[]>([]);
 const [loading,setLoading]=useState(true),[error,setError]=useState("");
 const [search,setSearch]=useState(""),[type,setType]=useState("all"),[region,setRegion]=useState("all");
 const [selected,setSelected]=useState<Opportunity|null>(null),[message,setMessage]=useState(""),[submitting,setSubmitting]=useState(false),[notice,setNotice]=useState("");
 const [session,setSession]=useState<ReturnType<typeof readSession>>(null);
 useEffect(()=>{setSession(readSession());const requestedType=new URLSearchParams(window.location.search).get("type");if(requestedType&&types.some(([value])=>value===requestedType))setType(requestedType);let active=true;dbRequest<Opportunity[]>("opportunities?select=id,title,slug,opportunity_type,summary,description,location,region,is_remote,employment_type,skills,closes_at,partner_organisations(name)&status=eq.published&order=created_at.desc&limit=100",null).then(rows=>{if(active)setItems(rows)}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Opportunities could not be loaded.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 const regions=useMemo(()=>Array.from(new Set(items.map(x=>x.region).filter((x):x is string=>Boolean(x)))).sort(),[items]);
 const filtered=useMemo(()=>items.filter(x=>(type==="all"||x.opportunity_type===type)&&(region==="all"||x.region===region)&&[x.title,x.summary,x.description,x.location,x.region,...x.skills].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase())),[items,type,region,search]);
 const organisation=(item:Opportunity)=>Array.isArray(item.partner_organisations)?item.partner_organisations[0]?.name:item.partner_organisations?.name;
 async function apply(e:FormEvent){e.preventDefault();const session=await validSession();setSession(session);if(!session){setNotice("Sign in or create a learner account before applying.");return}if(!selected)return;setSubmitting(true);setError("");setNotice("");try{
  await dbRequest("opportunity_applications",session,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({opportunity_id:selected.id,applicant_id:session.user.id,cover_message:message.trim()||null,status:"submitted"})});
  setNotice("Your application has been submitted to the opportunity provider.");setSelected(null);setMessage("");
 }catch(e){setError(e instanceof Error?e.message:"Your application could not be submitted. You may already have applied.")}finally{setSubmitting(false)}}
 return <DarivaPublicShell><main className="dr-route-page">
  <div className="dr-route-hero"><span className="dr-kicker">DARIVA OPPORTUNITY NETWORK · PILOT</span><h1>Find a path to <em>your next opportunity.</em></h1><p>Explore jobs, internships, volunteering, mentorship and training opportunities published by participating organisations. Listings are reviewed before publication.</p></div>
  {notice&&<div className="dr-route-alert">{notice} <a href="/portal">Open your account</a></div>}{error&&<div className="dr-route-alert error">{error}</div>}
  <section className="dr-route-card">
   <div className="dr-public-filter"><input aria-label="Search opportunities" placeholder="Search role, skill or location…" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Opportunity type" value={type} onChange={e=>setType(e.target.value)}>{types.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><select aria-label="Region" value={region} onChange={e=>setRegion(e.target.value)}><option value="all">All regions</option>{regions.map(x=><option key={x} value={x}>{x}</option>)}</select></div>
   {loading?<div className="dr-public-empty">Loading verified opportunities…</div>:filtered.length===0?<div className="dr-public-empty"><BriefcaseBusiness size={28}/><br/><b>No published opportunities match your search.</b><br/>New listings will appear here after a participating organisation submits an opportunity and Dariva approves it.</div>:
    <div className="dr-listing-grid">{filtered.map(item=><article className="dr-listing-card" key={item.id}>
     <div className="dr-listing-meta"><span className="dr-public-tag">{item.opportunity_type.replace("_"," ")}</span>{item.is_remote&&<span className="dr-public-tag">Remote</span>}</div>
     <h3>{item.title}</h3><div className="dr-listing-meta">{organisation(item)&&<span>{organisation(item)}</span>}{(item.location||item.region)&&<span><MapPin size={12}/>{[item.location,item.region].filter(Boolean).join(", ")}</span>}</div>
     <p>{item.summary}</p><div className="dr-listing-meta">{item.skills.slice(0,4).map(x=><span key={x}>{x}</span>)}</div>
     {item.closes_at&&<small className="dr-route-muted">Closes {new Date(item.closes_at).toLocaleDateString("en-NA")}</small>}
     <button className="dr-public-link" onClick={()=>setSelected(item)}>View details & apply <ArrowUpRight size={15}/></button>
    </article>)}</div>}
  </section>
  <section className="dr-news-bridge"><div><span className="dr-kicker">EMPLOYER & NGO PARTNERS</span><h2>Bring opportunities <em>to Namibia's youth.</em></h2><p>Employers, NGOs, schools and training providers can register interest. Dariva verifies partner organisations and reviews every listing before it becomes public.</p></div><a className="dr-button dr-button-primary" href="mailto:dariva.co001@gmail.com?subject=Dariva%20opportunity%20partner%20enquiry">Become a partner <ArrowRight size={15}/></a></section>
 </main>
 {selected&&<div className="dr-public-modal" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}><section className="dr-public-modal-card" role="dialog" aria-modal="true" aria-labelledby="op-title"><button className="dr-public-modal-close" onClick={()=>setSelected(null)} aria-label="Close opportunity"><X/></button><span className="dr-public-tag">{selected.opportunity_type}</span><h2 id="op-title">{selected.title}</h2><p className="dr-route-muted">{organisation(selected)||"Verified Dariva partner"} · {[selected.location,selected.region].filter(Boolean).join(", ")}</p><p>{selected.description}</p><div className="dr-listing-meta">{selected.skills.map(x=><span key={x}>{x}</span>)}</div>{!session?<div className="dr-route-alert">Sign in to submit an application. <a href="/portal">Sign in or create an account</a></div>:<form className="dr-route-form" onSubmit={apply}><label>Short introduction / cover message<textarea rows={4} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Briefly explain your interest and relevant skills."/></label><button className="dr-route-submit" disabled={submitting}>{submitting?"Submitting…":"Submit application"} <ArrowRight size={15}/></button></form>}</section></div>}
 </DarivaPublicShell>;
}
