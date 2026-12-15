import { supabase } from "./supabase";

// Set NEXT_PUBLIC_MOCK=true in .env.local to preview the browse page
// before your backend exists. Remove it once your API routes work.
const MOCK = process.env.NEXT_PUBLIC_MOCK === "true";
const inHours = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();

const mockListings = [
  { id: 1, restaurant_id: 1, restaurant_name: "Gulberg Bakers", category: "Bakery", address: "MM Alam Rd, Lahore", title: "Assorted pastries box", description: "6 pastries from today's bake", original_price: 1200, discounted_price: 600, quantity: 4, pickup_end: inHours(2) },
  { id: 2, restaurant_id: 2, restaurant_name: "Brew & Co", category: "Cafe", address: "DHA Phase 5, Lahore", title: "Club sandwich", description: "Chicken club with fries", original_price: 750, discounted_price: 400, quantity: 3, pickup_end: inHours(1) },
];

// Calls your backend. Attaches the logged-in user's token so the
// API route can check who is making the request.
export async function api(path, options = {}) {
  if (MOCK && path.startsWith("/api/listings")) return mockListings;

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "Something went wrong. Try again.");
  return body;
}

export function timeLeft(iso) {
  const mins = Math.floor((new Date(iso) - Date.now()) / 60000);
  if (mins <= 0) return "Closed";
  if (mins < 60) return `${mins} min left`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m left`;
}

export const discountPct = (orig, disc) =>
  Math.round(((orig - disc) / orig) * 100);
