import type { Lang } from "@/i18n/config";
import type { Faq, IconItem, SiteContent, TitledText } from "@/lib/content";
import { about, buyingSteps, faqs, hero, trustPoints, verificationChecks, whyChooseUs } from "@/content/site";

/**
 * Telugu for the starting website text (content/site.ts). Text edited in the
 * admin panel is the team's own wording and shows as entered; text still
 * exactly as it started is shown in Telugu on /te pages. Same order as site.ts.
 */
const teluguStart = {
  hero: {
    eyebrow: "ధృవీకరించిన భూములు · ఆంధ్రప్రదేశ్",
    title: "ధృవీకరించిన భూమిని నేరుగా మా నుండే కొనండి",
    subtitle:
      "స్పష్టమైన పత్రాలతో అనుమతి ఉన్న ప్లాట్లు, ఫార్మ్ ల్యాండ్, వ్యవసాయ భూములు. బ్రోకర్లు లేరు, మధ్యవర్తులు లేరు — నిజాయితీగల భూమి, మీతో పాటు స్థలానికి వచ్చి చూపించే మా బృందం.",
  },
  trustPoints: [
    { title: "స్పష్టమైన టైటిల్", text: "జాబితాలో పెట్టే ముందు ప్రతి పత్రం తనిఖీ" },
    { title: "అనుమతి ఉన్న లేఅవుట్లు", text: "వర్తించే చోట DTCP, APCRDA, RERA" },
    { title: "బ్రోకర్లు లేరు", text: "మీరు నేరుగా మాతోనే మాట్లాడతారు" },
    { title: "సైట్ విజిట్ ఏర్పాటు", text: "భూమిని స్వయంగా వచ్చి చూపిస్తాం" },
  ],
  whyUs: [
    {
      title: "మేము అమ్మేది మా సొంత భూమే",
      text: "ఈ వెబ్‌సైట్‌లోని ప్రతి ఆస్తి మాదే. ఇతరుల జాబితాలు లేవు, మీరు ఎవరితో వ్యవహరిస్తున్నారనే విషయంలో అనుమానాలు లేవు.",
    },
    {
      title: "మీరే తనిఖీ చేయగల పత్రాలు",
      text: "మీరు ఏమీ చెల్లించక ముందే టైటిల్, ఈసీ, అనుమతులు, సర్వే వివరాలు మీకు ఇస్తాం.",
    },
    {
      title: "కొలిచి, హద్దులు వేసిన భూమి",
      text: "హద్దులు, కొలతలు, రోడ్డు వెడల్పు ఖచ్చితంగా చెబుతాం — మీరు చూసేదే మీ పేరున రిజిస్టర్ అవుతుంది.",
    },
    {
      title: "మొదటి నుండి చివరి వరకు ఒకే బృందం",
      text: "మీ ఎంక్వైరీకి జవాబిచ్చేది, స్థలం చూపించేది, రిజిస్ట్రేషన్‌లో సహాయం చేసేది — అందరూ అదే వ్యక్తులు.",
    },
  ],
  verification: [
    "కనీసం 30 సంవత్సరాల వరకు టైటిల్ డీడ్, లింక్ డాక్యుమెంట్ల పరిశీలన",
    "ఎన్‌కంబ్రెన్స్ సర్టిఫికెట్ (EC) — భూమిపై అప్పులు, వివాదాలు లేవు",
    "సర్వే నంబర్, విస్తీర్ణం, హద్దులు రెవెన్యూ రికార్డులతో సరిపోలిక",
    "వర్తించే చోట లేఅవుట్, భవన అనుమతులు (DTCP / APCRDA / RERA)",
    "స్థల పరిశీలన: రోడ్డు దారి, నీరు, కరెంటు",
  ],
  steps: [
    { title: "ఎంక్వైరీ", text: "ఏ ఆస్తి గురించైనా ఫోన్, WhatsApp లేదా ఎంక్వైరీ ఫారం ద్వారా అడగండి." },
    { title: "సైట్ విజిట్", text: "విజిట్ ఏర్పాటు చేసి, మీతో పాటు భూమి మొత్తం తిరిగి చూపిస్తాం." },
    { title: "బుకింగ్", text: "మీకు నమ్మకం కుదిరాక బుకింగ్ మొత్తంతో ఆస్తిని రిజర్వ్ చేసుకోండి." },
    { title: "పత్రాలు", text: "మీ లాయర్ పరిశీలించడానికి అన్ని పత్రాలు ఇస్తాం." },
    { title: "రిజిస్ట్రేషన్", text: "మొత్తం చెల్లించి, భూమిని మీ పేరున రిజిస్టర్ చేసుకోండి." },
  ],
  values: [
    { title: "నిజాయితీ", text: "మాకు తెలిసిందే చెబుతాం, పత్రాలు చూపిస్తాం." },
    { title: "స్పష్టత", text: "ఖచ్చితమైన కొలతలు, స్థిరమైన ధరలు, దాచిన ఖర్చులు లేవు." },
    { title: "శ్రద్ధ", text: "మొదటి కాల్ నుండి రిజిస్ట్రేషన్ వరకు మీతోనే ఉంటాం." },
  ],
  // null = still a placeholder in English; left as it is.
  faqs: [
    {
      q: "ఇతర యజమానుల తరఫున భూములు అమ్ముతారా?",
      a: "లేదు. ఈ వెబ్‌సైట్‌లోని ప్రతి ఆస్తి మా సొంతం. బ్రోకర్లు, ఏజెంట్లు లేదా ఇతర అమ్మకందారుల భూములను మేము జాబితాలో పెట్టము.",
    },
    {
      q: "బుకింగ్‌కి ముందే పత్రాలు చూడవచ్చా?",
      a: "అవును. అనుమతి వివరాలు ప్రతి ఆస్తి పేజీలో ఉంటాయి, టైటిల్ మరియు ఇతర పత్రాల కాపీలను సైట్ విజిట్ సమయంలో లేదా తర్వాత ఇస్తాం.",
    },
    {
      q: "సైట్ విజిట్ ఎలా ఏర్పాటు చేసుకోవాలి?",
      a: "ఆస్తి కోడ్‌తో (ఉదా: AL-0001) ఎంక్వైరీ పంపండి లేదా WhatsAppలో మెసేజ్ చేయండి. మీకు అనుకూలమైన సమయం నిర్ణయిస్తాం.",
    },
    {
      q: "ధర తగ్గించుకోవచ్చా?",
      a: "“బేరం ఉంది” అని ఉన్న ఆస్తుల ధర గురించి మాట్లాడుకోవచ్చు. మిగతావాటికి చూపిన ధరే చివరి ధర.",
    },
    {
      q: "“రిజర్వ్ అయింది” అంటే ఏమిటి?",
      a: "మరో కొనుగోలుదారు ఆ ఆస్తిని బుక్ చేసుకున్నారు. అయినా మీరు అడగవచ్చు — మళ్ళీ అందుబాటులోకి వస్తే చెబుతాం, ఇలాంటి ఇతర భూములు సూచిస్తాం.",
    },
    null,
    null,
  ] as ({ q: string; a: string } | null)[],
};

function same(a: string, b: string) {
  return a.trim() === b.trim();
}

/** Each item still exactly as it started gets its Telugu text; edited items stay. */
function swapItems<T extends { title: string; text: string }>(
  items: T[],
  start: readonly { title: string; text: string }[],
  telugu: { title: string; text: string }[],
): T[] {
  return items.map((item) => {
    const index = start.findIndex((s) => same(s.title, item.title) && same(s.text, item.text));
    return index >= 0 && telugu[index] ? { ...item, ...telugu[index] } : item;
  });
}

function swapText(value: string, start: string, telugu: string): string {
  return same(value, start) ? telugu : value;
}

/** Website content for a language (Telugu where the text is still the starting text). */
export function localizeContent(content: SiteContent, lang: Lang): SiteContent {
  if (lang === "en") return content;
  const te = teluguStart;
  return {
    ...content,
    hero: {
      ...content.hero,
      eyebrow: swapText(content.hero.eyebrow, hero.eyebrow, te.hero.eyebrow),
      title: swapText(content.hero.title, hero.title, te.hero.title),
      subtitle: swapText(content.hero.subtitle, hero.subtitle, te.hero.subtitle),
    },
    trustPoints: swapItems<IconItem>(content.trustPoints, trustPoints, te.trustPoints),
    whyUs: swapItems<IconItem>(content.whyUs, whyChooseUs, te.whyUs),
    verification: content.verification.map((check) => {
      const index = verificationChecks.findIndex((s) => same(s, check));
      return index >= 0 ? te.verification[index] : check;
    }),
    steps: swapItems<TitledText>(content.steps, buyingSteps, te.steps),
    about: { ...content.about, values: swapItems<TitledText>(content.about.values, about.values, te.values) },
  };
}

/** FAQs for a language: starting questions and answers in Telugu, edited ones as entered. */
export function localizeFaqs(list: Faq[], lang: Lang): Faq[] {
  if (lang === "en") return list;
  return list.map((faq) => {
    const index = faqs.findIndex((s) => same(s.q, faq.question) && same(s.a, faq.answer));
    const telugu = index >= 0 ? teluguStart.faqs[index] : null;
    return telugu ? { ...faq, question: telugu.q, answer: telugu.a } : faq;
  });
}
