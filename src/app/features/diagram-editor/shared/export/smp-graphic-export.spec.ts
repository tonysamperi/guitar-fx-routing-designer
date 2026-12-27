import { SmpExportBackgrounds, SmpGraphicExport } from './smp-graphic-export';

describe('SmpGraphicExport', () => {
  it('keeps inline SVG colours and adds the dot grid in a dark-background export', () => {
    const svg = createSvg();
    const markup = SmpGraphicExport.buildSvgExport(svg, SmpExportBackgrounds.Dark, 8).markup;

    expect(markup).toContain('data-bg=""');
    expect(markup).toContain('width="136"');
    expect(markup).toContain('height="96"');
    expect(markup).toContain('id="canvas-dot-grid"');
    expect(markup).toContain('fill="url(#canvas-dot-grid)"');
    expect(markup).toContain('fill="#303742"');
    expect(markup).toContain('fill="#F4F1EA"');
    expect(markup).not.toContain('data-ui');
    expect(markup).not.toContain('style="');
  });

  it('removes the canvas background and dot grid in a transparent export', () => {
    const svg = createSvg();
    const markup = SmpGraphicExport.buildSvgExport(svg, SmpExportBackgrounds.Transparent, 8).markup;

    expect(markup).not.toContain('data-bg');
    expect(markup).not.toContain('canvas-dot-grid');
    expect(markup).toContain('fill="#F4F1EA"');
    expect(markup).not.toContain('data-ui');
    expect(markup).not.toContain('style="');
  });
});

function createSvg(): SVGSVGElement {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const background = document.createElementNS(namespace, 'rect');
  const ui = document.createElementNS(namespace, 'circle');
  const card = document.createElementNS(namespace, 'rect');

  Object.defineProperty(svg, 'viewBox', { configurable: !0, value: { baseVal: { height: 80, width: 120 } } });
  svg.setAttribute('viewBox', '0 0 120 80');
  svg.setAttribute('style', 'width: 120px');
  background.setAttribute('data-bg', '');
  background.setAttribute('fill', 'transparent');
  ui.setAttribute('data-ui', '');
  card.setAttribute('data-card', '');
  card.setAttribute('fill', '#F4F1EA');
  svg.append(background, ui, card);

  return svg;
}
