import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

// GET /api/my-listings -> the merchant's own listings
export async function GET(request) {
  const user = await getUser(request);
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  try {
    // TODO (SQL #6): SELECT the listings that belong to the restaurant owned
    // by this user. Return: id, title, discounted_price, quantity, pickup_end.
    // Newest first (created_at).
    const rows = []; // replace with: await sql`...`
    return Response.json(rows);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
