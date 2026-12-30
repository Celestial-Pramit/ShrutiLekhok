## Summary
<!-- Briefly describe what changed and why. -->

## Document / Section Reference
<!-- e.g. docs/PRD.md FR-04, docs/BUSINESS_RULES.md §2, docs/STATE_MACHINES.md §4 -->

## Impact Checklist
- [ ] Matches PRD, Business Rules, and State Machines (no invented policy rules)
- [ ] Server-side validation (Zod) and auth/ownership checks present where applicable
- [ ] RLS respected (no service-role leak, no private phone/evidence exposure)
- [ ] UI distinguishes platform verification from `Student-reported` authority approval
- [ ] Database changes use migrations (no dashboard-only edits)
- [ ] No secrets or real personal data committed

## Verification
- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
