import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM_EMAIL = Deno.env.get("DARIVA_FROM_EMAIL");
const ADMIN_EMAIL = Deno.env.get("DARIVA_ADMIN_EMAIL") || "dariva.co001@gmail.com";
const PUBLIC_URL = Deno.env.get("DARIVA_PUBLIC_URL") || "https://www.dariva.co";

function csvCell(value: unknown) {
  const text = value == null ? "" : String(value);
  return '"' + text.replaceAll('"', '""') + '"';
}
function toBase64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return Response.json({ error: "Sign in as a Dariva administrator." }, { status: 401 });

  const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const accessToken = authorization.slice(7);
  const { data: userData, error: userError } = await adminClient.auth.getUser(accessToken);
  if (userError || !userData.user) return Response.json({ error: "Your session is invalid. Sign in again." }, { status: 401 });

  const { data: roles, error: roleError } = await adminClient
    .from("user_roles").select("role").eq("user_id", userData.user.id);
  if (roleError) return Response.json({ error: "Could not verify administrator access." }, { status: 500 });
  if (!roles?.some((row) => row.role === "admin" || row.role === "super_admin")) {
    return Response.json({ error: "Administrator access is required." }, { status: 403 });
  }

  if (!RESEND_API_KEY || !FROM_EMAIL) {
    return Response.json({
      error: "Email delivery is not configured yet. Add RESEND_API_KEY and DARIVA_FROM_EMAIL as Supabase Edge Function secrets after verifying Dariva's sending domain. The activity report remains safely queued.",
      queued: true
    }, { status: 503 });
  }

  const { data: queue, error: queueError } = await adminClient
    .from("notification_outbox")
    .select("id,event_type,recipient_email,payload,created_at")
    .eq("status", "queued")
    .order("created_at", { ascending: true })
    .limit(100);
  if (queueError) return Response.json({ error: "Could not read the notification queue." }, { status: 500 });
  if (!queue?.length) return Response.json({ sent: false, count: 0, message: "There are no queued notifications." });

  const rows: string[][] = [["Event", "Date", "Name", "Email", "Phone", "Town / Organisation", "Status"]];
  for (const item of queue) {
    const recordId = String(item.payload?.record_id || "");
    if (item.event_type === "application.created" && recordId) {
      const { data } = await adminClient.from("applications")
        .select("full_name,email,phone,town,status,created_at")
        .eq("id", recordId).maybeSingle();
      if (data) rows.push([
        "Programme application", data.created_at, data.full_name, data.email,
        data.phone || "", data.town || "", data.status
      ]);
    } else if (item.event_type === "contact.received" && recordId) {
      const { data } = await adminClient.from("contact_messages")
        .select("name,email,organisation,topic,status,created_at")
        .eq("id", recordId).maybeSingle();
      if (data) rows.push([
        "Website enquiry", data.created_at, data.name, data.email,
        "", [data.organisation, data.topic].filter(Boolean).join(" · "), data.status
      ]);
    } else {
      rows.push([item.event_type, item.created_at, "", "", "", "", item.status || "queued"]);
    }
  }

  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const filename = "dariva-activity-" + new Date().toISOString().slice(0, 10) + ".csv";
  const send = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: [ADMIN_EMAIL],
      subject: "Dariva activity report — " + (rows.length - 1) + " new item(s)",
      html: "<p>Hello Sheena,</p><p>Your Dariva activity report is attached as an Excel-compatible CSV spreadsheet.</p><p>It includes new programme applications and website enquiries, without collecting private wellbeing information.</p><p><a href=\"" + PUBLIC_URL + "/portal\">Open the Dariva administration portal</a></p><p>Dariva.co · PURPOSE, PEOPLE, PLANET</p>",
      attachments: [{ filename, content: toBase64(csv) }]
    })
  });
  const result = await send.json().catch(() => ({}));
  if (!send.ok) return Response.json({ error: "Resend rejected the report: " + (result.message || send.statusText), queued: true }, { status: 502 });

  const ids = queue.map((item) => item.id);
  const { error: updateError } = await adminClient
    .from("notification_outbox")
    .update({ status: "sent", sent_at: new Date().toISOString(), attempts: 1, last_error: null })
    .in("id", ids);
  if (updateError) {
    return Response.json({ sent: true, email_id: result.id, warning: "Email was accepted, but the queue could not be marked sent. Please inspect the outbox before retrying." }, { status: 202 });
  }
  return Response.json({ sent: true, count: rows.length - 1, email_id: result.id, filename });
});
