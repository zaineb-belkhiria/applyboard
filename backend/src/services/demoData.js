// ─────────────────────────────────────────────────────────────
// Realistic data for "Try the demo": a visitor sees a FULL app in one click.
// Dates are relative to today, so the demo never looks old.
// ─────────────────────────────────────────────────────────────

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY);

export const DEMO_CV = `Alex Morgan — Computer Science student (3rd year), open to internships and junior roles worldwide

Skills: JavaScript, TypeScript (basics), React, Node.js, Express, MongoDB, SQL (PostgreSQL), Python, Git, REST APIs, Tailwind CSS, Docker (basics)

Projects
- ApplyBoard — full-stack job application tracker (React, Node.js, Express, MongoDB, JWT auth, AI features with Gemini), deployed on Vercel + Render
- Campus Events — mobile-friendly web app to publish university events (React, Firebase), 400+ student users
- Price Tracker — Python scraper + email alerts for 30 online shops

Experience
- Web development intern, local agency (3 months): built landing pages and a booking form (JavaScript, PHP)
- Teaching assistant, Introduction to Programming (1 semester)

Languages: English (C1), French (C1), Spanish (B1), German (A2)`;

// One job ad text per application: the AI analysis reads it
const ad = (company, role, city, must, nice, lang) =>
  `${role} — ${company}, ${city}\n\nWhat you'll do: build features end to end with our product team, write tests, review code, ship to production every week.\n` +
  `Must-have: ${must}.\nNice to have: ${nice}.\nLanguages: ${lang}.\nWe offer mentoring, flexible hours and a learning budget.`;

export function demoApplications() {
  return [
    {
      company: "Spotify", position: "Backend Engineer Intern", location: "Stockholm, Sweden", type: "internship",
      checklist: [{ label: "CV", done: true }, { label: "Cover letter", done: true }, { label: "GitHub portfolio", done: true }, { label: "Prepare system design examples", done: false }],
      status: "interview", url: "https://www.lifeatspotify.com/jobs", source: "Company site",
      appliedAt: daysFromNow(-24), followUpAt: daysFromNow(2), interviewAt: daysFromNow(3), salary: "28,000 SEK / month",
      contact: { name: "Emma Lind", email: "" },
      notes: ad("Spotify", "Backend Engineer Intern", "Stockholm", "Java or Node.js, REST APIs, SQL, Git", "Kubernetes, GCP", "English"),
      analysis: {
        score: 74, summary: "Strong fit on APIs, Node.js and databases thanks to two deployed projects; no Java or cloud experience yet.",
        skills: [
          { name: "Node.js", required: true, have: true }, { name: "REST APIs", required: true, have: true },
          { name: "SQL", required: true, have: true }, { name: "Git", required: true, have: true },
          { name: "Java", required: false, have: false }, { name: "Kubernetes", required: false, have: false }, { name: "GCP", required: false, have: false },
        ],
        languages: [{ language: "English", level: "fluent" }],
        strengths: ["ApplyBoard shows a real deployed REST API with auth", "Comfortable with SQL and MongoDB", "C1 English for an English-speaking team"],
        gaps: ["No Java: mention you learn languages fast and show one small Java exercise", "No cloud: deploy one service with Docker to talk about it"],
        analyzedAt: daysFromNow(-20),
      },
      coverLetter: {
        language: "en", createdAt: daysFromNow(-24),
        text: "Application for the position of Backend Engineer Intern\n\nDear Emma Lind,\n\nI am applying for the Backend Engineer Intern position at Spotify. Building reliable services that millions of people use every day is exactly the kind of engineering I want to learn, and your weekly shipping culture is a big reason I am excited about this team.\n\nIn my project ApplyBoard I designed and deployed a REST API with Node.js, Express and MongoDB, including authentication with JWT cookies, validation, rate limiting and automated imports from recruiting platforms. Working on it taught me to think about edge cases, security and clear error messages, not only about features.\n\nI also work comfortably with SQL from my Campus Events project and my studies, and I am used to Git-based teamwork from my internship at a web agency. Java and Kubernetes are new to me, but I enjoy picking up new tools and I am already practising both.\n\nI would be glad to discuss how I can contribute to your backend team.\n\nKind regards,\nAlex Morgan",
      },
    },
    {
      company: "Shopify", position: "Frontend Developer (Remote)", location: "Remote", type: "job",
      checklist: [{ label: "CV", done: true }, { label: "Portfolio link", done: true }],
      status: "applied", url: "https://www.shopify.com/careers", source: "LinkedIn",
      appliedAt: daysFromNow(-9), followUpAt: daysFromNow(5),
      notes: ad("Shopify", "Frontend Developer", "Remote", "React, TypeScript, accessibility", "GraphQL, design systems", "English"),
      analysis: {
        score: 63, summary: "Good React base and attention to UI; TypeScript is only at basic level and GraphQL is missing.",
        skills: [
          { name: "React", required: true, have: true }, { name: "TypeScript", required: true, have: false },
          { name: "Accessibility", required: true, have: true }, { name: "GraphQL", required: false, have: false }, { name: "Design systems", required: false, have: true },
        ],
        languages: [{ language: "English", level: "fluent" }],
        strengths: ["Polished React UI with a token-based design system", "Light and dark themes, keyboard-friendly components"],
        gaps: ["TypeScript: convert one ApplyBoard component and mention it", "GraphQL: build one tiny query demo"],
        analyzedAt: daysFromNow(-9),
      },
    },
    {
      company: "Datadog", position: "Software Engineer Intern", location: "Paris, France", type: "internship",
      status: "applied", source: "Welcome to the Jungle", appliedAt: daysFromNow(-16), followUpAt: daysFromNow(-1),
      notes: ad("Datadog", "Software Engineer Intern", "Paris", "Python or Go, Git, Linux", "distributed systems", "English, French is a plus"),
    },
    {
      company: "SAP", position: "Working Student Full-Stack Development", location: "Walldorf, Germany", type: "working-student",
      status: "offer", source: "Company site", appliedAt: daysFromNow(-45), salary: "€17 / hour",
      contact: { name: "Jonas Weber", email: "" },
      notes: ad("SAP", "Working Student Full-Stack", "Walldorf", "JavaScript, Node.js, SQL", "SAP UI5, cloud", "English, German B1+"),
    },
    {
      company: "Stripe", position: "Software Engineer Intern", location: "Dublin, Ireland", type: "internship",
      checklist: [{ label: "CV", done: true }, { label: "Cover letter", done: false }, { label: "Transcript of records", done: false }],
      status: "wishlist", url: "https://stripe.com/jobs", source: "Company site", deadline: daysFromNow(2),
      notes: ad("Stripe", "Software Engineer Intern", "Dublin", "one programming language in depth, data structures, APIs", "Ruby, payments", "English"),
    },
    {
      company: "Atlassian", position: "Graduate Software Engineer", location: "Sydney, Australia", type: "job",
      checklist: [{ label: "CV", done: false }, { label: "Cover letter", done: false }],
      status: "wishlist", source: "Company site", deadline: daysFromNow(6),
      notes: ad("Atlassian", "Graduate Software Engineer", "Sydney", "Java or JavaScript, testing, teamwork", "React, AWS", "English"),
    },
    {
      company: "N26", position: "Working Student Backend", location: "Berlin, Germany", type: "working-student",
      status: "interview", source: "Greenhouse", appliedAt: daysFromNow(-12), followUpAt: daysFromNow(1), interviewAt: daysFromNow(8),
      notes: ad("N26", "Working Student Backend", "Berlin", "Node.js or Kotlin, SQL, REST", "AWS, event-driven systems", "English"),
      analysis: {
        score: 81, summary: "Very close match: Node.js, SQL and REST are all shown in real projects; cloud is the only gap.",
        skills: [
          { name: "Node.js", required: true, have: true }, { name: "SQL", required: true, have: true }, { name: "REST APIs", required: true, have: true },
          { name: "Kotlin", required: false, have: false }, { name: "AWS", required: false, have: false },
        ],
        languages: [{ language: "English", level: "C1" }],
        strengths: ["Deployed Node.js API with security features", "SQL from studies and projects", "Fintech-style care for validation and errors"],
        gaps: ["AWS: mention the Render deployment and willingness to learn AWS"],
        analyzedAt: daysFromNow(-11),
      },
    },
    {
      company: "Booking.com", position: "Software Developer Intern", location: "Amsterdam, Netherlands", type: "internship",
      status: "rejected", source: "LinkedIn", appliedAt: daysFromNow(-38),
      notes: ad("Booking.com", "Software Developer Intern", "Amsterdam", "Java or Python, algorithms", "Perl, A/B testing", "English"),
    },
    {
      company: "Canva", position: "Frontend Engineering Intern", location: "Sydney, Australia", type: "internship",
      status: "applied", source: "Company site", appliedAt: daysFromNow(-4),
      notes: ad("Canva", "Frontend Engineering Intern", "Sydney", "React, CSS, JavaScript", "WebGL, performance", "English"),
    },
    {
      company: "Revolut", position: "Junior Full-Stack Engineer", location: "London, United Kingdom", type: "job",
      status: "rejected", source: "Indeed", appliedAt: daysFromNow(-30),
      notes: ad("Revolut", "Junior Full-Stack Engineer", "London", "React, Node.js, PostgreSQL", "Kotlin", "English"),
    },
    {
      company: "Celonis", position: "Master Thesis: Process Mining with LLMs", location: "Munich, Germany", type: "thesis",
      checklist: [{ label: "CV", done: true }, { label: "Transcript of records", done: true }, { label: "Thesis proposal (1 page)", done: false }],
      status: "wishlist", source: "University board", deadline: daysFromNow(19),
      notes: ad("Celonis", "Master Thesis: Process Mining with LLMs", "Munich", "Python, machine learning basics", "SQL, LLM APIs", "English"),
    },
    {
      company: "Mercado Libre", position: "Desarrollador/a Trainee", location: "Buenos Aires, Argentina", type: "internship",
      status: "applied", source: "Company site", appliedAt: daysFromNow(-20),
      notes: ad("Mercado Libre", "Trainee Developer", "Buenos Aires", "JavaScript or Java, Git", "React, microservices", "Spanish, English"),
    },
  ];
}

// The demo profile: so the Profile page looks real too
export const DEMO_PROFILE = {
  headline: "Computer Science student · Full-stack developer (React, Node.js)",
  location: "Lyon, France · open to relocate",
  links: { linkedin: "https://www.linkedin.com/", github: "https://github.com/zaineb-belkhiria/applyboard", portfolio: "" },
  targetRoles: ["Software engineering intern", "Junior full-stack developer", "Backend working student"],
  targetLocations: ["Remote", "Germany", "Netherlands", "Ireland"],
  skills: [
    { name: "JavaScript", category: "Languages" }, { name: "TypeScript", category: "Languages" },
    { name: "Python", category: "Languages" }, { name: "SQL", category: "Languages" },
    { name: "React", category: "Frameworks" }, { name: "Node.js", category: "Frameworks" },
    { name: "Express", category: "Frameworks" }, { name: "Tailwind CSS", category: "Frameworks" },
    { name: "MongoDB", category: "Databases" }, { name: "PostgreSQL", category: "Databases" }, { name: "Firebase", category: "Databases" },
    { name: "Docker", category: "Cloud & DevOps" }, { name: "Vercel", category: "Cloud & DevOps" }, { name: "Render", category: "Cloud & DevOps" },
    { name: "Git", category: "Tools" }, { name: "REST APIs", category: "Tools" },
    { name: "Teaching", category: "Soft skills" }, { name: "Teamwork", category: "Soft skills" },
  ],
  spokenLanguages: [
    { language: "English", level: "C1" }, { language: "French", level: "C1" },
    { language: "Spanish", level: "B1" }, { language: "German", level: "A2" },
  ],
  cvReview: {
    score: 71,
    summary: "A solid student CV with real, deployed projects. It would stand out more with results in numbers and a short profile line at the top.",
    strengths: ["Deployed full-stack project with security features", "Clear list of technologies", "Four languages, two at C1"],
    fixes: [
      { issue: "No summary at the top", fix: "Add one line: 'CS student building full-stack apps with React and Node.js, looking for a 6-month internship from March.'" },
      { issue: "Few numbers", fix: "Show impact: 'Campus Events — used by 400+ students' instead of 'mobile-friendly web app'." },
      { issue: "Projects don't link anywhere", fix: "Add the live link and GitHub link next to ApplyBoard so recruiters can try it in one click." },
      { issue: "Internship described by tasks, not results", fix: "'Built a booking form that replaced phone bookings' says more than 'built a booking form'." },
    ],
    reviewedAt: new Date(),
  },
};

// A believable timeline for each demo card: wishlist → applied → interview → offer / rejected
export function demoHistory(a) {
  const start = a.appliedAt ? new Date(a.appliedAt.getTime() - 5 * DAY) : daysFromNow(-7);
  const history = [{ from: null, to: "wishlist", at: start }];
  if (a.status === "wishlist") return history;
  history.push({ from: "wishlist", to: "applied", at: a.appliedAt });
  if (a.status === "applied") return history;
  const later = (n) => new Date(a.appliedAt.getTime() + n * DAY);
  if (a.status === "rejected") return [...history, { from: "applied", to: "rejected", at: later(9) }];
  history.push({ from: "applied", to: "interview", at: later(7) });
  if (a.status === "offer") history.push({ from: "interview", to: "offer", at: later(30) });
  return history;
}
