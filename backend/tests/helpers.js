import request from "supertest";
import app from "../src/app.js";

let counter = 0;

// A logged-in user: request.agent() keeps the login cookie between requests, like a browser
export async function newUser(name = "Test User") {
  const agent = request.agent(app);
  const email = `user${Date.now()}${counter++}@test.dev`;
  const res = await agent.post("/api/auth/signup").send({ name, email, password: "secret123" });
  if (res.status !== 201) throw new Error(`Signup failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { agent, email, user: res.body.user };
}

export { app, request };
