const triggerDownload = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
};

export const exportAsTxt = (text: string, title: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, `${title}.txt`);
};

export const exportAsDoc = (text: string, title: string) => {
    const html = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>${title}</title></head>
            <body dir="rtl" style="font-family: Arial, sans-serif;">
                ${text.replace(/\n/g, '<br />')}
            </body>
        </html>`;
    const blob = new Blob([html], { type: 'application/msword' });
    triggerDownload(blob, `${title}.doc`);
};

export const triggerPdfPrint = () => {
    window.print();
};


const wrapText = (context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number => {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = context.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
            context.fillText(line, x, currentY);
            line = words[n] + ' ';
            currentY += lineHeight;
        } else {
            line = testLine;
        }
    }
    context.fillText(line, x, currentY);
    return currentY + lineHeight;
};

export const exportAsJpeg = (text: string, title: string, font: string) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1200;
    const padding = 60;
    const maxWidth = width - padding * 2;
    const fontSize = 32;
    const lineHeight = fontSize * 1.5;

    // First, do a dry run to calculate canvas height
    ctx.font = `${fontSize}px ${font}`;
    let dryRunY = padding;
    const paragraphs = text.split('\n');
    paragraphs.forEach(p => {
        if (p.trim() === '') {
            dryRunY += lineHeight / 2; // smaller gap for empty lines
        } else {
           dryRunY = wrapText(ctx, p, 0, dryRunY, maxWidth, lineHeight);
        }
    });

    const height = dryRunY + padding - lineHeight;

    canvas.width = width;
    canvas.height = height;

    // Now, do the actual drawing
    ctx.fillStyle = '#FBF8F0'; // Parchment color
    ctx.fillRect(0, 0, width, height);
    
    ctx.fillStyle = '#4A403A'; // Text color
    ctx.font = `${fontSize}px ${font}`;
    ctx.textAlign = 'right';

    let currentY = padding + fontSize; // Start drawing here
    paragraphs.forEach(p => {
        if (p.trim() === '') {
            currentY += lineHeight / 2;
        } else {
            currentY = wrapText(ctx, p, width - padding, currentY, maxWidth, lineHeight);
        }
    });

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${title}.jpeg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
};
