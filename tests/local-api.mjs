// Only for the disposable PostgreSQL cluster created by database.sh.
// Local stand-in for Supabase Auth. All REST queries go to the real PostgREST server.
import { createServer, request } from "node:http";
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";

const secret = process.env.PGRST_JWT_SECRET;
assert.ok(secret && process.env.CRM_TEST_PASSWORD);
const encode = (data) =>
  Buffer.from(JSON.stringify(data)).toString("base64url");
const users = new Map();

function issue(email) {
  const id =
    "00000000-0000-4000-8000-00000000000" +
    (email === process.env.CRM_TEST_EMAIL ? "1" : "2");
  const user = {
    id,
    email,
    aud: "authenticated",
    role: "authenticated",
    app_metadata: { provider: "email" },
    user_metadata: {},
    created_at: new Date().toISOString(),
  };
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const head =
    encode({ alg: "HS256", typ: "JWT" }) +
    "." +
    encode({ role: "authenticated", sub: id, email, exp });
  const access_token =
    head + "." + createHmac("sha256", secret).update(head).digest("base64url");
  users.set(access_token, user);
  return {
    access_token,
    user,
    expires_in: 3600,
    expires_at: exp,
    token_type: "bearer",
    refresh_token: "test-refresh",
  };
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  const token = req.headers.authorization?.slice(7);
  if (url.pathname.startsWith("/rest/v1/")) {
    const headers = { ...req.headers };
    if (!users.has(token)) delete headers.authorization;
    const upstream = request(
      {
        host: "127.0.0.1",
        port: 54917,
        path: req.url.slice(8),
        headers,
        method: req.method,
      },
      (reply) => {
        res.writeHead(reply.statusCode, reply.headers);
        reply.pipe(res);
      },
    );
    upstream.on("error", () => res.writeHead(502).end());
    req.pipe(upstream);
    return;
  }
  res.setHeader("Content-Type", "application/json");
  if (url.pathname === "/auth/v1/token") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const { email, password } = JSON.parse(body);
    if (
      [process.env.CRM_TEST_EMAIL, "empty@example.test"].includes(email) &&
      password === process.env.CRM_TEST_PASSWORD
    ) {
      return res.end(JSON.stringify(issue(email)));
    }
  }
  if (url.pathname === "/auth/v1/user" && users.has(token))
    return res.end(JSON.stringify(users.get(token)));
  if (url.pathname === "/auth/v1/logout") {
    users.delete(token);
    return res.writeHead(204).end();
  }
  res.writeHead(400).end(JSON.stringify({ message: "Invalid test session" }));
}).listen(54918, "127.0.0.1");
