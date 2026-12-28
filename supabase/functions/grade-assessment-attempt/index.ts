import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const URL=Deno.env.get("SUPABASE_URL")!;
const SERVICE=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
function norm(value:unknown):string{
 if(typeof value==="string")return value.trim().toLowerCase();
 if(typeof value==="boolean")return value?"true":"false";
 if(value==null)return "";
 return JSON.stringify(value).trim().toLowerCase();
}
Deno.serve(async req=>{
 if(req.method!=="POST")return new Response("Method not allowed",{status:405});
 const auth=req.headers.get("authorization");
 if(!auth?.startsWith("Bearer "))return Response.json({error:"Sign in before submitting or grading an assessment."},{status:401});
 const db=createClient(URL,SERVICE,{auth:{persistSession:false}});
 const {data:userData,error:userError}=await db.auth.getUser(auth.slice(7));
 if(userError||!userData.user)return Response.json({error:"Your session has expired."},{status:401});
 const body=await req.json().catch(()=>null);
 const attemptId=String(body?.attempt_id||"");
 if(!/^[0-9a-f-]{36}$/i.test(attemptId))return Response.json({error:"A valid assessment attempt is required."},{status:400});
 const [{data:roles},{data:attempt,error:attemptError}]=await Promise.all([
  db.from("user_roles").select("role").eq("user_id",userData.user.id),
  db.from("assessment_attempts").select("id,learner_id,assessment_id,submitted_at,grading_status").eq("id",attemptId).maybeSingle()
 ]);
 if(attemptError||!attempt)return Response.json({error:"Assessment attempt was not found."},{status:404});
 const admin=roles?.some(r=>r.role==="admin"||r.role==="super_admin");
 if(attempt.learner_id!==userData.user.id&&!admin)return Response.json({error:"You cannot access this assessment attempt."},{status:403});
 if(!attempt.submitted_at)return Response.json({error:"Submit the assessment before it can be graded."},{status:409});
 if(attempt.grading_status==="graded"||attempt.grading_status==="awaiting_manual")return Response.json({graded:false,message:"This attempt has already been processed."});
 const [questionsResult,answersResult]=await Promise.all([
  db.from("assessment_questions").select("id,question_type,points").eq("assessment_id",attempt.assessment_id),
  db.from("assessment_answers").select("id,question_id,answer").eq("attempt_id",attemptId)
 ]);
 if(questionsResult.error||answersResult.error)return Response.json({error:"Could not load assessment answers."},{status:500});
 const questions=questionsResult.data||[];
 const answers=answersResult.data||[];
 const questionIds=questions.map(q=>q.id);
 const keyResult=questionIds.length?await db.from("assessment_question_keys").select("question_id,correct_answer").in("question_id",questionIds):{data:[],error:null};
 if(keyResult.error)return Response.json({error:"Could not load private answer keys."},{status:500});
 const keys=new Map((keyResult.data||[]).map(k=>[k.question_id,k.correct_answer]));
 const answerMap=new Map(answers.map(a=>[a.question_id,a]));
 let autoScore=0;
 let manualCount=0;
 const updates=[];
 for(const q of questions){
  const answer=answerMap.get(q.id);
  const key=keys.get(q.id);
  const objective=q.question_type==="multiple_choice"||q.question_type==="true_false";
  if(!objective||key===undefined||key===null){manualCount++;continue;}
  const correct=Boolean(answer)&&norm(answer.answer)===norm(key);
  const points=correct?Number(q.points):0;
  autoScore+=points;
  if(answer)updates.push(db.from("assessment_answers").update({awarded_points:points,marker_feedback:correct?"Correct":"Incorrect"}).eq("id",answer.id));
 }
 const results=await Promise.all(updates);
 if(results.some(r=>r.error))return Response.json({error:"Automatic marking could not be saved."},{status:500});
 const fullyGraded=manualCount===0;
 const {error:updateError}=await db.from("assessment_attempts").update({
  auto_score:autoScore,
  score:fullyGraded?autoScore:null,
  grading_status:fullyGraded?"graded":"awaiting_manual",
  graded_by:fullyGraded?userData.user.id:null,
  graded_at:fullyGraded?new Date().toISOString():null,
  feedback:fullyGraded?"Automatically marked objective assessment.":"Objective questions marked; "+manualCount+" written or unkeyed response(s) require facilitator marking."
 }).eq("id",attemptId);
 if(updateError)return Response.json({error:"Grading totals could not be saved."},{status:500});
 return Response.json({graded:true,auto_score:autoScore,manual_questions:manualCount,status:fullyGraded?"graded":"awaiting_manual"});
});
