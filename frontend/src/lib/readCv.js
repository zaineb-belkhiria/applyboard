// ─────────────────────────────────────────────────────────────
// Reads the text of a CV file IN THE BROWSER.
// The file never goes to our server: only the extracted text does, when you click Save.
// pdf.js (by Mozilla, the PDF reader inside Firefox) is loaded only when needed,
// so it doesn't make the rest of the app slower.
// ─────────────────────────────────────────────────────────────

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

async function readPdf(file) {
  const pdfjs = await import("pdfjs-dist");
  const { default: workerUrl } = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const content = await page.getTextContent();
    // Each item is a piece of text; hasEOL = "a new line starts after me"
    pages.push(content.items.map((item) => item.str + (item.hasEOL ? "\n" : " ")).join(""));
  }
  return pages.join("\n\n");
}

// Returns clean text, or throws an Error with a message for the user
export async function readCvFile(file) {
  if (file.size > MAX_SIZE) throw new Error("This file is bigger than 5 MB.");

  const name = file.name.toLowerCase();
  let text;
  if (name.endsWith(".pdf")) text = await readPdf(file);
  else if (name.endsWith(".txt") || name.endsWith(".md")) text = await file.text();
  else throw new Error("Use a PDF or a .txt file. From Word: File → Save as → PDF.");

  text = text
    .replace(/[ \t]+/g, " ") // many spaces → one
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // A scanned CV is just an image: there is no text to read
  if (text.length < 50) throw new Error("No text found. Is this PDF a scan (an image)? Export your CV again from Word or Canva as a PDF.");
  return text;
}