CREATE TABLE public.candidate_profiles (
 user_id uuid PRIMARY KEY,
 skills jsonb NOT NULL DEFAULT '[]'::jsonb,
 experience jsonb NOT NULL DEFAULT '[]'::jsonb,
 education jsonb NOT NULL DEFAULT '[]'::jsonb,
 certifications jsonb NOT NULL DEFAULT '[]'::jsonb,
 target_roles text[] NOT NULL DEFAULT '{}',
 locations text[] NOT NULL DEFAULT '{}',
 work_styles text[] NOT NULL DEFAULT '{}',
 salary_min integer,
 salary_max integer,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_profiles TO authenticated;
GRANT ALL ON public.candidate_profiles TO service_role;
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner manages own candidate profile" ON public.candidate_profiles FOR ALL TO authenticated
 USING (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.dashboard_owners o WHERE o.user_id = auth.uid()))
 WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.dashboard_owners o WHERE o.user_id = auth.uid()));
CREATE FUNCTION public.validate_candidate_profile() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.salary_min < 0 OR NEW.salary_max < 0 OR NEW.salary_min > NEW.salary_max THEN
  RAISE EXCEPTION 'Salary range must be non-negative and maximum must be at least minimum' USING ERRCODE = '22023';
 END IF;
 IF jsonb_typeof(NEW.skills) <> 'array' OR jsonb_typeof(NEW.experience) <> 'array' OR jsonb_typeof(NEW.education) <> 'array' OR jsonb_typeof(NEW.certifications) <> 'array' THEN
  RAISE EXCEPTION 'Profile lists must be arrays' USING ERRCODE = '22023';
 END IF;
 IF NOT (NEW.work_styles <@ ARRAY['on-site','hybrid','remote']::text[]) THEN
  RAISE EXCEPTION 'Invalid work style' USING ERRCODE = '22023';
 END IF;
 NEW.updated_at = now();
 RETURN NEW;
END;
$$;
CREATE TRIGGER validate_candidate_profile BEFORE INSERT OR UPDATE ON public.candidate_profiles FOR EACH ROW EXECUTE FUNCTION public.validate_candidate_profile();