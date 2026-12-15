"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { api } from "@/lib/api";

const field = "w-full rounded border border-violet-200 bg-white px-3 py-2";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { name: form.name, role: form.role } },
      });
      if (error) { setError(error.message); setBusy(false); return; }
      // Saves the profile row in your database (your /api/profile route)
      try {
        if (data.session) await api("/api/profile", { method: "POST", body: JSON.stringify({ name: form.name, role: form.role }) });
      } catch (err) {
        console.warn("Profile not saved yet:", err.message);
      }
      router.push(form.role === "merchant" ? "/merchant" : "/");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
      if (error) { setError(error.message); setBusy(false); return; }
      router.push(data.user.user_metadata?.role === "merchant" ? "/merchant" : "/");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">{mode === "login" ? "Log in" : "Create your account"}</h1>
      <form onSubmit={submit} className="space-y-3">
        {mode === "signup" && (
          <>
            <input className={field} placeholder="Full name" required value={form.name} onChange={set("name")} />
            <select className={field} value={form.role} onChange={set("role")}>
              <option value="customer">I want to buy food (customer)</option>
              <option value="merchant">I own a shop (merchant)</option>
            </select>
          </>
        )}
        <input className={field} type="email" placeholder="Email" required value={form.email} onChange={set("email")} />
        <input className={field} type="password" placeholder="Password (6+ characters)" minLength={6} required value={form.password} onChange={set("password")} />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded bg-[#241b3a] py-2.5 font-semibold text-white disabled:opacity-50">
          {busy ? "Please wait…" : mode === "login" ? "Log in" : "Sign up"}
        </button>
      </form>
      <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }} className="mt-4 text-sm text-violet-700 underline">
        {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
      </button>
    </div>
  );
}
