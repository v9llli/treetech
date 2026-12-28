const MAX_BYTES = 5 * 1024 * 1024;
const MAX_WIDTH = 800;

/** Shrinks a photo before it goes into localStorage, which holds only about 5MB. */
export async function shrinkImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/') || file.size > MAX_BYTES) throw new Error('invalid image');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_WIDTH / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.8);
}
