"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useUser } from "@/lib/useUser";
import ListingCard from "@/components/ListingCard";

const CATEGORIES = ["All", "Bakery", "Cafe", "Restaurant", "Fast Food", "Desserts"];
const field = "rounded border border-violet-200 bg-white px-3 py-2 text-sm";

export default function Home() {
  const router = useRouter();
  const { user, role } = useUser();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [minDiscount, setMinDiscount] = useState(0);
  const [cart, setCart] = useState({ shop: null, items: {} });
  const [placing, setPlacing] = useState(false);

  // Re-fetch whenever a filter changes (short delay while typing)
  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (category !== "All") params.set("category", category);
        if (minDiscount > 0) params.set("minDiscount", String(minDiscount));
        setListings(await api(`/api/listings?${params}`));
      } catch (e) {
        setError(e.message);
      }
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q, category, minDiscount]);

  function addToCart(l) {
    if (cart.shop && cart.shop.id !== l.restaurant_id) {
      if (!confirm("Your cart has items from another shop. Clear it and start a new cart?")) return;
      setCart({ shop: { id: l.restaurant_id, name: l.restaurant_name }, items: { [l.id]: { listing: l, qty: 1 } } });
      return;
    }
    const current = cart.items[l.id]?.qty || 0;
    if (current >= l.quantity) return;
    setCart({
      shop: { id: l.restaurant_id, name: l.restaurant_name },
      items: { ...cart.items, [l.id]: { listing: l, qty: current + 1 } },
    });
  }

  function removeFromCart(id) {
    const items = { ...cart.items };
    if (items[id].qty > 1) items[id] = { ...items[id], qty: items[id].qty - 1 };
    else delete items[id];
    setCart({ shop: Object.keys(items).length ? cart.shop : null, items });
  }

  const cartList = Object.values(cart.items);
  const total = cartList.reduce((s, i) => s + i.qty * i.listing.discounted_price, 0);

  async function reserve() {
    if (!user) return router.push("/login");
    if (role !== "customer") return setError("Log in with a customer account to reserve items.");
    setPlacing(true);
    setError("");
    try {
      await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          restaurant_id: cart.shop.id,
          items: cartList.map((i) => ({ listing_id: i.listing.id, quantity: i.qty })),
        }),
      });
      setCart({ shop: null, items: {} });
      router.push("/orders");
    } catch (e) {
      setError(e.message);
    }
    setPlacing(false);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Food left at closing time, at a lower price</h1>
      <p className="mb-5 mt-1 text-violet-700">Reserve online, pay cash at the shop when you pick up.</p>

      <div className="mb-5 flex flex-wrap gap-2">
        <input className={`${field} min-w-[200px] flex-1`} placeholder="Search by item or shop" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className={field} value={minDiscount} onChange={(e) => setMinDiscount(Number(e.target.value))}>
          <option value={0}>Any discount</option>
          <option value={30}>30% or more</option>
          <option value={50}>50% or more</option>
        </select>
      </div>

      {error && <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="text-slate-500">Loading offers…</p>}
      {!loading && !error && listings.length === 0 && (
        <p className="text-slate-500">No offers match right now. Try another filter or check back closer to closing time.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} inCart={cart.items[l.id]?.qty} onAdd={addToCart} />
        ))}
      </div>

      {cartList.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 border-t border-violet-200 bg-white p-4 shadow-lg">
          <div className="mx-auto max-w-5xl">
            <p className="mb-2 text-sm font-semibold">Cart · {cart.shop.name}</p>
            <ul className="mb-2 space-y-1 text-sm">
              {cartList.map((i) => (
                <li key={i.listing.id} className="flex items-center justify-between">
                  <span>{i.qty} × {i.listing.title}</span>
                  <span>
                    Rs {i.qty * i.listing.discounted_price}{" "}
                    <button onClick={() => removeFromCart(i.listing.id)} className="ml-2 text-red-600 underline">remove one</button>
                  </span>
                </li>
              ))}
            </ul>
            <button onClick={reserve} disabled={placing} className="w-full rounded bg-amber-400 py-2.5 font-bold text-[#241b3a] disabled:opacity-50">
              {placing ? "Reserving…" : `Reserve · Rs ${total} (pay at shop)`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
