import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

// Random pickup code, e.g. "K7P2QX". (Not SQL - this is plain JavaScript.)
function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// POST /api/orders  body: { restaurant_id, items: [{ listing_id, quantity }] }
export async function POST(request) {
  const user = await getUser(request);
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });
  if (user.user_metadata?.role !== "customer") {
    return Response.json({ error: "Only customers can reserve items." }, { status: 403 });
  }

  const { restaurant_id, items } = await request.json();
  if (!restaurant_id || !Array.isArray(items) || items.length === 0) {
    return Response.json({ error: "Your cart is empty." }, { status: 400 });
  }

  try {
    const pickupCode = makeCode();

    // Everything inside sql.begin is ONE transaction: if anything throws,
    // all of it is rolled back and stock is never reduced by a failed order.
    await sql.begin(async (tx) => {
      let total = 0;
      const lines = [];

      for (const item of items) {
        // TODO (SQL #7): reduce this listing's quantity by item.quantity ONLY IF
        // enough stock remains, the listing belongs to restaurant_id, is
        // 'active' and not expired. Use UPDATE ... WHERE ... RETURNING the
        // discounted_price (and title). One statement, so two customers can
        // never take the same last item.
        const updated = []; // replace with: await tx`...`

        if (updated.length === 0) {
          throw new Error("Not enough stock for one of the items. Refresh and try again.");
        }
        total += Number(updated[0].discounted_price) * item.quantity;
        lines.push({ listing_id: item.listing_id, quantity: item.quantity, price: updated[0].discounted_price });
      }

      // TODO (SQL #8): INSERT the order (customer_id = user.id, restaurant_id,
      // pickup_code = pickupCode, total_amount = total) and get its id back (RETURNING).
      // const [order] = await tx`...`

      // TODO (SQL #9): INSERT one order_items row per entry in `lines`
      // (order_id, listing_id, quantity, price).
    });

    return Response.json({ ok: true, pickup_code: pickupCode });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}

// GET /api/orders -> the customer's orders
export async function GET(request) {
  const user = await getUser(request);
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  try {
    // TODO (SQL #10): SELECT this user's orders (customer_id = user.id), newest
    // first, joined with restaurants. Return for each order:
    //   id, restaurant_name, status, total_amount, pickup_code, created_at,
    //   items       -> list of { title, quantity }   (hint: json_agg, or a 2nd query)
    //   money_saved -> sum of (original_price - price paid) * quantity
    const rows = []; // replace with: await sql`...`
    return Response.json(rows);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
