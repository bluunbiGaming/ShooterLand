/*
 * BLUUNBI Pages Function starter.
 * Configure Cloudflare Access (or another verified auth provider) in front of
 * this endpoint before using it with real player accounts.
 *
 * This example expects Cloudflare Access to validate requests and provide
 * Cf-Access-Jwt-Assertion. For production, verify the JWT signature/audience
 * server-side or use a trusted auth integration; do not rely on an unverified
 * JWT payload as proof of identity.
 */
function readJwtPayload(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part));
  } catch {
    return null;
  }
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return Response.json({ error: "D1 binding DB is not configured." }, { status: 503 });
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  const payload = token ? readJwtPayload(token) : null;
  if (!payload?.sub) return Response.json({ error: "Authentication required." }, { status: 401 });

  // IMPORTANT: Verify JWT signature and AUD in production before trusting sub.
  const userId = String(payload.sub);
  const player = await env.DB.prepare(
    "SELECT user_id, gamer_tag, ram, level, room_tier, background_key, show_hotspots FROM players WHERE user_id = ?"
  ).bind(userId).first();

  if (!player) {
    await env.DB.prepare("INSERT INTO players (user_id) VALUES (?)").bind(userId).run();
    const created = await env.DB.prepare(
      "SELECT user_id, gamer_tag, ram, level, room_tier, background_key, show_hotspots FROM players WHERE user_id = ?"
    ).bind(userId).first();
    return Response.json({ player: created, inventory: [], placements: [], achievements: [] });
  }

  const [inventory, placements, achievements] = await Promise.all([
    env.DB.prepare("SELECT item_id, acquired_at FROM inventory WHERE user_id = ?").bind(userId).all(),
    env.DB.prepare("SELECT item_id, x, y, scale, layer_order FROM room_placements WHERE user_id = ?").bind(userId).all(),
    env.DB.prepare("SELECT achievement_id, unlocked_at FROM achievements WHERE user_id = ?").bind(userId).all()
  ]);
  return Response.json({ player, inventory: inventory.results, placements: placements.results, achievements: achievements.results });
}

export async function onRequestPost() {
  return Response.json({
    error: "Profile writes are intentionally not enabled in this starter scaffold.",
    nextStep: "Implement authenticated, validated server-side actions for purchases, rewards, placements, and profile changes."
  }, { status: 501 });
}
