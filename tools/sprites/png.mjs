// png.mjs — a small PNG reader and writer (RGBA, 8-bit; reads RGB, RGBA, grey and paletted), so the sprite tools need no
// package. Images are { w, h, d } with d a Uint8ClampedArray of w*h*4 RGBA bytes.
import fs from 'fs';
import zlib from 'zlib';

export function readPng(src) {
	const buf = Buffer.isBuffer(src) ? src : fs.readFileSync(src);
	if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
	let p = 8, w = 0, h = 0, depth = 0, ctype = 0, inter = 0, pal = null, trns = null;
	const idat = [];
	while (p < buf.length) {
		const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
		if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; ctype = data[9]; inter = data[12]; }
		else if (type === 'PLTE') pal = data;
		else if (type === 'tRNS') trns = data;
		else if (type === 'IDAT') idat.push(data);
		else if (type === 'IEND') break;
		p += 12 + len;
	}
	if (inter !== 0) throw new Error('interlaced PNG');
	const chans = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ctype];
	if (!chans || (depth !== 8 && !(ctype === 3 && [1, 2, 4].includes(depth)) && !(ctype === 0 && [1, 2, 4].includes(depth)))) throw new Error(`unsupported PNG (depth ${depth}, type ${ctype})`);
	const bpp = Math.max(1, (chans * depth) >> 3), stride = Math.ceil(w * chans * depth / 8);
	const raw = zlib.inflateSync(Buffer.concat(idat)), px = Buffer.alloc(stride * h);
	for (let y = 0; y < h; y++) {
		const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), o = y * stride;
		for (let x = 0; x < stride; x++) {
			const a = x >= bpp ? px[o + x - bpp] : 0, b = y ? px[o - stride + x] : 0, c = x >= bpp && y ? px[o - stride + x - bpp] : 0;
			let v = line[x];
			if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
			else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
			px[o + x] = v & 255;
		}
	}
	const d = new Uint8ClampedArray(w * h * 4);
	const sub = (y, x) => { const per = 8 / depth, byte = px[y * stride + Math.floor(x / per)]; return (byte >> (8 - depth * (x % per + 1))) & ((1 << depth) - 1); };
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const i = (y * w + x) * 4, s = y * stride + x * chans;
		if (ctype === 6) { d[i] = px[s]; d[i + 1] = px[s + 1]; d[i + 2] = px[s + 2]; d[i + 3] = px[s + 3]; }
		else if (ctype === 2) { d[i] = px[s]; d[i + 1] = px[s + 1]; d[i + 2] = px[s + 2]; d[i + 3] = trns && trns.length >= 6 && px[s] === trns[1] && px[s + 1] === trns[3] && px[s + 2] === trns[5] ? 0 : 255; }
		else if (ctype === 4) { d[i] = d[i + 1] = d[i + 2] = px[s]; d[i + 3] = px[s + 1]; }
		else if (ctype === 0) { const g = depth === 8 ? px[s] : Math.round(sub(y, x) * 255 / ((1 << depth) - 1)); d[i] = d[i + 1] = d[i + 2] = g; d[i + 3] = 255; }
		else { const k = depth === 8 ? px[s] : sub(y, x); d[i] = pal[k * 3]; d[i + 1] = pal[k * 3 + 1]; d[i + 2] = pal[k * 3 + 2]; d[i + 3] = trns && k < trns.length ? trns[k] : 255; }
	}
	return { w, h, d };
}

const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'ascii'), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };

export function encodePng(img) {
	const { w, h, d } = img, raw = Buffer.alloc((w * 4 + 1) * h);
	for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
	const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
	return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
export const writePng = (file, img) => fs.writeFileSync(file, encodePng(img));
export const blank = (w, h) => ({ w, h, d: new Uint8ClampedArray(w * h * 4) });
