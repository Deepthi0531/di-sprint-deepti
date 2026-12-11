<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All billing and scheduling rules (rate, pause rules, bill maths, seed data, reducer) live in `src/lib/dairy.ts` as pure functions; components only render and dispatch. Why: one tested source of truth shared by all three role views.
- App state is one `useReducer` in `src/routes/index.tsx`, passed down as props; no backend. Why: the user asked for local state so the three roles update each other instantly.
- The active role view is the `view` search param on `/`, not component state. Why: role switching must be linkable and keep shared state mounted.
- Role views live in `src/components/dairy/`, one file per role. Why: keeps the code modular and easy to read.
- Rule tests live in `src/test/dairy.test.ts`; update them when a billing or pause rule changes.
