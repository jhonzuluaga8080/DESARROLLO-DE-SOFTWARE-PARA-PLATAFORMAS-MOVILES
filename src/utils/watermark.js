// Parte un texto en varias líneas para que quepa en el ancho de la foto
const wrap = (ctx, text, maxWidth) => {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
};

// Dibuja `lines` como marca de agua en la parte inferior de la foto y devuelve un nuevo dataUrl
export const addWatermark = (dataUrl, lines) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      const fontSize = Math.max(14, Math.round(img.width / 32));
      ctx.font = `bold ${fontSize}px sans-serif`;
      const wrapped = lines.flatMap((l) => wrap(ctx, l, img.width - fontSize * 2));

      const lineHeight = fontSize * 1.3;
      const padding = fontSize * 0.8;
      const boxHeight = wrapped.length * lineHeight + padding * 2;

      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, img.height - boxHeight, img.width, boxHeight);

      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'top';
      wrapped.forEach((l, i) => {
        ctx.fillText(l, fontSize, img.height - boxHeight + padding + i * lineHeight);
      });

      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => reject(new Error('No se pudo cargar la foto'));
    img.src = dataUrl;
  });
