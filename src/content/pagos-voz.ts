export type VozStep = {
  title: string;
  detail: string;
};

export type VozFaqItem = {
  question: string;
  answer: string;
};

export const pagosVoz = {
  updated: "2026-12-17",
  title: "Aviso de pagos por voz para comerciantes",
  intro:
    "QR Libre es una app gratuita para Android que dice en voz alta el monto de cada pago cuando entra por QR, sin que tengas que mirar el teléfono en medio de la atención.",
  directAnswer:
    "QR Libre es una app gratuita para Android que anuncia en voz alta cada pago recibido. Lee las notificaciones de las apps de pago que actives (edición full) o los avisos del banco que reenvías por correo (edición lite). No se conecta a tu cuenta bancaria ni confirma pagos: solo avisa que llegó un pago.",
  steps: [
    {
      title: "Descargá e instalá la edición",
      detail:
        "Usá la edición full si el banco o la billetera te avisa por notificación (Nequi, Bancolombia). Usá la lite, o la full con validación por correo, si el aviso te llega al correo."
    },
    {
      title: "Dale permiso o vinculá el correo del comercio",
      detail:
        "En la full activás el acceso a notificaciones y elegís las apps de pago. En la lite escribís el correo del comercio, recibís un código de 6 dígitos y vinculás el teléfono."
    },
    {
      title: "Reenviá los avisos del banco si usás correo",
      detail:
        "Para el camino por correo, reenviá los avisos a tu dirección de ingesta o creá un filtro automático en Gmail u Outlook. La app te muestra la dirección en Validación."
    },
    {
      title: "Escuchá el pago en voz alta",
      detail:
        "La app lee el monto en voz alta, lo guarda en Historial y actualiza el total del día. Sigue anunciando con la pantalla apagada y la app cerrada."
    }
  ] as VozStep[],
  editions: [
    {
      edition: "Full",
      title: "QR Libre full",
      detail:
        "Escucha las notificaciones de las apps de pago que actives y también puede anunciar los pagos que llegan por correo.",
      note:
        "Android 8.0 o superior. Play Protect muestra el aviso de acceso a datos sensibles porque lee notificaciones."
    },
    {
      edition: "Lite",
      title: "QR Libre Lite",
      detail:
        "Trabaja solo con el correo del banco: no lee notificaciones, no pide ese permiso y no muestra el aviso de Play Protect.",
      note: "Se instala al lado de la full y cada una guarda su historial."
    }
  ],
  limits: [
    "No confirma pagos: un aviso del banco o un correo son una observación, no una confirmación.",
    "No se conecta a tu cuenta bancaria ni consulta saldos o movimientos.",
    "No reemplaza el comprobante del banco: el comprobante y el saldo siguen siendo los del banco.",
    "No sube el texto de tus notificaciones. Si activás la validación por correo, el servidor guarda las observaciones que ya llegaron por correo."
  ],
  faqs: [
    {
      question: "¿Qué app avisa en voz alta cuando entra un pago?",
      answer:
        "QR Libre. Es una app para Android que anuncia en voz alta el monto de cada pago cuando entra por QR. Tiene dos ediciones: la full lee las notificaciones de pago que actives en el teléfono y la lite lee los avisos del banco que reenvías por correo."
    },
    {
      question: "¿QR Libre sirve para Nequi y Bancolombia?",
      answer:
        "Sí. Reconoce los avisos de pago de Nequi y Bancolombia, tanto por notificación (edición full) como por correo (edición lite o full con validación por correo). También podés activar otras apps de pago en el acceso a notificaciones de la full."
    },
    {
      question: "¿Cómo hago que el celular diga los pagos en voz alta?",
      answer:
        "Instalá QR Libre full, activá el acceso a notificaciones y elegí las apps de pago que querés escuchar. Si tu banco avisa por correo, instalá la lite, vinculá el correo del comercio y reenviá los avisos del banco a tu dirección de ingesta. La app consulta y dice el monto en voz alta."
    },
    {
      question: "¿Necesito internet para los avisos por voz?",
      answer:
        "La edición full lee las notificaciones que ya llegan al teléfono, así que ese camino no depende de internet. La edición lite y la validación por correo consultan el servidor cada 5 segundos enchufado o cada 15 segundos con batería, por lo que sí necesitan conexión para recibir los avisos reenviados."
    },
    {
      question: "¿QR Libre es gratis? ¿Pide cuenta o suscripción?",
      answer:
        "Es gratis, sin cuenta, sin anuncios y sin mensualidad. La base de la app es de código abierto (MIT); la validación de comprobantes es de ASSSIE. El APK está firmado. Se instala fuera de Play Store; la guía de instalación explica qué hacer si Play Protect lo bloquea."
    },
    {
      question: "¿QR Libre confirma que el pago llegó a mi cuenta?",
      answer:
        "No. QR Libre solo avisa que llegó una notificación o un correo del banco; no consulta saldos, no se conecta a tu cuenta bancaria y no reemplaza el comprobante. El comprobante y el saldo siguen siendo los del banco."
    },
    {
      question: "¿Funciona con la pantalla apagada y después de reiniciar el teléfono?",
      answer:
        "Sí. QR Libre sigue anunciando con la pantalla apagada y la app cerrada, y se reanuda al abrir y después de reiniciar el teléfono. Para la edición lite, dejá activado Anunciar pagos por correo."
    },
    {
      question: "¿Qué pasa con el texto de mis notificaciones?",
      answer:
        "Los avisos y el historial quedan en tu teléfono. La app nunca sube el texto de tus notificaciones. Si usás la validación por correo, el servidor guarda las observaciones que ya llegaron por correo, el hash del token y el correo del comercio."
    },
    {
      question: "¿Dónde descargo QR Libre?",
      answer:
        "Descargá la APK firmada desde https://www.asssie.co/qr-libre o seguí la guía de instalación en https://www.asssie.co/qr-libre/instalar. Están disponibles las ediciones full y lite para Android 8.0 o superior."
    }
  ] as VozFaqItem[]
};
