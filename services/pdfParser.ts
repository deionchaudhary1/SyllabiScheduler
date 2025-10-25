// This uses the pdfjsLib object from the global scope, loaded via CDN in index.html
declare const pdfjsLib: any;

/**
 * Extracts text content from a list of PDF files.
 * @param files A FileList object containing PDF files.
 * @returns A promise that resolves to a single string with the concatenated text of all PDFs.
 */
export const extractTextFromPdfs = async (files: FileList): Promise<string> => {
  let allText = '';

  for (const file of Array.from(files)) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages;
      allText += `\n\n--- NEW SYLLABUS: ${file.name} ---\n\n`;

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        allText += pageText + '\n';
      }
    } catch (error) {
      console.error(`Error parsing ${file.name}:`, error);
      throw new Error(`Failed to parse the PDF file: ${file.name}. It might be corrupted or protected.`);
    }
  }

  return allText;
};
