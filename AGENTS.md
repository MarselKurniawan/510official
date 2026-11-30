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

## Architecture rules

- App code imports `@/integrations/supabase/app-client` / `app-config.server`; these now point at Lovable Cloud (SUPABASE_* env) — the old external Supabase was dropped because its accounts were unreachable after remix.
- Admin user management runs client-side (`src/lib/admin-users.ts`: signUp on a non-persisting client + admin-only SECURITY DEFINER RPCs) — the app is self-hosted on a VPS where no service-role key exists, so no server code may depend on SUPABASE_SERVICE_ROLE_KEY.
