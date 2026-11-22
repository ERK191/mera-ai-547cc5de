CREATE TABLE public.weekly_usage (
  user_id uuid NOT NULL,
  week_start date NOT NULL,
  count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, week_start)
);
GRANT SELECT ON public.weekly_usage TO authenticated;
GRANT ALL ON public.weekly_usage TO service_role;
ALTER TABLE public.weekly_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own usage" ON public.weekly_usage FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.consume_message(_limit integer DEFAULT 300)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _week date := date_trunc('week', now())::date;
  _used integer;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  INSERT INTO public.weekly_usage(user_id, week_start, count) VALUES (_uid, _week, 0)
  ON CONFLICT DO NOTHING;
  UPDATE public.weekly_usage SET count = count + 1
  WHERE user_id = _uid AND week_start = _week AND count < _limit
  RETURNING count INTO _used;
  IF _used IS NULL THEN RETURN -1; END IF;
  RETURN _limit - _used;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_message(integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.consume_message(integer) TO authenticated;