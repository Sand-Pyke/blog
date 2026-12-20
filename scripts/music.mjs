import { writeFileSync } from "node:fs";
for (const [name, notes] of Object.entries({
  aurora: [
    60, 67, 71, 74, 76, 74, 67, 64, 57, 64, 67, 71, 72, 71, 64, 60, 53, 60, 64,
    67, 71, 67, 64, 60, 55, 62, 69, 74, 71, 69, 62, 59,
  ],
  drift: [
    62, 69, 73, 76, 78, 73, 69, 66, 59, 66, 69, 73, 76, 73, 66, 62, 55, 62, 66,
    69, 73, 69, 66, 62, 57, 64, 71, 76, 73, 71, 64, 61,
  ],
})) {
  const rate = 22050,
    n = rate * 24,
    buf = Buffer.alloc(n * 2 + 44);
  buf.write("RIFF");
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(2 * rate, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  const wave = new Float32Array(n);
  function bell(key, start, gain) {
    const hz = 440 * 2 ** ((key - 69) / 12);
    for (let i = 0; i < rate * 5; i++) {
      const t = i / rate,
        a = 2 * Math.PI * hz * t;
      wave[(i + Math.floor(start * rate)) % n] +=
        gain *
        (Math.sin(a) + 0.22 * Math.sin(2.001 * a)) *
        Math.min(1, t * 18) *
        Math.exp(-1.5 * t);
    }
  }
  notes.forEach((v, i) => {
    bell(v, i * 0.75, 0.17);
    bell(v, i * 0.75 + 0.375, 0.04);
    if (i % 8 === 0) bell(v - 12, i * 0.75, 0.2);
  });
  wave.forEach((v, i) => buf.writeInt16LE(Math.round(v * 28000), 44 + i * 2));
  writeFileSync("public/" + name + ".wav", buf);
}
