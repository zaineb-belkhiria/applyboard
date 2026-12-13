// Description of the API. Swagger reads it and builds the test page.
const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "ApplyBoard API",
    version: "0.1.0",
    description: "Job and internship application tracker with AI assistance, for job seekers anywhere",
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
        "/api/applications": {
      get: {
        tags: ["Applications"],
        summary: "List my applications (newest first)",
                parameters: [
          { name: "q", in: "query", schema: { type: "string" }, description: "Search in company, position and location" },
          { name: "status", in: "query", schema: { type: "string", enum: ["wishlist", "applied", "interview", "offer", "rejected"] } },
          { name: "type", in: "query", schema: { type: "string", enum: ["internship", "working-student", "job", "thesis"] } },
          { name: "sort", in: "query", schema: { type: "string", enum: ["newest", "oldest", "deadline", "company"], default: "newest" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 10 } },
        ],
        responses: {
          200: { description: "{ applications, page, limit, total, pages }" },
          400: { description: "Invalid query" },
          401: { description: "Not logged in" },
        },
      },
      post: {
        tags: ["Applications"],
        summary: "Create an application",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              example: {
                company: "Siemens",
                position: "Software Engineering Intern",
                location: "Amsterdam, Netherlands",
                type: "internship",
                status: "applied",
                url: "https://jobs.siemens.com/example",
                deadline: "2026-12-20",
                notes: "Pflichtpraktikum, 6 months",
              },
            },
          },
        },
        responses: { 201: { description: "{ application }" }, 400: { description: "Invalid data" } },
      },
    },
        "/api/import": {
      post: {
        tags: ["Import"],
        summary: "Read a job ad link and return a draft application (nothing is saved)",
        requestBody: {
          required: true,
          content: { "application/json": { example: { url: "https://www.stepstone.de/stellenangebote--example.html" } } },
        },
        responses: {
          200: { description: "{ draft: { company, position, location, type, url, source, deadline, salary, notes }, found: 'jobposting' | 'meta' }" },
          400: { description: "Invalid or forbidden link (private address, bad port…)" },
          422: { description: "No job information found on the page" },
          429: { description: "Too many imports (30 per hour)" },
          502: { description: "The website could not be reached or blocked us" },
        },
      },
    },
        "/api/applications/board": {
      get: {
        tags: ["Applications"],
        summary: "All my applications grouped by column (for the Kanban board)",
        responses: { 200: { description: "{ board: { wishlist: [], applied: [], interview: [], offer: [], rejected: [] } }" } },
      },
    },
        "/api/applications/stats": {
      get: {
        tags: ["Applications"],
        summary: "Numbers for the dashboard",
        responses: { 200: { description: "{ total, sent, byStatus, byType, responseRate, interviewRate, perWeek, deadlines, followUps }" } },
      },
    },
    "/api/applications/{id}/move": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      patch: {
        tags: ["Applications"],
        summary: "Move a card to a column and position (drag & drop)",
        requestBody: {
          required: true,
          content: { "application/json": { example: { status: "interview", index: 0 } } },
        },
        responses: { 200: { description: "{ application }" }, 400: { description: "Invalid data" }, 404: { description: "Not found" } },
      },
    },
    "/api/applications/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      get: {
        tags: ["Applications"],
        summary: "Get one application",
        responses: { 200: { description: "{ application }" }, 400: { description: "Invalid id" }, 404: { description: "Not found" } },
      },
      patch: {
        tags: ["Applications"],
        summary: "Update some fields",
        requestBody: {
          required: true,
          content: { "application/json": { example: { status: "interview", notes: "Call on Monday" } } },
        },
        responses: { 200: { description: "{ application }" }, 400: { description: "Invalid data" }, 404: { description: "Not found" } },
      },
      delete: {
        tags: ["Applications"],
        summary: "Delete an application",
        responses: { 200: { description: "Deleted" }, 404: { description: "Not found" } },
      },
    },
  },
};

export default swaggerSpec;