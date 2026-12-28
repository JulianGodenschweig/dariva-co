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

All 16 public tables have Row Level Security enabled. Do not run the older files in `supabase/sql/01_profiles.sql` through `04_course_settings.sql` against this project: they describe an earlier student/lecturer schema and are not the active schema.

## First administrator bootstrap

1. The intended administrator creates an account at `/portal` using their own email address.
2. In Supabase Dashboard → SQL Editor, run the following query after replacing the placeholder with that exact verified email:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where lower(email) = lower('YOUR_ADMIN_EMAIL')
on conflict (user_id, role) do nothing;
```

3. Sign out and sign back in at `/portal`. The administrator role is read from the protected `user_roles` table. Never assign roles from editable user metadata or from the public browser.
4. Add coach roles only after confirming each coach's account, then create their `cohort_coaches` assignment.

If the query inserts zero rows, that email has not registered in this new project yet. Do not create a role for an unknown user ID.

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

- Configure the allowed Auth redirect URLs for the production Dariva domain and Netlify preview domain.
- Verify email confirmation and password-reset flows.
- Bootstrap and test the first admin account.
- Test anon, learner, coach and admin access with separate accounts.
- Add CAPTCHA/rate limiting to public application submission before broad public launch.
- Upload only approved course content; confirm the June 2026 LMS blueprint and source assessment files before creating graded tests.
- Obtain Dariva's approval before switching production traffic or accepting real applications/payments.
