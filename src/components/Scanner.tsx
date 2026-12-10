import { useEffect, useRef } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";

interface Props {
  /** Se llama con cada código leído; el padre decide si es un ISBN válido. */
  onDetected: (text: string) => void;
  onError: (message: string) => void;
}

function describeError(e: unknown): string {
  const name = e instanceof DOMException ? e.name : "";
  if (name === "NotAllowedError") return "Permitime usar la cámara para escanear.";
  if (name === "NotFoundError") return "No encontré ninguna cámara en este dispositivo.";
  if (name === "NotReadableError") return "La cámara está siendo usada por otra aplicación.";
  if (!window.isSecureContext) return "La cámara solo funciona en HTTPS o en localhost.";
  return "No se pudo iniciar la cámara.";
}

export function Scanner({ onDetected, onError }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // Callbacks en refs para no reiniciar la cámara si el padre se vuelve a renderizar.
  const detected = useRef(onDetected);
  const failed = useRef(onError);
  detected.current = onDetected;
  failed.current = onError;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Los libros llevan EAN-13 (ISBN-13 empieza con 978/979).
    const hints = new Map<DecodeHintType, unknown>([
      [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13]],
      [DecodeHintType.TRY_HARDER, true],
    ]);
    const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 120 });

    let cancelled = false;
    let stop: (() => void) | undefined;

    reader
      .decodeFromConstraints(
        { video: { facingMode: { ideal: "environment" } }, audio: false },
        video,
        (result) => {
          if (result) detected.current(result.getText());
        },
      )
      .then((controls) => {
        if (cancelled) controls.stop();
        else stop = () => controls.stop();
      })
      .catch((e) => {
        if (!cancelled) failed.current(describeError(e));
      });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div className="scanner">
      <video ref={videoRef} muted playsInline />
      <div className="scanner-guide" aria-hidden="true" />
    </div>
  );
}
