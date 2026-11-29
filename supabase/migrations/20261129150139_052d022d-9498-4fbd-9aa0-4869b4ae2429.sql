ALTER TABLE public.jobs ADD COLUMN status text NOT NULL DEFAULT 'applied', ADD COLUMN interview_date timestamptz, ADD COLUMN notes text;
CREATE FUNCTION public.validate_job_application_status() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status NOT IN ('applied', 'screening', 'interview', 'offer', 'rejected', 'archived') THEN
    RAISE EXCEPTION 'Invalid application status' USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER validate_job_application_status BEFORE INSERT OR UPDATE OF status ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.validate_job_application_status();