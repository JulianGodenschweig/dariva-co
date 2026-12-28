# Dariva Supabase backend

Project: `Dariva`  
Project reference: `wahsvincorrcilbpngpn`  
Region: `eu-west-1` (Ireland)  
Project URL: `https://wahsvincorrcilbpngpn.supabase.co`

This project is separate from the earlier Supabase project. It currently has no migrated user accounts or learner records from the previous system.

## Remote migration history

The active Supabase project records these 21 migrations:

1. `20261228153428 dariva_lms_foundation`
2. `20261228153456 dariva_seed_and_storage_security`
3. `20261228153654 dariva_lms_api_privileges`
4. `20261228153709 dariva_lms_rls_hardening`
5. `20261228153746 dariva_lms_function_and_content_hardening`
6. `20261228153920 dariva_public_policy_function_fix`
7. `20261228200526 dariva_expand_roles`
8. `20261228200604 dariva_platform_admin_youth_foundation`
9. `20261228200632 dariva_rls_public_and_audit_fixes`
10. `20261228201046 dariva_owner_access_enrolments_and_assessments`
11. `20261228202123 dariva_queue_all_platform_activity`
12. `20261228202352 dariva_assessment_submission_and_marking_controls`
13. `20261228202405 dariva_assessment_grading_service_bypass`
14. `20261228203025 dariva_super_admin_inherits_admin_access`
15. `20261228203033 dariva_restrict_role_grants_to_super_admin`
16. `20261228203051 dariva_profiles_and_submission_policy_hardening`
17. `20261228203443 dariva_applicant_status_read_access`
18. `20261228203657 dariva_coach_scope_read_access`
19. `20261228203920 dariva_enrolment_and_assessment_notification_events`
20. `20261228210415 dariva_minimize_public_data_api_grants`
21. `20261228210554 dariva_move_role_helpers_to_private_schema`

The latest grant-hardening migration is committed at `supabase/migrations/20261228210415_dariva_minimize_public_data_api_grants.sql`. The SQL files for the earlier remote migrations are not yet mirrored in this repository; export and commit a complete baseline before attempting a clean-room database rebuild.

All 27 public tables currently have Row Level Security enabled. Anonymous access is limited to the public columns required by published programme, module, cohort, newsroom, opportunity and verified-partner pages, plus insert-only access for the public application and contact forms. Broad anonymous table grants have been removed. Authenticated users remain subject to table-specific RLS policies; direct TRUNCATE, REFERENCES and TRIGGER privileges have been removed from the authenticated role. The `is_admin` and `is_super_admin` SECURITY DEFINER helpers live in the non-exposed `private` schema, with execute access limited to authenticated sessions.

Do not run the older files in `supabase/sql/01_profiles.sql` through `04_course_settings.sql` against this project. They describe an earlier student/lecturer schema.

## First administrator bootstrap

1. Sheena registers at `/portal` using the official address `dariva.co001@gmail.com`.
2. She completes the Supabase email-verification link.
3. The database trigger recognises the verified owner address and assigns the protected `super_admin` role.
4. She signs out and signs in again so the portal loads the assigned role.
5. Only the super administrator can invite or promote administrators through Team & Access. Invitees must register with the exact invited email.

The current project has no registered profiles or user-role records yet. Do not manually assign a role to an unknown user ID. Never share passwords, verification codes, service-role keys or database connection strings.

## Frontend configuration

The browser client uses only the project URL and publishable key. Configure these in Netlify:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never place a service-role or secret key in `NEXT_PUBLIC_*`, frontend source or Git.

## Current application behaviour

- Email/password signup, sign-in and password recovery are implemented in the portal.
- New accounts receive learner access. Staff roles are assigned server-side.
- Public programme applications are stored in `applications`.
- Public contact enquiries and coaching-session requests are stored in `contact_messages`.
- Booking is a three-step preferred-time request, not an instant calendar booking. Dariva must check availability and confirm the appointment directly. The page does not claim a slot is booked.
- The administrator Notifications area loads contact and booking requests, displays the outbox, and offers a manual activity-spreadsheet email action.
- The `deliver-notifications` Edge Function is deployed and supports application, booking/contact, partner, opportunity, payment, enrolment and assessment events. Booking emails include the request reference and preferred date/time/format, but omit optional personal notes.
- Published news and opportunities are read from Supabase. Empty states are expected until the team publishes content.
- The portal contains initial learner, coach, partner and administrator workflows for applications, cohorts, learning content, assessments, payments, opportunities, newsroom, reports and team access. This remains an initial connected LMS release and requires role-by-role acceptance testing and approved course content.

## Email delivery

The activity digest is manually triggered from the administrator Notifications page; it is not an automatic real-time or scheduled email. Configure these Supabase Edge Function secrets before sending:

- `RESEND_API_KEY`
- `DARIVA_FROM_EMAIL` (a verified sender)
- `DARIVA_ADMIN_EMAIL` (optional; defaults to `dariva.co001@gmail.com`)
- `DARIVA_PUBLIC_URL` (optional; defaults to `https://dariva.co`)

Without the Resend key and verified sender, the function returns a configuration error and keeps queued events available for retry. Do not paste secret keys into chat or commit them to Git.

## Production checklist

- Add `https://dariva.co/portal*` to Supabase Auth's allowed redirect URLs, plus the exact Netlify preview URL pattern used for testing.
- Configure and verify the Resend sender and required Edge Function secrets.
- Have Sheena bootstrap the first super-administrator account and test sign-in, email verification and password recovery.
- Test public application and contact submissions, booking requests, admin visibility and spreadsheet delivery.
- Test separate learner, coach, partner, administrator and super-administrator accounts.
- Add CAPTCHA/rate limiting to public forms before broad public launch.
- Confirm programme fees, cohort dates, course material, assessment content and payment instructions with Dariva.
- Add a real availability source/calendar integration before presenting preferred times as instant bookable slots.
- Obtain Dariva's approval before switching production traffic or accepting real applications/payments.

