import { ProgrammingLanguage } from '../types';

const getHighlightJsLanguage = (lang: string): string => {
    switch (lang) {
      case ProgrammingLanguage.CPP: return 'cpp';
      case ProgrammingLanguage.Python: return 'python';
      case ProgrammingLanguage.Java: return 'java';
      default: return 'plaintext';
    }
};

/**
 * Creates a high-resolution image from a string of content, with special handling for code blocks.
 * It renders the content in a styled, off-screen DOM element and captures it with html2canvas.
 * @param content The string content to render.
 * @param isCode A boolean indicating if the content is source code.
 * @param language The programming language for syntax highlighting (if isCode is true).
 * @returns A Promise that resolves with a base64 data URL of the generated image.
 */
const createStyledImage = async (content: string, isCode: boolean, language: string = ''): Promise<string> => {
    const container = document.createElement('div');
    // Use a fixed width for the off-screen element to ensure consistent image rendering.
    // Width is based on A4 dimensions minus margins, converted to pixels for better canvas quality.
    container.style.width = '750px'; 
    container.style.padding = '20px';
    container.style.backgroundColor = '#282c34';
    container.style.borderRadius = '8px';
    container.style.color = '#abb2bf';
    container.style.fontFamily = 'monospace';
    container.style.fontSize = '14px';

    // Position it off-screen to avoid visual disruption.
    container.style.position = 'absolute';
    container.style.top = '0';
    container.style.left = '-9999px';

    document.body.appendChild(container);

    try {
        if (isCode) {
            const pre = document.createElement('pre');
            pre.style.margin = '0';
            const codeEl = document.createElement('code');
            codeEl.className = `language-${language} hljs`;
            codeEl.textContent = content;
            pre.appendChild(codeEl);
            container.appendChild(pre);
            window.hljs.highlightElement(codeEl);
        } else {
            container.style.whiteSpace = 'pre-wrap';
            container.textContent = content;
        }

        const canvas = await window.html2canvas(container, {
            scale: 2, // Use a higher scale for a high-resolution, crisp image
            useCORS: true,
            backgroundColor: null,
        });
        return canvas.toDataURL('image/png');
    } finally {
        // Ensure the temporary element is always removed from the DOM.
        document.body.removeChild(container);
    }
};

export const generateAssignmentPdf = async (
  task: string,
  language: string,
  code: string,
  output: string,
): Promise<void> => {
    const { jsPDF } = window.jspdf;
    // eslint-disable-next-line new-cap
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4'
    });
    
    // Generate images for code and output in parallel for efficiency
    const [codeImageDataUrl, outputImageDataUrl] = await Promise.all([
      createStyledImage(code, true, getHighlightJsLanguage(language)),
      createStyledImage(output, false)
    ]);
    
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    let y = margin; // Current y position on the page
    
    const addSectionHeader = (title: string) => {
        if (y > pageHeight - 30) { // Add new page if header won't fit
          doc.addPage();
          y = margin;
        }
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor('#ffffff');
        doc.setFillColor('#1f2937'); // Tailwind's gray-800
        doc.roundedRect(margin, y, pageWidth - margin * 2, 10, 3, 3, 'F');
        doc.text(title, margin + 4, y + 7);
        y += 15;
    };
    
    // --- Task Description Section ---
    addSectionHeader('Task Description');
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor('#111827');
    const taskLines = doc.splitTextToSize(task, pageWidth - margin * 2);
    doc.text(taskLines, margin, y);
    y += taskLines.length * 5 + 10;
    
    const addImageSection = (title: string, imageDataUrl: string) => {
        const imgProps = doc.getImageProperties(imageDataUrl);
        const imgWidth = pageWidth - margin * 2;
        const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

        // Check if there's enough space for the header and image, otherwise add a new page.
        if (y + imgHeight + 25 > pageHeight) {
            doc.addPage();
            y = margin;
        }
        
        addSectionHeader(title);

        doc.addImage(imageDataUrl, 'PNG', margin, y, imgWidth, imgHeight);
        y += imgHeight + 10;
    };
    
    // --- Code and Output Sections ---
    addImageSection(`Source Code (${language})`, codeImageDataUrl);
    addImageSection('Program Output', outputImageDataUrl);

    // --- PDF Footer with Page Numbers ---
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor('#9ca3af'); // Tailwind's gray-400
        const text = `Page ${i} of ${pageCount} | Ibrahim lashari Bs Ai (Sec-E)`;
        doc.text(text, pageWidth / 2, pageHeight - 10, { align: 'center' });
    }

    doc.save('assignment_report.pdf');
};
