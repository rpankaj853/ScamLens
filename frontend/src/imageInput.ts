const invalid = "Choose a valid PNG or JPEG screenshot.";
function dimensions(view: DataView, type: string) {
  if (
    type === "image/png" &&
    view.byteLength >= 33 &&
    view.getUint32(0) === 0x89504e47 &&
    view.getUint32(4) === 0x0d0a1a0a &&
    view.getUint32(8) === 13 &&
    view.getUint32(12) === 0x49484452
  ) {
    return [view.getUint32(16), view.getUint32(20)];
  }
  if (
    type === "image/jpeg" &&
    view.byteLength >= 4 &&
    view.getUint16(0) === 0xffd8
  ) {
    let pos = 2;
    while (pos + 9 < view.byteLength && view.getUint8(pos++) === 255) {
      const marker = view.getUint8(pos++);
      if (marker === 255) {
        pos--;
        continue;
      }
      const len = view.getUint16(pos);
      if (len < 2 || pos + len > view.byteLength || marker === 218) break;
      if ([192, 193, 194].includes(marker) && len >= 8)
        return [view.getUint16(pos + 5), view.getUint16(pos + 3)];
      pos += len;
    }
  }
  throw Error(invalid);
}
export async function validateScreenshot(file: File) {
  if (file.size > 5 * 1024 * 1024) throw Error("Choose an image under 5 MB.");
  const [w, h] = dimensions(new DataView(await file.arrayBuffer()), file.type);
  if (!w || !h || w > 6000 || h > 6000 || w * h > 12000000)
    throw Error(
      "Crop the image to the message. Maximum 12 megapixels and 6,000 pixels per side.",
    );
  const bitmap = await createImageBitmap(file).catch(() => {
    throw Error(invalid);
  });
  try {
    if (bitmap.width * bitmap.height !== w * h) throw Error(invalid);
    const scale = Math.min(1, 2500 / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx)
      throw Error("Image processing is unavailable. Paste text instead.");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    bitmap.close();
  }
}
