import { type ReactNode } from "react";

type LegalDocumentProps = {
  title: string;
  updated: string;
  children: ReactNode;
  subtitle?: string;
};

export function LegalDocument({
  title,
  updated,
  children,
  subtitle,
}: LegalDocumentProps) {
  return (
    <main className="min-h-screen bg-mio-bg px-4 py-28 font-text text-mio-ink-muted">
      <article className="mx-auto w-full max-w-3xl rounded-card border border-mio-border bg-mio-surface-1 p-6 sm:p-10">
        <header className="mb-10 pb-8">
          <p className="mio-kicker mb-2">05 / Rechtliche Informationen</p>
          <h1 className="font-headline text-4xl leading-none text-mio-ink sm:text-6xl">
            {title}
          </h1>
          {subtitle && <p className="mt-4 text-mio-ink-muted">{subtitle}</p>}
          <p className="mt-4 text-xs text-mio-ink-whisper">Stand: {updated}</p>
          <div className="mio-hairline mt-6" />
        </header>

        <div className="space-y-9 leading-relaxed [&_a]:text-mio-accent-ink [&_a]:underline [&_a]:underline-offset-4 [&_h3]:mt-4 [&_h3]:font-subhead [&_h3]:text-lg [&_h3]:text-mio-ink [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_p+p]:mt-3 [&_ul]:mt-3 [&_ul]:space-y-2">
          {children}
        </div>
      </article>
    </main>
  );
}

export function LegalSection({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id}>
      <h2 className="mb-3 font-subhead text-2xl text-mio-ink">{title}</h2>
      {children}
    </section>
  );
}
