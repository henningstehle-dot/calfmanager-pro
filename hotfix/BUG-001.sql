-- Existing invoker-rights trigger functions must be able to call this read-only predicate.
-- The predicate still requires an active platform admin and a private transaction context.
BEGIN;
GRANT EXECUTE ON FUNCTION public.admin_farm_delete_is_authorized(uuid) TO authenticated, service_role;
COMMIT;
