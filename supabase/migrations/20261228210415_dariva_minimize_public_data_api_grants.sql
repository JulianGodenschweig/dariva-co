-- Remove broad API grants. RLS controls rows; grants control operations and columns.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM anon, authenticated;
REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM authenticated;

-- Make future public-schema objects private by default for the migration owner.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated;

-- Public application and contact forms can submit only the fields they own.
GRANT INSERT (full_name,email,phone,town,motivation,contact_preference,programme_id,applicant_user_id,consented_at)
  ON TABLE public.applications TO anon;
GRANT INSERT (name,email,organisation,topic,message,consented_at)
  ON TABLE public.contact_messages TO anon;

-- Public pages receive only published, non-sensitive fields.
GRANT SELECT (id,slug,title,summary,duration_months,fee_nad,admin_fee_nad,is_published)
  ON TABLE public.programmes TO anon;
GRANT SELECT (id,programme_id,title,description,sequence,is_published)
  ON TABLE public.modules TO anon;
GRANT SELECT (id,programme_id,name,starts_on,ends_on,capacity,is_open)
  ON TABLE public.cohorts TO anon;
GRANT SELECT (id,title,slug,excerpt,body_markdown,category,cover_image_path,status,published_at)
  ON TABLE public.news_posts TO anon;
GRANT SELECT (id,organisation_id,title,slug,opportunity_type,summary,description,location,region,is_remote,employment_type,skills,closes_at,status,created_at)
  ON TABLE public.opportunities TO anon;
GRANT SELECT (id,name)
  ON TABLE public.partner_organisations TO anon;
GRANT SELECT (key,value,is_public)
  ON TABLE public.site_settings TO anon;

-- RLS policies call these two role helpers for authenticated requests.
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;
