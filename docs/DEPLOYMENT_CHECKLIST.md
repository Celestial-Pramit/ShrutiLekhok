# Deployment and Sifat handoff

## Current contract

The owner applied 018 to oxhibajzfxhhxgupwzpn. Migrations 001–017 remain intact. Next migration is 019. There are no new public signatures or type changes. Keep config/assistant-bd.json, the applied SQL snapshot and [review sheet](FAQ_REVIEW.md) together. The old validator rejects v2 and can silently serve stale v1. **Deploy the updated saved bundle before recording.**

1. Integrate feat/db-foundation through the team branch workflow. Recheck conflicts against the latest backend and UI heads. The tested backend preview was e8acba8. No backend or UI components were edited.
2. Use the authenticated user client. Recheck active profile server-side. Keep personal results private and uncached. Handle 42501 as access denied, PT409 as a state conflict and PT429 as a temporary limit. Map other booking failures to safe text and reload the plan. Retry messages with the same request key.
3. Render both locales from get_policy_faqs. Require bd-2025-12-10-v2 and 20 topics per locale. Show review status. Keep search_policy empty until approval. Use the saved copy after timeout. Never put unreviewed answers in model context. Check form and education links on page 6. Keep model use off unless provider and privacy controls are ready.
4. Keep decisions attached to nominations. Refresh plan_progress after edits. Require scribe RECHECK then student CONFIRM for stale accepted arrangements. Do not treat a reported missed milestone as a hard stop. Refresh contact permission on every reveal.
5. Run [verification](TEST_RESULTS.md), including the merged backend’s demo-rpcs script with the private credential directory. Smoke-test HTTPS login, redirect allowlist, logout, role switching, mobile, keyboard and error states. Check the public documentation and disclosures before release.

## Backup and recovery

- Owner only. Record the project ref, UTC time, release SHA and migration list. Check [available Supabase backups](https://supabase.com/docs/guides/platform/backups) and confirm the recovery point and restore procedure. Do not assume retention or point-in-time recovery is enabled.
- For an additional logical export, use a trusted host with the CLI and Docker. Set BACKUP_DIR to a new encrypted folder outside Git. Confirm the linked target first. Run the following from PowerShell and stop on any error.

```powershell
if (-not $env:BACKUP_DIR) { throw "Choose an encrypted backup folder" }
npx supabase migration list --remote
if ($LASTEXITCODE) { throw "Check target" }
npx supabase db dump --remote --schema public,private -f "$env:BACKUP_DIR/schema.sql"
if ($LASTEXITCODE) { throw "Schema export failed" }
npx supabase db dump --remote --schema public,private --data-only --use-copy -f "$env:BACKUP_DIR/data.sql"
if ($LASTEXITCODE) { throw "Data export failed" }
Get-ChildItem -LiteralPath $env:BACKUP_DIR -File | Get-FileHash
```

- These files cover application schemas only. Auth identities, storage objects, settings and secrets require separate recovery planning. Restore only to a disposable environment with matching Auth IDs and prerequisites. Check foreign keys, triggers, row counts, grants and test logins before relying on recovery. No backup or restore was performed during this review.
- Prefer a forward repair for shared data. Never use a linked reset or truncate shared tables. Pause writes and coordinate owner recovery if the shared project is damaged.

## Repeatable demo reset

For nonpersistent practice use check.sql and audit.sql on the original fixture. For a changed state start a fresh isolated Supabase project, verify its ref, apply 001–018, create the five synthetic Auth identities in seed.sql with matching student and scribe metadata and provision only sl-admin as ADMIN via the owner procedure in [database design](DATABASE_DESIGN.md). Run seed.sql once, then catalog.sql and both checks. Point only the rehearsal app at the copy. The seed marker makes a rerun a no-op. It cannot undo decisions, move dates or clear messages. Retire the disposable copy after rehearsal.
