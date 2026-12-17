import * as T from 'three'

const WORKER_SRC = `
let centers = null;
let count = 0;
let hist = new Uint32Array(65536);

self.onmessage = (e) => {
  const msg = e.data;
  if (msg.type === 'init') {
    centers = new Float32Array(msg.centers);
    count = (centers.length / 3) | 0;
    self.postMessage({ type: 'ready', count });
    return;
  }
  if (msg.type === 'sort' && centers && count > 0) {
    const m2 = msg.m2, m6 = msg.m6, m10 = msg.m10, m14 = msg.m14;
    const maxDist = msg.maxDist || 1800.0;
    const depths = new Float32Array(count);
    let dMin = 1e9, dMax = -1e9, vis = 0;

    for (let i = 0, j = 0; i < count; i++, j += 3) {
      // Three.js camera looks along -Z_view, so front points have z_view < -0.2 => d = -z_view > 0.2
      const d = -(m2 * centers[j] + m6 * centers[j + 1] + m10 * centers[j + 2] + m14);
      if (d > 0.25 && d < maxDist) {
        depths[i] = d;
        if (d < dMin) dMin = d;
        if (d > dMax) dMax = d;
        vis++;
      } else {
        depths[i] = -1.0;
      }
    }

    const out = new Uint32Array(vis);
    if (vis === 0) {
      self.postMessage({ type: 'sorted', indices: out.buffer, count: 0 }, [out.buffer]);
      return;
    }

    hist.fill(0);
    const span = Math.max(1e-3, dMax - dMin);
    const invSpan = 65535.0 / span;
    const keys = new Uint16Array(count);

    // Back-to-front: farthest (d = dMax) -> key 0; nearest (d = dMin) -> key 65535
    for (let i = 0; i < count; i++) {
      const d = depths[i];
      if (d > 0.0) {
        let k = ((dMax - d) * invSpan) | 0;
        if (k < 0) k = 0;
        else if (k > 65535) k = 65535;
        keys[i] = k;
        hist[k]++;
      }
    }

    let sum = 0;
    for (let b = 0; b < 65536; b++) {
      const c = hist[b];
      hist[b] = sum;
      sum += c;
    }

    for (let i = 0; i < count; i++) {
      if (depths[i] > 0.0) {
        const k = keys[i];
        out[hist[k]++] = i;
      }
    }

    self.postMessage({ type: 'sorted', indices: out.buffer, count: vis }, [out.buffer]);
  }
};
`

const VERT_GLSL = /* glsl */ `
precision highp float;

attribute float aSplatIndex;

uniform sampler2D uTexPosAlpha;
uniform sampler2D uTexCov0;
uniform sampler2D uTexCov1;
uniform sampler2D uTexColor;
uniform float uTexWidth;
uniform vec2 uViewport;
uniform mat4 uViewMat;
uniform mat4 uProjMat;
uniform float uOpacityScale;
uniform float uColorGain;
uniform float uSplatScale;

varying vec2 vQuadPos;
varying vec4 vColor;

vec2 indexUV(float idx, float texW, float texH) {
  float y = floor(idx / texW);
  float x = idx - y * texW;
  return (vec2(x, y) + 0.5) / vec2(texW, texH);
}

void main() {
  vec2 texSize = vec2(textureSize(uTexPosAlpha, 0));
  vec2 uv = indexUV(aSplatIndex, texSize.x, texSize.y);

  vec4 posAlpha = texture2D(uTexPosAlpha, uv);
  float alpha = posAlpha.w * uOpacityScale;
  if (alpha < 0.005) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }

  vec4 viewPos = uViewMat * vec4(posAlpha.xyz, 1.0);
  float z = -viewPos.z;
  if (z < 0.25) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }

  vec4 clipCenter = uProjMat * viewPos;
  vec3 ndcCenter = clipCenter.xyz / clipCenter.w;
  if (ndcCenter.z < -1.0 || ndcCenter.z > 1.0 || abs(ndcCenter.x) > 1.35 || abs(ndcCenter.y) > 1.35) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }

  vec4 cov0 = texture2D(uTexCov0, uv);
  vec4 cov1 = texture2D(uTexCov1, uv);
  float s2 = uSplatScale * uSplatScale;
  mat3 Vrk = s2 * mat3(
    cov0.x, cov0.y, cov0.z,
    cov0.y, cov0.w, cov1.x,
    cov0.z, cov1.x, cov1.y
  );

  float fx = uProjMat[0][0] * 0.5 * uViewport.x;
  float fy = uProjMat[1][1] * 0.5 * uViewport.y;
  float limX = 1.3 * (0.5 * uViewport.x / max(fx, 1.0));
  float limY = 1.3 * (0.5 * uViewport.y / max(fy, 1.0));
  float tx = clamp(viewPos.x / z, -limX, limX) * z;
  float ty = clamp(viewPos.y / z, -limY, limY) * z;

  mat3 J = mat3(
    fx / z, 0.0, 0.0,
    0.0, fy / z, 0.0,
    (fx * tx) / (z * z), (fy * ty) / (z * z), 0.0
  );

  mat3 Tmat = J * mat3(uViewMat);
  mat3 cov2d = Tmat * Vrk * transpose(Tmat);

  float a = cov2d[0][0] + 0.3;
  float b = cov2d[0][1];
  float c = cov2d[1][1] + 0.3;

  float mid = 0.5 * (a + c);
  float radius = length(vec2(0.5 * (a - c), b));
  float lambda1 = mid + radius;
  float lambda2 = max(0.1, mid - radius);

  vec2 diagVec = (abs(b) > 1e-5)
    ? normalize(vec2(b, lambda1 - a))
    : ((a >= c) ? vec2(1.0, 0.0) : vec2(0.0, 1.0));

  vec2 majorAxis = min(sqrt(2.0 * lambda1), 1024.0) * diagVec;
  vec2 minorAxis = min(sqrt(2.0 * lambda2), 1024.0) * vec2(diagVec.y, -diagVec.x);

  vec4 srgb = texture2D(uTexColor, uv);
  vec3 linCol = pow(max(srgb.rgb, vec3(0.0)), vec3(2.2)) * uColorGain;

  vColor = vec4(linCol, clamp(alpha, 0.0, 1.0));
  vQuadPos = position.xy;

  vec2 pixelOffset = position.x * majorAxis + position.y * minorAxis;
  vec2 ndcOffset = (pixelOffset * 2.0) / max(uViewport, vec2(1.0));

  gl_Position = vec4(ndcCenter.xy + ndcOffset, ndcCenter.z, 1.0);
}
`

const FRAG_GLSL = /* glsl */ `
precision highp float;

varying vec2 vQuadPos;
varying vec4 vColor;

void main() {
  float A = dot(vQuadPos, vQuadPos);
  if (A > 4.0) discard;
  float alpha = vColor.a * exp(-A);
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(vColor.rgb * alpha, alpha);
}
`

export class GaussianSplatLayer {
  constructor(parentGroup) {
    this.parent = parentGroup
    this.mesh = null
    this.material = null
    this.geometry = null
    this.indexAttr = null
    this.worker = null
    this.splatCount = 0
    this.visibleCount = 0
    this.loaded = false
    this.loading = null
    this.sorting = false
    this.pendingSort = false
    this.mode = 'off' // 'off' | 'hybrid' | 'pure'
    this._lastCamPos = new T.Vector3(1e9, 1e9, 1e9)
    this._lastCamDir = new T.Vector3(0, 0, -1)
    this._tmpDir = new T.Vector3()
    this._textures = []
    this.manifest = null
  }

  async load(url = './assets/splats/yonglian_park_real_3dgs.splat', manifestUrl = './assets/splats/splat_manifest.json') {
    if (this.loaded) return true
    if (this.loading) return this.loading

    this.loading = (async () => {
      try {
        const [res, mRes] = await Promise.all([
          fetch(url),
          fetch(manifestUrl).catch(() => null),
        ])
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`)
        if (mRes && mRes.ok) {
          this.manifest = await mRes.json()
        }
        const buf = await res.arrayBuffer()
        this._buildFromSplatBuffer(buf)
        this.loaded = true
        return true
      } catch (err) {
        console.warn('[3DGS] Real Gaussian Splat asset unavailable:', err?.message || err)
        this.loading = null
        return false
      }
    })()

    return this.loading
  }

  _buildFromSplatBuffer(buffer) {
    const stride = 32
    const count = Math.floor(buffer.byteLength / stride)
    if (count <= 0) throw new Error('Empty .splat buffer')
    this.splatCount = count

    const texW = 2048
    const texH = Math.ceil(count / texW)
    const totalTexels = texW * texH

    const posAlpha = new Float32Array(totalTexels * 4)
    const cov0 = new Float32Array(totalTexels * 4)
    const cov1 = new Float32Array(totalTexels * 4)
    const colorBytes = new Uint8Array(totalTexels * 4)
    const workerCenters = new Float32Array(count * 3)

    const f32 = new Float32Array(buffer)
    const u8 = new Uint8Array(buffer)

    for (let i = 0; i < count; i++) {
      const fBase = i * 8
      const bBase = i * 32

      const x = f32[fBase]
      const y = f32[fBase + 1]
      const z = f32[fBase + 2]
      const sx = f32[fBase + 3]
      const sy = f32[fBase + 4]
      const sz = f32[fBase + 5]

      const r = u8[bBase + 24]
      const g = u8[bBase + 25]
      const b = u8[bBase + 26]
      const a = u8[bBase + 27]

      let qw = (u8[bBase + 28] - 128.0) / 128.0
      let qx = (u8[bBase + 29] - 128.0) / 128.0
      let qy = (u8[bBase + 30] - 128.0) / 128.0
      let qz = (u8[bBase + 31] - 128.0) / 128.0
      const qLen = Math.hypot(qw, qx, qy, qz) || 1.0
      qw /= qLen; qx /= qLen; qy /= qLen; qz /= qLen

      // Rotation matrix R from unit quaternion (qw, qx, qy, qz)
      const r00 = 1.0 - 2.0 * (qy * qy + qz * qz)
      const r01 = 2.0 * (qx * qy - qw * qz)
      const r02 = 2.0 * (qx * qz + qw * qy)

      const r10 = 2.0 * (qx * qy + qw * qz)
      const r11 = 1.0 - 2.0 * (qx * qx + qz * qz)
      const r12 = 2.0 * (qy * qz - qw * qx)

      const r20 = 2.0 * (qx * qz - qw * qy)
      const r21 = 2.0 * (qy * qz + qw * qx)
      const r22 = 1.0 - 2.0 * (qx * qx + qy * qy)

      // M = R * diag(sx, sy, sz), Sigma = M * M^T
      const m00 = r00 * sx, m01 = r01 * sy, m02 = r02 * sz
      const m10 = r10 * sx, m11 = r11 * sy, m12 = r12 * sz
      const m20 = r20 * sx, m21 = r21 * sy, m22 = r22 * sz

      const i4 = i * 4
      posAlpha[i4] = x
      posAlpha[i4 + 1] = y
      posAlpha[i4 + 2] = z
      posAlpha[i4 + 3] = a / 255.0

      cov0[i4] = m00 * m00 + m01 * m01 + m02 * m02
      cov0[i4 + 1] = m00 * m10 + m01 * m11 + m02 * m12
      cov0[i4 + 2] = m00 * m20 + m01 * m21 + m02 * m22
      cov0[i4 + 3] = m10 * m10 + m11 * m11 + m12 * m12

      cov1[i4] = m10 * m20 + m11 * m21 + m12 * m22
      cov1[i4 + 1] = m20 * m20 + m21 * m21 + m22 * m22
      cov1[i4 + 2] = 0.0
      cov1[i4 + 3] = 0.0

      colorBytes[i4] = r
      colorBytes[i4 + 1] = g
      colorBytes[i4 + 2] = b
      colorBytes[i4 + 3] = a

      const i3 = i * 3
      workerCenters[i3] = x
      workerCenters[i3 + 1] = y
      workerCenters[i3 + 2] = z
    }

    const mkFloatTex = (arr) => {
      const tex = new T.DataTexture(arr, texW, texH, T.RGBAFormat, T.FloatType)
      tex.minFilter = T.NearestFilter
      tex.magFilter = T.NearestFilter
      tex.generateMipmaps = false
      tex.needsUpdate = true
      return tex
    }

    const tPos = mkFloatTex(posAlpha)
    const tCov0 = mkFloatTex(cov0)
    const tCov1 = mkFloatTex(cov1)
    const tCol = new T.DataTexture(colorBytes, texW, texH, T.RGBAFormat, T.UnsignedByteType)
    tCol.minFilter = T.NearestFilter
    tCol.magFilter = T.NearestFilter
    tCol.generateMipmaps = false
    tCol.needsUpdate = true
    this._textures = [tPos, tCov0, tCov1, tCol]

    const quad = new T.InstancedBufferGeometry()
    quad.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [-2, -2, 0, 2, -2, 0, 2, 2, 0, -2, 2, 0],
        3,
      ),
    )
    quad.setIndex([0, 1, 2, 0, 2, 3])

    const initIndices = new Float32Array(count)
    for (let i = 0; i < count; i++) initIndices[i] = i
    this.indexAttr = new T.InstancedBufferAttribute(initIndices, 1)
    this.indexAttr.setUsage(T.DynamicDrawUsage)
    quad.setAttribute('aSplatIndex', this.indexAttr)
    quad.instanceCount = count
    this.visibleCount = count
    this.geometry = quad

    this.material = new T.ShaderMaterial({
      uniforms: {
        uTexPosAlpha: { value: tPos },
        uTexCov0: { value: tCov0 },
        uTexCov1: { value: tCov1 },
        uTexColor: { value: tCol },
        uTexWidth: { value: texW },
        uViewport: { value: new T.Vector2(1920, 1080) },
        uViewMat: { value: new T.Matrix4() },
        uProjMat: { value: new T.Matrix4() },
        uOpacityScale: { value: 0.92 },
        uColorGain: { value: 1.05 },
        uSplatScale: { value: 1.0 },
      },
      vertexShader: VERT_GLSL,
      fragmentShader: FRAG_GLSL,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.OneFactor,
      blendDstAlpha: T.OneMinusSrcAlphaFactor,
      side: T.DoubleSide,
    })

    this.mesh = new T.Mesh(quad, this.material)
    this.mesh.name = 'Yonglian_Real_3DGS_RadianceField'
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 18
    this.mesh.layers.set(0)
    this.mesh.visible = this.mode !== 'off'
    this.parent.add(this.mesh)

    // Spawn dedicated background depth-sort WebWorker
    const blob = new Blob([WORKER_SRC], { type: 'application/javascript' })
    const workerUrl = URL.createObjectURL(blob)
    this.worker = new Worker(workerUrl)
    URL.revokeObjectURL(workerUrl)

    this.worker.onmessage = (ev) => {
      if (ev.data.type === 'sorted') {
        const u32 = new Uint32Array(ev.data.indices)
        const n = ev.data.count
        const dst = this.indexAttr.array
        for (let i = 0; i < n; i++) dst[i] = u32[i]
        this.indexAttr.updateRange = { offset: 0, count: Math.max(1, n) }
        this.indexAttr.needsUpdate = true
        this.geometry.instanceCount = n
        this.visibleCount = n
        this.sorting = false
        if (this.pendingSort) {
          this.pendingSort = false
          this._lastCamPos.set(1e9, 1e9, 1e9)
        }
      }
    }
    this.worker.postMessage({ type: 'init', centers: workerCenters.buffer }, [workerCenters.buffer])
  }

  async setMode(mode = 'off') {
    this.mode = mode
    if (mode !== 'off' && !this.loaded) {
      await this.load()
    }
    if (this.mesh) {
      this.mesh.visible = mode !== 'off' && this.loaded
      if (mode === 'pure') {
        this.material.uniforms.uOpacityScale.value = 1.0
        this.material.uniforms.uSplatScale.value = 1.0
        this.material.depthTest = true
      } else if (mode === 'hybrid') {
        this.material.uniforms.uOpacityScale.value = 0.78
        this.material.uniforms.uSplatScale.value = 0.96
        this.material.depthTest = true
      }
      this._lastCamPos.set(1e9, 1e9, 1e9)
    }
    return this.getState()
  }

  update(camera, width, height) {
    if (!this.loaded || !this.mesh || !this.mesh.visible) return
    camera.updateMatrixWorld()
    this.material.uniforms.uViewport.value.set(width, height)
    this.material.uniforms.uViewMat.value.copy(camera.matrixWorldInverse)
    this.material.uniforms.uProjMat.value.copy(camera.projectionMatrix)

    camera.getWorldDirection(this._tmpDir)
    const movedPos = camera.position.distanceToSquared(this._lastCamPos) > 0.16
    const movedDir = this._tmpDir.dot(this._lastCamDir) < 0.9992

    if (movedPos || movedDir) {
      if (this.sorting) {
        this.pendingSort = true
        return
      }
      this._lastCamPos.copy(camera.position)
      this._lastCamDir.copy(this._tmpDir)
      this.sorting = true
      const e = camera.matrixWorldInverse.elements
      this.worker.postMessage({
        type: 'sort',
        m2: e[2],
        m6: e[6],
        m10: e[10],
        m14: e[14],
        maxDist: 1850.0,
      })
    }
  }

  getState() {
    return {
      mode: this.mode,
      loaded: this.loaded,
      splatCount: this.splatCount,
      visibleCount: this.visibleCount,
      psnrDb: this.manifest?.metrics?.mean_psnr_db ?? null,
      registeredViews: this.manifest?.sfm?.registered_images ?? null,
    }
  }

  dispose() {
    if (this.worker) this.worker.terminate()
    if (this.geometry) this.geometry.dispose()
    if (this.material) this.material.dispose()
    for (const t of this._textures) t.dispose()
    if (this.mesh && this.parent) this.parent.remove(this.mesh)
  }
}
