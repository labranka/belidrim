// Match the existing object-fit cover and vertical focal points. Generate
// delivery sizes only, keeping the originals available for the gallery.
// Optional dependency: sharp. Run with npm run crops from the project root.
import sharp from 'sharp';

async function crop(photo, kind, width, height, position) {
  const image = sharp('src/img/' + photo + '.jpg');
  const source = await image.metadata();
  const scale = Math.min(source.width / width, source.height / height);
  if (scale < 1) throw Error('Cannot enlarge ' + photo);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const path = 'src/img/' + photo + '-' + kind + '.avif';
  const info = await image
    .extract({
      width: w,
      height: h,
      left: Math.round((source.width - w) / 2),
      top: Math.round((source.height - h) * position),
    })
    .resize(width, height)
    .avif({ quality: 49, effort: 6 })
    .toFile(path);
  console.log(path, info.size);
}

// The phone headers are wide, while the desktop splits use the full portrait.
await crop('bd7', 'phone', 864, 588, 0.56);
await crop('bd2', 'phone', 864, 432, 0.54);
await crop('bd9', 'phone', 864, 432, 0.8);
for (const photo of ['bd9', 'bd10', 'bd6'])
  await crop(photo, 'card', 288, 336, 0.62);
for (const photo of ['bd1', 'bd2', 'bd7']) {
  await crop(photo, 'preview', 640, 427, 0.62);
  await crop(photo, 'wide', 960, 640, 0.62);
}
// The grid changes aspect ratio across filters. Keep the full framing here.
await crop('bd7', 'grid', 760, 950, 0.5);
await crop('bd1', 'grid', 384, 512, 0.5);
