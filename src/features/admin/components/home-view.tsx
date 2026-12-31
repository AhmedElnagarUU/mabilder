import { Link } from "@/shared/i18n/navigation";
import { Card } from "@/shared/ui/card";
import { Icon, type IconName } from "@/shared/ui/icon";
import type { AdminTasks, OverviewStats } from "../types";
import { countOf, relativeTime } from "./format";
import { Row, Stat } from "./parts";

type Task = { icon: IconName; title: string; note: string; href: string };

function toTasks({ payments, messages, trialsEnding }: AdminTasks): Task[] {
  const tasks: Task[] = [];

  if (payments.count > 0) {
    const note = payments.oldestAt ? `Oldest: ${relativeTime(payments.oldestAt)}` : "";
    tasks.push({ icon: "card", title: `${countOf(payments.count, "payment")} to check`, note, href: "/admin/payments" });
  }

  if (messages.count > 0) {
    const note = messages.latestFrom ? `From ${messages.latestFrom}` : "";
    tasks.push({ icon: "message", title: `${countOf(messages.count, "new message")}`, note, href: "/admin/feedback?status=new" });
  }

  if (trialsEnding.count > 0) {
    const title = trialsEnding.count === 1 ? "1 trial ends this week" : `${trialsEnding.count} trials end this week`;
    const note = trialsEnding.firstEndsAt ? `First: ${relativeTime(trialsEnding.firstEndsAt)}` : "";
    tasks.push({ icon: "clock", title, note, href: "/admin/users?plan=trial_ending" });
  }

  return tasks;
}

function TaskList({ tasks }: { tasks: Task[] }) {
  if (tasks.length === 0) {
    return <Card className="p-4 text-[15px] text-muted">Nothing needs you now.</Card>;
  }

  return (
    <ul className="grid gap-2.5 lg:grid-cols-3">
      {tasks.map((task) => (
        <li key={task.href}>
          <Link
            href={task.href}
            className="flex items-center gap-3 rounded-card border border-line bg-white/[0.02] p-4 outline-none transition-colors hover:border-white/20 focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
              <Icon name={task.icon} className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-ink">{task.title}</span>
              <span className="block truncate text-sm text-muted">{task.note}</span>
            </span>
            <Icon name="chevron" className="h-4 w-4 shrink-0 -rotate-90 text-muted rtl:rotate-90" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const headingClass = "mt-6 mb-2.5 text-[15px] font-medium text-muted first:mt-0";

export function HomeView({ stats, tasks }: { stats: OverviewStats; tasks: AdminTasks }) {
  return (
    <div>
      <h2 className={headingClass}>Needs you</h2>
      <TaskList tasks={toTasks(tasks)} />

      <h2 className={headingClass}>Numbers</h2>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Stat label="Stores" value={stats.stores} note={`${stats.newStores7Days} new this week`} />
        <Stat label="Open stores" value={stats.openStores} note={`${stats.notOpenStores} not open yet`} />
        <Stat label="Orders this week" value={stats.orders7Days} note="All stores together" />
        <Stat label="Users" value={stats.totalUsers} note={`${stats.proUsers} on the Pro plan`} />
      </div>

      <h2 className={headingClass}>More numbers</h2>
      <div className="grid gap-2.5 lg:grid-cols-2">
        <Card className="px-4 py-2">
          <dl className="divide-y divide-line-soft">
            <Row label="New users this week">{stats.newSignUps7Days}</Row>
            <Row label="Active today">{stats.activeToday}</Row>
            <Row label="Active in 7 days">{stats.active7Days}</Row>
            <Row label="Active in 30 days">{stats.active30Days}</Row>
          </dl>
        </Card>
        <Card className="px-4 py-2">
          <dl className="divide-y divide-line-soft">
            <Row label="On the free trial">{stats.trialUsers}</Row>
            <Row label="Plan ended">{stats.expiredUsers}</Row>
            <Row label="Deactivated users">{stats.inactiveUsers}</Row>
            <Row label="Products in all stores">{stats.products}</Row>
          </dl>
        </Card>
      </div>
    </div>
  );
}
