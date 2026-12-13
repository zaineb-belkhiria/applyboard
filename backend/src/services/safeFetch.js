import dns from "node:dns/promises";
import net from "node:net";

// ─────────────────────────────────────────────────────────────
// Downloads a public web page, SAFELY.
// Our server fetches a URL chosen by the user → an attacker could try
// "http://localhost:5000/..." or "http://169.254.169.254/" (cloud secrets).
// This is called SSRF. We block every private / local address.
// ─────────────────────────────────────────────────────────────

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB is plenty for a job page
const TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 3;

export class ImportError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// Is this IP address private, local or reserved?
function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || // "this", private, loopback
      (a === 169 && b === 254) || // link-local (cloud metadata!)
      (a === 172 && b >= 16 && b <= 31) || // private
      (a === 192 && b === 168) || // private
      (a === 100 && b >= 64 && b <= 127) || // carrier-grade NAT
      a >= 224 // multicast / reserved
    );
  }
  const v6 = ip.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivateIp(v6.slice(7)); // IPv4 written as IPv6
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}

// Checks the URL and every address its host name points to
async function assertPublicUrl(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new ImportError("This is not a valid link.");
  }
  if (!["http:", "https:"].includes(url.protocol)) throw new ImportError("Only http(s) links are allowed.");
  if (url.port && !["80", "443"].includes(url.port)) throw new ImportError("This link is not allowed.");

  const host = url.hostname.replace(/^\[|\]$/g, ""); // "[::1]" → "::1"
  const addresses = await dns.lookup(host, { all: true }).catch(() => {
    throw new ImportError("This website could not be found.");
  });
  if (addresses.some((a) => isPrivateIp(a.address))) throw new ImportError("This link is not allowed.");
  return url;
}

// Returns { html, finalUrl }  (or the JSON text, with { json: true })
export async function fetchPublicPage(rawUrl, { json = false } = {}) {
  let url = await assertPublicUrl(rawUrl);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let res;
    try {
      res = await fetch(url, {
        redirect: "manual", // we follow redirects ourselves, to check each new address
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; ApplyBoardBot/1.0; +https://applyboard-rouge.vercel.app)",
          Accept: json ? "application/json" : "text/html,application/xhtml+xml",
          "Accept-Language": "de,en;q=0.8",
        },
      });
    } catch (err) {
      const timeout = err.name === "TimeoutError";
      throw new ImportError(timeout ? "The website took too long to answer." : "The website could not be reached.", 502);
    }

    // Redirect → check the new address, then loop
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = await assertPublicUrl(new URL(res.headers.get("location"), url).toString());
      continue;
    }
    // 404 Not Found / 410 Gone → the job ad was removed
    if (res.status === 404 || res.status === 410) throw new ImportError("This job ad no longer exists. It was probably filled or taken down.", 404);
    if (!res.ok) throw new ImportError(`The website answered with an error (${res.status}). Some sites block robots.`, 502);
    const type = res.headers.get("content-type") || "";
    if (!type.includes(json ? "json" : "html")) throw new ImportError("This link is not a web page.");

    // Read the body, but stop if it is too big
    const reader = res.body.getReader();
    const chunks = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BYTES) {
        await reader.cancel();
        throw new ImportError("This page is too big.");
      }
      chunks.push(value);
    }
    return { html: Buffer.concat(chunks).toString("utf8"), finalUrl: url.toString() };
  }
  throw new ImportError("Too many redirects.");
}