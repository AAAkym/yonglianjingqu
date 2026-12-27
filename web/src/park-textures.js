import { Texture } from 'three'

// All five park GLBs embed WebP images. A digest identifies the *pixels*, not
// the sampler or UV transform. Share a Source while keeping per-material clones.
export function installParkTextures(loader, lite, errors, textureWidth = 512) {
  const cache = new Map()
  const stats = { decoded: 0, reused: 0, omittedDetails: 0, retries: 0 }
  // Queue bufferView extraction as well as the decode. Queueing after extracting
  // would keep dozens of copies of embedded image data alive at the same time.
  const lanes = Array.from({ length: lite ? 1 : 3 }, () => Promise.resolve())
  let slot = 0
  function enqueue(task) {
    const i = slot++ % lanes.length
    const result = lanes[i].then(task)
    lanes[i] = result.catch(() => {})
    return result
  }

  loader.register((parser) => ({
    name: 'ParkImageSources',
    beforeRoot() {
      if (lite) stats.omittedDetails += skipOrnaments(parser.json.nodes)
      const original = parser.loadImageSource.bind(parser)
      parser.loadImageSource = async (index, sourceLoader) => {
        const info = parser.json.images[index]
        const digest = info.extras?.imageDigest
        if (!digest || info.mimeType !== 'image/webp' || info.bufferView === undefined)
          return original(index, sourceLoader)
        if (!cache.has(digest)) {
          cache.set(digest, enqueue(async () => {
            if (typeof createImageBitmap === 'function') {
              try {
                const bytes = await parser.getDependency('bufferView', info.bufferView)
                const bitmap = await createImageBitmap(new Blob([bytes], { type: info.mimeType }), {
                  colorSpaceConversion: 'none',
                  premultiplyAlpha: 'none',
                  // Specifying only width preserves the few 512 x 520 maps.
                  ...(lite ? { resizeWidth: textureWidth, resizeQuality: 'medium' } : {}),
                })
                const texture = new Texture(bitmap)
                texture.needsUpdate = true
                stats.decoded++
                return texture
              } catch {
                stats.retries++
              }
            }
            // Older browsers can still use the loader's normal image path.
            return original(index, sourceLoader)
          }).catch((error) => {
            cache.delete(digest)
            // GLTFLoader itself converts a rejected image to null.
            errors.push('纹理解码失败 ' + info.name + ' ' + error.message)
            throw error
          }))
        } else stats.reused++
        const texture = (await cache.get(digest)).clone()
        texture.userData = { ...info.extras, mimeType: info.mimeType }
        return texture
      }
    },
  }))
  return { stats, enqueue, clear: () => cache.clear() }
}

// These are separate decorative nodes in the exported park, not the walls,
// roof plates, steps or stage. Skip them *before* the Draco worker allocates
// geometry, and leave the source files and full desktop mode untouched.
function skipOrnaments(nodes = []) {
  let omitted = 0
  for (const node of nodes) {
    if (node.mesh === undefined || node.skin !== undefined || node.children?.length) continue
    const name = node.name || ''
    if (/^S09_|^W\d\d_/.test(name)) continue
    const trim = /Flying_corners_and_drip_tiles|Exposed_eave_rafters|Granite_sills_and_joinery|Garden_wall_fretwork|Jiangnan_Relief|Steps_Mooring_Chi_Spout|Granite_Curb_160mm|Sealed_urn/.test(name)
    // Thin repeated background plantings, retaining both trunk and crown
    // for a given numbered plant. The dense canopies otherwise dominate
    // software WebGL even though the prototype geometry is instanced.
    const plant = /(?:Camphor_Tree|Weeping_Willow|Dawn_Redwood|Plum_Blossom_Tree|Osmanthus_Shrub|Wildflower|Clover)_(\d+)$/.exec(name)
    if (!trim && !(plant && Number(plant[1]) % 3)) continue
    delete node.mesh
    omitted++
  }
  return omitted
}

// This path is for external bakes, normal maps and sky images. ImageBitmap
// orientation is applied at decode time rather than WebGL upload time.
export async function smallBitmap(url, width, flipY = false) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('纹理不可用 ' + url)
  return createImageBitmap(await response.blob(), {
    resizeWidth: width,
    resizeQuality: 'medium',
    imageOrientation: flipY ? 'flipY' : 'none',
    colorSpaceConversion: 'none',
    premultiplyAlpha: 'none',
  })
}
