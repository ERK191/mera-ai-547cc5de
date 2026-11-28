import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-background bg-stage px-4 py-6 text-foreground sm:px-6 sm:py-10">
      <article className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <nav aria-label="Legal pages" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Link to="/auth" className="font-medium text-primary underline underline-offset-4">Back to sign in</Link>
          <Link to="/terms" className="text-muted-foreground underline underline-offset-4">Terms of Service</Link>
          <Link to="/privacy" className="text-muted-foreground underline underline-offset-4">Privacy Policy</Link>
        </nav>
        <h1 className="mt-8 font-sans text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: 28 November 2026</p>
        <p role="note" className="mt-5 border-l-2 border-primary pl-4 text-sm leading-6 text-muted-foreground">
          <strong className="text-foreground">Draft — operator details incomplete.</strong> Square-bracketed fields must be completed and checked before these pages are used as final policies. They are not confirmed facts or a guarantee of legal compliance. Have a qualified legal adviser review the completed policies for your service and users.
        </p>
        <div className="mt-8 space-y-8 text-sm leading-7 text-foreground sm:text-base">{children}</div>
      </article>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      <div className="space-y-3 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
        {children}
      </div>
    </section>
  );
}
