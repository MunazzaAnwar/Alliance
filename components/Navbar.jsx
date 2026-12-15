"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useUser } from "@/lib/useUser";

export default function Navbar() {
  const { user, role } = useUser();
  const router = useRouter();

  async function logout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  const link = "rounded px-3 py-1.5 text-sm text-violet-100 hover:bg-white/10";

  return (
    <header className="bg-[#241b3a]">
      <nav className="mx-auto flex max-w-5xl items-center gap-1 px-4 py-3">
        <Link href="/" className="mr-auto text-xl font-bold text-amber-400">
          DuskDeals
        </Link>
        <Link href="/" className={link}>Offers</Link>
        {role === "merchant" && <Link href="/merchant" className={link}>My shop</Link>}
        {role === "customer" && <Link href="/orders" className={link}>My orders</Link>}
        {user ? (
          <button onClick={logout} className={link}>Log out</button>
        ) : (
          <Link href="/login" className="rounded bg-amber-400 px-3 py-1.5 text-sm font-semibold text-[#241b3a]">
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}
