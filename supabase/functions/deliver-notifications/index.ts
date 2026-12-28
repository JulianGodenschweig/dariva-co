import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const URL=Deno.env.get("SUPABASE_URL")!;
const SERVICE=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND=Deno.env.get("RESEND_API_KEY");
const FROM=Deno.env.get("DARIVA_FROM_EMAIL");
const TO=Deno.env.get("DARIVA_ADMIN_EMAIL")||"dariva.co001@gmail.com";
const PUBLIC=Deno.env.get("DARIVA_PUBLIC_URL")||"https://dariva.co";
function cell(v:unknown){return '"'+String(v??"").replaceAll('"','""')+'"'}
function base64(value:string){const bytes=new TextEncoder().encode(value);let bin="";for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(bin)}
Deno.serve(async req=>{
 if(req.method!=="POST")return new Response("Method not allowed",{status:405});
 const auth=req.headers.get("authorization");
 if(!auth?.startsWith("Bearer "))return Response.json({error:"Sign in as a Dariva administrator."},{status:401});
 const db=createClient(URL,SERVICE,{auth:{persistSession:false}});
 const {data:userResult,error:userError}=await db.auth.getUser(auth.slice(7));
 if(userError||!userResult.user)return Response.json({error:"Your session has expired. Sign in again."},{status:401});
 const {data:roles,error:rolesError}=await db.from("user_roles").select("role").eq("user_id",userResult.user.id);
 if(rolesError||!roles?.some(x=>x.role==="admin"||x.role==="super_admin"))return Response.json({error:"Administrator access is required."},{status:403});
 if(!RESEND||!FROM)return Response.json({error:"Email is not configured. Add RESEND_API_KEY and DARIVA_FROM_EMAIL as Supabase Edge Function secrets. The event queue is retained."},{status:503});
 const {data:queue,error:qError}=await db.from("notification_outbox").select("id,event_type,payload,created_at").eq("status","queued").order("created_at").limit(200);
 if(qError)return Response.json({error:"Could not read the notification queue."},{status:500});
 if(!queue?.length)return Response.json({sent:false,count:0,message:"There are no queued notifications."});
 const rows:string[][]=[["Event","Date","Person / organisation","Email","Phone","Context","Status"]];
 for(const item of queue){
  const id=String(item.payload?.record_id||"");
  let data:any=null;
  if(item.event_type.startsWith("application.")&&id){
   const r=await db.from("applications").select("full_name,email,phone,town,status,created_at").eq("id",id).maybeSingle();data=r.data;
   if(data)rows.push(["Programme application",item.created_at,data.full_name,data.email,data.phone||"",data.town||"",data.status]);
  }else if(item.event_type==="contact.received"&&id){
   const r=await db.from("contact_messages").select("name,email,organisation,topic,status,created_at,message").eq("id",id).maybeSingle();data=r.data;
   if(data){
    let phone="";
    let context=[data.organisation,data.topic].filter(Boolean).join(" · ");
    let label="Website enquiry";
    if(data.topic==="coaching_booking"){
     const fields=Object.fromEntries(String(data.message||"").split(/\r?\n/).map(line=>{const at=line.indexOf(":");return at<0?["",""]:[line.slice(0,at).trim(),line.slice(at+1).trim()]}).filter(pair=>pair[0]));
     phone=fields["Contact phone"]||"";
     label="Coaching booking request";
     context=[fields["Booking reference"],fields["Session type"],fields["Preferred date"],fields["Preferred time"],fields["Preferred format"]].filter(Boolean).join(" · ");
    }
    rows.push([label,item.created_at,data.name,data.email,phone,context,data.status]);
   }
  }else if(item.event_type==="partner.registered"&&id){
   const r=await db.from("partner_organisations").select("name,contact_name,contact_email,contact_phone,organisation_type,status").eq("id",id).maybeSingle();data=r.data;
   if(data)rows.push(["Partner registration",item.created_at,data.name,data.contact_email,data.contact_phone||"",data.organisation_type+" · "+(data.contact_name||""),data.status]);
  }else if((item.event_type==="opportunity.submitted"||item.event_type==="opportunity.status_updated")&&id){
   const r=await db.from("opportunities").select("title,opportunity_type,region,status,organisation_id").eq("id",id).maybeSingle();data=r.data;
   if(data){const org=await db.from("partner_organisations").select("name,contact_email").eq("id",data.organisation_id).maybeSingle();rows.push(["Opportunity listing",item.created_at,data.title,org.data?.contact_email||"", "",(org.data?.name||"")+" · "+data.opportunity_type+" · "+(data.region||""),data.status]);}
  }else if(item.event_type==="opportunity.application"&&id){
   const r=await db.from("opportunity_applications").select("applicant_id,status,opportunity_id").eq("id",id).maybeSingle();data=r.data;
   if(data){const [person,opp]=await Promise.all([db.from("profiles").select("full_name,email,phone,town").eq("id",data.applicant_id).maybeSingle(),db.from("opportunities").select("title").eq("id",data.opportunity_id).maybeSingle()]);rows.push(["Opportunity application",item.created_at,person.data?.full_name||"Applicant",person.data?.email||"",person.data?.phone||"",opp.data?.title||"",data.status]);}
  }else if((item.event_type==="payment.submitted"||item.event_type==="payment.status_updated")&&id){
   const r=await db.from("payments").select("learner_id,amount_nad,payment_reference,status").eq("id",id).maybeSingle();data=r.data;
   if(data){const person=await db.from("profiles").select("full_name,email,phone,town").eq("id",data.learner_id).maybeSingle();rows.push(["Payment "+data.status,item.created_at,person.data?.full_name||"Learner",person.data?.email||"",person.data?.phone||"",String(data.amount_nad)+" NAD · "+(data.payment_reference||""),data.status]);}
  }else if(item.event_type.startsWith("enrolment.")&&id){
   const r=await db.from("enrolments").select("learner_id,cohort_id,status").eq("id",id).maybeSingle();data=r.data;
   if(data){const [person,cohort]=await Promise.all([db.from("profiles").select("full_name,email,phone,town").eq("id",data.learner_id).maybeSingle(),db.from("cohorts").select("name").eq("id",data.cohort_id).maybeSingle()]);rows.push(["Enrolment "+data.status,item.created_at,person.data?.full_name||"Learner",person.data?.email||"",person.data?.phone||"",cohort.data?.name||"",data.status]);}
  }else if(item.event_type==="assessment.submitted"&&id){
   const r=await db.from("assessment_attempts").select("learner_id,assessment_id,auto_score,grading_status").eq("id",id).maybeSingle();data=r.data;
   if(data){const [person,test]=await Promise.all([db.from("profiles").select("full_name,email,phone,town").eq("id",data.learner_id).maybeSingle(),db.from("assessments").select("title").eq("id",data.assessment_id).maybeSingle()]);rows.push(["Assessment submitted",item.created_at,person.data?.full_name||"Learner",person.data?.email||"",person.data?.phone||"",test.data?.title||"Assessment",data.grading_status+" · auto score "+(data.auto_score??"pending")]);}
  }
  if(!data)rows.push([item.event_type,item.created_at,"","","","","record unavailable"]);
 }
 const csv=rows.map(row=>row.map(cell).join(",")).join("\r\n");
 const filename="dariva-activity-"+new Date().toISOString().slice(0,10)+".csv";
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+RESEND,"Content-Type":"application/json"},body:JSON.stringify({
  from:FROM,to:[TO],subject:"Dariva platform activity report — "+(rows.length-1)+" event(s)",
  html:"<p>Hello Sheena,</p><p>Your Dariva platform activity spreadsheet is attached. It summarises programme applications, coaching booking requests, website enquiries, partner and opportunity activity, enrolments and payment updates.</p><p>Private wellbeing notes and application motivation text are not included.</p><p><a href='"+PUBLIC+"/portal'>Open Dariva Administration</a></p><p>Dariva Community Counselling · PURPOSE, PEOPLE, PLANET</p>",
  attachments:[{filename,content:base64(csv)}]
 })});
 const result=await response.json().catch(()=>({}));
 if(!response.ok)return Response.json({error:"Email provider rejected the report: "+(result.message||response.statusText),queued:true},{status:502});
 const ids=queue.map(x=>x.id);
 const {error:updateError}=await db.from("notification_outbox").update({status:"sent",sent_at:new Date().toISOString(),attempts:1,last_error:null}).in("id",ids);
 if(updateError)return Response.json({sent:true,count:rows.length-1,warning:"Email accepted, but queue status could not be updated. Check the outbox before retrying."},{status:202});
 return Response.json({sent:true,count:rows.length-1,filename,email_id:result.id});
});
