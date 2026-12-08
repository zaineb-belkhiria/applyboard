// Description of the API. Swagger reads it and builds the test page.
const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "ApplyBoard API",
    version: "0.1.0",
    description: "Job and internship application tracker for students applying in Germany",
  },
  servers: [{ url: "/" }], // "/" = the same server, locally AND online

  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" }, // used from Phase 1
    },
  },

  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Is the API alive?",
        responses: {
          200: { description: '{ "status": "ok", "time": "…" }' },
        },
      },
    },
        "/api/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Create an account (sets the token cookie)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: { name: "Zaineb", email: "zaineb@test.com", password: "12345678" },
            },
          },
        },
        responses: { 201: { description: "{ user }" }, 400: { description: "Invalid data" }, 409: { description: "E-mail already used" } },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in (sets the token cookie)",
        requestBody: {
          required: true,
          content: {
            "application/json": { example: { email: "zaineb@test.com", password: "12345678" } },
          },
        },
        responses: { 200: { description: "{ user }" }, 401: { description: "Wrong e-mail or password" }, 429: { description: "Too many attempts" } },
      },
    },
    "/api/auth/logout": {
      post: { tags: ["Auth"], summary: "Log out (clears the cookie)", responses: { 200: { description: "Logged out" } } },
    },
    "/api/auth/me": {
      get: { tags: ["Auth"], summary: "Who am I? (needs the cookie)", responses: { 200: { description: "{ user }" }, 401: { description: "Not logged in" } } },
    },
  },
};

export default swaggerSpec;