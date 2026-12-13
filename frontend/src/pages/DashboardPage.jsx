import { Link } from "react-router-dom";
import { BellRing, Briefcase, CalendarClock, ListTodo, MessageSquareReply, Send, Target, Trophy } from "lucide-react";
import { useStats } from "../hooks/useStats";
import StatTile from "../components/dashboard/StatTile";
import PipelineChart from "../components/dashboard/PipelineChart";
import WeeklyChart from "../components/dashboard/WeeklyChart";
import UpcomingList from "../components/dashboard/UpcomingList";
import WeeklyGoal from "../components/dashboard/WeeklyGoal";
import NextActions from "../components/dashboard/NextActions";
import { ui } from "../lib/ui";

// A white box with a title, used for every section of the dashboard
function Panel({ title, subtitle, icon: Icon, children, className = "" }) {
  return (
    <section className={`${ui.card} p-5 ${className}`}>
      <div className="mb-5 flex items-start gap-2.5">
        {Icon && (
          <div className="grid size-8 place-items-center rounded-lg bg-brand-soft text-brand">
            <Icon className="size-4" />
          </div>
        )}
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function DashboardPage() {
  const { data: s, isPending, isError, error } = useStats();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">How your search is going, at a glance.</p>
      </div>

      {isError && <p className={ui.alert}>{error.message}</p>}

      {isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface-2/60" />)}
        </div>
      )}

      {s && s.total === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <p className="font-medium">Nothing to measure yet</p>
          <p className="mt-1 text-sm text-muted">Add a few applications and your stats will show up here.</p>
          <Link to="/applications" className={`${ui.btnPrimary} mt-6`}>Add an application</Link>
        </div>
      )}

      {s && s.total > 0 && (
        <div className="space-y-4">
          {/* 1) Headline numbers */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile icon={Briefcase} label="Tracked" value={s.total} hint={`${s.byStatus.wishlist} still in wishlist`} />
            <StatTile icon={Send} label="Sent" value={s.sent} hint="applications submitted" />
            <StatTile icon={MessageSquareReply} label="Response rate" value={`${s.responseRate}%`} hint="of sent got an answer" />
            <StatTile icon={Trophy} label="Interview rate" value={`${s.interviewRate}%`} hint={`${s.byStatus.offer} offer${s.byStatus.offer === 1 ? "" : "s"} so far`} />
          </div>

          {/* 2) This week: goal + what to do next */}
          <div className="grid gap-4 lg:grid-cols-5">
            <Panel title="Weekly goal" subtitle="Small steady steps beat a big rush" icon={Target} className="lg:col-span-2">
              <WeeklyGoal goal={s.weeklyGoal} thisWeek={s.thisWeek} streak={s.streak} perWeek={s.perWeek} />
            </Panel>
            <Panel title="Next actions" subtitle="The most urgent first" icon={ListTodo} className="lg:col-span-3">
              <NextActions actions={s.actions} />
            </Panel>
          </div>

          {/* 3) Charts */}
          <div className="grid gap-4 lg:grid-cols-5">
            <Panel title="Pipeline" subtitle="Applications in each stage" className="lg:col-span-3">
              <PipelineChart byStatus={s.byStatus} total={s.total} />
            </Panel>
            <Panel title="Sent per week" subtitle="Last 8 weeks" className="lg:col-span-2">
              <WeeklyChart perWeek={s.perWeek} />
            </Panel>
          </div>

          {/* 4) Dates */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Upcoming deadlines" subtitle="Next 14 days, wishlist and applied" icon={CalendarClock}>
              <UpcomingList items={s.deadlines} dateField="deadline" empty="No deadline in the next 2 weeks 🎉" />
            </Panel>
            <Panel title="Follow-ups" subtitle="Time to send a reminder e-mail" icon={BellRing}>
              <UpcomingList items={s.followUps} dateField="followUpAt" empty="No follow-up planned." />
            </Panel>
          </div>
        </div>
      )}
    </div>
  );
}
