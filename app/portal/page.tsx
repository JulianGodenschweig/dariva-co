"use client";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
 Activity, AlertCircle, ArrowDownToLine, ArrowRight, BadgeCheck, BookOpen, Eye, EyeOff,
 BriefcaseBusiness, CalendarDays, Check, ClipboardList, FileSpreadsheet,
 FileText, GraduationCap, LayoutDashboard, LogOut, Mail, Menu, Newspaper,
 Plus, Search, Send, Settings, ShieldCheck, Upload, Users, Wallet, X
} from "lucide-react";
import {
 dbRequest, downloadStorageFile, invokeEdgeFunction, readSession, recoverSessionFromUrl, requestPasswordReset, signIn,
 signOut, signUp, updatePassword, uploadStorageFile, validSession, type DarivaSession
} from "@/lib/supabase-browser";

type RoleRow={user_id:string;role:string};
type Profile={id:string;email:string|null;full_name:string|null;phone?:string|null;town?:string|null};
type Programme={id:string;title:string;fee_nad:number;admin_fee_nad:number;summary:string|null};
type Module={id:string;programme_id:string;title:string;description:string|null;sequence:number};
type Application={id:string;full_name:string;email:string;phone:string|null;town:string|null;status:string;created_at:string;programme_id:string|null};
type Cohort={id:string;programme_id:string;name:string;starts_on:string|null;ends_on:string|null;capacity:number;is_open:boolean};
type Payment={id:string;learner_id:string;enrolment_id:string|null;amount_nad:number;payment_reference:string|null;proof_path:string|null;status:string;created_at:string};
type Enrolment={id:string;learner_id:string;cohort_id:string;status:string;cohorts?:{id:string;name:string;programme_id:string}|null};
type CoachAssignment={cohort_id:string;coach_id:string;assigned_at:string};
type Lesson={id:string;module_id:string;title:string;summary:string|null;resource_path:string|null;resource_type:string|null;sequence:number};
type Progress={id:string;lesson_id:string;completed_at:string|null};
type Assessment={id:string;module_id:string;title:string;instructions:string|null;total_points:number;pass_mark:number;status:string};
type Attempt={id:string;assessment_id:string;learner_id:string;submitted_at:string|null;score:number|null;auto_score:number|null;grading_status:string;created_at:string};
type AssessmentQuestion={id:string;assessment_id:string;prompt:string;question_type:string;options:any;points:number;sequence:number};
type Answer={id:string;attempt_id:string;question_id:string;answer:any;awarded_points:number|null;marker_feedback:string|null};
type NewsPost={id:string;title:string;slug:string;excerpt:string|null;body_markdown:string;category:string;status:string;published_at:string|null};
type Opportunity={id:string;organisation_id:string;title:string;slug:string;opportunity_type:string;summary:string;description:string;location:string|null;region:string|null;status:string;closes_at:string|null};
type Organisation={id:string;name:string;contact_email:string;status:string;owner_user_id:string|null;organisation_type:string};
type Outbox={id:string;event_type:string;subject:string;status:string;created_at:string};
type ContactMessage={id:string;name:string;email:string;organisation:string|null;topic:string;message:string;status:string;created_at:string};
type Audit={id:number;action:string;entity_type:string;entity_id:string|null;created_at:string};
type TabId="overview"|"applications"|"learners"|"learning"|"assessments"|"cohorts"|"payments"|"opportunities"|"news"|"team"|"reports"|"notifications"|"settings";
const tabs:{id:TabId;label:string;icon:any;scope:string[]}[]=[
 {id:"overview",label:"Overview",icon:LayoutDashboard,scope:["all"]},
 {id:"applications",label:"Applications",icon:ClipboardList,scope:["admin"]},
 {id:"learners",label:"Learners",icon:Users,scope:["admin","coach"]},
 {id:"learning",label:"Learning & content",icon:BookOpen,scope:["admin","coach","learner"]},
 {id:"assessments",label:"Assessments & marking",icon:FileText,scope:["admin","coach","learner"]},
 {id:"cohorts",label:"Cohorts",icon:CalendarDays,scope:["admin","coach"]},
 {id:"payments",label:"Payments",icon:Wallet,scope:["admin","learner"]},
 {id:"opportunities",label:"Opportunities",icon:BriefcaseBusiness,scope:["admin","partner","learner"]},
 {id:"news",label:"Newsroom",icon:Newspaper,scope:["admin"]},
 {id:"team",label:"Team & access",icon:ShieldCheck,scope:["super_admin"]},
 {id:"reports",label:"Reports",icon:FileSpreadsheet,scope:["admin"]},
 {id:"notifications",label:"Notifications",icon:Mail,scope:["admin"]},
 {id:"settings",label:"Settings",icon:Settings,scope:["admin"]}
];
const statusOptions=["received","reviewing","accepted","waitlisted","rejected"];
const money=(n:number)=>"N$"+Number(n||0).toLocaleString("en-NA",{maximumFractionDigits:2});
const dateText=(v:string|null)=>v?new Date(v).toLocaleDateString("en-NA",{day:"numeric",month:"short",year:"numeric"}):"—";
const slug=(s:string)=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

export default function PortalApp(){
 const [session,setSession]=useState<DarivaSession|null>(null);
 const [roles,setRoles]=useState<string[]>([]);
 const [profile,setProfile]=useState<Profile|null>(null);
 const [activeTab,setActiveTab]=useState<TabId>("overview");
 const [drawer,setDrawer]=useState(false);
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 const [error,setError]=useState(""),[notice,setNotice]=useState("");
 const [authMode,setAuthMode]=useState<"login"|"signup"|"reset">("login");
 const [passwordResetMode,setPasswordResetMode]=useState(false);
 const [newPassword,setNewPassword]=useState("");
  const [confirmPassword,setConfirmPassword]=useState("");
  const [showPassword,setShowPassword]=useState(false);
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[fullName,setFullName]=useState(""),[resetEmail,setResetEmail]=useState("");
 const [search,setSearch]=useState("");

 const [programmes,setProgrammes]=useState<Programme[]>([]),[modules,setModules]=useState<Module[]>([]);
 const [applications,setApplications]=useState<Application[]>([]),[profiles,setProfiles]=useState<Profile[]>([]);
 const [userRoles,setUserRoles]=useState<RoleRow[]>([]),[cohorts,setCohorts]=useState<Cohort[]>([]);
 const [coachAssignments,setCoachAssignments]=useState<CoachAssignment[]>([]);
 const [payments,setPayments]=useState<Payment[]>([]),[enrolments,setEnrolments]=useState<Enrolment[]>([]);
 const [lessons,setLessons]=useState<Lesson[]>([]),[progress,setProgress]=useState<Progress[]>([]);
 const [attempts,setAttempts]=useState<Attempt[]>([]);
 const [assessmentQuestions,setAssessmentQuestions]=useState<AssessmentQuestion[]>([]);
 const [activeAssessment,setActiveAssessment]=useState<Assessment|null>(null);
 const [answersDraft,setAnswersDraft]=useState<Record<string,string>>({});
 const [manualAttempt,setManualAttempt]=useState<Attempt|null>(null);
 const [manualAnswers,setManualAnswers]=useState<Array<Answer & {question?:AssessmentQuestion}>>([]);
 const [moduleForm,setModuleForm]=useState({programme_id:""});
 const [assessmentForm,setAssessmentForm]=useState({module_id:"",title:"",instructions:"",total_points:"100",pass_mark:"50"});
 const [questionForm,setQuestionForm]=useState({assessment_id:"",prompt:"",question_type:"multiple_choice",options:"",correct_answer:"",points:"1"});
 const [assessments,setAssessments]=useState<Assessment[]>([]),[news,setNews]=useState<NewsPost[]>([]);
 const [opportunities,setOpportunities]=useState<Opportunity[]>([]),[organisations,setOrganisations]=useState<Organisation[]>([]);
 const [outbox,setOutbox]=useState<Outbox[]>([]),[audit,setAudit]=useState<Audit[]>([]);
 const [contacts,setContacts]=useState<ContactMessage[]>([]);
 const [paymentText,setPaymentText]=useState("");

 const [cohortForm,setCohortForm]=useState({programme_id:"",name:"",starts_on:"",ends_on:"",capacity:"15"});
 const [enrolmentForm,setEnrolmentForm]=useState({learner_id:"",cohort_id:""});
 const [coachAssignForm,setCoachAssignForm]=useState({cohort_id:"",coach_id:""});
 const [lessonForm,setLessonForm]=useState({module_id:"",title:"",summary:"",resource_type:"pdf"});
 const [lessonFile,setLessonFile]=useState<File|null>(null);
 const [newsForm,setNewsForm]=useState({title:"",category:"update",excerpt:"",body_markdown:""});
 const [inviteForm,setInviteForm]=useState({email:"",role:"admin"});
 const [organisationForm,setOrganisationForm]=useState({name:"",organisation_type:"employer",contact_name:"",contact_email:"",contact_phone:"",website_url:"",description:""});
 const [opportunityForm,setOpportunityForm]=useState({organisation_id:"",title:"",opportunity_type:"job",summary:"",description:"",location:"",region:"",closes_at:"",skills:""});
 const [paymentForm,setPaymentForm]=useState({enrolment_id:"",amount:"3000",reference:""});
 const [paymentProof,setPaymentProof]=useState<File|null>(null);

 const isSuper=roles.includes("super_admin"),isAdmin=isSuper||roles.includes("admin"),isCoach=roles.includes("coach"),isPartner=roles.includes("partner");
 const isLearner=roles.includes("learner")||(!isAdmin&&!isCoach&&!isPartner);
 const displayName=profile?.full_name||String(session?.user.user_metadata?.full_name||"there");
 const visibleTabs=tabs.filter(t=>t.scope.includes("all")||(isAdmin&&t.scope.includes("admin"))||(isSuper&&t.scope.includes("super_admin"))||(isCoach&&t.scope.includes("coach"))||(isPartner&&t.scope.includes("partner"))||(isLearner&&t.scope.includes("learner")));

 async function loadWorkspace(current:DarivaSession){
  const uid=current.user.id;
  const [roleRows,ownProfile,programmeRows,moduleRows]=await Promise.all([
   dbRequest<RoleRow[]>("user_roles?select=user_id,role&user_id=eq."+uid,current),
   dbRequest<Profile[]>("profiles?select=id,email,full_name,phone,town&id=eq."+uid,current),
   dbRequest<Programme[]>("programmes?select=id,title,fee_nad,admin_fee_nad,summary&is_published=eq.true",current),
   dbRequest<Module[]>("modules?select=id,programme_id,title,description,sequence&is_published=eq.true&order=sequence.asc",current)
  ]);
  const roleNames=roleRows.map(x=>x.role);
  setRoles(roleNames);setProfile(ownProfile[0]||null);setProgrammes(programmeRows);setModules(moduleRows);
  if(programmeRows[0])setCohortForm(x=>({...x,programme_id:x.programme_id||programmeRows[0].id}));
  if(moduleRows[0])setLessonForm(x=>({...x,module_id:x.module_id||moduleRows[0].id}));
  if(roleNames.includes("admin")||roleNames.includes("super_admin")){
   const [apps,people,allRoles,cohortRows,payRows,enrolRows,coachRows,orgs,opps,posts,queue,events,tests,settings,contactRows]=await Promise.all([
    dbRequest<Application[]>("applications?select=id,full_name,email,phone,town,status,created_at,programme_id&order=created_at.desc&limit=500",current),
    dbRequest<Profile[]>("profiles?select=id,email,full_name,phone,town&order=created_at.desc&limit=1000",current),
    dbRequest<RoleRow[]>("user_roles?select=user_id,role",current),
    dbRequest<Cohort[]>("cohorts?select=id,programme_id,name,starts_on,ends_on,capacity,is_open&order=created_at.desc",current),
    dbRequest<Payment[]>("payments?select=id,learner_id,enrolment_id,amount_nad,payment_reference,proof_path,status,created_at&order=created_at.desc&limit=500",current),
    dbRequest<Enrolment[]>("enrolments?select=id,learner_id,cohort_id,status&order=created_at.desc&limit=500",current),
    dbRequest<CoachAssignment[]>("cohort_coaches?select=cohort_id,coach_id,assigned_at&order=assigned_at.desc",current),
    dbRequest<Organisation[]>("partner_organisations?select=id,name,contact_email,status,owner_user_id,organisation_type&order=created_at.desc",current),
    dbRequest<Opportunity[]>("opportunities?select=id,organisation_id,title,slug,opportunity_type,summary,description,location,region,status,closes_at&order=created_at.desc",current),
    dbRequest<NewsPost[]>("news_posts?select=id,title,slug,excerpt,body_markdown,category,status,published_at&order=created_at.desc",current),
    dbRequest<Outbox[]>("notification_outbox?select=id,event_type,subject,status,created_at&order=created_at.desc&limit=100",current),
    dbRequest<Audit[]>("audit_events?select=id,action,entity_type,entity_id,created_at&order=created_at.desc&limit=100",current),
    dbRequest<Assessment[]>("assessments?select=id,module_id,title,instructions,total_points,pass_mark,status&order=created_at.desc",current),
    dbRequest<{value:{instructions?:string}}[]>("site_settings?select=value&key=eq.payment_instructions",current),
     dbRequest<ContactMessage[]>("contact_messages?select=id,name,email,organisation,topic,message,status,created_at&order=created_at.desc&limit=500",current)
   ]);
   setApplications(apps);setProfiles(people);setUserRoles(allRoles);setCohorts(cohortRows);setPayments(payRows);setEnrolments(enrolRows);setCoachAssignments(coachRows);
   setOrganisations(orgs);setOpportunities(opps);setNews(posts);setOutbox(queue);setAudit(events);setAssessments(tests);setContacts(contactRows);
   setPaymentText(settings[0]?.value?.instructions||"");
  }else if(roleNames.includes("coach")){
   const assignments=await dbRequest<CoachAssignment[]>("cohort_coaches?select=cohort_id,coach_id,assigned_at&coach_id=eq."+uid,current);
   setCoachAssignments(assignments);
   const ids=assignments.map(x=>x.cohort_id);
   if(ids.length){
    const [cohortRows,enrolRows]=await Promise.all([
     dbRequest<Cohort[]>("cohorts?select=id,programme_id,name,starts_on,ends_on,capacity,is_open&id=in.("+ids.join(",")+")",current),
     dbRequest<Enrolment[]>("enrolments?select=id,learner_id,cohort_id,status&cohort_id=in.("+ids.join(",")+")",current)
    ]);
    setCohorts(cohortRows);setEnrolments(enrolRows);
    const learnerIds=Array.from(new Set(enrolRows.map(x=>x.learner_id)));
    if(learnerIds.length){
     const personRows=await dbRequest<Profile[]>("profiles?select=id,email,full_name,phone,town&id=in.("+learnerIds.join(",")+")",current);
     setProfiles(personRows);
     const progressRows=await dbRequest<Progress[]>("lesson_progress?select=id,lesson_id,completed_at&learner_id=in.("+learnerIds.join(",")+")",current);
     setProgress(progressRows);
    }
    const moduleIds=moduleRows.map(x=>x.id);
    if(moduleIds.length){
     const [lessonRows,testRows]=await Promise.all([
      dbRequest<Lesson[]>("lessons?select=id,module_id,title,summary,resource_path,resource_type,sequence&module_id=in.("+moduleIds.join(",")+")&is_published=eq.true&order=sequence.asc",current),
      dbRequest<Assessment[]>("assessments?select=id,module_id,title,instructions,total_points,pass_mark,status&status=eq.published",current)
     ]);
     setLessons(lessonRows);setAssessments(testRows);
    }
   }
  }else if(roleNames.includes("partner")){
   const orgs=await dbRequest<Organisation[]>("partner_organisations?select=id,name,contact_email,status,owner_user_id,organisation_type&owner_user_id=eq."+uid,current);
   setOrganisations(orgs);
   if(orgs.length){
    const opps=await dbRequest<Opportunity[]>("opportunities?select=id,organisation_id,title,slug,opportunity_type,summary,description,location,region,status,closes_at&organisation_id=in.("+orgs.map(x=>x.id).join(",")+")",current);
    setOpportunities(opps);
   }
  }else{
   const [enrolRows,payRows]=await Promise.all([
    dbRequest<Enrolment[]>("enrolments?select=id,learner_id,cohort_id,status,cohorts(id,name,programme_id)&learner_id=eq."+uid,current),
    dbRequest<Payment[]>("payments?select=id,learner_id,enrolment_id,amount_nad,payment_reference,proof_path,status,created_at&learner_id=eq."+uid+"&order=created_at.desc",current)
   ]);
   setEnrolments(enrolRows);setPayments(payRows);
   const moduleIds=moduleRows.map(x=>x.id);
   const lessonRows=moduleIds.length?await dbRequest<Lesson[]>("lessons?select=id,module_id,title,summary,resource_path,resource_type,sequence&module_id=in.("+moduleIds.join(",")+")&is_published=eq.true&order=sequence.asc",current):[];
   setLessons(lessonRows);
   const progressRows=await dbRequest<Progress[]>("lesson_progress?select=id,lesson_id,completed_at&learner_id=eq."+uid,current);
   setProgress(progressRows);
   const testRows=await dbRequest<Assessment[]>("assessments?select=id,module_id,title,instructions,total_points,pass_mark,status&status=eq.published",current);
   setAssessments(testRows);
  }
 }
 useEffect(()=>{let mounted=true;(async()=>{try{const recovered=await recoverSessionFromUrl();if(!mounted)return;if(recovered){setSession(recovered);setPasswordResetMode(true);setAuthMode("reset");setLoading(false);return;}const current=await validSession();if(!mounted)return;if(current){setSession(current);await loadWorkspace(current)}setLoading(false)}catch(e){if(mounted){setError(e instanceof Error?e.message:"Could not restore your session.");setLoading(false)}}})();return()=>{mounted=false}},[]);

 async function authSubmit(e:FormEvent){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  try{
   if(authMode==="signup"){
    if(password!==confirmPassword)throw new Error("Your passwords do not match.");
     const created=await signUp(email.trim(),password,fullName.trim());
    if(created.access_token){const current=readSession();setSession(current);if(current)await loadWorkspace(current);setNotice("Your account is ready.")}
    else{setAuthMode("login");setNotice("Account created. Verify your email, then sign in.")}
   }else{
    const current=await signIn(email.trim(),password);setSession(current);await loadWorkspace(current);setNotice("Signed in successfully.");
   }
  }catch(e){setError(e instanceof Error?e.message:"Authentication failed.")}finally{setBusy(false)}
 }
 async function resetSubmit(e:FormEvent){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  try{await requestPasswordReset(resetEmail.trim());setNotice("Password reset instructions have been sent if an account exists.");setAuthMode("login")}
  catch(e){setError(e instanceof Error?e.message:"Password reset could not be requested.")}finally{setBusy(false)}
 }
 async function logout(){await signOut();setSession(null);setRoles([]);setProfile(null);setActiveTab("overview");setNotice("You have signed out.")}
 async function reload(){if(session)await loadWorkspace(session)}
 async function insertRow(path:string,body:unknown,message:string,headers:Record<string,string>={}){
  if(!session)return;setBusy(true);setError("");setNotice("");
  try{await dbRequest(path,session,{method:"POST",headers:{Prefer:"return=minimal",...headers},body:JSON.stringify(body)});await reload();setNotice(message)}
  catch(e){setError(e instanceof Error?e.message:"The item could not be saved.")}finally{setBusy(false)}
 }
 async function updateRow(path:string,body:unknown,message:string){
  if(!session)return;setBusy(true);setError("");setNotice("");
  try{await dbRequest(path,session,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify(body)});await reload();setNotice(message)}
  catch(e){setError(e instanceof Error?e.message:"The update could not be saved.")}finally{setBusy(false)}
 }
 async function assignCoach(e:FormEvent){
  e.preventDefault();await insertRow("cohort_coaches",{cohort_id:coachAssignForm.cohort_id,coach_id:coachAssignForm.coach_id},"Coach assigned to cohort.");setCoachAssignForm({cohort_id:"",coach_id:""});
 }
 async function removeCoachAssignment(cohortId:string,coachId:string){
  if(!session)return;setBusy(true);setError("");
  try{await dbRequest("cohort_coaches?cohort_id=eq."+cohortId+"&coach_id=eq."+coachId,session,{method:"DELETE",headers:{Prefer:"return=minimal"}});await reload();setNotice("Coach assignment removed.");}
  catch(e){setError(e instanceof Error?e.message:"Coach assignment could not be removed.")}finally{setBusy(false)}
 }
 async function createCohort(e:FormEvent){
  e.preventDefault();await insertRow("cohorts",{programme_id:cohortForm.programme_id,name:cohortForm.name.trim(),starts_on:cohortForm.starts_on||null,ends_on:cohortForm.ends_on||null,capacity:Number(cohortForm.capacity),is_open:true},"Cohort created.");
 }
 async function uploadLesson(e:FormEvent){
  e.preventDefault();if(!session||!lessonFile){setError("Choose the approved course file first.");return}
  setBusy(true);setError("");setNotice("");
  try{
   const safe=lessonFile.name.replace(/[^a-zA-Z0-9._-]/g,"-"),path=lessonForm.module_id+"/"+Date.now()+"-"+safe;
   await uploadStorageFile("course-materials",path,lessonFile,session);
   await dbRequest("lessons",session,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({module_id:lessonForm.module_id,title:lessonForm.title.trim(),summary:lessonForm.summary.trim()||null,resource_path:path,resource_type:lessonForm.resource_type,sequence:1,is_published:true})});
   setLessonFile(null);setLessonForm(x=>({...x,title:"",summary:""}));await reload();setNotice("Lesson and private course resource uploaded.");
  }catch(e){setError(e instanceof Error?e.message:"The course resource upload failed.")}finally{setBusy(false)}
 }
 async function createNews(e:FormEvent){
  e.preventDefault();const title=newsForm.title.trim(),safe=slug(title);
  if(!safe){setError("Enter a valid title.");return}
  await insertRow("news_posts",{title,slug:safe+"-"+Date.now().toString().slice(-4),excerpt:newsForm.excerpt.trim()||null,body_markdown:newsForm.body_markdown.trim(),category:newsForm.category,status:"draft"},"News draft created.");
  setNewsForm({title:"",category:"update",excerpt:"",body_markdown:""});
 }
 async function inviteMember(e:FormEvent){
  e.preventDefault();if(!session)return;setBusy(true);setError("");setNotice("");
  try{
   const result=await invokeEdgeFunction<{invited:boolean;email:string;role:string;email_sent?:boolean;error?:string}>("invite-team-member",session,inviteForm);
   setNotice(result.email_sent===false?result.error||"Invitation recorded.": "Team access granted or invited for "+result.email+".");
   setInviteForm({email:"",role:"admin"});await reload();
  }catch(e){setError(e instanceof Error?e.message:"The invitation could not be sent.")}finally{setBusy(false)}
 }
 async function sendDigest(){
  if(!session)return;setBusy(true);setError("");setNotice("");
  try{const result=await invokeEdgeFunction<{sent:boolean;count:number;message?:string}>("deliver-notifications",session,{});
   setNotice(result.sent?"Activity spreadsheet emailed to the Dariva administrator with "+result.count+" item(s).":result.message||"No queued notifications.");
   await reload();
  }catch(e){setError(e instanceof Error?e.message:"Email delivery is not configured or the report could not be sent.")}finally{setBusy(false)}
 }
 async function changeApp(a:Application,status:string){await updateRow("applications?id=eq."+a.id,{status,reviewed_by:session?.user.id,reviewed_at:new Date().toISOString()},"Application updated.")}
 async function changePayment(p:Payment,status:string){await updateRow("payments?id=eq."+p.id,{status,verified_by:session?.user.id,verified_at:status==="verified"?new Date().toISOString():null},"Payment status updated. Verified linked payments activate the enrolment.")}
 async function changeOpportunity(o:Opportunity,status:string){await updateRow("opportunities?id=eq."+o.id,{status,reviewed_by:session?.user.id,reviewed_at:new Date().toISOString()},"Opportunity listing updated.")}
 async function verifyOrganisation(o:Organisation){await updateRow("partner_organisations?id=eq."+o.id,{status:"approved",verified_by:session?.user.id,verified_at:new Date().toISOString()},"Partner organisation verified.")}
 function roleNames(uid:string){return userRoles.filter(x=>x.user_id===uid).map(x=>x.role).join(", ")||"learner"}
 function profileName(uid:string){const p=profiles.find(x=>x.id===uid);return p?.full_name||p?.email||uid.slice(0,8)}
 function exportCSV(){
  const csv=[["Name","Email","Phone","Town","Programme","Status","Received"],...applications.map(a=>[a.full_name,a.email,a.phone||"",a.town||"",programmes.find(p=>p.id===a.programme_id)?.title||"",a.status,a.created_at])].map(row=>row.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="dariva-applications-"+new Date().getFullYear()+".csv";a.click();URL.revokeObjectURL(url);
 }
 async function submitPayment(e:FormEvent){
  e.preventDefault();if(!session||!paymentProof){setError("Choose a proof-of-payment file.");return}
  setBusy(true);setError("");setNotice("");
  try{
   const safe=paymentProof.name.replace(/[^a-zA-Z0-9._-]/g,"-"),path=session.user.id+"/"+Date.now()+"-"+safe;
   await uploadStorageFile("payment-proofs",path,paymentProof,session);
   await dbRequest("payments",session,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({learner_id:session.user.id,enrolment_id:paymentForm.enrolment_id||null,amount_nad:Number(paymentForm.amount),payment_reference:paymentForm.reference.trim()||null,proof_path:path,status:"pending"})});
   setPaymentProof(null);await reload();setNotice("Payment proof submitted for manual verification.");
  }catch(e){setError(e instanceof Error?e.message:"Payment proof could not be saved.")}finally{setBusy(false)}
 }
 async function downloadResource(path:string){
  if(!session)return;setBusy(true);setError("");
  try{const blob=await downloadStorageFile("course-materials",path,session);const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=path.split("/").pop()||"dariva-resource";a.click();URL.revokeObjectURL(url);}
  catch(e){setError(e instanceof Error?e.message:"Could not download this resource.")}finally{setBusy(false)}
 }
 async function markComplete(lesson:Lesson){
  if(!session)return;setBusy(true);setError("");
  try{await dbRequest("lesson_progress?on_conflict=learner_id,lesson_id",session,{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({learner_id:session.user.id,lesson_id:lesson.id,completed_at:new Date().toISOString(),last_opened_at:new Date().toISOString()})});await reload();setNotice("Lesson completion saved.")}
  catch(e){setError(e instanceof Error?e.message:"Progress could not be saved.")}finally{setBusy(false)}
 }
 async function createAssessment(e:FormEvent){
  e.preventDefault();if(!session)return;setBusy(true);setError("");setNotice("");
  try{
   const rows=await dbRequest<Array<{id:string}>>("assessments?select=id",session,{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({module_id:assessmentForm.module_id,title:assessmentForm.title.trim(),instructions:assessmentForm.instructions.trim()||null,total_points:Number(assessmentForm.total_points),pass_mark:Number(assessmentForm.pass_mark),status:"draft"})});
   if(!rows[0]?.id)throw new Error("Assessment draft was not created.");
   setQuestionForm(x=>({...x,assessment_id:rows[0].id}));setAssessmentForm(x=>({...x,title:"",instructions:""}));await reload();setNotice("Assessment draft created. Add questions and the private answer key before publishing.");
  }catch(e){setError(e instanceof Error?e.message:"Assessment could not be created.")}finally{setBusy(false)}
 }
 async function addAssessmentQuestion(e:FormEvent){
  e.preventDefault();if(!session||!questionForm.assessment_id)return;setBusy(true);setError("");setNotice("");
  try{
   const existing=await dbRequest<AssessmentQuestion[]>("assessment_questions?select=id,sequence&assessment_id=eq."+questionForm.assessment_id,session);
   const options=questionForm.question_type==="multiple_choice"?questionForm.options.split("|").map(x=>x.trim()).filter(Boolean):questionForm.question_type==="true_false"?["True","False"]:null;
   const rows=await dbRequest<Array<{id:string}>>("assessment_questions?select=id",session,{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({assessment_id:questionForm.assessment_id,prompt:questionForm.prompt.trim(),question_type:questionForm.question_type,options,points:Number(questionForm.points),sequence:existing.length+1})});
   if(!rows[0]?.id)throw new Error("Question could not be created.");
   if(questionForm.correct_answer.trim()&&(questionForm.question_type==="multiple_choice"||questionForm.question_type==="true_false")){
    await dbRequest("assessment_question_keys",session,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({question_id:rows[0].id,correct_answer:questionForm.correct_answer.trim()})});
   }
   setQuestionForm(x=>({...x,prompt:"",options:"",correct_answer:""}));await reload();setNotice("Question saved. The answer key remains private to administrators.");
  }catch(e){setError(e instanceof Error?e.message:"Question could not be saved.")}finally{setBusy(false)}
 }
 async function publishAssessment(test:Assessment){
  await updateRow("assessments?id=eq."+test.id,{status:test.status==="published"?"draft":"published"},"Assessment publication status updated.");
 }
 async function startAssessment(test:Assessment){
  if(!session)return;setBusy(true);setError("");
  try{
   const rows=await dbRequest<AssessmentQuestion[]>("assessment_questions?select=id,assessment_id,prompt,question_type,options,points,sequence&assessment_id=eq."+test.id+"&order=sequence.asc",session);
   if(!rows.length)throw new Error("This assessment has no published questions yet.");
   setAssessmentQuestions(rows);setAnswersDraft({});setActiveAssessment(test);
  }catch(e){setError(e instanceof Error?e.message:"Assessment could not be opened.")}finally{setBusy(false)}
 }
 async function submitAssessment(e:FormEvent){
  e.preventDefault();if(!session||!activeAssessment)return;setBusy(true);setError("");setNotice("");
  try{
   const rows=await dbRequest<Array<{id:string}>>("assessment_attempts?select=id",session,{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({assessment_id:activeAssessment.id,learner_id:session.user.id})});
   const attemptId=rows[0]?.id;if(!attemptId)throw new Error("Could not create the assessment attempt.");
   await dbRequest("assessment_answers",session,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify(assessmentQuestions.map(q=>({attempt_id:attemptId,question_id:q.id,answer:answersDraft[q.id]||""})))});
   await dbRequest("assessment_attempts?id=eq."+attemptId,session,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({submitted_at:new Date().toISOString()})});
   let resultText="Assessment submitted. The facilitator will review any written responses.";
   try{
    const grade=await invokeEdgeFunction<{graded:boolean;auto_score:number;manual_questions:number;status:string}>("grade-assessment-attempt",session,{attempt_id:attemptId});
    resultText=grade.status==="graded"?"Assessment submitted and automatically marked. Score: "+grade.auto_score+".":"Assessment submitted. Objective score: "+grade.auto_score+". "+grade.manual_questions+" written response(s) await facilitator marking.";
   }catch{
    resultText="Assessment submitted successfully. Automatic marking is temporarily unavailable, so Dariva's facilitator will review it.";
   }
   setNotice(resultText);setActiveAssessment(null);setAssessmentQuestions([]);setAnswersDraft({});await reload();
  }catch(e){setError(e instanceof Error?e.message:"Assessment submission failed. Contact Dariva if the attempt appears locked.")}finally{setBusy(false)}
 }
 async function openManualMarking(attempt:Attempt){
  if(!session)return;setBusy(true);setError("");
  try{
   const [answers,questions]=await Promise.all([
    dbRequest<Answer[]>("assessment_answers?select=id,attempt_id,question_id,answer,awarded_points,marker_feedback&attempt_id=eq."+attempt.id,session),
    dbRequest<AssessmentQuestion[]>("assessment_questions?select=id,assessment_id,prompt,question_type,options,points,sequence&assessment_id=eq."+attempt.assessment_id,session)
   ]);
   setManualAnswers(answers.map(a=>({...a,question:questions.find(q=>q.id===a.question_id)})));setManualAttempt(attempt);
  }catch(e){setError(e instanceof Error?e.message:"Attempt responses could not be loaded.")}finally{setBusy(false)}
 }
 async function saveManualMarking(e:FormEvent){
  e.preventDefault();if(!session||!manualAttempt)return;setBusy(true);setError("");setNotice("");
  try{
   for(const answer of manualAnswers){await dbRequest("assessment_answers?id=eq."+answer.id,session,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({awarded_points:Number(answer.awarded_points||0),marker_feedback:answer.marker_feedback||null})})}
   const finalScore=manualAnswers.reduce((sum,a)=>sum+Number(a.awarded_points||0),0);
   await dbRequest("assessment_attempts?id=eq."+manualAttempt.id,session,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({score:finalScore,grading_status:"graded",graded_by:session.user.id,graded_at:new Date().toISOString(),feedback:"Marked by an authorised Dariva facilitator."})});
   setManualAttempt(null);setManualAnswers([]);await reload();setNotice("Assessment marked and final result saved.");
  }catch(e){setError(e instanceof Error?e.message:"Manual marking could not be saved.")}finally{setBusy(false)}
 }
 async function addOrganisation(e:FormEvent){
  e.preventDefault();await insertRow("partner_organisations",{...organisationForm,owner_user_id:session?.user.id,status:"pending",registration_number:null,contact_phone:organisationForm.contact_phone||null,website_url:organisationForm.website_url||null,description:organisationForm.description||null},"Partner organisation submitted for review.");
  setOrganisationForm({name:"",organisation_type:"employer",contact_name:"",contact_email:"",contact_phone:"",website_url:"",description:""});
 }
 async function addOpportunity(e:FormEvent){
  e.preventDefault();const slugValue=slug(opportunityForm.title)+"-"+Date.now().toString().slice(-5);
  await insertRow("opportunities",{organisation_id:opportunityForm.organisation_id,title:opportunityForm.title.trim(),slug:slugValue,opportunity_type:opportunityForm.opportunity_type,summary:opportunityForm.summary.trim(),description:opportunityForm.description.trim(),location:opportunityForm.location||null,region:opportunityForm.region||null,closes_at:opportunityForm.closes_at||null,skills:opportunityForm.skills.split(",").map(s=>s.trim()).filter(Boolean),created_by:session?.user.id,status:"pending_review"},"Opportunity submitted for Dariva review.");
 }
 async function saveSettings(e:FormEvent){
  e.preventDefault();if(!session)return;setBusy(true);setError("");setNotice("");
  try{
   await dbRequest("site_settings?on_conflict=key",session,{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({key:"payment_instructions",value:{instructions:paymentText},is_public:false,updated_by:session.user.id})});
   await reload();setNotice("Payment instructions saved privately. Publish only after verifying the details.");
  }catch(e){setError(e instanceof Error?e.message:"Settings could not be saved.")}finally{setBusy(false)}
 }

 const pendingApps=applications.filter(a=>a.status==="received"||a.status==="reviewing").length;
 const pendingPayments=payments.filter(p=>p.status==="pending").length;
 const activeLearners=new Set(enrolments.filter(e=>e.status==="active").map(e=>e.learner_id)).size;
 const filteredApps=useMemo(()=>applications.filter(a=>[a.full_name,a.email,a.town,a.status].join(" ").toLowerCase().includes(search.toLowerCase())),[applications,search]);
 const activeTabLabel=tabs.find(t=>t.id===activeTab)?.label||"Overview";
 const roleText=isSuper?"Super administrator":isAdmin?"Administrator":isCoach?"Coach":isPartner?"Partner":"Learner";

 if(loading)return <main className="dp-loading"><div className="dp-spinner"/><span>Opening the Dariva workspace…</span></main>;

 if(passwordResetMode&&session)return <main className="dp-auth-page"><header className="dp-auth-head"><a href="/"><img src="/dariva-logo.svg" alt="Dariva.co"/></a></header><section className="dp-auth-layout"><div className="dp-auth-story"><div className="dp-auth-water"/><span className="dp-kicker">ACCOUNT SECURITY</span><h1>Secure your <em>Dariva account.</em></h1><p>Choose a new password to complete your recovery.</p></div><div className="dp-auth-card"><div className="dp-auth-brand"><img src="/dariva-logo.svg" alt="Dariva.co"/><span>PURPOSE · PEOPLE · PLANET</span></div><span className="dp-kicker">PASSWORD RESET</span><h2>Choose a new password.</h2>{error&&<div className="dp-alert error">{error}</div>}<form className="dp-form" onSubmit={async e=>{e.preventDefault();setBusy(true);setError("");try{if(newPassword!==confirmPassword)throw new Error("Your passwords do not match.");await updatePassword(newPassword);setPasswordResetMode(false);setNewPassword("");setConfirmPassword("");setShowPassword(false);setNotice("Password updated. You are now signed in.");await loadWorkspace(session)}catch(err){setError(err instanceof Error?err.message:"Password could not be updated.")}finally{setBusy(false)}}}><label>New password<div className="dp-password-field"><input required type={showPassword?"text":"password"} autoComplete="new-password" minLength={8} value={newPassword} onChange={e=>setNewPassword(e.target.value)}/><button type="button" className="dp-password-toggle" aria-label={showPassword?"Hide password":"Show password"} aria-pressed={showPassword} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label><label>Confirm new password<input required type={showPassword?"text":"password"} autoComplete="new-password" minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label><button className="dp-primary" disabled={busy}>Update password</button></form></div></section><footer className="dp-auth-footer">© {new Date().getFullYear()} Dariva Community Counselling · Namibia</footer></main>;

 if(!session)return <main className="dp-auth-page">
  <header className="dp-auth-head"><a href="/"><img src="/dariva-logo.svg" alt="Dariva.co"/></a><a href="/">Back to website <ArrowRight size={15}/></a></header>
  <section className="dp-auth-layout"><div className="dp-auth-story"><div className="dp-auth-water"/><span className="dp-kicker">DARIVA DIGITAL PLATFORM</span><h1>Where people grow, <em>communities move forward.</em></h1><p>A connected space for learning, community coaching, opportunities and accountable programme delivery.</p><div className="dp-auth-points"><span><BookOpen size={17}/> Learn at your pace</span><span><ShieldCheck size={17}/> Protected account access</span><span><BriefcaseBusiness size={17}/> Discover opportunities</span></div></div>
   <div className="dp-auth-card"><div className="dp-auth-brand"><img src="/dariva-logo.svg" alt="Dariva.co"/><span>PURPOSE · PEOPLE · PLANET</span></div>
    {authMode==="reset"?<><span className="dp-kicker">ACCOUNT RECOVERY</span><h2>Reset your password.</h2><p>Enter your account email address.</p>{error&&<div className="dp-alert error" role="alert" aria-live="polite"><AlertCircle size={15}/>{error}</div>}{notice&&<div className="dp-alert" role="status" aria-live="polite">{notice}</div>}<form className="dp-form" onSubmit={async e=>{e.preventDefault();setBusy(true);setError("");setNotice("");try{await requestPasswordReset(resetEmail.trim());setNotice("Password reset instructions have been sent if this account exists.");setAuthMode("login")}catch(e){setError(e instanceof Error?e.message:"Reset request failed.")}finally{setBusy(false)}}}><label>Email address<input required type="email" value={resetEmail} onChange={e=>setResetEmail(e.target.value)}/></label><button className="dp-primary" disabled={busy}>Send reset instructions</button></form><button className="dp-text" onClick={()=>setAuthMode("login")}>Back to sign in</button></>
    :<><span className="dp-kicker">{authMode==="login"?"MEMBER ACCESS":"JOIN DARIVA"}</span><h2>{authMode==="login"?"Welcome back.":"Create your learner account."}</h2><p>{authMode==="login"?"Sign in to continue to your Dariva workspace.":"New accounts begin with learner access. Staff permissions are granted separately by Dariva."}</p><div className="dp-auth-tabs"><button type="button" className={authMode==="login"?"active":""} onClick={()=>{setAuthMode("login");setError("");setShowPassword(false);setConfirmPassword("");}}>Sign in</button><button type="button" className={authMode==="signup"?"active":""} onClick={()=>{setAuthMode("signup");setError("");setShowPassword(false);setConfirmPassword("");}}>Create account</button></div>
     {error&&<div className="dp-alert error" role="alert" aria-live="polite"><AlertCircle size={15}/>{error}</div>}{notice&&<div className="dp-alert" role="status" aria-live="polite">{notice}</div>}
     <form className="dp-form" onSubmit={authSubmit}>{authMode==="signup"&&<label>Full name<input required autoComplete="name" value={fullName} onChange={e=>setFullName(e.target.value)}/></label>}<label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<div className="dp-password-field"><input required type={showPassword?"text":"password"} autoComplete={authMode==="login"?"current-password":"new-password"} minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" className="dp-password-toggle" aria-label={showPassword?"Hide password":"Show password"} aria-pressed={showPassword} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>{authMode==="signup"&&<label>Confirm password<input required type={showPassword?"text":"password"} autoComplete="new-password" minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label>}<button className="dp-primary" disabled={busy}>{busy?"Please wait…":authMode==="login"?"Sign in securely":"Create learner account"}</button></form>
     {authMode==="login"&&<button className="dp-text" onClick={()=>{setAuthMode("reset");setResetEmail(email);setError("");}}>Forgot password?</button>}</>}
    <small>Never share your password or verification code. Dariva staff will never ask for your login credentials.</small>
   </div></section><footer className="dp-auth-footer">© {new Date().getFullYear()} Dariva Community Counselling · Namibia · <a href="mailto:dariva.co001@gmail.com">Contact support</a></footer>
 </main>;

 return <main className="dp-app">
  <aside className={"dp-sidebar "+(drawer?"show":"")}><a className="dp-brand" href="/"><img src="/dariva-logo.svg" alt="Dariva.co"/><small>LEARNING & OPPORTUNITY HUB</small></a>
   <div className="dp-user"><span>{displayName.slice(0,1).toUpperCase()}</span><div><b>{displayName}</b><small>{roleText}</small></div></div>
   <span className="dp-nav-label">WORKSPACE</span><nav>{visibleTabs.map(item=>{const Icon=item.icon;return <button key={item.id} className={activeTab===item.id?"active":""} onClick={()=>{setActiveTab(item.id);setDrawer(false);setError("");}}><Icon size={17}/><span>{item.label}</span>{item.id==="applications"&&pendingApps>0&&<i>{pendingApps}</i>}</button>})}</nav>
   <div className="dp-sidebar-bottom"><a href="/">View public website <ArrowRight size={14}/></a><button onClick={logout}><LogOut size={15}/> Sign out</button><small>SECURE DARIVA PLATFORM · {new Date().getFullYear()}</small></div>
  </aside>
  {drawer&&<button className="dp-scrim" onClick={()=>setDrawer(false)} aria-label="Close navigation"/>}
  <section className="dp-main"><header className="dp-topbar"><button className="dp-menu" onClick={()=>setDrawer(!drawer)} aria-label="Toggle navigation"><Menu/></button><div><span className="dp-kicker">DARIVA DIGITAL PLATFORM</span><b>{activeTabLabel}</b></div><div className="dp-top-right"><span><ShieldCheck size={14}/> Secure session</span><button onClick={()=>setActiveTab("settings")}>{displayName.slice(0,1).toUpperCase()}</button></div></header>
   <div className="dp-content">
    {error&&<div className="dp-alert error" role="alert"><AlertCircle size={15}/>{error}<button onClick={()=>setError("")}>Dismiss</button></div>}{notice&&<div className="dp-alert" role="status"><Check size={15}/>{notice}<button onClick={()=>setNotice("")}>Dismiss</button></div>}
    {activeTab==="overview"&&<section className="dp-view"><div className="dp-welcome"><div><span className="dp-kicker">YOUR DARIVA WORKSPACE</span><h1>Welcome, {displayName.split(" ")[0]}.</h1><p>{isAdmin?"Here is the current operating picture for Dariva.":isCoach?"Your assigned cohorts and learner support at a glance.":isPartner?"Manage your organisation and opportunity listings.":"Your learning, progress and next steps in one place."}</p></div><span className="dp-today">{new Date().toLocaleDateString("en-NA",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</span></div>
     <div className="dp-stats">{isAdmin?<><article><span>APPLICATIONS</span><b>{applications.length}</b><small>{pendingApps} awaiting review</small></article><article><span>ACTIVE LEARNERS</span><b>{activeLearners}</b><small>Activated enrolments</small></article><article><span>PAYMENTS TO VERIFY</span><b>{pendingPayments}</b><small>Awaiting manual review</small></article><article><span>PUBLISHED OPPORTUNITIES</span><b>{opportunities.filter(o=>o.status==="published").length}</b><small>{opportunities.filter(o=>o.status==="pending_review").length} awaiting approval</small></article></>:<><article><span>MY ENROLMENTS</span><b>{enrolments.length}</b><small>{enrolments.filter(e=>e.status==="active").length} active</small></article><article><span>AVAILABLE LESSONS</span><b>{lessons.length}</b><small>Published learning resources</small></article><article><span>LESSONS COMPLETED</span><b>{progress.filter(p=>p.completed_at).length}</b><small>Progress tracked</small></article><article><span>PAYMENT STATUS</span><b>{payments.some(p=>p.status==="pending")?"Pending":payments.some(p=>p.status==="verified")?"Verified":"—"}</b><small>Dariva confirms access</small></article></>}</div>
     <div className="dp-overview-grid"><section className="dp-panel"><div className="dp-panel-head"><div><span className="dp-kicker">{isAdmin?"OPERATIONS":"YOUR NEXT STEP"}</span><h2>{isAdmin?"Needs attention":"Your pathway"}</h2></div><button className="dp-link" onClick={()=>setActiveTab(isAdmin?"applications":"learning")}>Open <ArrowRight size={14}/></button></div>
      {isAdmin?<div className="dp-actions"><button onClick={()=>setActiveTab("applications")}><ClipboardList/><span><b>Review applications</b><small>{pendingApps} awaiting a decision</small></span><ArrowRight/></button><button onClick={()=>setActiveTab("payments")}><Wallet/><span><b>Verify payments</b><small>{pendingPayments} pending receipt(s)</small></span><ArrowRight/></button><button onClick={()=>setActiveTab("opportunities")}><BriefcaseBusiness/><span><b>Review opportunities</b><small>{opportunities.filter(o=>o.status==="pending_review").length} awaiting approval</small></span><ArrowRight/></button></div>:<div className="dp-actions"><button onClick={()=>setActiveTab("learning")}><BookOpen/><span><b>Continue learning</b><small>Open lessons and resources</small></span><ArrowRight/></button><button onClick={()=>setActiveTab("payments")}><Wallet/><span><b>Payment status</b><small>Submit proof for verification</small></span><ArrowRight/></button><button onClick={()=>setActiveTab("opportunities")}><BriefcaseBusiness/><span><b>Explore opportunities</b><small>Work, experience and mentorship</small></span><ArrowRight/></button></div>}
     </section><section className="dp-brand-card"><span className="dp-kicker">PURPOSE · PEOPLE · PLANET</span><h2>Progress people can see, support and measure.</h2><p>One connected journey for learning, community coaching and practical opportunity.</p><a href="/opportunities">Explore the opportunity network <ArrowRight size={14}/></a></section></div>
     {isAdmin&&<section className="dp-panel"><div className="dp-panel-head"><div><span className="dp-kicker">LATEST INTAKE</span><h2>Recent applications</h2></div><button className="dp-link" onClick={()=>setActiveTab("applications")}>All applications <ArrowRight size={14}/></button></div><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Applicant</th><th>Town</th><th>Received</th><th>Status</th></tr></thead><tbody>{applications.slice(0,6).map(a=><tr key={a.id}><td><b>{a.full_name}</b><small>{a.email}</small></td><td>{a.town||"—"}</td><td>{dateText(a.created_at)}</td><td><span className={"dp-status "+a.status}>{a.status}</span></td></tr>)}{!applications.length&&<tr><td colSpan={4}>No applications received yet.</td></tr>}</tbody></table></div></section>}
    </section>}

    {activeTab==="applications"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">LEARNER INTAKE</span><h1>Applications</h1><p>Review applicants, decide on next steps and keep a clear decision record.</p></div><button className="dp-secondary" onClick={exportCSV}><FileSpreadsheet size={15}/> Export CSV</button></div><section className="dp-panel"><div className="dp-tools"><label><Search size={15}/><input placeholder="Search name, email, town or status…" value={search} onChange={e=>setSearch(e.target.value)}/></label><span>{filteredApps.length} record(s)</span></div><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Applicant</th><th>Contact</th><th>Town</th><th>Received</th><th>Status</th><th>Decision</th></tr></thead><tbody>{filteredApps.map(a=><tr key={a.id}><td><b>{a.full_name}</b><small>{programmes.find(p=>p.id===a.programme_id)?.title||"Programme enquiry"}</small></td><td>{a.email}<small>{a.phone||"No phone supplied"}</small></td><td>{a.town||"—"}</td><td>{dateText(a.created_at)}</td><td><span className={"dp-status "+a.status}>{a.status}</span></td><td><select disabled={busy} value={a.status} onChange={e=>changeApp(a,e.target.value)}>{statusOptions.map(s=><option key={s}>{s}</option>)}</select></td></tr>)}{!filteredApps.length&&<tr><td colSpan={6}>No records match this search.</td></tr>}</tbody></table></div></section></section>}

    {activeTab==="learners"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">{isCoach?"COACH WORKSPACE":"LEARNER RECORDS"}</span><h1>{isCoach?"Assigned cohorts":"Learners & enrolments"}</h1><p>{isCoach?"Access is limited to cohorts assigned by Dariva.":"View learner account details and current enrolment status."}</p></div></div><section className="dp-panel"><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Learner</th><th>Email</th><th>Roles</th><th>Enrolment status</th></tr></thead><tbody>{profiles.map(p=><tr key={p.id}><td><b>{p.full_name||"Learner"}</b><small>{p.town||"Town not supplied"}</small></td><td>{p.email||"—"}</td><td>{userRoles.filter(x=>x.user_id===p.id).map(x=>x.role).join(", ")||"learner"}</td><td>{enrolments.filter(e=>e.learner_id===p.id).map(e=>e.status).join(", ")||"Not enrolled"}</td></tr>)}{!profiles.length&&<tr><td colSpan={4}>No learner profiles are available to this account.</td></tr>}</tbody></table></div></section></section>}

    {activeTab==="learning"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">LEARNING MANAGEMENT</span><h1>Learning & course content</h1><p>Published learning resources are visible to learners with an active enrolment in the relevant programme.</p></div></div>
     {isAdmin&&<div className="dp-two-panel"><section className="dp-panel"><h2>Create a module</h2><form className="dp-form" onSubmit={e=>{e.preventDefault();insertRow("modules",{programme_id:moduleForm.programme_id,title:lessonForm.title.trim(),description:null,sequence:modules.filter(m=>m.programme_id===moduleForm.programme_id).length+1,is_published:false},"Draft module created.");}}><label>Programme<select value={moduleForm.programme_id} onChange={e=>setModuleForm({...moduleForm,programme_id:e.target.value})}>{programmes.map(p=><option value={p.id} key={p.id}>{p.title}</option>)}</select></label><label>Choose module name from source plan<input required value={lessonForm.title} onChange={e=>setLessonForm({...lessonForm,title:e.target.value})}/></label><button className="dp-primary" disabled={busy}><Plus size={15}/> Add module draft</button></form></section>
      <section className="dp-panel"><h2>Upload a lesson resource</h2><form className="dp-form" onSubmit={uploadLesson}><label>Module<select value={lessonForm.module_id} onChange={e=>setLessonForm({...lessonForm,module_id:e.target.value})}>{modules.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label><label>Lesson / presentation title<input required value={lessonForm.title} onChange={e=>setLessonForm({...lessonForm,title:e.target.value})}/></label><label>Summary<input value={lessonForm.summary} onChange={e=>setLessonForm({...lessonForm,summary:e.target.value})}/></label><label>Resource type<select value={lessonForm.resource_type} onChange={e=>setLessonForm({...lessonForm,resource_type:e.target.value})}><option value="pdf">PDF</option><option value="slide">PowerPoint / slides</option><option value="video">Video</option><option value="document">Document</option></select></label><label>File<input type="file" required accept=".pdf,.ppt,.pptx,.doc,.docx,.mp4,.webm" onChange={e=>setLessonFile(e.target.files?.[0]||null)}/></label><button className="dp-primary" disabled={busy||!lessonFile}><Upload size={15}/> Upload securely</button></form></section></div>}
     <section className="dp-panel"><div className="dp-panel-head"><div><span className="dp-kicker">THREE-MONTH PATHWAY</span><h2>Modules and lessons</h2></div><span>{modules.length} module(s)</span></div><div className="dp-module-grid">{modules.map(m=><article className="dp-module-card" key={m.id}><span>MODULE {String(m.sequence).padStart(2,"0")}</span><h3>{m.title}</h3><p>{m.description}</p><small>{lessons.filter(l=>l.module_id===m.id).length} lesson(s) available in this account view</small></article>)}</div><div className="dp-lesson-list">{lessons.map(l=>{const done=progress.some(p=>p.lesson_id===l.id&&p.completed_at);return <div key={l.id}><span className="dp-lesson-index">{String(l.sequence).padStart(2,"0")}</span><span><b>{l.title}</b><small>{l.summary||l.resource_type||"Learning resource"}</small></span>{l.resource_path&&<button className="dp-secondary" onClick={()=>downloadResource(l.resource_path!)}><ArrowDownToLine size={14}/> Open</button>}{!isAdmin&&<button className={"dp-complete "+(done?"done":"")} disabled={busy} onClick={()=>markComplete(l)}>{done?<Check size={13}/>:<Check size={13}/>} {done?"Completed":"Mark complete"}</button>}</div>})}</div>{!lessons.length&&<div className="dp-empty"><BookOpen size={28}/><b>No published course resources yet.</b><p>Sheena's prepared PowerPoint and PDF materials must be uploaded and approved before learners can access them.</p></div>}</section>
    </section>}

    {activeTab==="assessments"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">TESTS & LEARNING OUTCOMES</span><h1>Assessments & marking</h1><p>Objective questions are automatically marked. Written responses remain with an authorised Dariva facilitator for review.</p></div></div>
     {isAdmin&&<section className="dp-panel"><h2>Create an assessment</h2><form className="dp-form-grid" onSubmit={createAssessment}><label>Module<select required value={assessmentForm.module_id} onChange={e=>setAssessmentForm({...assessmentForm,module_id:e.target.value})}><option value="">Select module</option>{modules.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label><label>Assessment title<input required value={assessmentForm.title} onChange={e=>setAssessmentForm({...assessmentForm,title:e.target.value})}/></label><label>Total points<input type="number" min="1" value={assessmentForm.total_points} onChange={e=>setAssessmentForm({...assessmentForm,total_points:e.target.value})}/></label><label>Pass mark<input type="number" min="0" value={assessmentForm.pass_mark} onChange={e=>setAssessmentForm({...assessmentForm,pass_mark:e.target.value})}/></label><label className="dp-span-2">Instructions<textarea rows={3} value={assessmentForm.instructions} onChange={e=>setAssessmentForm({...assessmentForm,instructions:e.target.value})}/></label><button className="dp-primary" disabled={busy}><Plus size={14}/> Save assessment draft</button></form></section>}
     {isAdmin&&<section className="dp-panel"><h2>Add questions and private answer keys</h2><form className="dp-form-grid" onSubmit={addAssessmentQuestion}><label>Assessment<select required value={questionForm.assessment_id} onChange={e=>setQuestionForm({...questionForm,assessment_id:e.target.value})}><option value="">Select draft assessment</option>{assessments.filter(a=>a.status!=="published").map(a=><option value={a.id} key={a.id}>{a.title}</option>)}</select></label><label>Question type<select value={questionForm.question_type} onChange={e=>setQuestionForm({...questionForm,question_type:e.target.value})}><option value="multiple_choice">Multiple choice</option><option value="true_false">True / false</option><option value="short_answer">Short answer</option><option value="long_answer">Long answer</option></select></label><label className="dp-span-2">Question prompt<textarea required rows={3} value={questionForm.prompt} onChange={e=>setQuestionForm({...questionForm,prompt:e.target.value})}/></label>{questionForm.question_type==="multiple_choice"&&<label className="dp-span-2">Answer options (separate with |)<input required value={questionForm.options} onChange={e=>setQuestionForm({...questionForm,options:e.target.value})} placeholder="Option A | Option B | Option C"/></label>}{(questionForm.question_type==="multiple_choice"||questionForm.question_type==="true_false")&&<label>Correct answer<input required value={questionForm.correct_answer} onChange={e=>setQuestionForm({...questionForm,correct_answer:e.target.value})}/></label>}<label>Points<input type="number" min="1" value={questionForm.points} onChange={e=>setQuestionForm({...questionForm,points:e.target.value})}/></label><button className="dp-primary" disabled={busy||!questionForm.assessment_id}><Plus size={14}/> Save question</button></form><p className="dp-note">Answer keys are stored in a protected table and are never returned to learner accounts.</p></section>}
     <section className="dp-panel"><h2>Assessment library</h2><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Assessment</th><th>Module</th><th>Points</th><th>Pass mark</th><th>Status</th><th>Action</th></tr></thead><tbody>{assessments.map(a=><tr key={a.id}><td><b>{a.title}</b><small>{a.instructions}</small></td><td>{modules.find(m=>m.id===a.module_id)?.title||"—"}</td><td>{a.total_points}</td><td>{a.pass_mark}</td><td><span className={"dp-status "+a.status}>{a.status}</span></td><td>{isAdmin?<button className="dp-secondary" disabled={busy} onClick={()=>publishAssessment(a)}>{a.status==="published"?"Unpublish":"Publish"}</button>:a.status==="published"?<button className="dp-secondary" onClick={()=>startAssessment(a)}>Start test</button>:"—"}</td></tr>)}{!assessments.length&&<tr><td colSpan={6}>No assessments have been created yet.</td></tr>}</tbody></table></div></section>
     {activeAssessment&&<section className="dp-panel"><div className="dp-panel-head"><div><span className="dp-kicker">ASSESSMENT IN PROGRESS</span><h2>{activeAssessment.title}</h2><p className="dp-note">{activeAssessment.instructions}</p></div><button className="dp-secondary" onClick={()=>setActiveAssessment(null)}>Close</button></div><form className="dp-form" onSubmit={submitAssessment}>{assessmentQuestions.map((q,i)=><label key={q.id}>{i+1}. {q.prompt}<small>{q.question_type.replace("_"," ")} · {q.points} point(s)</small>{q.question_type==="multiple_choice"||q.question_type==="true_false"?<select required value={answersDraft[q.id]||""} onChange={e=>setAnswersDraft({...answersDraft,[q.id]:e.target.value})}><option value="">Choose an answer</option>{(Array.isArray(q.options)?q.options:[]).map((option:string)=><option key={option} value={option}>{option}</option>)}</select>:<textarea required rows={q.question_type==="long_answer"?5:3} value={answersDraft[q.id]||""} onChange={e=>setAnswersDraft({...answersDraft,[q.id]:e.target.value})}/>}</label>)}<button className="dp-primary" disabled={busy||!assessmentQuestions.length}>Submit assessment <ArrowRight size={14}/></button></form></section>}
     {isAdmin&&<section className="dp-panel"><h2>Submissions awaiting marking</h2><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Learner</th><th>Assessment</th><th>Submitted</th><th>Auto score</th><th>Status</th><th>Mark</th></tr></thead><tbody>{attempts.map(a=><tr key={a.id}><td>{profiles.find(p=>p.id===a.learner_id)?.full_name||profiles.find(p=>p.id===a.learner_id)?.email||a.learner_id.slice(0,8)}</td><td>{assessments.find(t=>t.id===a.assessment_id)?.title||"Assessment"}</td><td>{dateText(a.submitted_at)}</td><td>{a.auto_score??"—"}</td><td><span className={"dp-status "+a.grading_status}>{a.grading_status}</span></td><td>{a.grading_status==="awaiting_manual"&&<button className="dp-secondary" onClick={()=>openManualMarking(a)}>Review answers</button>}</td></tr>)}{!attempts.length&&<tr><td colSpan={6}>No assessment submissions yet.</td></tr>}</tbody></table></div></section>}
     {manualAttempt&&<section className="dp-panel"><div className="dp-panel-head"><div><span className="dp-kicker">FACILITATOR MARKING</span><h2>Review written responses</h2></div><button className="dp-secondary" onClick={()=>setManualAttempt(null)}>Close</button></div><form className="dp-form" onSubmit={saveManualMarking}>{manualAnswers.map(a=><div className="dp-manual-answer" key={a.id}><b>{a.question?.prompt||"Question"}</b><p>{String(a.answer??"")}</p><div className="dp-form-grid"><label>Points awarded<input type="number" min="0" max={a.question?.points||100} step="0.5" value={a.awarded_points??0} onChange={e=>setManualAnswers(list=>list.map(row=>row.id===a.id?{...row,awarded_points:Number(e.target.value)}:row))}/></label><label>Marker feedback<input value={a.marker_feedback||""} onChange={e=>setManualAnswers(list=>list.map(row=>row.id===a.id?{...row,marker_feedback:e.target.value}:row))}/></label></div></div>)}<button className="dp-primary" disabled={busy}>Save final grade</button></form></section>}
    </section>}
    {activeTab==="cohorts"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">PROGRAMME DELIVERY</span><h1>Cohorts & enrolments</h1><p>Create intakes, register a learner account and activate access only after the agreed payment or approved sponsorship.</p></div></div>
     {isAdmin&&<section className="dp-panel"><h2>Create a cohort</h2><form className="dp-form-grid" onSubmit={e=>{e.preventDefault();insertRow("cohorts",{programme_id:cohortForm.programme_id,name:cohortForm.name.trim(),starts_on:cohortForm.starts_on||null,ends_on:cohortForm.ends_on||null,capacity:Number(cohortForm.capacity),is_open:true},"Cohort created.");}}><label>Programme<select value={cohortForm.programme_id} onChange={e=>setCohortForm({...cohortForm,programme_id:e.target.value})}>{programmes.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label><label>Cohort name<input required value={cohortForm.name} onChange={e=>setCohortForm({...cohortForm,name:e.target.value})}/></label><label>Start date<input type="date" value={cohortForm.starts_on} onChange={e=>setCohortForm({...cohortForm,starts_on:e.target.value})}/></label><label>End date<input type="date" value={cohortForm.ends_on} onChange={e=>setCohortForm({...cohortForm,ends_on:e.target.value})}/></label><label>Capacity<input type="number" min="1" max="100" value={cohortForm.capacity} onChange={e=>setCohortForm({...cohortForm,capacity:e.target.value})}/></label><button className="dp-primary" disabled={busy}><Plus size={14}/> Create cohort</button></form></section>}
     {isAdmin&&<section className="dp-panel"><h2>Register learner for a cohort</h2><p className="dp-note">The learner must first create an account with the same email used on their application. Select that verified account below.</p><form className="dp-inline-form" onSubmit={e=>{e.preventDefault();insertRow("enrolments",{learner_id:enrolmentForm.learner_id,cohort_id:enrolmentForm.cohort_id,status:"pending",activated_by:null,activated_at:null},"Learner enrolment created as pending payment verification.");}}><label>Learner account<select required value={enrolmentForm.learner_id} onChange={e=>setEnrolmentForm({...enrolmentForm,learner_id:e.target.value})}><option value="">Select learner</option>{profiles.filter(p=>p.email).map(p=><option key={p.id} value={p.id}>{p.full_name||"Learner"} · {p.email}</option>)}</select></label><label>Cohort<select required value={enrolmentForm.cohort_id} onChange={e=>setEnrolmentForm({...enrolmentForm,cohort_id:e.target.value})}><option value="">Select cohort</option>{cohorts.map(co=><option key={co.id} value={co.id}>{co.name}</option>)}</select></label><button className="dp-primary" disabled={busy||!profiles.length||!cohorts.length}><Plus size={14}/> Create enrolment</button></form></section>}
     {isAdmin&&<section className="dp-panel"><h2>Assign a coach to a cohort</h2><form className="dp-inline-form" onSubmit={assignCoach}><label>Cohort<select required value={coachAssignForm.cohort_id} onChange={e=>setCoachAssignForm({...coachAssignForm,cohort_id:e.target.value})}><option value="">Select cohort</option>{cohorts.map(co=><option value={co.id} key={co.id}>{co.name}</option>)}</select></label><label>Coach account<select required value={coachAssignForm.coach_id} onChange={e=>setCoachAssignForm({...coachAssignForm,coach_id:e.target.value})}><option value="">Select coach</option>{profiles.filter(p=>userRoles.some(r=>r.user_id===p.id&&r.role==="coach")).map(p=><option value={p.id} key={p.id}>{p.full_name||p.email}</option>)}</select></label><button className="dp-primary" disabled={busy}><Plus size={14}/> Assign coach</button></form><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Cohort</th><th>Coach</th><th>Assigned</th><th>Action</th></tr></thead><tbody>{coachAssignments.map(item=><tr key={item.cohort_id+item.coach_id}><td>{cohorts.find(co=>co.id===item.cohort_id)?.name||item.cohort_id.slice(0,8)}</td><td>{profiles.find(p=>p.id===item.coach_id)?.full_name||profiles.find(p=>p.id===item.coach_id)?.email||item.coach_id.slice(0,8)}</td><td>{dateText(item.assigned_at)}</td><td>{isAdmin&&<button className="dp-secondary" onClick={()=>removeCoachAssignment(item.cohort_id,item.coach_id)}>Remove</button>}</td></tr>)}{!coachAssignments.length&&<tr><td colSpan={4}>No coaches assigned yet.</td></tr>}</tbody></table></div></section>}
     <section className="dp-panel"><h2>Cohort overview</h2><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Name</th><th>Programme</th><th>Dates</th><th>Capacity</th><th>Enrolled</th><th>Status</th></tr></thead><tbody>{cohorts.map(co=><tr key={co.id}><td><b>{co.name}</b></td><td>{programmes.find(p=>p.id===co.programme_id)?.title||"—"}</td><td>{dateText(co.starts_on)} – {dateText(co.ends_on)}</td><td>{co.capacity}</td><td>{enrolments.filter(en=>en.cohort_id===co.id).length}</td><td>{co.is_open?"Open":"Closed"}</td></tr>)}{!cohorts.length&&<tr><td colSpan={6}>No cohorts yet.</td></tr>}</tbody></table></div></section>
     <section className="dp-panel"><h2>Enrolment access control</h2><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Learner</th><th>Cohort</th><th>Payment / access</th><th>Set status</th></tr></thead><tbody>{enrolments.map(en=><tr key={en.id}><td>{profiles.find(p=>p.id===en.learner_id)?.email||en.learner_id.slice(0,8)}</td><td>{cohorts.find(co=>co.id===en.cohort_id)?.name||en.cohort_id.slice(0,8)}</td><td><span className={"dp-status "+en.status}>{en.status}</span></td><td>{isAdmin?<select value={en.status} disabled={busy} onChange={e=>updateRow("enrolments?id=eq."+en.id,{status:e.target.value,activated_by:e.target.value==="active"?session?.user.id:null,activated_at:e.target.value==="active"?new Date().toISOString():null},"Enrolment access updated.")}><option value="pending">Pending</option><option value="active">Active</option><option value="completed">Completed</option><option value="withdrawn">Withdrawn</option></select>:en.status}</td></tr>)}{!enrolments.length&&<tr><td colSpan={4}>No enrolments yet.</td></tr>}</tbody></table></div><p className="dp-note">Verifying a payment with a linked enrolment activates access automatically. An administrator can also activate an approved sponsored place manually.</p></section>
    </section>}
    {activeTab==="payments"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">PAYMENT RECONCILIATION</span><h1>Payments</h1><p>Direct EFT or e-wallet payments are verified manually by Dariva before access is activated.</p></div></div>
     {!isAdmin&&<section className="dp-panel"><h2>Submit proof of payment</h2><form className="dp-form" onSubmit={e=>{e.preventDefault();if(!session||!paymentProof){setError("Choose proof of payment first.");return}setBusy(true);const safe=paymentProof.name.replace(/[^a-zA-Z0-9._-]/g,"-"),path=session.user.id+"/"+Date.now()+"-"+safe;uploadStorageFile("payment-proofs",path,paymentProof,session).then(()=>dbRequest("payments",session,{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({learner_id:session.user.id,enrolment_id:paymentForm.enrolment_id||null,amount_nad:Number(paymentForm.amount),payment_reference:paymentForm.reference.trim()||null,proof_path:path,status:"pending"})})).then(()=>reload()).then(()=>setNotice("Payment proof submitted for manual verification.")).catch(err=>setError(err instanceof Error?err.message:"Payment proof upload failed.")).finally(()=>setBusy(false))}}><label>Enrolment<select value={paymentForm.enrolment_id} onChange={e=>setPaymentForm({...paymentForm,enrolment_id:e.target.value})}><option value="">Not linked yet</option>{enrolments.map(en=><option key={en.id} value={en.id}>{en.cohorts?.name||en.id} · {en.status}</option>)}</select></label><label>Amount paid (NAD)<input required type="number" min="1" value={paymentForm.amount} onChange={e=>setPaymentForm({...paymentForm,amount:e.target.value})}/></label><label>Payment reference<input value={paymentForm.reference} onChange={e=>setPaymentForm({...paymentForm,reference:e.target.value})}/></label><label>Receipt / proof file<input required type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e=>setPaymentProof(e.target.files?.[0]||null)}/></label><button className="dp-primary" disabled={busy||!paymentProof}><Upload size={14}/> Submit for verification</button></form><p className="dp-note">Only upload your receipt. Do not upload online banking passwords, PINs or full bank statements.</p></section>}
     <section className="dp-panel"><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Learner</th><th>Amount</th><th>Reference</th><th>Receipt path</th><th>Received</th><th>Status</th></tr></thead><tbody>{payments.map(p=><tr key={p.id}><td>{profiles.find(x=>x.id===p.learner_id)?.full_name||profileName(p.learner_id)}</td><td>{money(p.amount_nad)}</td><td>{p.payment_reference||"—"}</td><td><small>{p.proof_path||"—"}</small></td><td>{dateText(p.created_at)}</td><td>{isAdmin?<select disabled={busy} value={p.status} onChange={e=>changePayment(p,e.target.value)}><option value="pending">Pending</option><option value="verified">Verified</option><option value="rejected">Rejected</option><option value="refunded">Refunded</option></select>:<span className={"dp-status "+p.status}>{p.status}</span>}</td></tr>)}{!payments.length&&<tr><td colSpan={6}>No payments recorded yet.</td></tr>}</tbody></table></div></section></section>}

    {activeTab==="opportunities"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">YOUTH OPPORTUNITY NETWORK</span><h1>Opportunities</h1><p>Employer and community partner listings are reviewed before becoming public.</p></div><a className="dp-secondary" href="/opportunities">Public listings <ArrowRight size={14}/></a></div>
     {isPartner&&organisations.length===0&&<section className="dp-panel"><h2>Register your organisation</h2><form className="dp-form-grid" onSubmit={e=>{e.preventDefault();insertRow("partner_organisations",{name:organisationForm.name,organisation_type:organisationForm.organisation_type,contact_name:organisationForm.contact_name,contact_email:organisationForm.contact_email,contact_phone:organisationForm.contact_phone||null,website_url:organisationForm.website_url||null,description:organisationForm.description||null,owner_user_id:session?.user.id,status:"pending"},"Organisation sent for verification.")}}><label>Organisation name<input required value={organisationForm.name} onChange={e=>setOrganisationForm({...organisationForm,name:e.target.value})}/></label><label>Type<select value={organisationForm.organisation_type} onChange={e=>setOrganisationForm({...organisationForm,organisation_type:e.target.value})}><option value="employer">Employer</option><option value="ngo">NGO</option><option value="school">School / training provider</option><option value="government">Government</option><option value="other">Other</option></select></label><label>Contact name<input required value={organisationForm.contact_name} onChange={e=>setOrganisationForm({...organisationForm,contact_name:e.target.value})}/></label><label>Contact email<input required type="email" value={organisationForm.contact_email} onChange={e=>setOrganisationForm({...organisationForm,contact_email:e.target.value})}/></label><button className="dp-primary">Submit for review</button></form></section>}
     {isAdmin&&<section className="dp-panel"><h2>Partner verification</h2><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Organisation</th><th>Contact</th><th>Status</th><th>Action</th></tr></thead><tbody>{organisations.map(o=><tr key={o.id}><td>{o.name}<small>{o.organisation_type}</small></td><td>{o.contact_email}</td><td>{o.status}</td><td>{o.status!=="approved"&&<button className="dp-secondary" onClick={()=>verifyOrganisation(o)}>Verify partner</button>}</td></tr>)}{!organisations.length&&<tr><td colSpan={4}>No partner applications.</td></tr>}</tbody></table></div></section>}
     {(isAdmin||isPartner)&&<section className="dp-panel"><h2>Create opportunity listing</h2><form className="dp-form-grid" onSubmit={e=>{e.preventDefault();const value=slug(opportunityForm.title)+"-"+Date.now().toString().slice(-4);insertRow("opportunities",{organisation_id:opportunityForm.organisation_id,title:opportunityForm.title.trim(),slug:value,opportunity_type:opportunityForm.opportunity_type,summary:opportunityForm.summary.trim(),description:opportunityForm.description.trim(),location:opportunityForm.location||null,region:opportunityForm.region||null,closes_at:opportunityForm.closes_at||null,skills:opportunityForm.skills.split(",").map(x=>x.trim()).filter(Boolean),created_by:session?.user.id,status:isAdmin?"pending_review":"pending_review"},"Opportunity sent for moderation.")}}><label>Organisation<select required value={opportunityForm.organisation_id} onChange={e=>setOpportunityForm({...opportunityForm,organisation_id:e.target.value})}><option value="">Choose approved organisation</option>{organisations.filter(o=>o.status==="approved").map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label><label>Title<input required value={opportunityForm.title} onChange={e=>setOpportunityForm({...opportunityForm,title:e.target.value})}/></label><label>Type<select value={opportunityForm.opportunity_type} onChange={e=>setOpportunityForm({...opportunityForm,opportunity_type:e.target.value})}><option value="job">Job</option><option value="internship">Internship</option><option value="volunteer">Volunteering</option><option value="mentorship">Mentorship</option><option value="training">Training</option><option value="entrepreneurship">Entrepreneurship</option></select></label><label>Region<input value={opportunityForm.region} onChange={e=>setOpportunityForm({...opportunityForm,region:e.target.value})}/></label><label>Location<input value={opportunityForm.location} onChange={e=>setOpportunityForm({...opportunityForm,location:e.target.value})}/></label><label>Closing date<input type="date" value={opportunityForm.closes_at} onChange={e=>setOpportunityForm({...opportunityForm,closes_at:e.target.value})}/></label><label className="dp-span-2">Summary<input required value={opportunityForm.summary} onChange={e=>setOpportunityForm({...opportunityForm,summary:e.target.value})}/></label><label className="dp-span-2">Description<textarea required rows={4} value={opportunityForm.description} onChange={e=>setOpportunityForm({...opportunityForm,description:e.target.value})}/></label><label className="dp-span-2">Skills (comma separated)<input value={opportunityForm.skills} onChange={e=>setOpportunityForm({...opportunityForm,skills:e.target.value})}/></label><button className="dp-primary" disabled={busy||!opportunityForm.organisation_id}>Submit listing for review</button></form></section>}
     <section className="dp-panel"><h2>Opportunity pipeline</h2><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Listing</th><th>Organisation</th><th>Type</th><th>Status</th><th>Review</th></tr></thead><tbody>{opportunities.map(o=><tr key={o.id}><td><b>{o.title}</b><small>{o.summary}</small></td><td>{organisations.find(x=>x.id===o.organisation_id)?.name||"—"}</td><td>{o.opportunity_type}</td><td><span className={"dp-status "+o.status}>{o.status}</span></td><td>{isAdmin?<select value={o.status} disabled={busy} onChange={e=>changeOpportunity(o,e.target.value)}><option value="draft">Draft</option><option value="pending_review">Pending review</option><option value="published">Published</option><option value="closed">Closed</option><option value="rejected">Rejected</option><option value="archived">Archived</option></select>: "Awaiting moderation"}</td></tr>)}{!opportunities.length&&<tr><td colSpan={5}>No listings yet.</td></tr>}</tbody></table></div></section>
    </section>}

    {activeTab==="news"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">PUBLIC COMMUNICATIONS</span><h1>Newsroom</h1><p>Publish verified programme updates, community stories and partner announcements.</p></div></div><section className="dp-panel"><h2>Create a news draft</h2><form className="dp-form" onSubmit={e=>{e.preventDefault();insertRow("news_posts",{title:newsForm.title.trim(),slug:slug(newsForm.title)+"-"+Date.now().toString().slice(-4),excerpt:newsForm.excerpt.trim()||null,body_markdown:newsForm.body_markdown.trim(),category:newsForm.category,status:"draft"},"News draft saved.")}}><label>Headline<input required value={newsForm.title} onChange={e=>setNewsForm({...newsForm,title:e.target.value})}/></label><label>Category<select value={newsForm.category} onChange={e=>setNewsForm({...newsForm,category:e.target.value})}><option value="update">Update</option><option value="programme">Programme</option><option value="community">Community story</option><option value="event">Event</option><option value="partner">Partner announcement</option><option value="opportunity">Opportunity</option></select></label><label>Short summary<input value={newsForm.excerpt} onChange={e=>setNewsForm({...newsForm,excerpt:e.target.value})}/></label><label>Article content<textarea rows={7} required value={newsForm.body_markdown} onChange={e=>setNewsForm({...newsForm,body_markdown:e.target.value})}/></label><button className="dp-primary" disabled={busy}><Plus size={14}/> Save draft</button></form></section><section className="dp-panel"><h2>Drafts and publications</h2>{news.map(n=><div className="dp-row" key={n.id}><div><b>{n.title}</b><small>{n.category} · {n.status} · {dateText(n.published_at)}</small></div><button className="dp-secondary" disabled={busy} onClick={()=>updateRow("news_posts?id=eq."+n.id,{status:n.status==="published"?"draft":"published",published_at:n.status==="published"?null:new Date().toISOString()},"News publication updated.")}>{n.status==="published"?"Unpublish":"Publish"}</button></div>)}{!news.length&&<div className="dp-empty">No updates published yet.</div>}</section></section>}

    {activeTab==="team"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">OWNER CONTROL</span><h1>Team & access</h1><p>Only the super administrator can add or promote administrators. Access is assigned in the protected role table.</p></div></div><section className="dp-panel"><h2>Invite a team member</h2><form className="dp-inline-form" onSubmit={inviteMember}><label>Email address<input required type="email" value={inviteForm.email} onChange={e=>setInviteForm({...inviteForm,email:e.target.value})}/></label><label>Role<select value={inviteForm.role} onChange={e=>setInviteForm({...inviteForm,role:e.target.value})}><option value="admin">Administrator</option><option value="coach">Coach</option><option value="partner">Partner</option></select></label><button className="dp-primary" disabled={busy}><Send size={14}/> Send invitation</button></form><p className="dp-note">The invitee must register with the exact invited email. Invitations expire after seven days.</p></section><section className="dp-panel"><h2>Team accounts</h2><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Name</th><th>Email</th><th>Roles</th><th>Account reference</th></tr></thead><tbody>{profiles.map(p=><tr key={p.id}><td>{p.full_name||"Team member"}</td><td>{p.email||"—"}</td><td>{userRoles.filter(x=>x.user_id===p.id).map(x=>x.role).join(", ")||"learner"}</td><td><small>{p.id}</small></td></tr>)}</tbody></table></div></section></section>}

    {activeTab==="reports"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">MONITORING, EVALUATION & LEARNING</span><h1>Reports & exports</h1><p>Download Excel-compatible programme records. Private wellbeing details and application motivation are excluded.</p></div><button className="dp-secondary" onClick={exportCSV}><FileSpreadsheet size={15}/> Export applications</button></div><div className="dp-stats"><article><span>APPLICATIONS</span><b>{applications.length}</b><small>Recorded intake</small></article><article><span>ACTIVE ENROLMENTS</span><b>{enrolments.filter(e=>e.status==="active").length}</b><small>Access activated</small></article><article><span>VERIFIED PAYMENTS</span><b>{payments.filter(p=>p.status==="verified").length}</b><small>Manual review completed</small></article><article><span>OPPORTUNITIES</span><b>{opportunities.filter(o=>o.status==="published").length}</b><small>Published partner listings</small></article></div><section className="dp-panel"><h2>Reporting and accountability</h2><p>CSV exports can be opened in Excel or LibreOffice. Use Print → Save as PDF for a PDF copy of this report.</p><button className="dp-secondary" onClick={()=>window.print()}><FileText size={15}/> Print dashboard</button></section></section>}

    {activeTab==="notifications"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">EMAIL & SYSTEM EVENTS</span><h1>Notifications</h1><p>Platform activity is queued for the official Dariva mailbox. Use the button to send the current activity spreadsheet.</p></div><button className="dp-primary" onClick={sendDigest} disabled={busy}><Mail size={15}/> Email activity spreadsheet</button></div><section className="dp-panel"><div className="dp-panel-head"><div><h2>Notification outbox</h2><p className="dp-note">Recipient: dariva.co001@gmail.com</p></div><span>{outbox.filter(x=>x.status==="queued").length} queued</span></div><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Event</th><th>Subject</th><th>Queued</th><th>Status</th></tr></thead><tbody>{outbox.map(o=><tr key={o.id}><td>{o.event_type}</td><td>{o.subject}</td><td>{dateText(o.created_at)}</td><td><span className={"dp-status "+o.status}>{o.status}</span></td></tr>)}{!outbox.length&&<tr><td colSpan={4}>No notifications queued.</td></tr>}</tbody></table></div></section><section className="dp-panel"><div className="dp-panel-head"><div><h2>Website enquiries & booking requests</h2><p className="dp-note">Session requests show preferred times only. An appointment is confirmed only after Dariva replies.</p></div><span>{contacts.filter(x=>x.status==="new").length} new</span></div><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Sender</th><th>Topic</th><th>Message</th><th>Received</th><th>Status</th><th>Reply</th></tr></thead><tbody>{contacts.map(msg=><tr key={msg.id}><td><b>{msg.name}</b><small>{msg.email}</small><small>{msg.organisation||""}</small></td><td>{msg.topic==="coaching_booking"?"Coaching booking":msg.topic||"General enquiry"}</td><td><small>{msg.message}</small></td><td>{dateText(msg.created_at)}</td><td><select value={msg.status} disabled={busy} onChange={e=>updateRow("contact_messages?id=eq."+msg.id,{status:e.target.value},"Enquiry status updated.")}><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="archived">Archived</option></select></td><td><a className="dp-link" href={"mailto:"+msg.email+"?subject="+encodeURIComponent(msg.topic==="coaching_booking"?"Dariva coaching session request":"Dariva.co enquiry follow-up")}>Reply by email</a></td></tr>)}{!contacts.length&&<tr><td colSpan={6}>No website enquiries yet.</td></tr>}</tbody></table></div></section><section className="dp-panel"><h2>Audit trail</h2><div className="dp-table-wrap"><table className="dp-table"><thead><tr><th>Action</th><th>Area</th><th>Record</th><th>Date</th></tr></thead><tbody>{audit.slice(0,40).map(a=><tr key={a.id}><td>{a.action}</td><td>{a.entity_type}</td><td>{a.entity_id||"—"}</td><td>{dateText(a.created_at)}</td></tr>)}{!audit.length&&<tr><td colSpan={4}>No audit activity yet.</td></tr>}</tbody></table></div></section></section>}

    {activeTab==="settings"&&<section className="dp-view"><div className="dp-page-heading"><div><span className="dp-kicker">ORGANISATION SETTINGS</span><h1>Platform settings</h1><p>Store official payment instructions. No payment details are prefilled or invented.</p></div></div><section className="dp-panel"><h2>Official payment instructions</h2><form className="dp-form" onSubmit={e=>{e.preventDefault();if(!session)return;setBusy(true);dbRequest("site_settings?on_conflict=key",session,{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({key:"payment_instructions",value:{instructions:paymentText},is_public:false,updated_by:session.user.id})}).then(()=>{setNotice("Payment instructions saved privately.");}).catch(err=>setError(err instanceof Error?err.message:"Settings save failed.")).finally(()=>setBusy(false))}}><label>Approved EFT / e-wallet instructions<textarea rows={6} value={paymentText} onChange={e=>setPaymentText(e.target.value)} placeholder="Enter the verified payment instructions here."/></label><button className="dp-primary" disabled={busy}>Save private instructions</button></form><p className="dp-note">Keep these private until Sheena has confirmed the bank or e-wallet details and the correct public instructions.</p></section><section className="dp-panel"><h2>Organisation identity</h2><p>Legal name: Dariva Community Counselling</p><p>Brand name: Dariva.co · PURPOSE, PEOPLE, PLANET</p><p>Official contact: dariva.co001@gmail.com · +264 81 340 4364</p><p>Head office: Windhoek, Namibia.</p></section></section>}
   </div>
  </section>
 </main>;
}
