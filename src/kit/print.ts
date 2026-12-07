/**
 * Print a picture on its own page (opens Chrome's print dialog, where you can also
 * choose "Save as PDF"). Works offline and inside the installed app.
 */
export function printImage(image: Blob, title: string, caption?: string): Promise<void> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(image);
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    const safe = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    frame.srcdoc = `<!doctype html><html><head><title>${safe(title)}</title><style>
      @page { margin: 12mm; }
      html, body { margin: 0; height: 100%; }
      body { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6mm;
             font-family: system-ui, sans-serif; color: #2B2340; }
      img { max-width: 100%; max-height: 88vh; object-fit: contain; }
      p { margin: 0; font-size: 14pt; }
    </style></head><body><img src="${url}" alt=""><p>${safe(caption ?? '')}</p></body></html>`;
    const cleanup = () => {
      setTimeout(() => {
        frame.remove();
        URL.revokeObjectURL(url);
        resolve();
      }, 1000);
    };
    frame.onload = () => {
      const img = frame.contentDocument?.querySelector('img');
      const go = () => {
        const win = frame.contentWindow!;
        win.addEventListener('afterprint', cleanup, { once: true });
        win.focus();
        win.print();
        // Some browsers don't fire afterprint; clean up eventually anyway.
        setTimeout(cleanup, 60_000);
      };
      if (img && !img.complete) img.onload = go;
      else go();
    };
    document.body.appendChild(frame);
  });
}

/** Save a picture to the device's Downloads folder. */
export function downloadImage(image: Blob, fileName: string) {
  const url = URL.createObjectURL(image);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** "Saturn" + date → "Saturn-2026-12-07.png" */
export function fileNameFor(title: string, when = new Date(), ext = 'png') {
  return `${title.replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'picture'}-${when.toISOString().slice(0, 10)}.${ext}`;
}
