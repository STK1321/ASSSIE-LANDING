export type QrLibreStep = {
  title: string;
  detail: string;
};

export type QrLibreFaqItem = {
  question: string;
  answer: string;
};

export type QrLibreContent = {
  name: string;
  tagline: string;
  status: string;
  updated: string;
  what: string[];
  notWhat: string[];
  how: QrLibreStep[];
  faq: QrLibreFaqItem[];
  repo: string;
  download: string;
  downloadNote: string;
};

// A test build exists (GitHub pre-release). Payment detection does not, so the
// detection copy stays in the commitment tense ("va a…") and never claims
// behaviour that a real build performs today.

// Direct APK asset shown by the download button. Override at build/deploy time
// with PUBLIC_APK_URL so a new build ships without editing code. The default
// points at the current signed release.
const DEFAULT_APK_URL =
  "https://github.com/ASSSIE-SAS/qr-libre/releases/download/v0.7.0-android/QR-Libre-0.7.0-signed.apk";

const apkUrl = import.meta.env.PUBLIC_APK_URL?.trim() || DEFAULT_APK_URL;

export const qrlibre: QrLibreContent = {
  name: "QR Libre",
  tagline: "Tu pago suena. Tu negocio sigue.",
  status: "En construcción",
  updated: "2026-12-05",
  what: [
    "Va a avisar en voz alta cuando entre un pago, sin que tengas que mirar la pantalla.",
    "Va a leer solo los avisos de pago de las apps que tú decidas activar.",
    "Va a funcionar sin cuenta, sin anuncios y sin mensualidad."
  ],
  notWhat: [
    "El aviso sirve para que te enteres, pero no confirma pagos: esa confirmación la da el banco.",
    "No se conecta a ninguna cuenta bancaria ni consulta tus movimientos.",
    "No reemplaza el comprobante del banco."
  ],
  how: [
    {
      title: "Activas los avisos que te importan",
      detail:
        "Cuando la instales, vas a darle acceso a las notificaciones y a elegir las apps de pago que usas. Nada más."
    },
    {
      title: "El banco avisa y la app lo entiende",
      detail:
        "El aviso de pago llega al teléfono como siempre. QR Libre lo va a leer y a resumir: cuánto entró y de dónde."
    },
    {
      title: "El teléfono lo dice en voz alta",
      detail:
        "La app va a sonar y a decir el monto. Tú sigues atendiendo, sin abrir otra pantalla."
    }
  ],
  faq: [
    {
      question: "¿QR Libre ya se puede descargar?",
      answer:
        "Hay una versión de prueba en GitHub, fuera de Play Store. El código es abierto y esta página muestra la fecha del último cambio."
    },
    {
      question: "¿Necesito una cuenta o pagar una mensualidad?",
      answer:
        "No. QR Libre va a ser gratis y no va a pedir cuenta. El código también va a ser abierto: cuando esté publicado, cualquiera va a poder leerlo, auditarlo y usarlo."
    },
    {
      question: "¿Se conecta a mi cuenta bancaria?",
      answer:
        "No. No se conecta a ninguna cuenta bancaria ni consulta movimientos. Solo va a leer los avisos de pago que ya llegan al teléfono, de las apps que tú actives."
    },
    {
      question: "¿Reemplaza el comprobante del banco?",
      answer:
        "No. QR Libre solo va a avisar que entró un pago. El comprobante y el saldo siguen siendo los de tu banco: la app no los reemplaza ni los confirma."
    },
    {
      question: "¿Qué pasa con mis datos?",
      answer:
        "Van a quedar en tu teléfono. La app no va a enviar el contenido de los mensajes a ningún servidor y no va a pedir cuenta. Si emparejas un segundo teléfono o una pantalla, solo el monto del pago y la app de origen salen por Bluetooth, cifrados; el texto nunca sale del teléfono."
    }
  ],
  repo: "https://github.com/ASSSIE-SAS/qr-libre",
  download: apkUrl,
  downloadNote: "Versión 0.7.0 de prueba para Android, fuera de Play Store. La validación por correo es opcional; sin activarla, todo queda en el teléfono."
};
