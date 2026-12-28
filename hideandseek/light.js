// Baked light: a light map on walls and floors, and light probes for furniture and people.
import * as T from 'three';
export const LM=24,PM=60,U={pA:{value:null},pB:{value:null},gi:{value:new T.Vector3(1,1,1)}};
const D=[41,8,36],lo=new T.Vector3(-6.9,.12,-7.1),hi=new T.Vector3(6.9,2.55,4.9);
export function setProbes(buf){const n=D[0]*D[1]*D[2]*4;[U.pA,U.pB].forEach((u,i)=>{const t=new T.Data3DTexture(new Uint8Array(buf,i*n,n),...D);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;u.value=t})}
const probe=`uniform highp sampler3D pA;uniform highp sampler3D pB;uniform vec3 gi;varying vec3 vPw;
vec3 L0at(vec3 p,out vec3 dr){vec3 q=clamp((p-vec3(${lo.toArray().map(x=>x.toFixed(2))}))/vec3(${hi.clone().sub(lo).toArray().map(x=>x.toFixed(2))}),0.,1.);vec3 n=vec3(${D.map(x=>x+'.')});q=(q*(n-1.)+.5)/n;vec3 a=texture(pA,q).rgb;dr=texture(pB,q).rgb*2.-1.;return a*a*${PM}.*gi;}
`;
const maps=T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\([^;]*;/,'').replace(/radiance \+= getIBLRadiance\(([^;]*);/,'radiance += getIBLRadiance($1*pOcc;');
export function tweak(m,shell){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='varying vec3 vPw;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvPw=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=probe+s.fragmentShader.replace('#include <lights_fragment_maps>',`vec3 pDir;vec3 wN=inverseTransformDirection(geometryNormal,viewMatrix);vec3 pL=L0at(vPw+wN*.16,pDir);float pOcc=clamp(dot(pL,vec3(.33))/14.,.03,1.6);
      ${shell?'':'irradiance+=pL*(.27+.36*dot(pDir,wN));'}\n`+maps)};
  m.customProgramCacheKey=()=>'gi'+(shell?1:0);return m}
