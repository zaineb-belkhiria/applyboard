import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileText, FileUp, Loader2, ShieldCheck } from "lucide-react";
import { useProfile, useUpdateProfile } from "../hooks/useAi";
import { readCvFile } from "../lib/readCv";
import { ui } from "../lib/ui";

const MAX = 12000;

export default function ProfilePage() {
  const { data, isPending } = useProfile();
  const save = useUpdateProfile();
  const [cv, setCv] = useState("");
  const [reading, setReading] = useState(false);
  const [fileError, setFileError] = useState("");
  const fileInput = useRef(null); // the hidden <input type="file">

  // A file was chosen → read its text into the box (the user still clicks Save)
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so choosing the same file again works
    if (!file) return;
    setFileError("");
    setReading(true);
    try {
      setCv((await readCvFile(file)).slice(0, MAX));
    } catch (err) {
      setFileError(err.message || "This file could not be read.");
    } finally {
      setReading(false);
    }
  };

  // When the CV arrives from the server, put it in the text box
  useEffect(() => {
    if (data) setCv(data.cvText);
  }, [data]);

  const changed = data && cv !== data.cvText;

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-muted">Your CV, once. The AI assistant compares it with every job ad.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(cv);
        }}
        className={`${ui.card} space-y-4 p-6`}
      >
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
            <FileText className="size-4" />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-semibold">My CV</h2>
            <p className="text-xs text-muted">
              Upload your CV as a PDF, or paste its text. Check the result: skills, projects, studies, languages with levels.
            </p>
          </div>
          <input ref={fileInput} type="file" accept=".pdf,.txt,.md" className="hidden" onChange={handleFile} />
          <button type="button" onClick={() => fileInput.current.click()} disabled={reading} className={`${ui.btnGhost} border border-line`}>
            {reading ? <Loader2 className="size-4 animate-spin" /> : <FileUp className="size-4 text-brand" />}
            {reading ? "Reading…" : "Upload PDF"}
          </button>
        </div>

        {fileError && <p className={ui.alert}>{fileError}</p>}

        <textarea
          className={`${ui.input} min-h-80 font-mono text-[13px] leading-relaxed`}
          value={cv}
          onChange={(e) => setCv(e.target.value.slice(0, MAX))}
          placeholder={"Zaineb …\n3rd-year Computer Science student, ESSTHS (Tunisia)\n\nSkills: JavaScript, React, Node.js, Express, MongoDB, SQL, Python, Git\nProjects: ApplyBoard — MERN application tracker (live on Vercel + Render)\nLanguages: Arabic (native), French (C1), English (C1), German (B1)"}
          disabled={isPending}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted">
            <ShieldCheck className="size-3.5" /> Only you can see it. Remove your phone number and address if you prefer.
            <span className="tabular-nums">· {cv.length.toLocaleString()} / {MAX.toLocaleString()}</span>
          </p>
          <div className="flex items-center gap-3">
            {save.isSuccess && !changed && (
              <span className="inline-flex items-center gap-1 text-sm text-brand">
                <CheckCircle2 className="size-4" /> Saved
              </span>
            )}
            <button className={ui.btnPrimary} disabled={!changed || save.isPending}>
              {save.isPending && <Loader2 className="size-4 animate-spin" />} Save CV
            </button>
          </div>
        </div>
        {save.isError && <p className={ui.alert}>{save.error.message}</p>}
      </form>
    </div>
  );
}