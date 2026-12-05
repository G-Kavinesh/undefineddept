import { piecesLeft } from "@/lib/stock";
import { DROP_LIMIT } from "@/lib/site";

// How many pieces of the first drop are left, for the product page. Never cached:
// it changes with every pre-order.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ left: await piecesLeft(), limit: DROP_LIMIT }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Checking stock failed", err);
    return Response.json({ error: "Could not check stock" }, { status: 500 });
  }
}
