import { NextResponse } from "next/server";
import { requireUser } from "../_lib/auth";
import { PLANS } from "@/lib/plans";

export async function POST(request: Request) {
  try {
    const { user, admin } = await requireUser(request);
    const body = await request.json();
    const plan = PLANS.find(p => p.name === body.planName);
    if (!plan) return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
    const prefix = String(body.prefix || "TOXIC").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 16) || "TOXIC";
    const { error } = await admin.from("key_requests").insert({ user_id: user.id, plan_name: plan.name, custom_prefix: prefix, status: "pending" });
    if (error) throw error;
    return NextResponse.json({ ok: true, message: "Request submitted." });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Request failed." }, { status: 401 });
  }
}
