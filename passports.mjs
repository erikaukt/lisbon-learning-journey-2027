import { getStore } from "@netlify/blobs";

const STORE_NAME = "lisbon-passports-2027";
const KEY = "statuses";

export default async (req) => {
  const store = getStore(STORE_NAME);
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };

  if (req.method === "GET") {
    const statuses = (await store.get(KEY, { type: "json" })) || {};
    return new Response(JSON.stringify({ ok: true, backend: "netlify-blobs", statuses }), {
      status: 200,
      headers,
    });
  }

  if (req.method === "POST") {
    try {
      const body = await req.json();
      const studentId = String(body.student_id || "").trim();
      if (!studentId) {
        return new Response(JSON.stringify({ ok: false, error: "student_id required" }), {
          status: 400,
          headers,
        });
      }
      const statuses = (await store.get(KEY, { type: "json" })) || {};
      if (body.done) {
        statuses[studentId] = {
          done: true,
          student_name: String(body.student_name || ""),
          booking_ref: String(body.booking_ref || ""),
          updated_at: new Date().toISOString(),
        };
      } else {
        delete statuses[studentId];
      }
      await store.setJSON(KEY, statuses);
      return new Response(JSON.stringify({ ok: true, backend: "netlify-blobs", statuses }), {
        status: 200,
        headers,
      });
    } catch (err) {
      return new Response(JSON.stringify({ ok: false, error: String(err) }), {
        status: 500,
        headers,
      });
    }
  }

  return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
    status: 405,
    headers,
  });
};

export const config = {
  path: "/api/passports",
};
