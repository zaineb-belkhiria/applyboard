import { CalendarClock, FileCheck2, SquareKanban } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const features = [
  { icon: SquareKanban, text: "Every application on one board, from wishlist to offer" },
  { icon: CalendarClock, text: "Deadlines and follow-ups you never miss" },
  { icon: FileCheck2, text: "The documents German employers ask for, checked off" },
];

// Split screen: brand panel on the left (large screens), the form on the right
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-[#06110d] p-12 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -left-32 -top-32 size-[28rem] rounded-full bg-emerald-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 size-[26rem] rounded-full bg-teal-400/15 blur-3xl" />
        <div className="relative [&_p]:!text-white [&_p+p]:!text-white/60">
          <Logo />
        </div>
        <div className="relative mt-auto max-w-md">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">
            Land your internship in Germany, <span className="text-emerald-300">organised.</span>
          </h2>
          <ul className="mt-8 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-white/75">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 ring-1 ring-white/10">
                  <Icon className="size-4 text-emerald-300" />
                </span>
                <span className="pt-1.5">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="relative flex items-center justify-center px-6 py-12">
        <div className="absolute right-6 top-6">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
