import { describe, expect, it } from "vitest";
import { app, newUser, request } from "./helpers.js";

describe("Auth", () => {
  it("signs up and sets an httpOnly cookie (the token is never in the body)", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Alex", email: "Alex@Test.dev", password: "secret123" });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("alex@test.dev"); // trimmed + lowercase
    expect(res.body.user.password).toBeUndefined();
    expect(JSON.stringify(res.body)).not.toContain("token");
    const cookie = res.headers["set-cookie"][0];
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toMatch(/HttpOnly/i);
  });

  it("refuses an e-mail that is already used", async () => {
    const { email } = await newUser();
    const res = await request(app).post("/api/auth/signup").send({ name: "Again", email, password: "secret123" });
    expect(res.status).toBe(409);
  });

  it("checks the signup data", async () => {
    const res = await request(app).post("/api/auth/signup").send({ name: "A", email: "nope", password: "123" });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(["name", "email", "password"]));
  });

  it("logs in with the right password only", async () => {
    const { email } = await newUser();
    const wrong = await request(app).post("/api/auth/login").send({ email, password: "wrong-password" });
    expect(wrong.status).toBe(401);

    const ok = await request(app).post("/api/auth/login").send({ email, password: "secret123" });
    expect(ok.status).toBe(200);
    expect(ok.body.user.email).toBe(email);
  });

  it("knows who is logged in, and forgets after logout", async () => {
    const { agent, email } = await newUser();
    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);

    await agent.post("/api/auth/logout");
    expect((await agent.get("/api/auth/me")).status).toBe(401);
  });

  it("protects private routes", async () => {
    expect((await request(app).get("/api/applications")).status).toBe(401);
    expect((await request(app).get("/api/applications").set("Cookie", "token=fake.token.here")).status).toBe(401);
  });

  it("creates a demo account full of data", async () => {
    const agent = request.agent(app);
    const res = await agent.post("/api/auth/demo");
    expect(res.status).toBe(201);
    const list = await agent.get("/api/applications?limit=100");
    expect(list.body.total).toBe(12);
  });
});
