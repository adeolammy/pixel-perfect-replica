<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep application tracking validation and date helpers in `src/lib/application-tracking.ts`, and persist tracking edits through an authenticated server function using user-scoped RLS; this shares rules between tests and UI without bypassing owner access.
- Render tracking controls in a dedicated application tracker inside applied job cards; this keeps the same tracker available in Applied and All Jobs details.
- AI interview prep runs in `src/lib/interview-prep.functions.ts` (authenticated server fn, user-scoped client, saves to `jobs.interview_prep`); keeps prompts and the gateway key server-side while matching/scoring stays in local scripts.
- Keep candidate profile validation in `src/lib/candidate-profile.ts` and reads/writes in authenticated server functions scoped to the owner; structured background lists and native search arrays give local scripts a single persisted source without moving scoring into the dashboard.
- CV import: browser extracts PDF/DOCX text (unpdf, mammoth), `src/lib/cv-import.functions.ts` structures it via AI Gateway, and `mergeCvIntoProfile` (src/lib/cv-import.ts) only appends background to the unsaved draft; keeps targeting manual and file bytes off the server.
- Keep job sort/salary filter rules in `src/lib/job-filters.ts` (tested); salary is free text, so unparseable or hourly salaries never hide a job.
