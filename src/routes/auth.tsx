import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/app-client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — 510" },
      { name: "description", content: "Sign in to the 510 admin panel." },
      { property: "og:title", content: "Sign in — 510" },
      { property: "og:description", content: "Sign in to the 510 admin panel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Local session read (no network round-trip) so the form paints instantly.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);


  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      navigate({ to: "/admin", replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link to="/" className="text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-foreground">
          ← 510
        </Link>
        <h1 className="mt-6 text-3xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">Admin panel access. New accounts are invite-only.</p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-border bg-transparent rounded-md px-3 py-2 text-sm focus:border-foreground outline-none"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Password</label>
            <div className="relative">
            <input
              type={show ? "text" : "password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border border-border bg-transparent rounded-md px-3 py-2 text-sm focus:border-foreground outline-none pr-16"
            />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 mt-1 -translate-y-1/2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
              {show ? "Hide" : "Show"}
            </button>
            </div>
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-foreground text-background rounded-md py-3 text-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
