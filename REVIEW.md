# Review instructions

Failure in this repo means a lead's personal data (name, phone, email, address, licence plate, CPR-related or insurance details) is exposed or sent somewhere it shouldn't be, a lead is lost or not delivered (GoHighLevel, email, delivery status), or production data in Supabase is changed or deleted. Those are always Important.

- A claim about behavior needs a file and a line as evidence.
- If a bug is part of a pattern, say so, so every case gets fixed.
- Flag missing or weakened input validation on public routes (lead form, `/api/leads`, lookups) and anything that logs or returns personal data.
- Flag any change to Supabase migrations, RLS policies, or the `db:push` / `db:push:prod` scripts, and any secret or key that ends up in code, logs, or client bundles.
- When lead delivery changes, check that a failed delivery is still recorded and retried, and that consent handling still holds.
- Skip lockfiles, generated code (`src/lib/db/types.ts`), and anything CI already checks (lint, typecheck, unit tests, build, end-to-end tests).
- Style and naming are a Nit. Report five of those at most.
