// Crisp Muji-style license-plate & split-calendar icon for tw-car-tax.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function isRoundedRect(x, y, cx, cy, hw, hh, r) {
  const dx = Math.max(Math.abs(x - cx) - (hw - r), 0);
  const dy = Math.max(Math.abs(y - cy) - (hh - r), 0);
  return dx * dx + dy * dy <= r * r;
}

function isInkPixel(nx, ny) {
  // Outer license plate card silhouette (warm paper on pine green)
  const inPlate = isRoundedRect(nx, ny, 0.5, 0.5, 0.34, 0.22, 0.055);
  const inInnerCut = isRoundedRect(nx, ny, 0.5, 0.5, 0.285, 0.165, 0.03);
  if (inPlate && !inInnerCut) return true;

  // Two top mounting bolt holes (cutouts would be background, so skip)
  // Diagonal pro-rata split line + subtle coin/bar accent inside plate
  const lineDist = Math.abs((nx - 0.5) * 0.72 + (ny - 0.5) * 0.92);
  if (inInnerCut && lineDist < 0.022 && Math.abs(nx - 0.5) < 0.18 && Math.abs(ny - 0.5) < 0.11) {
    return true;
  }
  // Left & right balanced proportion bars inside the plate
  const leftBar = nx >= 0.29 && nx <= 0.41 && ny >= 0.42 && ny <= 0.47;
  const rightBar = nx >= 0.59 && nx <= 0.71 && ny >= 0.53 && ny <= 0.58;
  return leftBar || rightBar;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const ink = isInkPixel((x + 0.5) / n, (y + 0.5) / n);
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
