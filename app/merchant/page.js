"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, timeLeft } from "@/lib/api";
import { useUser } from "@/lib/useUser";

const CATEGORIES = ["Bakery", "Cafe", "Restaurant", "Fast Food", "Desserts"];
const field = "w-full rounded border border-violet-200 bg-white px-3 py-2 text-sm";
const card = "mb-6 rounded-lg border border-violet-200 bg-white p-5";
const btn = "rounded bg-[#241b3a] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";

export default function MerchantPage() {
  const router = useRouter();
  const { user, role, loading } = useUser();

  const [shop, setShop] = useState({ name: "", category: "Bakery", address: "", closing_time: "21:00" });
  const [hasShop, setHasShop] = useState(false);
  const [item, setItem] = useState({ title: "", description: "", original_price: "", discounted_price: "", quantity: "", pickup_end: "" });
  const [myListings, setMyListings] = useState([]);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  const say = (type, text) => setMsg({ type, text });

  useEffect(() => {
    if (loading) return;
    if (!user || role !== "merchant") { router.push("/login"); return; }
    api("/api/restaurant").then((s) => { if (s) { setShop(s); setHasShop(true); } }).catch(() => {});
    loadListings();
  }, [loading, user, role]);

  const loadListings = () => api("/api/my-listings").then(setMyListings).catch(() => {});

  async function saveShop(e) {
    e.preventDefault();
    try {
      await api("/api/restaurant", { method: "POST", body: JSON.stringify(shop) });
      setHasShop(true);
      say("ok", "Shop profile saved.");
    } catch (err) { say("err", err.message); }
  }

  async function postItem(e) {
    e.preventDefault();
    try {
      await api("/api/listings", {
        method: "POST",
        body: JSON.stringify({
          ...item,
          original_price: Number(item.original_price),
          discounted_price: Number(item.discounted_price),
          quantity: Number(item.quantity),
          pickup_end: new Date(item.pickup_end).toISOString(),
        }),
      });
      setItem({ title: "", description: "", original_price: "", discounted_price: "", quantity: "", pickup_end: "" });
      say("ok", "Item posted. Customers can see it now.");
      loadListings();
    } catch (err) { say("err", err.message); }
  }

  async function confirmPickup(e) {
    e.preventDefault();
    try {
      await api("/api/orders/complete", { method: "POST", body: JSON.stringify({ pickup_code: code.trim().toUpperCase() }) });
      setCode("");
      say("ok", "Pickup confirmed. Order marked as completed.");
    } catch (err) { say("err", err.message); }
  }

  const s = (obj, setter, k) => (e) => setter({ ...obj, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">My shop</h1>
      {msg.text && (
        <p className={`mb-4 rounded p-3 text-sm ${msg.type === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>
      )}

      <section className={card}>
        <h2 className="mb-3 font-semibold">Shop profile</h2>
        <form onSubmit={saveShop} className="space-y-3">
          <input className={field} placeholder="Shop name" required value={shop.name} onChange={s(shop, setShop, "name")} />
          <select className={field} value={shop.category} onChange={s(shop, setShop, "category")}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input className={field} placeholder="Address" required value={shop.address} onChange={s(shop, setShop, "address")} />
          <label className="block text-sm">Closing time
            <input className={`${field} mt-1`} type="time" required value={String(shop.closing_time).slice(0, 5)} onChange={s(shop, setShop, "closing_time")} />
          </label>
          <button className={btn}>Save shop profile</button>
        </form>
      </section>

      <section className={card}>
        <h2 className="mb-3 font-semibold">Post a leftover item</h2>
        {!hasShop && <p className="mb-3 text-sm text-amber-700">Save your shop profile first.</p>}
        <form onSubmit={postItem} className="space-y-3">
          <input className={field} placeholder="Item title (e.g. Assorted pastries box)" required value={item.title} onChange={s(item, setItem, "title")} />
          <textarea className={field} placeholder="Description" rows={2} value={item.description} onChange={s(item, setItem, "description")} />
          <div className="grid grid-cols-3 gap-2">
            <input className={field} type="number" min="1" placeholder="Original Rs" required value={item.original_price} onChange={s(item, setItem, "original_price")} />
            <input className={field} type="number" min="1" placeholder="Discount Rs" required value={item.discounted_price} onChange={s(item, setItem, "discounted_price")} />
            <input className={field} type="number" min="1" placeholder="Quantity" required value={item.quantity} onChange={s(item, setItem, "quantity")} />
          </div>
          <label className="block text-sm">Pick up before
            <input className={`${field} mt-1`} type="datetime-local" required value={item.pickup_end} onChange={s(item, setItem, "pickup_end")} />
          </label>
          <button disabled={!hasShop} className={btn}>Post item</button>
        </form>
      </section>

      <section className={card}>
        <h2 className="mb-3 font-semibold">Confirm a pickup</h2>
        <form onSubmit={confirmPickup} className="flex gap-2">
          <input className={field} placeholder="Customer's pickup code" required value={code} onChange={(e) => setCode(e.target.value)} />
          <button className={btn}>Confirm</button>
        </form>
      </section>

      <section className={card}>
        <h2 className="mb-3 font-semibold">My listings</h2>
        {myListings.length === 0 && <p className="text-sm text-slate-500">You haven't posted anything yet.</p>}
        <ul className="divide-y divide-violet-100">
          {myListings.map((l) => (
            <li key={l.id} className="flex justify-between py-2 text-sm">
              <span>{l.title} · Rs {l.discounted_price}</span>
              <span className="text-slate-500">{l.quantity} left · {timeLeft(l.pickup_end)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
