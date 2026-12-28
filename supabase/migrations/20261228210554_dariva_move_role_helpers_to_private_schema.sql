CREATE SCHEMA IF NOT EXISTS private AUTHORIZATION postgres;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;

ALTER FUNCTION public.is_admin() SET SCHEMA private;
ALTER FUNCTION public.is_super_admin() SET SCHEMA private;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_super_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_super_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.protect_learner_attempt_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
begin
  if (auth.jwt() ->> 'role') = 'service_role' or private.is_admin() then return new; end if;
  if old.learner_id <> auth.uid() or new.learner_id <> old.learner_id then
    raise exception 'You can only update your own assessment attempt';
  end if;
  if old.submitted_at is not null then
    raise exception 'This assessment attempt has already been submitted';
  end if;
  if new.score is distinct from old.score
     or new.auto_score is distinct from old.auto_score
     or new.feedback is distinct from old.feedback
     or new.graded_by is distinct from old.graded_by
     or new.graded_at is distinct from old.graded_at
     or new.grading_status is distinct from old.grading_status
     or new.assessment_id is distinct from old.assessment_id then
    raise exception 'Learners cannot modify grading fields';
  end if;
  if new.submitted_at is null then
    raise exception 'An assessment attempt can only be updated to submit it';
  end if;
  new.grading_status := 'submitted';
  return new;
end;
$function$;
