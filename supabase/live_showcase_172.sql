BEGIN;
CREATE OR REPLACE FUNCTION public.admin_live_showcase_172()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  base jsonb;
  exclusions jsonb;
  result jsonb;
BEGIN
  IF auth.uid() IS NULL OR public.is_platform_admin() IS NOT TRUE THEN
    RAISE EXCEPTION 'Keine Administratorberechtigung' USING ERRCODE = '42501';
  END IF;
  base := public.admin_live_showcase_170();
  exclusions := public.admin_dashboard_exclusions();
  IF jsonb_typeof(exclusions->'placeholder_farm_ids') IS DISTINCT FROM 'array' OR jsonb_typeof(exclusions->'admin_user_ids') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Ausschlussliste fehlt';
  END IF;
  WITH f AS MATERIALIZED (
    SELECT id, created_at FROM public.farms WHERE id::text NOT IN (SELECT jsonb_array_elements_text(exclusions->'placeholder_farm_ids'))
  ), c AS MATERIALIZED (
    SELECT c.* FROM public.calves c JOIN f ON f.id=c.farm_id
  ), days AS (
    SELECT d::date AS day, ((d::date+1)::timestamp AT TIME ZONE 'Europe/Berlin') AS day_end
    FROM generate_series(((now() AT TIME ZONE 'Europe/Berlin')::date-89)::timestamp, (now() AT TIME ZONE 'Europe/Berlin')::date::timestamp, interval '1 day') d
  ), usage_rows AS (
    SELECT d.day, x.span FROM public.platform_usage_daily_353 d CROSS JOIN LATERAL unnest(d.spans) x(span)
    WHERE d.day BETWEEN (now() AT TIME ZONE 'UTC')::date-29 AND (now() AT TIME ZONE 'UTC')::date
      AND d.user_id::text NOT IN (SELECT jsonb_array_elements_text(exclusions->'admin_user_ids'))
  ), hourly AS (
    SELECT extract(hour FROM (((u.day::timestamp + h*interval '1 hour') AT TIME ZONE 'UTC') AT TIME ZONE 'Europe/Berlin'))::int AS hour,
      sum(greatest(0,least(upper(u.span),(h+1)*3600)-greatest(lower(u.span),h*3600))) AS seconds
    FROM usage_rows u CROSS JOIN generate_series(0,23) h GROUP BY 1
  )
  SELECT jsonb_build_object(
    'version','1.7.2','updated_at',now(),
    'calf_history',(SELECT jsonb_agg(jsonb_build_object('day',d.day,
      'all_calves',(SELECT count(*) FROM c WHERE created_at<d.day_end),
      'active_calves',CASE WHEN d.day=(now() AT TIME ZONE 'Europe/Berlin')::date THEN (base->>'active_calves')::bigint ELSE (SELECT count(*) FROM c WHERE created_at<d.day_end AND (archived_at IS NULL OR archived_at>=d.day_end)) END,
      'archived_calves',(SELECT count(*) FROM c WHERE created_at<d.day_end AND archived_at<d.day_end)) ORDER BY d.day) FROM days d),
    'hourly_usage',(SELECT jsonb_agg(jsonb_build_object('hour',h,'usage_seconds',coalesce(a.seconds,0),'usage_minutes',coalesce(a.seconds,0)/60.0) ORDER BY h) FROM generate_series(0,23) h LEFT JOIN hourly a ON a.hour=h),
    'activities',jsonb_build_object(
      'task_completions',(SELECT count(*) FROM public.calf_task_completions_320 t JOIN f ON f.id=t.farm_id),
      'work_completed',(SELECT count(*) FROM public.farm_work_done_340 t JOIN f ON f.id=t.farm_id),
      'box_moves',(SELECT count(*) FROM public.calf_box_moves t JOIN f ON f.id=t.farm_id),
      'departures',(SELECT count(*) FROM public.calf_departures_320 t JOIN f ON f.id=t.farm_id),
      'feeding_entries',(SELECT count(*) FROM public.calf_feeding_rounds t JOIN f ON f.id=t.farm_id),
      'new_calves_7d',(SELECT count(*) FROM c WHERE created_at>=now()-interval '7 days'),
      'new_farms_7d',(SELECT count(*) FROM f WHERE created_at>=now()-interval '7 days')),
    'regions',NULL,'regions_available',false,
    'calf_history_estimated',true
  ) INTO result;
  RETURN base || result;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_live_showcase_172() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_live_showcase_172() TO authenticated;
COMMIT;
