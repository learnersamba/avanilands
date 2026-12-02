import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { englishPath, langOfPath, localePath, switchLanguagePath } from "@/i18n/config";
import { localizeContent, localizeFaqs } from "@/i18n/content";
import { en } from "@/i18n/en";
import { translateMessage } from "@/i18n/messages";
import { te } from "@/i18n/te";
import { typeName } from "@/i18n/terms";
import { legalSectionCounts, localizeLegal } from "@/i18n/legal-te";
import { defaultContent, defaultFaqs, type LegalContent } from "@/lib/content";
import { formatArea, formatRupeesShort } from "@/lib/format";
import { listingHref, emptyFilters } from "@/lib/listing";

/** Every key path in a dictionary ("nav.home", "listing.title" …). */
function keys(value: unknown, prefix = ""): string[] {
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, inner]) => keys(inner, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

function leaves(value: unknown): unknown[] {
  if (value && typeof value === "object") return Object.values(value).flatMap(leaves);
  return [value];
}

describe("Telugu text", () => {
  it("has exactly the same entries as English", () => {
    expect(keys(te).sort()).toEqual(keys(en).sort());
  });

  it("has no empty text", () => {
    const empty = keys(te).filter((key) => {
      const value = key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], te);
      return value === "";
    });
    expect(empty).toEqual([]);
  });

  it("is actually Telugu for the main labels", () => {
    const telugu = /[ఀ-౿]/;
    for (const text of [te.nav.home, te.nav.browseLand, te.listing.crumb, te.forms.send, te.card.priceOnRequest]) {
      expect(text).toMatch(telugu);
    }
    // Every text value has Telugu letters or is a deliberate English term (WhatsApp, etc.).
    const englishOnly = leaves(te).filter(
      (value) => typeof value === "string" && value !== "" && !telugu.test(value),
    );
    expect(englishOnly.sort()).toEqual(["View in English", "WhatsApp"]);
  });
});

describe("addresses", () => {
  it("puts Telugu pages under /te and leaves English ones alone", () => {
    expect(localePath("en", "/land")).toBe("/land");
    expect(localePath("te", "/")).toBe("/te");
    expect(localePath("te", "/land?type=farm-land")).toBe("/te/land?type=farm-land");
    expect(localePath("te", "/land/plot-1#visit")).toBe("/te/land/plot-1#visit");
    expect(localePath("te", "/?x=1")).toBe("/te?x=1");
  });

  it("keeps switched-off pages in English, and outside links as they are", () => {
    expect(localePath("te", "/privacy")).toBe("/te/privacy");
    expect(localePath("te", "/book/AL-0001")).toBe("/book/AL-0001");
    expect(localePath("te", "tel:+919999999999")).toBe("tel:+919999999999");
    expect(localePath("te", "https://wa.me/91")).toBe("https://wa.me/91");
  });

  it("switches between the two versions of a page", () => {
    expect(langOfPath("/te/land")).toBe("te");
    expect(langOfPath("/technology")).toBe("en");
    expect(englishPath("/te")).toBe("/");
    expect(switchLanguagePath("/land/plot-1", "te")).toBe("/te/land/plot-1");
    expect(switchLanguagePath("/te/land/plot-1", "en")).toBe("/land/plot-1");
  });

  it("builds Telugu listing links", () => {
    expect(listingHref({ ...emptyFilters, cities: ["sabbavaram"] }, undefined, "te")).toBe("/te/land?city=sabbavaram");
  });
});

describe("numbers and names", () => {
  it("shows units and amounts in Telugu", () => {
    expect(formatArea(25, "cent", "te")).toBe("25 సెంట్లు");
    expect(formatArea(1, "acre", "te")).toBe("1 ఎకరం");
    expect(formatRupeesShort(4500000, "te")).toBe("₹45 లక్షలు");
    expect(formatRupeesShort(12000000, "te")).toBe("₹1.2 కోట్లు");
    expect(formatRupeesShort(4500000)).toBe("₹45 L");
  });

  it("names the usual property types in Telugu, and keeps unknown ones", () => {
    expect(typeName("Agricultural Land", "te")).toBe("వ్యవసాయ భూమి");
    expect(typeName("Riverside Cottage", "te")).toBe("Riverside Cottage");
    expect(typeName("Agricultural Land", "en")).toBe("Agricultural Land");
  });
});

describe("server messages", () => {
  /** Every English message the forms can get back (quoted in these files). */
  const sources = ["src/lib/enquiry.ts", "src/lib/site-visit.ts", "src/app/enquiry-actions.ts", "src/app/site-visit-actions.ts"];
  const quoted = sources.flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(/"((?:[A-Z]|Sorry|We|That|Please|Choose|Enter|Add|At|For|Keep|Something)[^"]*[.!])"/g)].map(
      (match) => match[1],
    ),
  );

  it("are all in Telugu", () => {
    expect(quoted.length).toBeGreaterThan(15);
    for (const message of quoted) {
      expect(translateMessage(message, "te"), message).not.toBe(message);
    }
  });

  it("translate the 'form isn't working' message with its phone numbers", () => {
    const message =
      "Sorry, our online form isn't working right now. Please call us on +91 90000 00001 or WhatsApp us on +91 90000 00002 and we'll help you straight away.";
    const telugu = translateMessage(message, "te");
    expect(telugu).toContain("+91 90000 00001");
    expect(telugu).toContain("+91 90000 00002");
    expect(telugu).toMatch(/[ఀ-౿]/);
    expect(translateMessage(message, "en")).toBe(message);
  });
});

describe("starting website text", () => {
  it("is shown in Telugu while unchanged", () => {
    const telugu = localizeContent(defaultContent, "te");
    expect(telugu.hero.title).toMatch(/[ఀ-౿]/);
    expect(telugu.steps.every((step) => /[ఀ-౿]/.test(step.title))).toBe(true);
    expect(telugu.verification.every((check) => /[ఀ-౿]/.test(check))).toBe(true);
    expect(telugu.trustPoints[0].icon).toBe(defaultContent.trustPoints[0].icon);
  });

  it("keeps text the team has edited", () => {
    const edited = { ...defaultContent, hero: { ...defaultContent.hero, title: "Our own words" } };
    expect(localizeContent(edited, "te").hero.title).toBe("Our own words");
    expect(localizeContent(defaultContent, "en")).toBe(defaultContent);
  });

  it("translates the starting FAQs but not placeholders or edited ones", () => {
    const faqs = localizeFaqs(defaultFaqs, "te");
    expect(faqs[0].question).toMatch(/[ఀ-౿]/);
    expect(faqs.filter((faq) => faq.answer.startsWith("PLACEHOLDER")).length).toBe(2);
    const edited = localizeFaqs([{ ...defaultFaqs[0], answer: "Changed." }], "te");
    expect(edited[0].answer).toBe("Changed.");
  });
});

describe("legal pages", () => {
  const telugu = /[\u0C00-\u0C7F]/;

  it("have a Telugu version of every starting section", () => {
    for (const page of ["terms", "privacy", "disclaimer"] as const) {
      expect(legalSectionCounts[page]).toBe(defaultContent.legal[page].sections.length);
      const te = localizeLegal(page, defaultContent.legal[page], "te");
      expect(te.translated).toBe(true);
      expect(te.title).toMatch(telugu);
      for (const section of te.sections) {
        expect(section.heading).toMatch(telugu);
        expect(section.text).toMatch(telugu);
      }
    }
  });

  it("translate the earlier privacy policy that is still published", () => {
    const earlier: LegalContent = {
      title: "Privacy policy",
      final: false,
      sections: [
        {
          heading: "What we collect",
          text: "When you send an enquiry we keep your name, phone number, optional email and message, and which property you asked about.",
        },
        {
          heading: "Website statistics",
          text: defaultContent.legal.privacy.sections.find((s) => s.heading === "Website statistics")!.text,
        },
        { heading: "Your choices", text: "You can ask us to see, correct or delete your details at any time using the contact page." },
      ],
    };
    const te = localizeLegal("privacy", earlier, "te");
    expect(te.translated).toBe(true);
    expect(te.sections.every((s) => telugu.test(s.text))).toBe(true);
  });

  it("keep an edited section in English and say so", () => {
    const edited = { ...defaultContent.legal.terms, sections: [{ heading: "New", text: "Our lawyer's words." }] };
    const te = localizeLegal("terms", edited, "te");
    expect(te.translated).toBe(false);
    expect(te.sections[0].text).toBe("Our lawyer's words.");
    expect(localizeLegal("terms", edited, "en").sections[0].text).toBe("Our lawyer's words.");
  });
});
