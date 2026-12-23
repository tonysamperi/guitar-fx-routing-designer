import { SmpExportBackgrounds } from './smp-export-backgrounds.enum';
import { SmpSvgExport } from './smp-svg-export.model';
export * from './smp-export-backgrounds.enum';
export * from './smp-svg-export.model';

const defaultPadding = 32;

const svgMime = 'image/svg+xml;charset=utf-8';

export class SmpGraphicExport {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  /** Standalone SVG of the canvas: UI-only nodes (`data-ui`) removed, optional dark background, uniform padding. */
  static buildSvgExport(svg: SVGSVGElement, background: SmpExportBackgrounds, padding = defaultPadding): SmpSvgExport {
    const clone = svg.cloneNode(!0);
    if (!(clone instanceof SVGSVGElement)) {
      throw new Error('Unexpected canvas element');
    }
    clone.querySelectorAll('[data-ui]').forEach((el) => el.remove());

    const width = svg.viewBox.baseVal.width;
    const height = svg.viewBox.baseVal.height;
    const totalW = width + padding * 2;
    const totalH = height + padding * 2;

    const bg = clone.querySelector('[data-bg]');
    if (bg) {
      if (background === SmpExportBackgrounds.Transparent) {
        bg.remove();
      } else {
        bg.setAttribute('x', String(-padding));
        bg.setAttribute('y', String(-padding));
        bg.setAttribute('width', String(totalW));
        bg.setAttribute('height', String(totalH));
      }
    }

    clone.removeAttribute('style');
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('viewBox', `${-padding} ${-padding} ${totalW} ${totalH}`);
    clone.setAttribute('width', String(totalW));
    clone.setAttribute('height', String(totalH));

    return {
      height: totalH,
      markup: `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`,
      width: totalW,
    };
  }

  static downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  static downloadText(text: string, filename: string, mime = 'application/json'): void {
    SmpGraphicExport.downloadBlob(new Blob([text], { type: mime }), filename);
  }

  static slugify(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'diagram';
  }

  static svgBlob(markup: string): Blob {
    return new Blob([markup], { type: svgMime });
  }

  static svgToPng(exported: SmpSvgExport, scale = 2): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(SmpGraphicExport.svgBlob(exported.markup));
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(exported.width * scale);
        canvas.height = Math.round(exported.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))), 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('SVG rasterization failed'));
      };
      img.src = url;
    });
  }
}
