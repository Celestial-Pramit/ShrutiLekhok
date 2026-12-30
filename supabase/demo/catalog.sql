-- Read-only release inventory. Compare against SECURITY_AUDIT.md before promotion.
with routines as (
 select n.nspname ns,p.proname name,p.prosecdef definer,p.proconfig settings,
 has_function_privilege('anon',p.oid,'execute') anon,
 has_function_privilege('authenticated',p.oid,'execute') signed
 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname in ('private','public')
), relations as (
 select n.nspname ns,c.relname name,c.relkind kind,c.relrowsecurity rls,
 has_table_privilege('anon',c.oid,'select,insert,update,delete,truncate,references,trigger') anon,
 has_table_privilege('authenticated',c.oid,'select,insert,update,delete,truncate,references,trigger') signed
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname in ('private','public') and c.relkind in ('r','v')
)
select
 (select count(*) from routines where ns='public' and signed) authenticated_rpcs,
 array(select name from routines where anon) anonymous_rpcs,
 array(select name from routines where ns='private' and signed) exposed_helpers,
 array(select name from routines where not coalesce('search_path=""'=any(settings),false)) unexpected_paths,
 (select count(*) from relations where kind='r') tables,
 array(select name from relations where kind='v' order by name) views,
 array(select name from relations where kind='r' and not rls) missing_rls,
 array(select name from relations where anon or (ns='private' and signed)) unexpected_relations,
 array(select attname from pg_attribute where attrelid='public.profiles'::regclass and attnum>0
 and has_column_privilege('authenticated',attrelid,attnum,'update')) editable,
 (select count(*) from private.districts) districts,
 (select count(*) from private.policy_sections where faq_id is not null) faq_rows,
 (select count(human_reviewed_at) from private.policy_sections where faq_id is not null) reviewed,
 (select count(*) from auth.users where email in ('sl-student@example.com','sl-student2@example.com',
 'sl-scribe@example.com','sl-backup@example.com','sl-admin@example.com')) fixture_accounts;
