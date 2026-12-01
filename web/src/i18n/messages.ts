import type { Lang } from "@/i18n/config";

/**
 * Telugu for the messages the enquiry and site-visit forms get back from the
 * server (lib/enquiry.ts, lib/site-visit.ts, the form actions, lib/turnstile.ts).
 * The server keeps answering in English; the forms show these on /te pages.
 * A message not listed here shows in English.
 */
const telugu: Record<string, string> = {
  "Please enter your name.": "దయచేసి మీ పేరు రాయండి.",
  "Please shorten your name.": "దయచేసి పేరు కొంచెం చిన్నగా రాయండి.",
  "Enter a 10-digit Indian mobile number.": "10 అంకెల భారతీయ మొబైల్ నంబర్ రాయండి.",
  "Enter a valid email or leave it empty.": "సరైన ఈమెయిల్ రాయండి, లేదా ఖాళీగా వదిలేయండి.",
  "Add your email if you'd like us to reply by email.": "ఈమెయిల్‌లో జవాబు కావాలంటే మీ ఈమెయిల్ రాయండి.",
  "Please check the highlighted fields.": "దయచేసి ఎరుపు రంగులో గుర్తించిన వివరాలను సరిచూడండి.",
  "We've already received several enquiries from you in the last hour. We'll be in touch soon — or call us now.":
    "గత గంటలో మీ నుండి ఇప్పటికే చాలా ఎంక్వైరీలు వచ్చాయి. త్వరలో మేమే సంప్రదిస్తాం — లేదా ఇప్పుడే మాకు కాల్ చేయండి.",
  "Sorry — this property has just been sold or withdrawn. Ask us about similar land below.":
    "క్షమించండి — ఈ ఆస్తి ఇప్పుడే అమ్ముడైంది లేదా అమ్మకం నుండి తీసివేశాం. ఇలాంటి ఇతర భూముల గురించి అడగండి.",
  "We couldn't send your enquiry just now. Please try again, or call or WhatsApp us.":
    "మీ ఎంక్వైరీని ఇప్పుడు పంపలేకపోయాం. దయచేసి మళ్ళీ ప్రయత్నించండి, లేదా కాల్ / WhatsApp చేయండి.",
  "Choose a day for your visit.": "విజిట్ కోసం ఒక రోజు ఎంచుకోండి.",
  "Choose a time.": "ఒక సమయం ఎంచుకోండి.",
  "Choose one of the times shown.": "చూపించిన సమయాల్లో ఒకటి ఎంచుకోండి.",
  "At least 1 person.": "కనీసం 1 వ్యక్తి ఉండాలి.",
  "For more than 20 people, please call us.": "20 మంది కంటే ఎక్కువైతే, దయచేసి మాకు కాల్ చేయండి.",
  "Keep it under 1000 characters.": "1000 అక్షరాల లోపు రాయండి.",
  "That day isn't available. Please choose another day.": "ఆ రోజు అందుబాటులో లేదు. దయచేసి మరో రోజు ఎంచుకోండి.",
  "That day isn't available any more. Please choose another day.":
    "ఆ రోజు ఇక అందుబాటులో లేదు. దయచేసి మరో రోజు ఎంచుకోండి.",
  "That time isn't available. Please choose another.": "ఆ సమయం అందుబాటులో లేదు. దయచేసి మరో సమయం ఎంచుకోండి.",
  "We've already received several visit requests from you in the last hour. We'll call you soon.":
    "గత గంటలో మీ నుండి ఇప్పటికే చాలా విజిట్ అభ్యర్థనలు వచ్చాయి. త్వరలో మీకు కాల్ చేస్తాం.",
  "Sorry — this property has just been sold or withdrawn, so visits are closed. Ask us about similar land.":
    "క్షమించండి — ఈ ఆస్తి ఇప్పుడే అమ్ముడైంది లేదా అమ్మకం నుండి తీసివేశాం, కాబట్టి విజిట్లు లేవు. ఇలాంటి ఇతర భూముల గురించి అడగండి.",
  "Something went wrong on our side. Please try again, or call us.":
    "మా వైపు ఏదో పొరపాటు జరిగింది. దయచేసి మళ్ళీ ప్రయత్నించండి, లేదా మాకు కాల్ చేయండి.",
  "We couldn't send your enquiry — please check your internet connection and press send again. Your details are still here.":
    "మీ ఎంక్వైరీ పంపలేకపోయాం — మీ ఇంటర్నెట్ కనెక్షన్ చూసి మళ్ళీ పంపండి. మీరు రాసిన వివరాలు అలాగే ఉన్నాయి.",
  "We couldn't send your request — please check your internet connection and press send again. Your details are still here.":
    "మీ అభ్యర్థన పంపలేకపోయాం — మీ ఇంటర్నెట్ కనెక్షన్ చూసి మళ్ళీ పంపండి. మీరు రాసిన వివరాలు అలాగే ఉన్నాయి.",
  "We couldn't confirm you're not a robot. Please wait a moment and try again.":
    "మీరు రోబో కాదని నిర్ధారించలేకపోయాం. కొద్దిసేపు ఆగి మళ్ళీ ప్రయత్నించండి.",
};

/** "Sorry, our online form isn't working right now. Please … and we'll help you straight away." (lib/turnstile.ts) */
const formDown = /^Sorry, our online form isn't working right now\. Please (.+) and we'll help you straight away\.$/;

function teluguFormDown(ways: string): string | null {
  let how: string | null = null;
  let m: RegExpExecArray | null;
  if ((m = /^call us on (.+) or WhatsApp us on (.+)$/.exec(ways))) how = `${m[1]} కి కాల్ చేయండి లేదా ${m[2]} కి WhatsApp చేయండి`;
  else if ((m = /^call or WhatsApp us on (.+)$/.exec(ways))) how = `${m[1]} కి కాల్ లేదా WhatsApp చేయండి`;
  else if ((m = /^call us on (.+)$/.exec(ways))) how = `${m[1]} కి కాల్ చేయండి`;
  else if ((m = /^WhatsApp us on (.+)$/.exec(ways))) how = `${m[1]} కి WhatsApp చేయండి`;
  else if (ways === "contact us using the details on our Contact page") how = "సంప్రదించండి పేజీలోని వివరాలతో మమ్మల్ని సంప్రదించండి";
  return how ? `క్షమించండి, మా ఆన్‌లైన్ ఫారం ఇప్పుడు పనిచేయడం లేదు. దయచేసి ${how}, వెంటనే సహాయం చేస్తాం.` : null;
}

/** A server message in the page language. */
export function translateMessage(message: string, lang: Lang): string {
  if (lang === "en") return message;
  const exact = telugu[message];
  if (exact) return exact;
  const down = formDown.exec(message);
  return (down && teluguFormDown(down[1])) || message;
}

/** Every field message in the page language. */
export function translateFieldErrors<K extends string>(
  errors: Partial<Record<K, string>>,
  lang: Lang,
): Partial<Record<K, string>> {
  if (lang === "en") return errors;
  return Object.fromEntries(
    Object.entries(errors).map(([key, value]) => [key, translateMessage(String(value), lang)]),
  ) as Partial<Record<K, string>>;
}
