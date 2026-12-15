import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

// GET  /api/restaurant  -> the logged-in merchant's shop (or null)
export async function GET(request) {
  const user = await getUser(request);
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  try {
    // TODO (SQL #1): SELECT name, category, address, closing_time
    // from the restaurants table where owner_id is this user.
    const rows = await sql`
    select title, , ____, ____
    from ____
    where ____ = ${user.id}
  `;
      return Response.json(rows[0] ?? null);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// POST /api/restaurant  -> create the shop, or update it if it exists
export async function POST(request) {
  const user = await getUser(request);
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  if (user.user_metadata?.role !== "merchant") {
    return Response.json({ error: "Only merchants can save a shop." }, { status: 403 });
  }

  const { name, category, address, closing_time } = await request.json();
  if (!name || !category || !address || !closing_time) {
    return Response.json({ error: "Fill in all shop fields." }, { status: 400 });
  }

  try {
    // TODO (SQL #2): INSERT a shop with owner_id = user.id and the values above.
    // If this user already has a shop (owner_id is unique), UPDATE it instead:
    // look up "on conflict ... do update set" in PostgreSQL.
    // await sql`...`

    await sql`
  insert into restaurants (____, ____, ____, ____, ____)
  values (${user.id}, ${name}, ${category}, ${address}, ${closing_time})
  on conflict (____) do update set
    name = excluded.____,
    category = excluded.____,
    address = excluded.____,
    closing_time = excluded.____
`;
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
