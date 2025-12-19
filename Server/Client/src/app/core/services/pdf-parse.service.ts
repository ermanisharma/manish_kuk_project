import { Injectable } from '@angular/core';

import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';

@Injectable({ providedIn: 'root' })
export class PdfParseService {
  constructor() {
    // Set workerSrc to CDN for Vite compatibility
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.worker.min.js';
  }

  async extractTextFromPdf(pdfUrl: string): Promise<string[]> {
    const loadingTask = pdfjsLib.getDocument(pdfUrl);
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    const textArr: string[] = [];
    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      textArr.push(strings.join(' '));
    }
    return textArr;
  }
}
