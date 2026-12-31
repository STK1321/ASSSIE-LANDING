import latestRelease from "./latest-release.json";

export type QrLibreStep = {
  title: string;
  detail: string;
};

export type QrLibreFaqItem = {
  question: string;
  answer: string;
};

export type QrLibreDownload = {
  edition: "Full" | "Lite";
  title: string;
  detail: string;
  url: string;
  note: string;
};

export type QrLibreContent = {
  name: string;
  tagline: string;
  version: string;
  status: string;
  updated: string;
  what: string[];
  notWhat: string[];
  how: QrLibreStep[];
  faq: QrLibreFaqItem[];
  repo: string;
  downloads: QrLibreDownload[];
  downloadNote: string;
};

// Two signed builds exist (full and lite). The copy below describes what the
// apps do today: the notification listener in the full edition, the email-only
// path in lite, the voice, the closed-app watch and the in-app update notice.
// `latest-release.json` is refreshed by scripts/fetch-latest-release.mjs before
// every build, so a release rebuilds the landing without editing code. The
// PUBLIC_APK_* overrides still win when a deploy needs a pinned asset.
const VERSION = latestRelease.version;

const fullUrl = import.meta.env.PUBLIC_APK_URL?.trim() || latestRelease.fullUrl;
const liteUrl = import.meta.env.PUBLIC_APK_LITE_URL?.trim() || latestRelease.liteUrl;

export const qrlibre: QrLibreContent = {
  name: "QR Libre",
  tagline: "Tu pago suena. Tu negocio sigue.",
  version: VERSION,
  status: `En pruebas · ${VERSION}`,
  updated: latestRelease.publishedAt,
  what: [
    "Avisa en voz alta el monto de cada pago, sin que tengas que mirar el teléfono.",
    "La edición full lee solo los avisos de las apps que actives. La edición lite no lee notificaciones: trabaja únicamente con el correo del banco.",
    "Sigue anunciando con la pantalla apagada y la app cerrada; se reanuda al abrir y después de reiniciar el teléfono.",
    "Guarda el historial en el teléfono y muestra el total del día, que puedes ocultar con un toque.",
    "La pestaña Cuentas detecta tus cuentas de bancos y billeteras, muestra lo recibido y las salidas del mes y estima el 4×1000 de cada una; puedes marcar una sola cuenta como exenta.",
    "Modo datáfono: el teléfono muestra solo tu QR, tu nombre y tu llave, y cada pago sale en grande.",
    "En la full, empareja un segundo teléfono como segunda pantalla: muestra tu QR y anuncia los pagos. Tú decides si suenan los dos (recibe monto, hora y app; nunca el texto del aviso).",
    "Funciona sin cuenta, sin anuncios y sin mensualidad."
  ],
  notWhat: [
    "No confirma pagos: un aviso del banco o un correo son una observación, no una confirmación.",
    "No se conecta a tu cuenta bancaria ni consulta saldos o movimientos.",
    "No reemplaza el comprobante del banco: el comprobante y el saldo siguen siendo los de tu banco.",
    "No sube el texto de tus notificaciones. Si activas la validación por correo, la app solo lee las observaciones que ya llegaron por correo."
  ],
  how: [
    {
      title: "Elige cómo te avisan",
      detail:
        "Si el banco te avisa por notificación, usa la full. Si te avisa solo por correo, usa la lite. Puedes tener las dos instaladas: son paquetes distintos y cada una guarda su historial."
    },
    {
      title: "Da el permiso o vincula el correo",
      detail:
        "En la full, activas el acceso a notificaciones y eliges las apps de pago. En la lite —o en la full con validación por correo— escribes el correo del comercio, recibes un código de 6 dígitos y vinculas el teléfono."
    },
    {
      title: "Reenvía los correos del banco",
      detail:
        "Para el camino por correo, reenvía cada aviso a tu dirección de ingesta o arma una regla automática en Gmail. La app te muestra esa dirección en Validación, con un botón para copiarla."
    },
    {
      title: "El teléfono lo dice",
      detail:
        "La app consulta cada 5 s enchufada (15 s con batería), dice el monto en voz alta y lo guarda en Historial. Si hay una versión nueva, te avisa con un botón para descargarla."
    }
  ],
  faq: [
    {
      question: "¿Por qué hay dos apps?",
      answer:
        "La full escucha las notificaciones del teléfono y también puede usar el correo. La lite trabaja solo con el correo: no lee notificaciones, no pide ese permiso y no muestra el aviso de acceso a datos sensibles de Play Protect. Se instalan al lado y cada una guarda su historial."
    },
    {
      question: "¿Cuál me conviene?",
      answer:
        "Si el banco o la billetera te avisa por notificación (Nequi, Bancolombia, Daviplata), usa la full. Si el aviso te llega por correo y lo puedes reenviar, usa la lite. Validar comprobantes de Nequi o Daviplata solo está en la full."
    },
    {
      question: "¿Cómo llega un pago por correo a la app?",
      answer:
        "Vinculas el teléfono con el correo del comercio usando un código de 6 dígitos. Después reenvías los avisos del banco a tu dirección de ingesta, o armas una regla en Gmail u Outlook. La app los consulta y los dice en voz alta."
    },
    {
      question: "¿La lite lee mis notificaciones?",
      answer:
        "No. La lite no declara el acceso a notificaciones ni el servicio que las lee. Solo consulta las observaciones que ya llegaron por correo."
    },
    {
      question: "¿Se conecta a mi cuenta bancaria?",
      answer:
        "No. No se conecta a ninguna cuenta bancaria ni consulta movimientos. La full lee los avisos que ya llegan al teléfono; la lite lee los correos que tú reenvías."
    },
    {
      question: "¿Reemplaza el comprobante del banco?",
      answer:
        "No. QR Libre solo avisa que entró un pago. El comprobante y el saldo siguen siendo los del banco: la app no los reemplaza ni los confirma."
    },
    {
      question: "¿Qué pasa con mis datos?",
      answer:
        "Los avisos y el historial quedan en tu teléfono. La app nunca sube el texto de tus notificaciones. Para la validación por correo se guarda un token revocable en el Keystore, y el servidor guarda las observaciones que ya llegaron por correo. La consulta de versión no lleva datos personales."
    },
    {
      question: "¿Qué muestra la pestaña Cuentas?",
      answer:
        "Detecta las cuentas de bancos y billeteras que aparecen en los avisos y correos, muestra lo recibido y lo que salió en el mes, estima el 4×1000 según el tipo de cuenta y el cupo exento, y deja marcar una sola cuenta como exenta. Las salidas de Bancolombia por correo se leen con su destinatario; no se conecta a tu banco."
    },
    {
      question: "¿El segundo teléfono ve lo mismo que el principal?",
      answer:
        "Al conectar, la segunda pantalla recibe del principal tu QR, tu llave, tu nombre y tu logo, además de los totales de hoy, la semana y el mes y los pagos ya registrados (monto, hora y app), nunca el texto del aviso. Historial muestra esos pagos sincronizados; Cuentas indica que las cuentas y el 4×1000 se ven en el celular principal. Al reconectar no duplica pagos y no vuelve a anunciar los viejos."
    },
    {
      question: "¿Se actualiza sola?",
      answer:
        "No se instala nada sin que tú lo hagas. Al abrir, la app consulta si hay una versión nueva y te muestra un aviso con el botón de descarga de tu edición."
    },
    {
      question: "¿Necesito una cuenta o pagar?",
      answer:
        "No. QR Libre es gratis, sin cuenta y sin anuncios. La base de la app es de código abierto (MIT); la validación de comprobantes es de ASSSIE."
    }
  ],
  repo: "https://github.com/ASSSIE-SAS/qr-libre",
  downloads: [
    {
      edition: "Full",
      title: `QR Libre ${VERSION} (full)`,
      detail:
        "Escucha las notificaciones del teléfono y también puede anunciar los pagos que llegan por correo. Incluye validar comprobantes de Nequi o Daviplata.",
      url: fullUrl,
      note:
        "Android 8.0 o superior. Play Protect muestra el aviso de acceso a datos sensibles porque lee notificaciones."
    },
    {
      edition: "Lite",
      title: `QR Libre Lite ${VERSION}`,
      detail:
        "Solo correo. No lee notificaciones ni pide ese permiso, así que no muestra el aviso de acceso a datos sensibles.",
      url: liteUrl,
      note: "Se instala al lado de la full: paquete co.asssie.qrlibre.lite."
    }
  ],
  downloadNote:
    "APK firmada, fuera de Play Store. Si venías de una compilación de depuración, desinstala antes de instalar."
};
