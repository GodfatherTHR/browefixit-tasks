import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/Button";

export default async function LandingPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
              B
            </div>
            <span className="text-lg font-bold text-slate-900">
              Browefixit Tasks
            </span>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Link href="/app">
                <Button size="sm">Go to app →</Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Get started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50 to-white" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 mb-6">
            <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
            Built for the Browefixit team
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
            See exactly how far
            <br />
            <span className="text-brand-600">each department has come</span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
            A Trello-style task board for your team. Submit tasks, assign them
            across departments, and track progress in real time — from
            &quot;backlog&quot; to &quot;done&quot;.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link href={user ? "/app" : "/signup"}>
              <Button size="lg">
                {user ? "Open dashboard" : "Start free →"}
              </Button>
            </Link>
            {!user && (
              <Link href="/login">
                <Button variant="outline" size="lg">
                  Sign in
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-slate-900">
            Everything your team needs
          </h2>
          <p className="mt-3 text-slate-600">
            Organized work, clear progress, zero confusion.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: "📊",
              title: "Department progress",
              desc: "Live dashboards show completion %, overdue tasks, and pending work per department.",
            },
            {
              icon: "📋",
              title: "Trello-style boards",
              desc: "Drag & drop tasks across lists — To Do, In Progress, Done — just like you're used to.",
            },
            {
              icon: "👥",
              title: "Team assignments",
              desc: "Assign tasks to members, see who's working on what, and balance the workload.",
            },
            {
              icon: "💬",
              title: "Comments & activity",
              desc: "Discuss tasks in-context with threaded comments and a full activity history.",
            },
            {
              icon: "🏷️",
              title: "Labels & priorities",
              desc: "Tag work with labels and set priority levels so urgent items never slip.",
            },
            {
              icon: "🔒",
              title: "Role-based access",
              desc: "Admins manage everything; members see only their own departments.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-200 bg-white p-6 hover:shadow-md transition-shadow"
            >
              <div className="h-11 w-11 rounded-lg bg-brand-50 flex items-center justify-center text-xl mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-24">
        <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-10 sm:p-14 text-center text-white">
          <h2 className="text-3xl font-bold">Ready to organize your team?</h2>
          <p className="mt-3 text-white/80 max-w-xl mx-auto">
            Create an account, set up your departments, and start tracking
            work today.
          </p>
          <div className="mt-8">
            <Link href={user ? "/app" : "/signup"}>
              <Button
                size="lg"
                className="bg-white text-brand-700 hover:bg-brand-50"
              >
                {user ? "Go to dashboard" : "Create your account"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} Browefixit Tasks. For internal team use.
        </div>
      </footer>
    </div>
  );
}
