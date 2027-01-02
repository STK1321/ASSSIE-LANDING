import { readFile, access, readdir } from "node:fs/promises";
import { extname, join, relative, sep } from "node:path";

const DIST = "dist";
const ORIGIN = "https://www.asssie.co";
const REQUIRED_ROUTES = [
  "index.html",
  "qr-libre/index.html",
  "privacidad/index.html",
  "qr-libre/privacidad/index.html",
  "qr-libre/eliminar-cuenta/index.html",
  "qr-libre/instalar/index.html",
  "qr-libre/correo/index.html",
  "qr-libre/comprobante/index.html",
  "qr-libre/pagos-por-voz/index.html",
];
const FORBIDDEN = ["asssie.com", "Descripción corta", "Ver +1 mas", "soluciones integrales", "transformación digital"];
// Strings the redesign removed. They must not survive on any page, not only the home.
const LEGACY = [...FORBIDDEN, "1️⃣", "Plan mensual"];
const TEXT_EXTENSIONS = new Set([".html", ".txt", ".xml", ".svg", ".css", ".js", ".json"]);
const failures = [];

const mustContain = (name, haystack, needle) => { if (!haystack.includes(needle)) failures.push(`${name}: missing ${needle}`); };
const mustNotContain = (name, haystack, needle) => { if (haystack.includes(needle)) failures.push(`${name}: contains ${needle}`); };
const mustNotContainCI = (name, haystack, needle) => {
  if (haystack.toLowerCase().includes(needle.toLowerCase())) failures.push(`${name}: contains ${needle}`);
};

// Every dist read goes through here. A missing file becomes a named failure
// instead of an unhandled ENOENT that hides the assertions after it.
const readDist = async (p) => {
  try {
    return await readFile(join(DIST, p), "utf8");
  } catch {
    failures.push(`dist/${p}: missing or unreadable`);
    return "";
  }
};

const listFiles = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listFiles(full)));
    else files.push(full);
  }
  return files;
};

for (const route of REQUIRED_ROUTES) {
  try { await access(join(DIST, route)); } catch { failures.push(`route missing: ${route}`); }
}

let distFiles = [];
try { distFiles = await listFiles(DIST); } catch { failures.push(`dist/: missing or unreadable; run npm run build first`); }

const rel = (file) => relative(DIST, file).split(sep).join("/");
const pages = new Map();
for (const file of distFiles.filter((f) => extname(f) === ".html")) {
  pages.set(rel(file), await readDist(rel(file)));
}
const textFiles = distFiles.filter((f) => TEXT_EXTENSIONS.has(extname(f).toLowerCase()));
const home = pages.get("index.html") ?? "";

// Any string the old site shipped must be gone from every page and from llms.txt.
for (const target of [...pages.keys(), "llms.txt"]) {
  const content = target === "llms.txt" ? await readDist("llms.txt") : pages.get(target);
  for (const word of LEGACY) mustNotContain(target, content, word);
}
for (const target of ["robots.txt", "sitemap.xml"]) {
  const content = await readDist(target);
  for (const word of FORBIDDEN) mustNotContain(target, content, word);
}

// A template that leaked a raw object is a real bug; it must never ship.
for (const file of distFiles) {
  const name = rel(file);
  mustNotContain(`${name} [object Object]`, await readDist(name), "[object Object]");
}

// There is no email contact anywhere: WhatsApp is the only channel.
for (const file of textFiles) {
  const name = rel(file);
  const content = await readDist(name);
  mustNotContainCI(`${name} email`, content, "mailto:");
  mustNotContainCI(`${name} email`, content, "email");
}

// FAQPage is valid only on the QR Libre pages that render FAQs; it was removed from the home.
for (const [name, content] of pages) {
  if (name === "qr-libre/index.html" || name === "qr-libre/pagos-por-voz/index.html") {
    mustContain(`${name} FAQPage`, content, "FAQPage");
  } else {
    mustNotContain(`${name} FAQPage`, content, "FAQPage");
  }
}

// The CSP in vercel.json only runs scripts from files: an inline one is blocked
// and its feature dies silently in production. JSON-LD is data, not a script.
for (const [name, content] of pages) {
  for (const [, attributes] of content.matchAll(/<script\b([^>]*)>/g)) {
    if (!/\ssrc=/.test(attributes) && !attributes.includes("application/ld+json")) {
      failures.push(`${name}: inline script blocked by the CSP`);
    }
  }
}

// The home canonical must be exact: a prefix would also match /qr-libre.
mustContain("index canonical", home, `<link rel="canonical" href="${ORIGIN}/">`);

const ATTR = 'href="(#[^"]+|/[^"]*)"';
// Task 5 emptied this list once the redesign sections landed. Keep the mechanism
// for any section that is linked before it exists.
const PENDING_IDS = [];
const anchors = [...home.matchAll(new RegExp(ATTR, "g"))].map((m) => m[1]);
for (const href of anchors) {
  if (href.startsWith("#")) {
    const id = href.slice(1);
    if (!home.includes(`id="${id}"`) && id !== "" && !PENDING_IDS.includes(id)) failures.push(`index.html: ${href} has no target`);
  }
}
for (const id of ["que-hacemos", "herramientas", "prueba", "proceso", "contacto"]) {
  mustContain("index.html", home, `id="${id}"`);
}
const h1s = (home.match(/<h1/g) || []).length;
if (h1s !== 1) failures.push(`index.html: expected 1 h1, found ${h1s}`);
mustContain("hero headline", home, "Herramientas para el trabajo real");
mustContain("hero tools cta", home, 'href="#herramientas"');
mustNotContain("index.html", home, 'href="#seo"');
mustNotContain("index.html", home, "Enfoque");

for (const name of ["Proactive Watch", "Chico Corp"]) {
  mustContain("index.html", home, name);
}
mustNotContain("index.html", home, "Caso A:");

mustNotContain("index.html", home, "hola@");

const blocks = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
if (blocks.length === 0) failures.push("index.html: no JSON-LD");
const homeBlocks = blocks.map((m) => JSON.parse(m[1]));
const org = homeBlocks.find((b) => b["@type"] === "Organization");
if (!org) failures.push("index.html: no Organization schema");
else {
  if (org.url !== ORIGIN) failures.push(`Organization.url is ${org.url}`);
  if ("email" in org) failures.push("Organization must not publish an email");
  if (org.address?.["@type"] !== "PostalAddress") failures.push("Organization needs a PostalAddress");
  if (org.contactPoint?.["@type"] !== "ContactPoint") failures.push("Organization needs a ContactPoint");
  if (org.contactPoint?.contactType !== "sales") failures.push("Organization contactPoint.contactType must be sales");
  if (!org.contactPoint?.telephone) failures.push("Organization contactPoint needs a telephone");
  if (!Array.isArray(org.sameAs) || !org.sameAs.includes("https://github.com/ASSSIE-SAS")) failures.push("Organization.sameAs must point at the GitHub organization");
}
const website = homeBlocks.find((b) => b["@type"] === "WebSite");
if (!website) failures.push("index.html: no WebSite schema");
else if (website.url !== ORIGIN || website.name !== "ASSSIE") failures.push("WebSite name/url are wrong");

const product = pages.get("qr-libre/index.html") ?? "";
mustContain("qr-libre canonical", product, `<link rel="canonical" href="${ORIGIN}/qr-libre">`);
mustContain("qr-libre h1", product, "<h1");
mustContain("qr-libre approved logo", product, 'src="/qr-libre/logo.png"');
mustContain("qr-libre logo alternative text", product, 'alt="QR Libre"');
mustContain("qr-libre install link", product, 'href="/qr-libre/instalar"');
mustContain("qr-libre email link", product, 'href="/qr-libre/correo"');
mustContain("qr-libre receipt link", product, 'href="/qr-libre/comprobante"');
const voicePage = pages.get("qr-libre/pagos-por-voz/index.html") ?? "";
mustContain("voice canonical", voicePage, `<link rel="canonical" href="${ORIGIN}/qr-libre/pagos-por-voz">`);
mustContain("voice h1", voicePage, "<h1");
mustContain("voice direct answer", voicePage, "QR Libre es una app gratuita para Android que anuncia en voz alta cada pago recibido");
mustContain("voice install link", voicePage, 'href="/qr-libre/instalar"');
mustContain("voice email link", voicePage, 'href="/qr-libre/correo"');
mustContain("voice Nequi", voicePage, "Nequi");
mustContain("voice Bancolombia", voicePage, "Bancolombia");
const voiceBlocks = [...voicePage.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const voiceFaq = voiceBlocks.find((b) => b["@type"] === "FAQPage");
if (!voiceFaq) failures.push("voice: no FAQPage schema");
else if (voiceFaq.mainEntity?.length !== 9) failures.push(`voice FAQPage has ${voiceFaq.mainEntity?.length ?? 0} questions`);
const voiceHowTo = voiceBlocks.find((b) => b["@type"] === "HowTo");
if (!voiceHowTo) failures.push("voice: no HowTo schema");
else if (voiceHowTo.step?.length !== 4) failures.push(`voice HowTo has ${voiceHowTo.step?.length ?? 0} steps`);
const voiceBreadcrumb = voiceBlocks.find((b) => b["@type"] === "BreadcrumbList");
if (!voiceBreadcrumb) failures.push("voice: no BreadcrumbList schema");
else if (voiceBreadcrumb.itemListElement?.length !== 3) failures.push("voice BreadcrumbList must have three ListItems");

const emailGuide = pages.get("qr-libre/correo/index.html") ?? "";
mustContain("qr-libre email h1", emailGuide, "<h1");
mustContain("qr-libre email forwarding step", emailGuide, "Reenvío y correo POP/IMAP");
mustContain("qr-libre email filter step", emailGuide, "Filtros y direcciones bloqueadas");
mustContain("qr-libre email ingest address", emailGuide, "dirección de ingesta");
mustContain(
  "qr-libre email sender",
  emailGuide,
  "alertasynotificaciones@ayn.notificacionesbancolombia.com",
);
mustContain("qr-libre email outlook", emailGuide, "Outlook");
mustContain("qr-libre email outlook url", emailGuide, "outlook.live.com/mail");
mustContain("qr-libre email outlook forwarding", emailGuide, "Habilitar el reenvío");
mustContain("qr-libre email outlook menu", emailGuide, "Reenvío e IMAP");
mustContain("qr-libre email outlook rules", emailGuide, "Agregar regla");
mustContain("qr-libre email outlook redirect rule", emailGuide, "Redirigir a, no Reenviar a");
mustContain("qr-libre email Nequi sender", emailGuide, "notificaciones@nequi.com.co");
mustContain("qr-libre email BBVA sender", emailGuide, "notificacionesBreB@bbva.com");
const outlookCaptures = [
  ...emailGuide.matchAll(/src="(\/qr-libre\/correo\/outlook-paso-[3-6]-[a-z]+-[a-f0-9]{12}\.png)"/g),
];
if (outlookCaptures.length !== 4) {
  failures.push(`qr-libre email outlook captures: expected four fingerprinted images, found ${outlookCaptures.length}`);
}
for (const capture of outlookCaptures) {
  await access(join(DIST, capture[1].slice(1))).catch(() =>
    failures.push(`qr-libre email outlook capture missing: ${capture[1]}`),
  );
}
mustContain("qr-libre email add forwarding", emailGuide, "Añadir una dirección de reenvío");
mustContain("qr-libre email confirmation subject", emailGuide, "Confirmá el reenvío de Gmail para QR Libre");
mustContain("qr-libre email forward action", emailGuide, "Reenviarlo a:");
// Replaced screenshots need new URLs: browsers may retain old images for hours.
const emailCaptures = [
  ...emailGuide.matchAll(/<img\b[^>]*\bsrc="(\/qr-libre\/correo\/(paso-[0-9]+-[a-z]+)-[a-f0-9]{12}\.png)"/g),
];
const expectedEmailCaptures = [
  "paso-1-conectar",
  "paso-2-direccion",
  "paso-3-menu",
  "paso-3-reenvio",
  "paso-3-agregar",
  "paso-4-confirmacion",
  "paso-5-filtros",
  "paso-5-criterio",
  "paso-5-acciones",
  "paso-6-anunciar",
];
if (emailCaptures.length !== expectedEmailCaptures.length)
  failures.push(
    `qr-libre email captures: expected ${expectedEmailCaptures.length} fingerprinted image URLs, found ${emailCaptures.length}`,
  );
for (const name of expectedEmailCaptures) {
  const capture = emailCaptures.find((match) => match[2] === name);
  if (!capture) failures.push(`qr-libre email capture ${name}: missing fingerprinted image`);
  else
    await access(join(DIST, capture[1].slice(1))).catch(() =>
      failures.push(`qr-libre email capture ${name}: missing image file`),
    );
}
// Replaced screenshots need new URLs: browsers may retain old images for hours.
const receiptGuide = pages.get("qr-libre/comprobante/index.html") ?? "";
mustContain("qr-libre receipt canonical", receiptGuide, `<link rel="canonical" href="${ORIGIN}/qr-libre/comprobante">`);
mustContain("qr-libre receipt h1", receiptGuide, "<h1");
mustContain("qr-libre receipt button", receiptGuide, "Validar comprobante");
mustContain("qr-libre receipt camera option", receiptGuide, "Validar QR con cámara");
mustContain("qr-libre receipt photo option", receiptGuide, "Validar foto del comprobante");
mustContain("qr-libre receipt providers", receiptGuide, "Nequi o Daviplata");
mustContain("qr-libre receipt official", receiptGuide, "desde la versión 0.8.22");
mustContain("qr-libre receipt photo result", receiptGuide, "Pago confirmado por aviso");
const receiptCaptures = [
  ...receiptGuide.matchAll(/<img\b[^>]*\bsrc="(\/qr-libre\/comprobante\/(paso-[0-9]+-[a-z]+)-[a-f0-9]{12}\.(?:png|jpg))"/g),
];
const expectedReceiptCaptures = [
  "paso-1-inicio",
  "paso-1-qr",
  "paso-2-elegir",
  "paso-3-escaner",
  "paso-4-aviso",
];
if (receiptCaptures.length !== expectedReceiptCaptures.length)
  failures.push(
    `qr-libre receipt captures: expected ${expectedReceiptCaptures.length} fingerprinted image URLs, found ${receiptCaptures.length}`,
  );
for (const name of expectedReceiptCaptures) {
  const capture = receiptCaptures.find((match) => match[2] === name);
  if (!capture) failures.push(`qr-libre receipt capture ${name}: missing fingerprinted image`);
  else
    await access(join(DIST, capture[1].slice(1))).catch(() =>
      failures.push(`qr-libre receipt capture ${name}: missing image file`),
    );
}
const install = pages.get("qr-libre/instalar/index.html") ?? "";
mustContain("qr-libre install h1", install, "<h1");
mustContain("qr-libre install play protect", install, "Play Protect");
mustContain("qr-libre install steps", install, "Desactivar");
// Replaced screenshots need new URLs: browsers may retain old images for hours.
const installCaptures = [...install.matchAll(/<img\b[^>]*\bsrc="(\/qr-libre\/instalar\/paso-([1-6])-[a-f0-9]{12}\.jpg)"/g)];
if (installCaptures.length !== 6) failures.push("qr-libre install captures: expected six fingerprinted image URLs");
for (let step = 1; step <= 6; step += 1) {
  const capture = installCaptures.find((match) => Number(match[2]) === step);
  if (!capture) failures.push(`qr-libre install capture ${step}: missing fingerprinted image`);
  else await access(join(DIST, capture[1].slice(1))).catch(() => failures.push(`qr-libre install capture ${step}: missing image file`));
}
mustContain("qr-libre radar", product, "Radar 4×1000");
mustContain("qr-libre speaker sync", product, "celular principal");
const captureImages = [
  "qr-libre/capturas/inicio.png",
  "qr-libre/capturas/cuentas.png",
  "qr-libre/capturas/historial.png",
  "qr-libre/capturas/onboarding.png",
  "qr-libre/capturas/radar.png",
  "qr-libre/capturas/parlante.png",
];
for (const image of captureImages) {
  mustContain("qr-libre captures", product, `/${image}`);
  await access(join(DIST, image)).catch(() => failures.push(`qr-libre capture image missing: ${image}`));
}
mustContain("qr-libre status", product, "En pruebas");
mustContain("qr-libre limits", product, "No confirma");
mustContain("qr-libre nav prefix", product, 'href="/#herramientas"');
mustNotContain("qr-libre", product, 'href="#herramientas"');
// The download button must point straight at a .apk asset, not the releases
// page. PUBLIC_APK_URL is optional; when the build/deploy sets it, assert the
// rendered href matches that value exactly.
const apkHrefs = [...product.matchAll(/href="([^"]+\.apk)"/g)].map((match) => match[1]);
if (apkHrefs.length < 2) failures.push("qr-libre direct apk: expected the full and lite .apk assets");
const apkFromEnv = process.env.PUBLIC_APK_URL?.trim();
const liteFromEnv = process.env.PUBLIC_APK_LITE_URL?.trim();
if (apkFromEnv && apkHrefs[0] !== apkFromEnv)
  failures.push(`qr-libre full apk: expected ${apkFromEnv}, found ${apkHrefs[0]}`);
if (liteFromEnv && !apkHrefs.includes(liteFromEnv))
  failures.push(`qr-libre lite apk: expected ${liteFromEnv}`);
mustNotContain("qr-libre full tag", product, "v0.7.0");
mustNotContain("qr-libre", product, 'href="https://github.com/ASSSIE-SAS/qr-libre/releases"');

const productBlocks = [...product.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const app = productBlocks.find((b) => b["@type"] === "SoftwareApplication");
if (!app) failures.push("qr-libre: no SoftwareApplication schema");
else {
  if (app.isAccessibleForFree !== true) failures.push("SoftwareApplication.isAccessibleForFree must be true");
  // The full APK mixes the MIT core with proprietary receipt validation.
  if ("license" in app) failures.push("SoftwareApplication must not claim a single license");
  if (app.codeRepository !== "https://github.com/ASSSIE-SAS/qr-libre") failures.push(`SoftwareApplication.codeRepository is ${app.codeRepository}`);
  if ("installUrl" in app) failures.push("SoftwareApplication must omit installUrl while the app is not installable");
}
const productFaq = productBlocks.find((b) => b["@type"] === "FAQPage");
if (!productFaq) failures.push("qr-libre: no FAQPage schema");
else if (productFaq.mainEntity?.length !== 11) failures.push(`qr-libre FAQPage has ${productFaq.mainEntity?.length ?? 0} questions`);
const breadcrumb = productBlocks.find((b) => b["@type"] === "BreadcrumbList");
if (!breadcrumb) failures.push("qr-libre: no BreadcrumbList schema");
else if (breadcrumb.itemListElement?.length !== 2) failures.push("BreadcrumbList must have exactly two ListItems");

mustContain("og image", home, 'property="og:image" content="https://www.asssie.co/og-image.jpg"');
mustContain("twitter image", product, 'name="twitter:image" content="https://www.asssie.co/og-image.jpg"');

// The preview asset must be a real JPEG under WhatsApp's 600 KB cap.
const ogJpg = await readFile(join(DIST, "og-image.jpg")).catch(() => null);
if (!ogJpg) failures.push("dist/og-image.jpg: missing or unreadable");
else {
  if (ogJpg[0] !== 0xff || ogJpg[1] !== 0xd8) failures.push("dist/og-image.jpg: not a JPEG (missing FF D8 signature)");
  if (ogJpg.length >= 600 * 1024) failures.push(`dist/og-image.jpg: ${ogJpg.length} bytes, must be under 600 KB`);
}
const llms = await readDist("llms.txt");
mustContain("llms", llms, "/qr-libre");
mustContain("llms voice guide", llms, "/qr-libre/pagos-por-voz");
mustContain("llms voice answer", llms, "aviso de pagos por voz");
mustContain("llms receipt guide", llms, "/qr-libre/comprobante");

const sitemap = await readDist("sitemap.xml");
const expectedLocs = [`${ORIGIN}/`, `${ORIGIN}/qr-libre`, `${ORIGIN}/qr-libre/pagos-por-voz`, `${ORIGIN}/privacidad`, `${ORIGIN}/qr-libre/privacidad`, `${ORIGIN}/qr-libre/eliminar-cuenta`, `${ORIGIN}/qr-libre/instalar`, `${ORIGIN}/qr-libre/correo`, `${ORIGIN}/qr-libre/comprobante`];
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (locs.length !== expectedLocs.length) failures.push(`sitemap.xml: expected ${expectedLocs.length} urls, found ${locs.length}`);
for (const loc of expectedLocs) mustContain("sitemap", sitemap, `<loc>${loc}</loc>`);

mustContain("footer privacy link", home, 'href="/privacidad"');
// Google Play requires this page to name the app and the developer and to work without the app.
const deletion = pages.get("qr-libre/eliminar-cuenta/index.html") ?? "";
mustContain("deletion canonical", deletion, `<link rel="canonical" href="${ORIGIN}/qr-libre/eliminar-cuenta">`);
for (const needle of ["QR Libre Lite", "ASSSIE", "Mi cuenta", "hola@asssie.co", "30 días"]) mustContain("deletion page", deletion, needle);
mustContain("privacy deletion link", pages.get("qr-libre/privacidad/index.html") ?? "", 'href="/qr-libre/eliminar-cuenta"');
mustContain("app privacy link", product, 'href="/qr-libre/privacidad"');

// Scope the contact assertions to the contact section: the layout's font
// <noscript> in <head> must not be able to satisfy the no-JS fallback check.
const contactStart = home.indexOf('id="contacto"');
const contact = contactStart >= 0 ? home.slice(contactStart) : "";
mustContain("contact whatsapp", contact, "wa.me");
mustContain("contact fallback", contact, "<noscript>");
mustNotContain("contact endpoint", home, 'action="/api/lead"');

if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
console.log(`ok — ${REQUIRED_ROUTES.length} routes checked, ${pages.size} pages scanned`);
