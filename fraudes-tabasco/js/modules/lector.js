// Lectura de documentos: TXT, Word, PDF (con OCR si está escaneado) y fotos (OCR con Tesseract)
import { CONFIG } from "../config.js";

async function ocr(fuente, onProg) {
  const r = await Tesseract.recognize(fuente, CONFIG.OCR_IDIOMA, {
    logger: m => { if (m.status === "recognizing text") onProg(m.progress, "Reconociendo el texto de la imagen…"); }
  });
  return r.data.text;
}

export async function leerArchivo(file, onProg = () => {}) {
  const n = file.name.toLowerCase();
  if (n.endsWith(".txt")) return file.text();

  if (n.endsWith(".docx")) {
    const r = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return r.value;
  }

  if (n.endsWith(".pdf")) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    let texto = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const c = await (await pdf.getPage(i)).getTextContent();
      texto += c.items.map(x => x.str).join(" ") + "\n\n";
    }
    if (texto.trim().length > 40) return texto;
    // PDF escaneado: se convierte cada página a imagen y se aplica OCR (máx. 5 páginas)
    texto = "";
    for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
      const page = await pdf.getPage(i), vp = page.getViewport({ scale: 2 });
      const cv = document.createElement("canvas"); cv.width = vp.width; cv.height = vp.height;
      await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
      texto += (await ocr(cv, onProg)) + "\n\n";
    }
    return texto;
  }

  if (file.type.startsWith("image/")) return ocr(file, onProg);
  throw new Error("Formato no admitido");
}
