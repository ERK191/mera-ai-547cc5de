ALTER TABLE public.profiles ADD COLUMN age_access_override boolean NOT NULL DEFAULT false;

UPDATE public.profiles AS p
SET age_access_override = true
FROM auth.users AS u
WHERE u.id = p.id
  AND lower(u.email) = 'erick.andrei.dobre@gmail.com'
  AND EXISTS (
    SELECT 1 FROM public.user_roles AS ur
    WHERE ur.user_id = u.id AND ur.role = 'admin'
  );

CREATE TABLE public.parental_controls (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_email text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.parental_controls TO authenticated;
GRANT ALL ON public.parental_controls TO service_role;
ALTER TABLE public.parental_controls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own parental controls"
ON public.parental_controls
FOR SELECT
TO authenticated
USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.set_parental_controls(_parent_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  clean_email text := lower(btrim(_parent_email));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in first';
  END IF;
  IF clean_email IS NULL OR char_length(clean_email) > 254
    OR clean_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN
    RAISE EXCEPTION 'Enter a valid parent or guardian email';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles AS p
    WHERE p.id = auth.uid()
      AND p.birth_date > ((now() AT TIME ZONE 'UTC')::date - interval '13 years')::date
  ) THEN
    RAISE EXCEPTION 'This account does not need parental setup';
  END IF;
  INSERT INTO public.parental_controls (user_id, parent_email, enabled)
  VALUES (auth.uid(), clean_email, true)
  ON CONFLICT (user_id) DO UPDATE
    SET parent_email = EXCLUDED.parent_email, enabled = true, updated_at = now();
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.set_parental_controls(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_parental_controls(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.protect_birth_date()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF OLD.birth_date IS NOT NULL AND NEW.birth_date IS DISTINCT FROM OLD.birth_date THEN
    RAISE EXCEPTION 'Birth date cannot be changed after confirmation';
  END IF;
  IF NEW.age_access_override IS DISTINCT FROM OLD.age_access_override THEN
    RAISE EXCEPTION 'Age access override cannot be changed by an account';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.account_age_status()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((
    SELECT CASE
      WHEN p.birth_date IS NULL THEN 'unconfirmed'
      WHEN p.birth_date <= ((now() AT TIME ZONE 'UTC')::date - interval '18 years')::date THEN 'adult'
      WHEN p.birth_date <= ((now() AT TIME ZONE 'UTC')::date - interval '13 years')::date THEN 'safe'
      WHEN p.age_access_override AND EXISTS (
        SELECT 1 FROM public.user_roles AS ur
        WHERE ur.user_id = p.id AND ur.role = 'admin'
      ) THEN 'safe'
      WHEN EXISTS (
        SELECT 1 FROM public.parental_controls AS pc
        WHERE pc.user_id = p.id AND pc.enabled
      ) THEN 'safe'
      ELSE 'parent_required'
    END
    FROM public.profiles AS p
    WHERE p.id = auth.uid()
  ), 'unconfirmed')
$$;

REVOKE ALL ON FUNCTION public.account_age_status() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.account_age_status() TO authenticated, service_role;