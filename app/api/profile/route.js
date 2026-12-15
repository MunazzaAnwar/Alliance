import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

export async function POST(request) {
  const user = await getUser(request);
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const { name, role } = await request.json();
  if (!name || !["customer", "merchant"].includes(role)) {
    return Response.json({ error: "Name and a valid role are required." }, { status: 400 });
  }

  try {
    await sql`
  insert into profiles (id, name, role)
  values (${user.id}, ${name}, ${role})
`;
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}