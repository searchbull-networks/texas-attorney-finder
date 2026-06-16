interface SectionIntroProps {
  label?: string;
  heading: string;
  subheading?: string;
  align?: "left" | "center";
  light?: boolean;
}

/** Reusable section label, heading, and optional subheading */
export function SectionIntro({
  label,
  heading,
  subheading,
  align = "left",
  light = false,
}: SectionIntroProps) {
  const alignClass = align === "center" ? "text-center mx-auto max-w-3xl" : "";

  return (
    <div className={alignClass}>
      {label && (
        <p
          className={`text-sm font-semibold uppercase tracking-wider ${
            light ? "text-gold" : "text-gold"
          }`}
        >
          {label}
        </p>
      )}
      <h2
        className={`${label ? "mt-2" : ""} font-heading text-2xl font-bold md:text-3xl ${
          light ? "text-white" : "text-navy"
        }`}
      >
        {heading}
      </h2>
      {subheading && (
        <p
          className={`mt-3 text-base md:text-lg ${
            light ? "text-white/75" : "text-muted-foreground"
          }`}
        >
          {subheading}
        </p>
      )}
    </div>
  );
}
