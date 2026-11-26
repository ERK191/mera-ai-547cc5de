CREATE OR REPLACE FUNCTION public.consume_message(_limit integer DEFAULT 300)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _uid uuid := auth.uid();
  _week date := date_trunc('week', now() AT TIME ZONE 'UTC')::date;
  _used integer;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  INSERT INTO public.weekly_usage(user_id, week_start, count) VALUES (_uid, _week, 0) ON CONFLICT DO NOTHING;
  UPDATE public.weekly_usage SET count = count + 1
  WHERE user_id = _uid AND week_start = _week AND count < 300
  RETURNING count INTO _used;
  IF _used IS NULL THEN RETURN -1; END IF;
  RETURN 300 - _used;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_message(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_message(integer) TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.weekly_usage FROM authenticated, anon;
GRANT SELECT ON public.weekly_usage TO authenticated;
GRANT ALL ON public.weekly_usage TO service_role;