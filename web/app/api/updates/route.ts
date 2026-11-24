import { byId, catalogProductId, vehicleFsd } from "../../../lib/catalog";
import { updates } from "../../../lib/collector";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("product");
  if (id && !Object.hasOwn(byId, catalogProductId(id))) return Response.json({ error:"未知产品" }, { status:404 });
  const result = await updates();
  const items = id ? result.items.filter(item => item.product_ids.includes(id) ||
    (id === "starbase" && item.product_ids.some(product => catalogProductId(product) === id)) ||
    (vehicleFsd.includes(id) && item.product_ids.includes("fsd_supervised"))) : result.items;
  return Response.json({ ...result, items }, { headers: { "Cache-Control": "public, max-age=120, stale-while-revalidate=300" } });
}
