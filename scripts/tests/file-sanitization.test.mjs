import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeUpload } from "../../functions/_shared/file.ts";

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pngChunk(type, payload) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(payload.length);
  return Buffer.concat([length, Buffer.from(type), payload, Buffer.alloc(4)]);
}

function webpChunk(type, payload) {
  const length = Buffer.alloc(4);
  length.writeUInt32LE(payload.length);
  return Buffer.concat([
    Buffer.from(type),
    length,
    payload,
    payload.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0),
  ]);
}

test("PNG text metadata is removed while image chunks are retained", () => {
  const input = Buffer.concat([
    pngSignature,
    pngChunk("IHDR", Buffer.alloc(13)),
    pngChunk("tEXt", Buffer.from("Comment\0private note")),
    pngChunk("IDAT", Buffer.from([1, 2, 3])),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);

  const sanitized = sanitizeUpload(new Uint8Array(input));
  const output = Buffer.from(sanitized.bytes);

  assert.equal(sanitized.contentType, "image/png");
  assert.ok(output.includes(Buffer.from("IDAT")));
  assert.ok(!output.includes(Buffer.from("private note")));
});

test("JPEG application metadata is removed", () => {
  const input = Buffer.from([
    0xff, 0xd8, 0xff, 0xe1, 0x00, 0x08,
    0x6d, 0x65, 0x74, 0x61, 0x31, 0x32,
    0xff, 0xd9,
  ]);

  const sanitized = sanitizeUpload(new Uint8Array(input));

  assert.equal(sanitized.contentType, "image/jpeg");
  assert.deepEqual([...sanitized.bytes], [0xff, 0xd8, 0xff, 0xd9]);
});

test("WebP metadata chunks and metadata flags are removed", () => {
  const extendedHeader = Buffer.from([0x0c, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const imageChunk = webpChunk("VP8L", Buffer.from([0x2f, 0]));
  const chunks = Buffer.concat([
    webpChunk("VP8X", extendedHeader),
    webpChunk("EXIF", Buffer.from("private")),
    imageChunk,
  ]);
  const riffLength = Buffer.alloc(4);
  riffLength.writeUInt32LE(chunks.length + 4);
  const input = Buffer.concat([
    Buffer.from("RIFF"),
    riffLength,
    Buffer.from("WEBP"),
    chunks,
  ]);

  const sanitized = sanitizeUpload(new Uint8Array(input));
  const output = Buffer.from(sanitized.bytes);

  assert.equal(sanitized.contentType, "image/webp");
  assert.equal(output[20] & 0x0c, 0);
  assert.ok(!output.includes(Buffer.from("private")));
  assert.ok(output.includes(Buffer.from("VP8L")));
});

test("unsupported file signatures are rejected", () => {
  assert.throws(() => sanitizeUpload(new Uint8Array(Buffer.from("not an image"))));
});
