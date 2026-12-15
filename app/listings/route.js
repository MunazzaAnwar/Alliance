import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

// GET /api/listings?q=&category=&minDiscount=   (public: anyone can browse)
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const minDiscount = Number(searchParams.get("minDiscount") || 0);

  try {
    // TODO (SQL #3): join listings with restaurants and return these columns:
    //   id, restaurant_id, restaurant_name, category, address, title,
    //   description, original_price, discounted_price, quantity, pickup_end
    //
    // Always keep only listings that: status = 'active', quantity > 0,
    // and pickup_end is still in the future. Order by pickup_end (soonest first).
    //
    // Filters, applied ONLY when the value was given:
    //   q            -> title or restaurant name contains the text (case-insensitive)
    //   category     -> restaurant category equals it
    //   minDiscount  -> discount percent ((original - discounted) / original * 100) >= it
    //
    // Hint: in the postgres library you can add optional parts with
    // ${ condition ? sql`and ...` : sql`` }
    const rows = []; // replace with: await sql`...`
    return Response.json(rows);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

// POST /api/listings  -> merchant posts a leftover item
export async function POST(request) {
  const user = await getUser(request);
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  if (user.user_metadata?.role !== "merchant") {
    return Response.json({ error: "Only merchants can post items." }, { status: 403 });
  }

  const { title, description, original_price, discounted_price, quantity, pickup_end } =
    await request.json();

  if (!title || !(original_price > 0) || !(discounted_price > 0) || !(quantity > 0) || !pickup_end) {
    return Response.json({ error: "Fill in all item fields." }, { status: 400 });
  }
  if (discounted_price >= original_price) {
    return Response.json({ error: "Discounted price must be lower than the original price." }, { status: 400 });
  }

  try {
    // TODO (SQL #4): find the id of the restaurant owned by this user (user.id).
    // If there is none, return a 400 error: "Save your shop profile first."
    // TODO (SQL #5): INSERT a listing for that restaurant with the values above.
    // const shop = await sql`...`
    // await sql`...`
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
