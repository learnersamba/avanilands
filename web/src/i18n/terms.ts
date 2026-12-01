import type { Lang } from "@/i18n/config";

/**
 * Telugu names for the usual property types (set up in the admin panel in
 * English). A type not listed here keeps its English name.
 */
const teluguTypes: Record<string, string> = {
  "residential plot": "నివాస ప్లాట్",
  "residential plots": "నివాస ప్లాట్లు",
  "villa plot": "విల్లా ప్లాట్",
  "villa plots": "విల్లా ప్లాట్లు",
  "agricultural land": "వ్యవసాయ భూమి",
  "farm land": "ఫార్మ్ ల్యాండ్",
  "farm house": "ఫార్మ్ హౌస్",
  "commercial plot": "వాణిజ్య ప్లాట్",
  "commercial land": "వాణిజ్య భూమి",
  "open plot": "ఖాళీ ప్లాట్",
  "industrial land": "పారిశ్రామిక భూమి",
  "investment land": "పెట్టుబడి భూమి",
};

/** A property type's name in the page language. */
export function typeName(name: string, lang: Lang): string {
  if (lang === "en") return name;
  return teluguTypes[name.trim().toLowerCase()] ?? name;
}
