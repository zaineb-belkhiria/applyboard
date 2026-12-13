import { describe, expect, it } from "vitest";
import { app, newUser, request } from "./helpers.js";

describe("Security", () => {
  it("refuses to download internal addresses (SSRF)", async () => {
    const { agent } = await newUser();
    for (const url of ["http://127.0.0.1/admin", "http://localhost:5000/api/health", "http://169.254.169.254/latest/meta-data", "http://10.0.0.1/"]) {
      const res = await agent.post("/api/import").send({ url });
      expect(res.status, url).toBe(400);
    }
  });

  it("refuses other protocols and ports", async () => {
    const { agent } = await newUser();
    expect((await agent.post("/api/import").send({ url: "file:///etc/passwd" })).status).toBe(400);
    expect((await agent.post("/api/import").send({ url: "https://example.com:8443/job" })).status).toBe(400);
  });

  it("answers clearly to broken or huge JSON", async () => {
    const broken = await request(app).post("/api/auth/login").set("Content-Type", "application/json").send("{bad json");
    expect(broken.status).toBe(400);

    const huge = await request(app).post("/api/auth/login").send({ email: "a@b.c", password: "x".repeat(200_000) });
    expect(huge.status).toBe(413);
  });

  it("answers 404 in JSON for unknown routes", async () => {
    const res = await request(app).get("/api/nothing-here");
    expect(res.status).toBe(404);
    expect(res.body.message).toBeTruthy();
  });
});
