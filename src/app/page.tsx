import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/Button";
import { HeroGeometric } from "@/components/ui/shape-landing-hero";

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-[#030303] text-white">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-brand-500/20 bg-black/75 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="https://res.cloudinary.com/dkeqcvoqi/image/upload/v1781943381/new-logo_nhsjpc.png" alt="BWFi Logo" className="h-8 w-8 object-contain" />
            <span className="text-lg font-bold text-white">
              Browefixit Tasks
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            {user ? (
              <Link href="/app">
                <Button size="sm">Go to app →</Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white/75 hover:bg-brand-500/10 hover:text-white"
                  >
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
      <HeroGeometric
        badge="Built for the Browefixit team"
        title1="See exactly how far"
        title2="each department has come"
        description={
          <>
            A Trello-style task board for your team. Submit tasks, assign them
            across departments, and track progress in real time — from
            &quot;backlog&quot; to &quot;done&quot;.
          </>
        }
        actions={
          <>
            <Link href={user ? "/app" : "/signup"}>
              <Button size="lg">
                {user ? "Open dashboard" : "Start free →"}
              </Button>
            </Link>
            {!user && (
              <Link href="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="!border-brand-500/35 !bg-black/40 !text-white hover:!bg-brand-500/10"
                >
                  Sign in
                </Button>
              </Link>
            )}
          </>
        }
      />

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white">
            Everything your team needs
          </h2>
          <p className="mt-3 text-white/60">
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
              className="rounded-xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-brand-500/45 hover:bg-brand-500/[0.06]"
            >
              <div className="h-11 w-11 rounded-lg bg-brand-500/12 flex items-center justify-center text-xl mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-white/60">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-24">
        <div className="rounded-2xl border border-brand-500/25 bg-[radial-gradient(circle_at_50%_0%,rgba(255,77,31,0.18),rgba(255,255,255,0.04)_42%,rgba(255,255,255,0.02)_100%)] p-10 sm:p-14 text-center text-white">
          <h2 className="text-3xl font-bold">Ready to organize your team?</h2>
          <p className="mt-3 text-white/65 max-w-xl mx-auto">
            Create an account, set up your departments, and start tracking
            work today.
          </p>
          <div className="mt-8">
            <Link href={user ? "/app" : "/signup"}>
              <Button
                size="lg"
                className="bg-brand-500 text-white hover:bg-brand-600"
              >
                {user ? "Go to dashboard" : "Create your account"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center text-sm text-white/50">
          © {new Date().getFullYear()} Browefixit Tasks. For internal team use.
        </div>
      </footer>
    </div>
  );
}
