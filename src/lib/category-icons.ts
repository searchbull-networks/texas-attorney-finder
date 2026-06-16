import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Car,
  FileText,
  Heart,
  Home,
  Scale,
  Gavel,
} from "lucide-react";

/** Map practice area keywords to Lucide icons for the homepage grid */
export function getCategoryIcon(name: string, slug: string): LucideIcon {
  const key = `${name} ${slug}`.toLowerCase();

  if (key.includes("criminal") || key.includes("defense")) return Scale;
  if (key.includes("family") || key.includes("divorce")) return Heart;
  if (key.includes("business") || key.includes("corporate")) return Briefcase;
  if (key.includes("real estate") || key.includes("property")) return Home;
  if (
    key.includes("personal injury") ||
    key.includes("accident") ||
    key.includes("car")
  ) {
    return Car;
  }
  if (key.includes("immigration")) return FileText;

  return Gavel;
}

/** Default practice areas shown when DB has no categories yet */
export const DEFAULT_PRACTICE_AREAS = [
  { name: "Criminal Defense", slug: "criminal-defense", icon: Scale },
  { name: "Family Law", slug: "family-law", icon: Heart },
  { name: "Business Law", slug: "business-law", icon: Briefcase },
  { name: "Real Estate", slug: "real-estate", icon: Home },
  { name: "Personal Injury", slug: "personal-injury", icon: Car },
  { name: "Immigration", slug: "immigration", icon: FileText },
] as const;
