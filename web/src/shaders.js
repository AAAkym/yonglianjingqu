import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

export const uniform = (value) => ({ value })

// The global environment and the local captures can have different cube sizes.
// Map perceptual roughness to each PMREM's actual mip range (Three r187).
const reflections = `
  uniform highp samplerCube uEnvB, uRoom;
  uniform float uSkyMix, uEnvLodB, uLocalLod, uLocalBlend, uProbeBlend, uEnvPower;
  uniform vec3 uLocalCenter;
  vec3 localReflection(vec3 globalLight, vec3 dir, float roughness, vec3 pos){
    if(uLocalBlend <= .001) return globalLight;
    float range=1.-smoothstep(12.,52.,distance(pos,uLocalCenter));
    float level=uLocalLod*roughness*(2.-roughness);
    vec3 localLight=textureLod(uRoom,dir,level).rgb;
    return mix(globalLight,localLight*mix(uEnvPower,1.,uProbeBlend),range*uLocalBlend);
  }
`

const ibl =
  `
  #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM)
  vec4 weatherRadiance(vec3 dir, float lod){
    vec4 a=textureLod(envMap,dir,lod);
    if(uSkyMix<=0.) return a;
    return mix(a,textureLod(uEnvB,dir,lod*uEnvLodB/ENVMAP_MAX_LOD),uSkyMix);
  }
  #endif
` +
  T.ShaderChunk.envmap_physical_pars_fragment
    .replaceAll('textureLod( envMap, ', 'weatherRadiance( ')
    .replace(
      'return envMapColor.rgb * envMapIntensity;',
      'return localReflection(envMapColor.rgb*envMapIntensity,reflectVec,roughness,vPark);',
    )

const roomMask = `
  uniform vec4 uRoomsCenterDir[2];
  uniform vec2 uRoomsHalfSize[2];
  bool underRoof(vec2 p) {
    for(int i=0;i<2;i++){
      vec4 room=uRoomsCenterDir[i];
      vec2 q=p-room.xy, d=room.zw;
      vec2 local=vec2(dot(q,vec2(d.y,-d.x)),dot(q,d));
      if(all(lessThanEqual(abs(local),uRoomsHalfSize[i]))) return true;
    }
    return false;
  }`

// World space coordinates are shared across Blender splits, so puddles do not
// restart at UV seams. Native r187 PMREM probes are prefiltered cube textures.
export function patch(m, wet, sway, u, grass = false) {
  m.customProgramCacheKey = () => 'jiangnan' + Number(wet) + Number(sway) + Number(grass)
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader =
      'varying vec3 vPark; uniform float uClock;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec4 place = vec4(transformed,1.);
      #ifdef USE_INSTANCING
        place=instanceMatrix*place;
      #endif
      vPark=(modelMatrix*place).xyz;
      ${
        sway
          ? `transformed.xz+=vec2(.081,.043)*smoothstep(.5,4.,vPark.y)*
       (sin(vPark.x*.26+uClock*1.52+vPark.z*.39)+.37*cos(vPark.z*.74+uClock*3.));`
          : ''
      }
      #include <project_vertex>`,
      )
    s.fragmentShader =
      `
      varying vec3 vPark;
      uniform float uWetness, uMist;
      uniform vec3 uMistColor;
    ` +
      reflections +
      s.fragmentShader
        .replace('#include <envmap_physical_pars_fragment>', ibl)
        .replace(
          '#include <lights_physical_fragment>',
          `
          #ifndef FLAT_SHADED
            vec3 nx=dFdx(vNormal), ny=dFdy(vNormal);
            float variance=min(.085,.24*(dot(nx,nx)+dot(ny,ny)));
            roughnessFactor=max(roughnessFactor,sqrt(.0025+variance));
          #endif
          #include <lights_physical_fragment>`,
        )
        .replace(
          '#include <fog_fragment>',
          `
       #include <fog_fragment>
       float haze = uMist * (1.-exp(-length(cameraPosition-vPark)*.003)) * exp(-max(0.,vPark.y)*.093);
       gl_FragColor.rgb=mix(gl_FragColor.rgb,uMistColor,haze);
      `,
        )
    if (sway)
      s.fragmentShader =
        'uniform vec3 uSun, uSunColor; uniform float uPower;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          float backlit=max(0.,dot(normalize(vPark-cameraPosition),uSun));
          float rim=1.-abs(dot(normal,normalize(vViewPosition)));
          vec3 transmitted=sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.9,.96,.56);
          outgoingLight+=transmitted*uSunColor*uPower*pow(backlit,4.)*(.037+.074*rim);
          #include <opaque_fragment>`,
        )
    if (u.uTownGI)
      s.fragmentShader =
        'uniform sampler2D uTownGI;uniform vec3 uTownZone;\n' +
        s.fragmentShader.replace(
          '#include <lights_fragment_maps>',
          `
      #include <lights_fragment_maps>
      #ifndef USE_LIGHTMAP
      if(uTownZone.z>0. && vPark.y<32.){
        vec2 tUv=(vPark.xz-uTownZone.xy)/uTownZone.z+.5;
        if(all(greaterThan(tUv,vec2(.003))) && all(lessThan(tUv,vec2(.997)))){
          vec3 nW2=transformNormalByInverseViewMatrix(normal,viewMatrix);
          float h2=clamp(nW2.y*0.5+0.5,0.22,1.0);
          vec3 tb=texture2D(uTownGI,tUv).rgb;
          float lumT=dot(tb,vec3(0.299,0.587,0.114));
          irradiance*=mix(0.76,1.06,smoothstep(0.02,0.18,lumT));
          irradiance+=tb*0.62*h2*(1.-uProbeBlend);
        }
      }
      #endif`,
        )
    if (u.uGI)
      s.fragmentShader =
        'uniform sampler2D uGI;uniform vec3 uZones[4];\n' +
        s.fragmentShader.replace(
          '#include <lights_fragment_maps>',
          `
      #include <lights_fragment_maps>
      #ifndef USE_LIGHTMAP
      vec3 nWorld=transformNormalByInverseViewMatrix(normal,viewMatrix);
      float hemi = clamp(nWorld.y * 0.5 + 0.5, 0.18, 1.0);
      if(vPark.y<15.){
        for(int i=0;i<4;i++){
          vec3 zone=uZones[i];
          vec2 giUv=(vPark.xz-zone.xy)/zone.z+.5;
          if(zone.z>0. && all(greaterThan(giUv,vec2(.003))) && all(lessThan(giUv,vec2(.997)))){
            vec2 origin=vec2(float(i%2),float(i/2));
            vec3 bounce=texture2D(uGI,(giUv+origin)*.5).rgb;
            irradiance+=bounce*.83*hemi*(1.-uProbeBlend);
            break;
          }
        }
      }
      #endif`,
        )
    if (wet || grass) {
      s.fragmentShader =
        'uniform sampler2D uLampMap; uniform float uLampPower;\n' +
        s.fragmentShader.replace(
          '#include <lights_fragment_maps>',
          `
        #include <lights_fragment_maps>
        if(uLampPower>.001 && vPark.y<5.0){
          vec2 pathUV=(vPark.xz+vec2(256.,352.))/512.;
          float pool=texture2D(uLampMap,pathUV).r;
          float upwards=max(0.,transformNormalByInverseViewMatrix(normal,viewMatrix).y);
          irradiance+=vec3(3.8,1.83,.53)*pool*uLampPower*(.22+.78*upwards);
        }`,
        )
    }
    if (grass) {
      s.fragmentShader =
        'uniform sampler2D uBank;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec2 turf=vPark.xz;
        float broad=sin(dot(turf,vec2(.085,.047))+sin(turf.y*.093))*cos(turf.y*.143);
        float fine=sin(turf.x*.59+cos(turf.y*.77))*sin(turf.y*.47+turf.x*.25);
        float coast=textureLod(uBank,vec2(turf.x,-turf.y)/2240.+.5,3.6).r;
        float damp=1.-smoothstep(.69,.935,coast);
        diffuseColor.rgb*=vec3(1.)+vec3(.21,.13,.07)*broad+vec3(.09,.075,.055)*fine;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.82,.84),damp*(.64+.36*uWetness));`,
        )
    }
    if (wet)
      s.fragmentShader = (
        roomMask +
        'uniform sampler2D uFilm; uniform mat4 uFilmProjection; uniform float uMirror;\n' +
        s.fragmentShader
      )
        .replace(
          '#include <opaque_fragment>',
          `
      if(uMirror>0.&&film>.02&&abs(vPark.y-.5)<.28){
        vec4 reflected=uFilmProjection*vec4(vPark.x,-vPark.z,0.,1.);
        vec2 reflectUV=reflected.xy/reflected.w+normal.xy*.006;
        float facing=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
        if(all(greaterThan(reflectUV,vec2(.002)))&&all(lessThan(reflectUV,vec2(.998)))){
          outgoingLight=mix(outgoingLight,texture2D(uFilm,reflectUV).rgb,
            uMirror*film*(.13+.58*pow(1.-facing,2.)));
        }
      }
      #include <opaque_fragment>`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
      #include <roughnessmap_fragment>
      vec2 q=vPark.xz+vPark.y*.74;
      float waterMask=sin(q.x*2.13+sin(q.y*3.))+cos(q.y*2.6)+.3*sin(dot(q,vec2(8.2,7.7)));
      float wetness=(vPark.y<4. && underRoof(vPark.xz)) ? 0. : uWetness;
      float film=smoothstep(-.55,.57,waterMask+wetness-.5)*smoothstep(.01,.86,wetness);
      roughnessFactor=mix(roughnessFactor,.06,film);
      diffuseColor.rgb*=1.-.24*wetness-.18*film;
    `,
        )
        .replace(
          '#include <lights_physical_fragment>',
          `
      #include <lights_physical_fragment>
      material.specularColorBlended=mix(material.specularColorBlended,vec3(.17),film);
      #ifdef USE_CLEARCOAT
        material.clearcoat=mix(material.clearcoat,1.,film);
        material.clearcoatRoughness=mix(material.clearcoatRoughness,max(.06,material.roughness),film);
      #endif
    `,
        )
  }
}

export function makeWater(renderer, scene, camera, level, ripple, u) {
  // Bake bathymetry once. Orthographic topography gives a continuous bank
  // distance mask independent of the camera (including underneath bridges).
  const map = new T.WebGLRenderTarget(2048, 2048, {
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
  })
  const ortho = new T.OrthographicCamera(-1120, 1120, 1120, -1120, 0.02, 12)
  ortho.position.set(0, level + 1.1, 0)
  ortho.up.set(0, 0, -1)
  ortho.lookAt(0, level, 0)
  const shader = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying float y; void main(){
      vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #endif
      p=modelMatrix*p; y=p.y;gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader: `varying float y;void main(){gl_FragColor=vec4(vec3(clamp(.75+(y-(${level.toFixed(3)}))*.25,0.,1.)),1.);}`,
  })
  scene.overrideMaterial = shader
  renderer.setRenderTarget(map)
  renderer.render(scene, ortho)
  renderer.setRenderTarget(null)
  scene.overrideMaterial = null
  shader.dispose()
  u.uBank.value = map.texture
  const water = new Reflector(new T.PlaneGeometry(2500, 2500), {
    textureWidth: 768,
    textureHeight: 480,
    multisample: 0,
    clipBias: 0.0001,
    shader: {
      uniforms: { color: uniform(null), textureMatrix: uniform(null), tDiffuse: uniform(null) },
      vertexShader: `uniform mat4 textureMatrix; varying vec4 proj; varying vec3 pos;
        void main(){pos=(modelMatrix*vec4(position,1.)).xyz;proj=textureMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
      fragmentShader:
        reflections +
        `
        varying vec4 proj; varying vec3 pos;
        uniform sampler2D tDiffuse,bank,ripple;
        uniform highp samplerCube uEnvA;
        uniform vec3 uSun,uSunColor,uMistColor;
        uniform float uClock,uDay,uPower;
        void main(){
          vec2 uv=pos.xz;
          vec2 wave=texture2D(ripple,uv*.123+vec2(.013,-.022)*uClock).rg
                   +texture2D(ripple,uv.yx*.271+vec2(.019,.012)*uClock).gr-1.;
          vec2 gust=texture2D(ripple,mat2(.76,-.65,.65,.76)*uv*.48-uClock*vec2(.035,.022)).rg-.5;
          vec3 N=normalize(vec3(wave.x*.48+gust.x*.23,1.,wave.y*.48+gust.y*.23)),V=normalize(cameraPosition-pos);
          float grazing=pow(1.-clamp(dot(V,N),0.,1.),4.);
          vec2 t=proj.xy/proj.w+N.xz*.029;
          vec3 mirror=texture2D(tDiffuse,clamp(t,.002,.998)).rgb;
          vec3 R=reflect(-V,N);
          vec3 sky=textureLod(uEnvA,R,1.).rgb;
          if(uSkyMix>0.) sky=mix(sky,textureLod(uEnvB,R,1.).rgb,uSkyMix);
          mirror=mix(mirror,localReflection(sky*uEnvPower,R,.09,pos),.19+.12*grazing);
          mirror/=1.+max(0.,max(mirror.r,max(mirror.g,mirror.b))-1.)*.58;
          vec2 coord=vec2(uv.x,-uv.y)/2240.+.5;
          vec2 bent=refract(-V,N,.752).xz;
          float bed=texture2D(bank,coord+bent*.0008).r;
          float foam=smoothstep(.57,.84,textureLod(bank,coord,.55).r+wave.y*.07);
          float pool=smoothstep(.27,.81,bed);
          float variation=sin(uv.x*.115+sin(.071*uv.y))*sin(uv.y*.092+1.2);
          vec3 water=mix(vec3(.013,.044,.036),vec3(.104,.122,.058),pool)*uDay;
          water*=1.+.13*variation;
          vec3 result=mix(water,mirror,.085+.56*grazing);
          result+=uSunColor*min(1.15,pow(max(dot(reflect(-V,N),uSun),0.),240.)*uPower*.95);
          float sunset=smoothstep(.3,.53,uDay)*(1.-smoothstep(.65,.92,uDay));
          result*=mix(vec3(1.),vec3(1.,.8,.53),sunset*smoothstep(.53,1.38,result.r));
          result+=vec3(.065,.073,.045)*foam*uDay;
          float dist=length(cameraPosition-pos);
          gl_FragColor=vec4(mix(result,uMistColor,smoothstep(470.,1950.,dist)*.76),1.);
        }`,
    },
  })
  Object.assign(water.material.uniforms, u, { ripple: uniform(ripple), bank: uniform(map.texture) })
  water.getReflectionCamera(camera).layers.set(0)
  water.rotation.x = -Math.PI / 2
  water.position.y = level
  const render = water.onBeforeRender
  let prev = new T.Matrix4(),
    last = -1
  water.onBeforeRender = function (r, s, cam, ...rest) {
    if (cam !== camera || s.overrideMaterial || u.uProbeBlend.value > 0.6) return
    const time = u.uClock.value
    if (last >= 0 && time - last < (prev.equals(cam.matrixWorld) ? 0.2 : 0.085)) return
    last = time
    prev.copy(cam.matrixWorld)
    const savedFar = cam.far
    cam.far = Math.min(savedFar, Math.max(195, cam.position.y * 4.2))
    cam.updateProjectionMatrix()
    try {
      render.call(this, r, s, cam, ...rest)
    } finally {
      cam.far = savedFar
      cam.updateProjectionMatrix()
    }
  }
  scene.add(water)
  return water
}

export function atmosphere(scene, park, u) {
  const dome = new T.Mesh(
    new T.SphereGeometry(1330, 40, 24),
    new T.ShaderMaterial({
      uniforms: u,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 point;void main(){point=position;
      gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}`,
      fragmentShader: `varying vec3 point;uniform sampler2D uSkyA,uSkyB;uniform vec3 uSun,uSunColor,uMistColor;
      uniform float uPower,uDay,uSkyMix,uSkyFallback;
      void main(){vec3 d=normalize(point);
        vec2 uv=vec2(.5+atan(d.z,d.x)/6.2831853,.5+asin(clamp(d.y,-1.,1.))/3.141593);
        // The longitude wraps from 1 to 0. Keep derivatives local at this seam
        // so the texture unit doesn't replace a column of clouds with its last mip.
        vec2 dx=dFdx(uv), dy=dFdy(uv);
        dx.x-=round(dx.x);
        dy.x-=round(dy.x);
        vec3 clouds=textureGrad(uSkyA,uv,dx,dy).rgb;
        if(uSkyMix>0.) clouds=mix(clouds,textureGrad(uSkyB,uv,dx,dy).rgb,uSkyMix);
        clouds*=mix(vec3(1.),mix(vec3(.17,.31,.64),vec3(1.),uDay)*uDay,uSkyFallback);
        float f=max(0.,dot(d,uSun));
        vec3 col=mix(uMistColor,clouds,smoothstep(-.02,.075,d.y));
        col+=uSunColor*uPower*(pow(f,11.)*.13+pow(f,180.)*.75+pow(f,4000.)*7.);
        gl_FragColor=vec4(col,1.);}`,
    }),
  )
  dome.frustumCulled = false
  dome.renderOrder = 500
  scene.add(dome)
  // Integrate sunlight density through finite volumes along each camera ray.
  for (const id of ['COW_CENTER', park.data.bridges[0].id + '_CROWN', 'WORKSHOP_TOFU_DOOR']) {
    const center = new T.Vector3(...park.nodes[id].three)
    const mist = new T.Mesh(
      new T.SphereGeometry(26, 20, 12),
      new T.ShaderMaterial({
        uniforms: { ...u, center: uniform(center) },
        transparent: true,
        depthWrite: false,
        side: T.BackSide,
        depthTest: false,
        blending: T.AdditiveBlending,
        vertexShader: `varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec3 p;uniform vec3 center,uSun,uSunColor;uniform float uClock,uShaft;
      void main(){
        vec3 D=normalize(p-cameraPosition),q=cameraPosition-center;
        float h=dot(q,D),r=sqrt(max(0.,h*h-dot(q,q)+676.));
        float endT=-h+r,t=max(0.,-h-r),stepT=(endT-t)/14.,sum=0.;
        for(int i=0;i<14;i++){
          vec3 x=q+D*(t+stepT*(float(i)+.5));
          vec2 uv=x.xz-uSun.xz*x.y/max(.23,uSun.y);
          float penumbra=sin(uv.x*.61+sin(uv.y*.67+uClock*.13))+cos(uv.y*.53+uv.x*.19);
          sum+=smoothstep(.6,1.95,penumbra)*smoothstep(0.,3.,x.y)*(1.-smoothstep(7.,25.,length(x)));
        }
        gl_FragColor=vec4(uSunColor,sum*stepT*.007*uShaft);
      }`,
      }),
    )
    mist.position.copy(center)
    mist.layers.set(1)
    scene.add(mist)
  }
  const drops = new Float32Array(3900 * 6)
  for (let i = 0; i < drops.length; i += 6) {
    drops[i] = drops[i + 3] = Math.random() * 50 - 25
    drops[i + 1] = drops[i + 4] = Math.random() * 24
    drops[i + 2] = drops[i + 5] = Math.random() * 50 - 25
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(drops, 3))
  const rain = new T.LineSegments(
    g,
    new T.ShaderMaterial({
      uniforms: u,
      depthWrite: false,
      transparent: true,
      vertexShader: `uniform float uClock; varying vec3 worldPos; void main(){
      vec3 p=position;p.y=mod(p.y-uClock*15.,24.)-8.;
      p.x-=p.y*.15;p.y+=float(gl_VertexID%2)*.34;
      worldPos=cameraPosition+p;
      gl_Position=projectionMatrix*viewMatrix*vec4(worldPos,1.);
    }`,
      fragmentShader:
        roomMask +
        `
        varying vec3 worldPos; uniform float uWetness;
        void main(){
          if(worldPos.y < 5.1 && underRoof(worldPos.xz)) discard;
          float nearDrop = smoothstep(.7,4.,distance(cameraPosition,worldPos));
          gl_FragColor=vec4(.64,.78,.9,uWetness*.21*nearDrop);
        }`,
    }),
  )
  rain.frustumCulled = false
  rain.layers.set(1)
  scene.add(rain)
  return rain
}

// A second plane at paving grade avoids parallax from the river below.
// Never bind the mirror texture for sampling while rendering into it.
export function wetMirror(scene, renderer, camera, level, u) {
  const plane = new Reflector(new T.PlaneGeometry(1, 1), {
    textureWidth: 768,
    textureHeight: 480,
    multisample: 0,
  })
  plane.position.y = level
  plane.getReflectionCamera(camera).layers.set(0)
  plane.rotation.x = -Math.PI / 2
  plane.updateMatrixWorld()
  let last = -1
  const previous = new T.Matrix4()
  return () => {
    u.uMirror.value =
      T.MathUtils.smoothstep(u.uWetness.value, 0.32, 0.85) *
      (1 - T.MathUtils.smoothstep(camera.position.y, 7, 21))
    if (!u.uMirror.value || u.uProbeBlend.value > 0.25) {
      u.uMirror.value = 0
      return
    }
    camera.updateMatrixWorld()
    if (u.uClock.value - last < (previous.equals(camera.matrixWorld) ? 0.16 : 0.042)) return
    previous.copy(camera.matrixWorld)
    last = u.uClock.value
    const blend = u.uMirror.value
    u.uMirror.value = 0
    u.uFilm.value = null
    plane.onBeforeRender(renderer, scene, camera)
    u.uFilmProjection.value.copy(plane.material.uniforms.textureMatrix.value)
    u.uFilm.value = plane.getRenderTarget().texture
    u.uMirror.value = blend
  }
}
