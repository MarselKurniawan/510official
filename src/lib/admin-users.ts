// Admin user management that runs entirely in the browser against Lovable Cloud
// (sign-up + admin-only database functions), so it works on any host — including
// a self-hosted VPS — without server-side secrets.
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/app-client";

type Role = "admin" | "editor" | "user";
export type AdminUser = { id: string; email: string; role: string; created_at: string };

export async function listAdminUsers(): Promise<AdminUser[]> {
  const { data, error } = await supabase.rpc("admin_list_users");
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminUser[];
}

export async function createAdminUser({ data }: { data: { email: string; password: string; role: Role } }) {
  if (data.password.length < 8) throw new Error("Password must be at least 8 characters");
  // Separate, non-persisting client so the admin stays signed in.
  const temp = createClient(import.meta.env["VITE_SUPABASE_URL"], import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"], {
    auth: { persistSession: false, autoRefreshToken: false, storageKey: "admin-create-user" },
  });
  const { data: res, error } = await temp.auth.signUp({ email: data.email.trim(), password: data.password });
  if (error) throw new Error(error.message);
  const uid = res.user?.id;
  if (!uid || (res.user?.identities && res.user.identities.length === 0)) throw new Error("This email is already registered");
  const { error: rErr } = await supabase.rpc("admin_set_user_role", { _user_id: uid, _role: data.role });
  if (rErr) throw new Error(rErr.message);
  return { id: uid };
}

export async function deleteAdminUser({ data }: { data: { id: string } }) {
  const { error } = await supabase.rpc("admin_revoke_user", { _user_id: data.id });
  if (error) throw new Error(error.message);
  return { ok: true };
}
