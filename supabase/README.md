# Dariva Supabase backend

Project: `Dariva`  
Project reference: `wahsvincorrcilbpngpn`  
Region: `eu-west-1` (Ireland)  
Project URL: `https://wahsvincorrcilbpngpn.supabase.co`

The new project is separate from the earlier Supabase account. It starts with an empty database and does not contain data from the previous project.

## Applied database migrations

1. `dariva_lms_foundation` — profiles, trusted role assignments, programme and cohort structure, applications, enrolments, modules, lessons, progress, assessments, answers, payments, certificates and coach assignments.
2. `dariva_seed_and_storage_security` — automatic learner profile/role creation, Dariva's three programme modules, private storage buckets and storage policies.
3. `dariva_lms_api_privileges` — least-privilege API grants.
4. `dariva_lms_rls_hardening` — application, lesson, assessment, progress, attempt and payment policy restrictions.
5. `dariva_lms_function_and_content_hardening` — restricts role helper execution and course lesson visibility.
6. `dariva_public_policy_function_fix` — keeps public programme/module reads independent of authenticated-only helper functions.


6. `dariva_queue_all_platform_activity` — queues application, partner, opportunity, payment and opportunity-application events for the administrator digest.
7. `dariva_assessment_submission_and_marking_controls` — adds automatic/manual assessment grading status and protects learner grading fields.
8. `dariva_assessment_grading_service_bypass` — allows the trusted grading service to update protected grading results.
9. `dariva_super_admin_inherits_admin_access` — gives the verified owner all admin capabilities.
10. `dariva_restrict_role_grants_to_super_admin` — prevents ordinary administrators from modifying protected role assignments.
11. `dariva_profiles_and_submission_policy_hardening` — protects auth email fields, payment proof ownership and assessment answer ownership.
\nAll 16 public tables have Row Level Security enabled. Do not run the older files in `supabase/sql/01_profiles.sql` through `04_course_settings.sql` against this project: they describe an earlier student/lecturer schema and are not the active schema.

## First administrator bootstrap

1. Sheena registers at `/portal` using the official address `dariva.co001@gmail.com`.
2. Sheena completes the email verification link sent by Supabase Auth. The database trigger recognises the verified owner address and assigns the protected `super_admin` role automatically.
3. Sign out and sign in again. The role is read from `public.user_roles`, never from editable user metadata.
4. Only this `super_admin` can invite or promote additional administrators through the Team & Access area. Ordinary administrators cannot grant themselves or others administrator roles.
5. Invitees must register with the exact invited email address. Existing accounts have their role assigned by the server-side invitation function.

Do not manually create a role for an unknown user ID. Do not share passwords, verification codes, service-role keys or database connection strings.

## Frontend configuration

The browser client uses only the Supabase project URL and publishable key. These are public identifiers and are protected by database policies. Configure the same values in Netlify as:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (value is the modern publishable key)

Never place a service-role or secret key in `NEXT_PUBLIC_*`, frontend source, or Git.

## Current functional scope

- Email/password signup and sign-in.
- Automatic learner profile and learner-role provisioning.
- Public programme application submission.
- Admin application review and status changes.
- Published programme/module outline display.
- Database groundwork for cohorts, enrolments, lessons, progress, assessments, payment verification and certificates.
- Private storage buckets for course materials, payment proofs and certificates.

The learner portal is an initial connected release, not the finished LMS. Lesson delivery, graded assessment workflow, coach cohort tools, payment verification UI, certificate issuing, account recovery and operational reporting still need implementation and acceptance testing.

## Production checklist

- Configure the allowed Auth redirect URLs for the production Dariva domain and Netlify preview domain.\n- Configure the Resend API key, verified sending address and administrator recipient as Supabase Edge Function secrets before email digests and team invitation emails can be delivered.
- Verify email confirmation and password-reset flows.
- Bootstrap and test the first admin account.
- Test anon, learner, coach and admin access with separate accounts.
- Add CAPTCHA/rate limiting to public application submission before broad public launch.
- Upload only approved course content; confirm the June 2026 LMS blueprint and source assessment files before creating graded tests.
- Obtain Dariva's approval before switching production traffic or accepting real applications/payments.

## Additional security and role hardening

Additional tracked migrations applied to the active Supabase project:

- `dariva_public_policy_function_fix` — prevents anonymous programme and module reads from invoking authenticated-only helper functions.
- `dariva_applicant_status_read_access` — lets authenticated applicants see only their own application status.
- `dariva_coach_scope_read_access` — gives a coach access only to assigned cohort records, learner profiles, progress and assessment responses.\n- `dariva_enrolment_and_assessment_notification_events` — queues cohort enrolment changes and submitted assessments for the administrator digest.
- `dariva_super_admin_inherits_admin_access` — ensures the verified owner has the full administrator data scope.
- `dariva_restrict_role_grants_to_super_admin` — locks role assignment to the super administrator.
- `dariva_profiles_and_submission_policy_hardening` — makes account email immutable from the profile form and binds receipt uploads and assessment answers to the authenticated learner.
- `dariva_assessment_submission_and_marking_controls` — prevents learners from altering marks and grading metadata.
- `dariva_assessment_grading_service_bypass` — allows the trusted grading function to store calculated marks.

