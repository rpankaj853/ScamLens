import { createWorker, OEM } from "tesseract.js";
export async function readText(
  image: HTMLCanvasElement,
  language: string,
  signal: AbortSignal,
  update: (s: string) => void,
) {
  const path = location.origin + "/ocr";
  const worker = await createWorker(language, OEM.LSTM_ONLY, {
    workerPath: path + "/worker.min.js",
    workerBlobURL: false,
    corePath: path,
    langPath: path,
    cacheMethod: "none",
    logger: (event) => {
      if (!signal.aborted && event.status === "recognizing text")
        update("Reading text · " + Math.round(event.progress * 100) + "%");
    },
    errorHandler: () => {},
  });
  const stop = () => {
    void worker.terminate();
  };
  signal.addEventListener("abort", stop, { once: true });
  try {
    signal.throwIfAborted();
    return (await worker.recognize(image)).data.text;
  } finally {
    signal.removeEventListener("abort", stop);
    if (!signal.aborted) await worker.terminate();
  }
}
