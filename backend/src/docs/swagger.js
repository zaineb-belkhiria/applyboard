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
  },
};

export default swaggerSpec;