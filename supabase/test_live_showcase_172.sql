BEGIN;
SELECT set_config('request.jwt.claim.sub',(SELECT user_id::text FROM public.platform_admins LIMIT 1),true);
SELECT set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('request.jwt.claim.sub'),'role','authenticated')::text,true);
SET LOCAL ROLE authenticated;
WITH x AS (SELECT public.admin_live_showcase_172() AS d, public.admin_metrics_358() AS m)
SELECT d->>'version' AS version,
 d->'users'=m->'users' AS users_match,
 d->'farms'=m->'farms' AS farms_match,
 d->'active_calves'=m->'active_calves' AS calves_match,
 d->'all_calves'=m->'all_calves' AS all_calves_match,
 jsonb_array_length(d->'calf_history') AS history_days,
 jsonb_array_length(d->'hourly_usage') AS hours,
 d->'activities' AS activities
FROM x;
ROLLBACK;
