import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Split-screen auth: left brand, right form */}
      <div className="flex-1 grid lg:grid-cols-2">
        {/* Brand side */}
        <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-12 text-white">
          <Link href="/" className="flex items-center gap-2 w-fit">
            <div className="h-9 w-9 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center font-bold">
              B
            </div>
            <span className="text-xl font-bold">Browefixit Tasks</span>
          </Link>

          <div className="space-y-6 max-w-md">
            <h1 className="text-4xl font-bold leading-tight">
              Your team&apos;s work, <br /> organized.
            </h1>
            <p className="text-white/80 text-lg">
              Track tasks across departments. See who&apos;s working on what, and
              how far each department has progressed — all in one place.
            </p>
            <div className="space-y-3 pt-4">
              {[
                "Department-wise progress tracking",
                "Trello-style boards with drag & drop",
                "Comments, labels, checklists & attachments",
                "Role-based access (admin / member)",
              ].map((f) => (
                <div key={f} className="flex items-center gap-3">
                  <div className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                    ✓
                  </div>
                  <span className="text-white/90">{f}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-white/50 text-sm">
            © {new Date().getFullYear()} Browefixit. Built for teams.
          </p>
        </div>

        {/* Form side */}
        <div className="flex items-center justify-center p-6 sm:p-12 bg-slate-50">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
