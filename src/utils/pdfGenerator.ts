import { jsPDF } from 'jspdf';
import { VocabularyItem } from '../types';

/**
 * Generates and downloads a beautifully formatted A4 PDF containing
 * the active vocabulary deck's items, phonetic guides, definitions, synonyms, and examples.
 */
export function downloadDeckAsPDF(deckName: string, items: VocabularyItem[]) {
  if (!items || items.length === 0) {
    alert("This deck has no items to download.");
    return;
  }

  // Create document in portrait, millimeters, A4 size (210mm x 297mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const margin = 20;
  const pageHeight = 297;
  const pageWidth = 210;
  const printableWidth = pageWidth - (2 * margin); // 170mm
  
  let y = margin;
  let pageCount = 1;

  // Helper helper to convert Hex color to RGB
  const hexToRgb = (hex: string) => {
    const cleanHex = hex.replace('#', '');
    return {
      r: parseInt(cleanHex.substring(0, 2), 16),
      g: parseInt(cleanHex.substring(2, 4), 16),
      b: parseInt(cleanHex.substring(4,  6), 16)
    };
  };

  // Word/Deck name truncation helper based on text width
  const truncateStringWidth = (str: string, maxW: number) => {
    if (doc.getTextWidth(str) <= maxW) return str;
    let truncated = str;
    while (truncated.length > 0 && doc.getTextWidth(truncated + '...') > maxW) {
      truncated = truncated.slice(0, -1);
    }
    return truncated + '...';
  };

  // Set colors
  const colors = {
    primary: '#0f172a',    // Deep slate
    secondary: '#475569',  // Medium slate
    accent: '#d97706',     // Amber
    muted: '#94a3b8',      // Light gray
    border: '#e2e8f0',     // Subtle rule
    bgHeader: '#f8fafc',   // Page background accent tint
    success: '#10b981'     // Emerald definition text
  };

  // Draw Header elements
  const drawPageHeader = (onFirstPage = false) => {
    if (onFirstPage) {
      // Draw dynamic fancy banner block
      doc.setFillColor(248, 250, 252); // Soft warm slate
      doc.rect(margin, y, printableWidth, 32, 'F');
      
      // Left vertical highlight border bar in Amber accent
      doc.setFillColor(217, 119, 6); // amber accent
      doc.rect(margin, y, 4, 32, 'F');

      // Add branding header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      const accentRgb = hexToRgb(colors.accent);
      doc.setTextColor(accentRgb.r, accentRgb.g, accentRgb.b);
      doc.text("STUDENT LEXICON HUB • PDF EXPORT", margin + 8, y + 8);

      // Deck name heading
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      const primaryRgb = hexToRgb(colors.primary);
      doc.setTextColor(primaryRgb.r, primaryRgb.g, primaryRgb.b);
      
      // Prevent long title overflow
      const maxTitleWidth = printableWidth - 20;
      const truncatedTitle = truncateStringWidth(deckName, maxTitleWidth);
      doc.text(truncatedTitle, margin + 8, y + 17);

      // Metainfo block
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const secondaryRgb = hexToRgb(colors.secondary);
      doc.setTextColor(secondaryRgb.r, secondaryRgb.g, secondaryRgb.b);
      const dateStr = new Date().toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      doc.text(`Total Items: ${items.length} cards  |  Generated on ${dateStr}`, margin + 8, y + 25);
      
      y += 40;
    } else {
      // Simple runner top border indicator on subsequent pages
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      const accentRgb = hexToRgb(colors.accent);
      doc.setTextColor(accentRgb.r, accentRgb.g, accentRgb.b);
      doc.text("VOCABULARY DECK WORKBOOK", margin, y + 5);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      const secondaryRgb = hexToRgb(colors.secondary);
      doc.setTextColor(secondaryRgb.r, secondaryRgb.g, secondaryRgb.b);
      
      const truncName = truncateStringWidth(deckName, 80);
      doc.text(truncName, pageWidth - margin - doc.getTextWidth(truncName), y + 5);
      
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(margin, y + 8, pageWidth - margin, y + 8);
      
      y += 15;
    }
  };

  // Draw Page Footer helper
  const drawPageFooter = (currentPage: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const mutedRgb = hexToRgb(colors.muted);
    doc.setTextColor(mutedRgb.r, mutedRgb.g, mutedRgb.b);
    
    // Left footer
    doc.text("Master your vocabulary daily with Vox Memorizer Reader", margin, pageHeight - 12);
    
    // Right footer (page counters)
    const pageStr = `Page ${currentPage}`;
    doc.text(pageStr, pageWidth - margin - doc.getTextWidth(pageStr), pageHeight - 12);
  };

  // Safe overflow check function
  const checkPageOverflow = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      // Draw footer for the finished page
      drawPageFooter(pageCount);
      
      // Move to next page
      doc.addPage();
      pageCount++;
      y = margin;
      drawPageHeader(false);
    }
  };

  // Core printing wrappers
  const printWrappedParagraph = (
    text: string, 
    fontSize: number, 
    style: 'normal' | 'bold' | 'italic' | 'bolditalic' = 'normal', 
    colorHex: string = colors.primary,
    leftPadding = 0
  ) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    const rgb = hexToRgb(colorHex);
    doc.setTextColor(rgb.r, rgb.g, rgb.b);

    const actualWidth = printableWidth - leftPadding;
    const lines: string[] = doc.splitTextToSize(text, actualWidth);
    const lineHeight = fontSize * 0.3527 * 1.35; // line height conversion with a standard 1.35 line space ratio

    lines.forEach(line => {
      checkPageOverflow(lineHeight);
      doc.text(line, margin + leftPadding, y + (fontSize * 0.3527)); // adjust for line baseline anchor
      y += lineHeight;
    });
  };

  // Initial draw
  drawPageHeader(true);

  // Iterate over each item
  items.forEach((item, itemIndex) => {
    // We want to avoid orphans - estimate spacing for word heading + IPA + definition
    // Usually about 28mm is a safe cohesive word chunk estimate
    checkPageOverflow(28);

    // Draw word heading with count index
    const headingText = `${itemIndex + 1}. ${item.word}`;
    printWrappedParagraph(headingText, 14, 'bold', colors.primary, 0);

    // Dynamic horizontal align tracking for phonetic/IPA guide
    const ipaText = item.details.ipa ? `Phonetic guide: [${item.details.ipa}]` : '';
    const statusText = `Status: ${item.status}`;
    
    // Gather state label color
    let statusColor = colors.accent;
    if (item.status === 'Mastered') statusColor = colors.success;
    if (item.status === 'New') statusColor = '#3b82f6';

    const detailsLine = `${ipaText}${ipaText ? '   •   ' : ''}${statusText}`;
    printWrappedParagraph(detailsLine, 9.5, 'italic', colors.secondary, 2);
    
    y += 1.5; // subtle separator spacing

    // Draw Definition block
    const defLabel = "Definition: ";
    const fullDef = defLabel + item.details.definition;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    
    // We wrap it beautifully
    printWrappedParagraph(fullDef, 10, 'normal', colors.primary, 4);

    // Print Synonyms list if present
    if (item.details.synonyms && item.details.synonyms.filter(s => s && s.trim()).length > 0) {
      const activeSyns = item.details.synonyms.filter(s => s && s.trim());
      const synonymsText = `Synonyms: ${activeSyns.join(', ')}`;
      printWrappedParagraph(synonymsText, 9.5, 'normal', colors.secondary, 4);
    }

    // Print Examples list if present
    if (item.details.examples && item.details.examples.length > 0) {
      y += 1.5;
      printWrappedParagraph("Everyday Use Context Examples:", 9.5, 'bold', colors.accent, 4);
      
      item.details.examples.forEach((ex, exIndex) => {
        // Build readable numbered bullets
        const bulletNum = `${exIndex + 1}. `;
        const englishSentence = `"${ex.english}"`;
        
        // English clause with surrounding quotation marks
        printWrappedParagraph(`${bulletNum}${englishSentence}`, 9.5, 'normal', colors.primary, 6);
        
        // Print surrounding context explainers italicised directly below the sentence
        if (ex.context && ex.context.trim()) {
          const contextExplanation = `Context detail: ${ex.context}`;
          printWrappedParagraph(contextExplanation, 8.5, 'italic', colors.secondary, 10);
        }
        y += 1.0;
      });
    }

    // Draw fine dividing line between cards unless it is the last item
    if (itemIndex < items.length - 1) {
      y += 3;
      checkPageOverflow(6);
      
      // Subtle gray dividing line
      doc.setDrawColor(230, 235, 242);
      doc.setLineWidth(0.35);
      doc.line(margin + 2, y, pageWidth - margin - 2, y);
      
      y += 5.5;
    }
  });

  // Stamp footer on final page
  drawPageFooter(pageCount);

  // Trigger file download in browser
  const sanitizedDeckName = deckName.replace(/[^a-z0-0]/gi, '_').toLowerCase();
  doc.save(`deck_${sanitizedDeckName || 'vocabulary'}.pdf`);
}
