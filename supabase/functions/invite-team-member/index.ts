import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM_EMAIL = Deno.env.get("DARIVA_FROM_EMAIL");
const PUBLIC_URL = Deno.env.get("DARIVA_PUBLIC_URL") || "https://www.dariva.co";

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ error: "Sign in as the Dariva super administrator." }, { status: 401 });
  if (!RESEND_API_KEY || !FROM_EMAIL) return Response.json({ error: "Email is not configured. Add RESEND_API_KEY and DARIVA_FROM_EMAIL to Supabase Edge Function secrets before sending team invitations." }, { status: 503 });

  const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { data: userData, error: userError } = await adminClient.auth.getUser(authorization.slice(7));
  if (userError || !userData.user) return Response.json({ error: "Your session is invalid. Sign in again." }, { status: 401 });

  const { data: roles, error: roleError } = await adminClient.from("user_roles").select("role").eq("user_id", userData.user.id);
  if (roleError || !roles?.some((row) => row.role === "super_admin")) return Response.json({ error: "Only Dariva's super administrator can invite team members." }, { status: 403 });

  const body = await request.json().catch(() => null);
  const email = String(body?.email || "").trim().toLowerCase();
  const role = String(body?.role || "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!["admin", "coach", "partner"].includes(role)) return Response.json({ error: "Choose an allowed team role." }, { status: 400 });

  const { data: existingProfile, error: profileError } = await adminClient
    .from("profiles").select("id").eq("email", email).maybeSingle();
  if (profileError) return Response.json({ error: "Could not check the existing account." }, { status: 500 });

  let invitationId: string | null = null;
  let expiresAt: string | null = null;
  if (existingProfile?.id) {
    const { data: existingRoles } = await adminClient.from("user_roles").select("role").eq("user_id", existingProfile.id);
    if (existingRoles?.some((entry) => entry.role === role)) return Response.json({ error: "That account already has this role." }, { status: 409 });
    const { error: roleInsertError } = await adminClient.from("user_roles").insert({ user_id: existingProfile.id, role });
    if (roleInsertError) return Response.json({ error: roleInsertError.message }, { status: 409 });
    const { data: invitation, error: inviteError } = await adminClient.from("admin_invitations").insert({
      email, role, invited_by: userData.user.id, invited_user_id: existingProfile.id,
      status: "accepted", accepted_at: new Date().toISOString(), expires_at: new Date().toISOString()
    }).select("id").single();
    if (inviteError) return Response.json({ error: inviteError.message }, { status: 409 });
    invitationId = invitation.id;
  } else {
    const { data: invitation, error: inviteError } = await adminClient.from("admin_invitations").insert({
      email, role, invited_by: userData.user.id, status: "pending",
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    }).select("id,expires_at").single();
    if (inviteError) return Response.json({ error: inviteError.message }, { status: 409 });
    invitationId = invitation.id;
    expiresAt = invitation.expires_at;
  }

  const html = "<p>You have been invited to join the Dariva.co platform.</p><p>Invited role: <strong>" + role.replaceAll("<", "&lt;") + "</strong></p><p>Use the same email address as this invitation to register or sign in:</p><p><a href=\"" + PUBLIC_URL + "/portal\">Open Dariva Portal</a></p><p>This invitation expires in seven days. If you were not expecting it, contact dariva.co001@gmail.com.</p>";
  const send = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM_EMAIL, to: [email], subject: "Your Dariva.co platform invitation", html })
  });
  const result = await send.json().catch(() => ({}));
  if (!send.ok) {
    if (!existingProfile?.id && invitationId) {
      await adminClient.from("admin_invitations").update({ status: "revoked" }).eq("id", invitationId);
    }
    return Response.json({
      invited: true,
      role_assigned: Boolean(existingProfile?.id),
      email_sent: false,
      error: "The role/invitation was recorded, but the email provider returned: " + (result.message || send.statusText)
    }, { status: 202 });
  }
  return Response.json({ invited: true, email, role, expires_at: expiresAt, invitation_id: invitationId, email_id: result.id });
});
