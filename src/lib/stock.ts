// Server-only. How many of the first drop's pieces are still free.
//
// One counter holds the number of pre-orders that aren't cancelled. Taking a piece
// is a single INCR, so two people ordering at the same moment can never both get the
// last one: whoever pushes the count past the limit gives the piece straight back.
// Cancelling a pre-order in the admin frees its piece; un-cancelling takes it again.
import type { Preorder } from "@/lib/preorders";
import { redis } from "@/lib/redis";
import { DROP_LIMIT } from "@/lib/site";

const HELD = "preorders:held";

// The counter is created on first use from the pre-orders already saved, so orders
// placed before it existed still count
async function ensureCounter() {
  const [current] = await redis(["GET", HELD]);
  if (current !== null) return;
  const [ids] = (await redis(["ZRANGE", "preorders", 0, -1])) as string[][];
  let held = 0;
  if (ids.length > 0) {
    const [records] = (await redis(["MGET", ...ids.map((id) => `preorder:${id}`)])) as (string | null)[][];
    held = records.filter((r): r is string => r !== null).filter((r) => (JSON.parse(r) as Preorder).status !== "cancelled").length;
  }
  await redis(["SET", HELD, held, "NX"]);
}

// Takes one piece. False when the drop is sold out.
export async function takePiece() {
  await ensureCounter();
  const [held] = await redis(["INCR", HELD]);
  if (Number(held) > DROP_LIMIT) {
    await redis(["DECR", HELD]);
    return false;
  }
  return true;
}

export async function returnPiece() {
  await ensureCounter();
  await redis(["DECR", HELD]);
}

// Used when the admin un-cancels an order: it takes its piece back even if that
// goes over the limit, because the admin decided it
export async function retakePiece() {
  await ensureCounter();
  await redis(["INCR", HELD]);
}

export async function piecesLeft() {
  await ensureCounter();
  const [held] = await redis(["GET", HELD]);
  return Math.max(0, DROP_LIMIT - Number(held ?? 0));
}
