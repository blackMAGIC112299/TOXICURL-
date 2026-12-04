import { createClient } from "@supabase/supabase-js";
import { getAdminClient } from "@/lib/supabase-admin";

export async function requireUser(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("Unauthorized");
  const authClient = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) throw new Error("Unauthorized");
  return { user: data.user, admin: getAdminClient() };
}

export async function requireOwner(request: Request) {
  const context = await requireUser(request);
  const { data: profile, error } = await context.admin.from("profiles").select("role").eq("id", context.user.id).single();
  if (error || profile?.role !== "owner") throw new Error("Owner access required.");
  return context;
}
