import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

// POST /api/orders/complete  body: { pickup_code }
export async function POST(request) {
  const user = await getUser(request);
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  if (user.user_metadata?.role !== "merchant") {
    return Response.json({ error: "Only merchants can confirm pickups." }, { status: 403 });
  }

  const { pickup_code } = await request.json();
  if (!pickup_code) return Response.json({ error: "Enter the pickup code." }, { status: 400 });

  try {
    // TODO (SQL #11): UPDATE orders SET status = 'completed' WHERE the
    // pickup_code matches, status is still 'reserved', AND the order's
    // restaurant is owned by this user (user.id). RETURNING id.
    const updated = []; // replace with: await sql`...`

    if (updated.length === 0) {
      return Response.json({ error: "Code not found, already used, or not for your shop." }, { status: 404 });
    }
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
