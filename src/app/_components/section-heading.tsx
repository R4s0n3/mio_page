type SectionHeadingProps = {
  index: string;
  kicker: string;
  title: string;
  as?: "h1" | "h2";
  id?: string;
};

export default function SectionHeading({
  index,
  kicker,
  title,
  as: Tag = "h2",
  id,
}: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="mio-kicker">
        {index} / {kicker}
      </p>
      <Tag
        id={id}
        className="font-headline text-4xl leading-none text-mio-ink sm:text-5xl"
      >
        {title}
      </Tag>
      <div className="relative h-px w-full bg-mio-border">
        <span className="absolute left-0 top-0 h-px w-12 bg-[color-mix(in_srgb,var(--mio-accent)_70%,transparent)]" />
      </div>
    </div>
  );
}
