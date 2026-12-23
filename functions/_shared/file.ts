const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export type SanitizedFile = {
  bytes: Uint8Array;
  contentType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp";
};

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((value, index) => bytes[index] === value);
}

function join(parts: Uint8Array[]): Uint8Array {
  const result = new Uint8Array(
    parts.reduce((total, part) => total + part.length, 0),
  );
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

function sanitizeJpeg(bytes: Uint8Array): Uint8Array {
  if (!startsWith(bytes, [0xff, 0xd8])) {
    throw new Error("The uploaded JPEG has an invalid signature.");
  }

  const parts: Uint8Array[] = [bytes.slice(0, 2)];
  let offset = 2;
  let hasEnd = false;

  while (offset < bytes.length) {
    const start = offset;
    if (bytes[offset] !== 0xff) {
      throw new Error("The uploaded JPEG contains an invalid segment.");
    }
    while (bytes[offset] === 0xff) offset += 1;
    const marker = bytes[offset];
    offset += 1;

    if (marker === 0xd9) {
      parts.push(bytes.slice(start, offset));
      hasEnd = true;
      break;
    }
    if (marker === 0xda) {
      if (offset + 2 > bytes.length) {
        throw new Error("The uploaded JPEG is incomplete.");
      }
      const length = (bytes[offset] << 8) | bytes[offset + 1];
      if (length < 2 || offset + length > bytes.length) {
        throw new Error("The uploaded JPEG is incomplete.");
      }
      parts.push(bytes.slice(start));
      hasEnd = bytes[bytes.length - 2] === 0xff && bytes[bytes.length - 1] === 0xd9;
      break;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      parts.push(bytes.slice(start, offset));
      continue;
    }

    if (offset + 2 > bytes.length) {
      throw new Error("The uploaded JPEG is incomplete.");
    }
    const length = (bytes[offset] << 8) | bytes[offset + 1];
    const end = offset + length;
    if (length < 2 || end > bytes.length) {
      throw new Error("The uploaded JPEG is incomplete.");
    }
    if (marker !== 0xe1 && marker !== 0xed && marker !== 0xfe) {
      parts.push(bytes.slice(start, end));
    }
    offset = end;
  }

  if (!hasEnd) throw new Error("The uploaded JPEG is incomplete.");
  return join(parts);
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    bytes[offset] * 0x1000000 +
    (bytes[offset + 1] << 16) +
    (bytes[offset + 2] << 8) +
    bytes[offset + 3]
  );
}

function sanitizePng(bytes: Uint8Array): Uint8Array {
  if (!startsWith(bytes, PNG_SIGNATURE)) {
    throw new Error("The uploaded PNG has an invalid signature.");
  }

  const parts: Uint8Array[] = [bytes.slice(0, PNG_SIGNATURE.length)];
  let offset = PNG_SIGNATURE.length;
  let hasHeader = false;
  let hasEnd = false;

  while (offset + 12 <= bytes.length) {
    const start = offset;
    const length = readUint32BE(bytes, offset);
    const end = offset + length + 12;
    if (end > bytes.length) throw new Error("The uploaded PNG is incomplete.");
    const type = new TextDecoder().decode(bytes.slice(offset + 4, offset + 8));
    if (type === "IHDR") hasHeader = length === 13;
    if (type === "IEND") {
      hasEnd = length === 0;
      if (end !== bytes.length) throw new Error("The uploaded PNG is invalid.");
    }

    if (!["tEXt", "zTXt", "iTXt", "eXIf", "tIME"].includes(type)) {
      parts.push(bytes.slice(start, end));
    }
    offset = end;
    if (hasEnd) break;
  }

  if (!hasHeader || !hasEnd) throw new Error("The uploaded PNG is incomplete.");
  return join(parts);
}

function readUint32LE(bytes: Uint8Array, offset: number): number {
  return (
    bytes[offset] |
    (bytes[offset + 1] << 8) |
    (bytes[offset + 2] << 16) |
    (bytes[offset + 3] << 24)
  ) >>> 0;
}

function writeUint32LE(bytes: Uint8Array, offset: number, value: number): void {
  bytes[offset] = value & 0xff;
  bytes[offset + 1] = (value >>> 8) & 0xff;
  bytes[offset + 2] = (value >>> 16) & 0xff;
  bytes[offset + 3] = (value >>> 24) & 0xff;
}

function sanitizeWebp(bytes: Uint8Array): Uint8Array {
  if (
    new TextDecoder().decode(bytes.slice(0, 4)) !== "RIFF" ||
    new TextDecoder().decode(bytes.slice(8, 12)) !== "WEBP"
  ) {
    throw new Error("The uploaded WebP has an invalid signature.");
  }

  const parts: Uint8Array[] = [bytes.slice(0, 12)];
  let offset = 12;
  let hasImage = false;
  let hasExtendedHeader = false;
  let removedMetadata = false;

  while (offset + 8 <= bytes.length) {
    const start = offset;
    const type = new TextDecoder().decode(bytes.slice(offset, offset + 4));
    const length = readUint32LE(bytes, offset + 4);
    const end = offset + 8 + length + (length % 2);
    if (end > bytes.length) throw new Error("The uploaded WebP is incomplete.");
    if (["VP8 ", "VP8L", "ANMF"].includes(type)) hasImage = true;

    if (type === "VP8X") {
      hasExtendedHeader = length >= 10;
      const chunk = bytes.slice(start, end);
      if (hasExtendedHeader) {
        chunk[8] &= ~0x0c;
      }
      parts.push(chunk);
    } else if (type === "EXIF" || type === "XMP ") {
      removedMetadata = true;
    } else {
      parts.push(bytes.slice(start, end));
    }
    offset = end;
  }

  if (!hasImage || offset !== bytes.length) {
    throw new Error("The uploaded WebP is incomplete.");
  }
  if (removedMetadata && !hasExtendedHeader) {
    throw new Error("The uploaded WebP metadata could not be safely removed.");
  }

  const result = join(parts);
  writeUint32LE(result, 4, result.length - 8);
  return result;
}

export function sanitizeUpload(bytes: Uint8Array): SanitizedFile {
  if (startsWith(bytes, PDF_SIGNATURE)) {
    return { bytes, contentType: "application/pdf" };
  }
  if (startsWith(bytes, [0xff, 0xd8])) {
    return { bytes: sanitizeJpeg(bytes), contentType: "image/jpeg" };
  }
  if (startsWith(bytes, PNG_SIGNATURE)) {
    return { bytes: sanitizePng(bytes), contentType: "image/png" };
  }
  if (
    new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
    new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP"
  ) {
    return { bytes: sanitizeWebp(bytes), contentType: "image/webp" };
  }
  throw new Error("Choose a PDF, JPEG, PNG, or WebP file.");
}

export function safeFileName(fileName: string): string {
  const baseName = fileName.split(/[\\/]/).pop() ?? "";
  const safeName = baseName
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}._ -]/gu, "_")
    .replace(/^[. ]+|[. ]+$/g, "")
    .slice(0, 120);
  return safeName || "uploaded-file";
}
