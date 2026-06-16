import { getTexasMapEmbedUrl } from "@/lib/google-maps";

/** Full-width Texas map for the homepage */
export function HomeTexasMapSection() {
  return (
    <section aria-label="Texas attorney coverage map">
      <div className="overflow-hidden border-y bg-white">
        <iframe
          title="Map of Texas"
          src={getTexasMapEmbedUrl()}
          className="h-[360px] w-full border-0 md:h-[480px] lg:h-[520px]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </section>
  );
}
