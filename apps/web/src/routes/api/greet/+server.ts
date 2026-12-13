import { json } from "@sveltejs/kit";

export async function POST({ request }) {
  try {
    const body = await request.json();
    const name = body?.name;

    if (!name || typeof name !== "string") {
      return json({ error: "Name is required" }, { status: 400 });
    }

    return json({
      message_key: "successGreeting",
      name: name.trim().slice(0, 100),
      source: "SvelteKit",
    });
  } catch {
    return json({ error: "Invalid request" }, { status: 400 });
  }
}
