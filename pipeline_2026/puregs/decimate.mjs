// One little-endian request per marching-cubes tile. Keep the tile boundaries
// coincident. The result refers exclusively to observed zero-crossing vertices.
import { readSync, writeSync } from 'node:fs';
import { MeshoptSimplifier as meshopt } from '../../web/node_modules/meshoptimizer/meshopt_simplifier.js';

await meshopt.ready;
function read(n) {
  const b = Buffer.allocUnsafeSlow(n);
  for (let i=0; i<n;) {
    const k = readSync(0, b, i, n-i, null);
    if (!k && i) throw Error('incomplete tile');
    if (!k) return null;
    i += k;
  }
  return b;
}
function send(bytes) {
  for (let offset=0; offset<bytes.length;) offset += writeSync(1, bytes, offset, bytes.length-offset);
}
for (;;) {
  const msg = read(16);
  if (!msg) break;
  const n = msg.readUInt32LE(0), count = msg.readUInt32LE(4);
  const vertices = new Float32Array(read(n*12).buffer);
  const indices = new Uint32Array(read(count*12).buffer);
  // Lock only shared tile seams. Locking every open boundary also preserves
  // thousands of isolated, one-voxel fragments near partially observed trees.
  const seams = new Uint8Array(read(n).buffer);
  const [reduced, error] = meshopt.simplifyWithAttributes(indices, vertices, 3,
     new Float32Array(), 0, [], seams, 3*msg.readUInt32LE(8),
     msg.readFloatLE(12), ['Prune','ErrorAbsolute']);
  const header = Buffer.alloc(8);
  header.writeUInt32LE(reduced.length/3);
  header.writeFloatLE(error,4);
  send(header);
  send(Buffer.from(reduced.buffer, reduced.byteOffset, reduced.byteLength));
}
