import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const tables = [
  "organizations",
  "profiles",
  "contacts",
  "lead_stages",
  "leads",
  "notes",
  "tasks",
  "pipeline_summary",
];

export async function checkAccess(anonymous, member) {
  for (const table of tables) {
    const result = await anonymous.from(table).select("id").limit(1);
    if (result.error) {
      assert.equal(
        result.error.code,
        "42501",
        table + " — unexpected API error: " + result.error.message,
      );
    } else {
      assert.deepEqual(
        result.data,
        [],
        table + " — anonymous read returned data",
      );
    }
  }
  const queries = {
    organizations: "id,name,created_at",
    profiles: "id,organization_id,full_name,role",
    contacts: "id,organization_id,name,email,company,phone,organizations(id)",
    lead_stages: "id,name,sort_order,outcome",
    leads: "id,title,value,contacts(id),lead_stages(id)",
    notes: "id,content,entity_type,entity_id,profiles!created_by(full_name)",
    tasks:
      "id,status,due_date,entity_type,entity_id,profiles!assigned_to(full_name)",
    pipeline_summary: "id,name,sort_order,deals,amount,outcome",
  };
  for (const [table, select] of Object.entries(queries)) {
    const { data, error } = await member.from(table).select(select).limit(1);
    assert.ifError(error);
    assert.ok(Array.isArray(data), table + " — expected rows");
    if (table === "organizations")
      assert.equal(
        data.length,
        1,
        "A test profile linked to an organization is required",
      );
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const {
    NEXT_PUBLIC_SUPABASE_URL: url,
    CRM_TEST_EMAIL: email,
    CRM_TEST_PASSWORD: password,
  } = process.env;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  assert.ok(
    url && key && email && password,
    "Configure the public URL, public key, CRM_TEST_EMAIL and CRM_TEST_PASSWORD.",
  );
  const build = () =>
    createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  const member = build();
  const { error } = await member.auth.signInWithPassword({ email, password });
  assert.ifError(error);
  try {
    await checkAccess(build(), member);
    console.log(
      "OK: anonymous access, authenticated profile, schema and relationships.",
    );
  } finally {
    await member.auth.signOut({ scope: "local" });
  }
}
