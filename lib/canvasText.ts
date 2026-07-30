/**
 * Canvas text does not wrap on its own. ctx.fillText's optional maxWidth parameter
 * only squeezes text horizontally to fit, which makes long headlines render
 * squashed and hard to read. These helpers do real word-wrapping and clamp to a
 * maximum number of lines with an ellipsis, so overlay text stays legible
 * regardless of how long the property headline or caption is.
 */

export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  if (!text) return [];

  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = ctx.measureText(testLine).width;

    if (testWidth > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
      if (lines.length === maxLines) break;
    } else {
      currentLine = testLine;
    }
  }

  if (lines.length < maxLines && currentLine) {
    lines.push(currentLine);
  }

  // If we ran out of lines but still have leftover text, add an ellipsis to the
  // last line we kept so it's clear the text was truncated rather than complete.
  const consumedWords = lines.join(' ').split(/\s+/).length;
  if (consumedWords < words.length && lines.length > 0) {
    let lastLine = lines[lines.length - 1];
    while (ctx.measureText(`${lastLine}…`).width > maxWidth && lastLine.length > 0) {
      lastLine = lastLine.slice(0, -1).trimEnd();
    }
    lines[lines.length - 1] = `${lastLine}…`;
  }

  return lines;
}

/**
 * Draws left-aligned wrapped text starting at (x, y) with ctx.textBaseline = 'top'
 * assumed. Returns the y-coordinate immediately below the last line drawn, so
 * callers can stack further text underneath without hardcoding offsets.
 */
export function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  const lines = wrapTextLines(ctx, text, maxWidth, maxLines);
  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + i * lineHeight);
  });
  return y + lines.length * lineHeight;
}
