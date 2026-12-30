// Aparência realista dos materiais, sem texturas novas pesadas:
// - névoa que fica mais grossa perto do chão e acende na direção do sol;
// - manchas grandes, sujeira nas paredes, poeira em cima das coisas e grãozinhos vistos de perto;
// - poças de água no chão que refletem os prédios (o reflexo é achado na própria imagem do quadro anterior).
import * as THREE from 'three';

const C = THREE.ShaderChunk;
C.fog_fragment = /* glsl */`
#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	vec3 fogC = fogColor;
	#if defined( FOG_EXP2 ) && ( defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG ) )
	{
		float fa = max( cameraPosition.y, 0.0 ), fb = max( cameraPosition.y - dot( vViewPosition, viewMatrix[1].xyz ), 0.0 ), fd = fb - fa;
		float fm = abs( fd ) < 0.05 ? exp( - fa / 13.0 ) : 13.0 * ( exp( - fa / 13.0 ) - exp( - fb / 13.0 ) ) / fd;
		fogFactor = 1.0 - ( 1.0 - fogFactor ) * exp( - fogDensity * 0.34 * vFogDepth * fm );
		#if NUM_DIR_LIGHTS > 0
			float fs = max( dot( normalize( - vViewPosition ), directionalLights[ 0 ].direction ), 0.0 ), fs2 = fs * fs;
			fogC += directionalLights[ 0 ].color * ( fs2 * fs2 * fs2 * fs2 * 0.04 + fs2 * 0.007 ) * smoothstep( 0.08, 0.32, fogColor.g );
		#endif
	}
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogC, fogFactor );
#endif
`;

// valores que todos os materiais compartilham
export const LOOK = { uNz: { value: null }, uWet: { value: 0 }, uPud: { value: 1 }, uLT: { value: 0 }, tPrev: { value: null }, tDep: { value: null }, uPV: { value: new THREE.Matrix4() }, uSSR: { value: 0 } };

// anda pelo reflexo na imagem do quadro anterior; devolve cor e quanto confiar nela
export const TRACE = /* glsl */`
uniform sampler2D tPrev, tDep; uniform mat4 uPV; uniform float uSSR;
vec4 lkTrace( vec3 p, vec3 r ) {
	r.y = max( r.y, 0.03 ); float dc = distance( p, cameraPosition ), fade = 1.0 - smoothstep( 90.0, 170.0, dc ); if ( fade <= 0.0 ) return vec4( 0.0 ); float t = 0.3 + dc * 0.012, pt = 0.0, hit = 0.0, in1 = 1.0; vec4 c; vec2 uv = vec2( 0.0 );
	for ( int i = 0; i < 17; i ++ ) {
		c = uPV * vec4( p + r * t, 1.0 ); if ( c.w < 0.2 ) { in1 = 0.0; break; } uv = c.xy / c.w * 0.5 + 0.5; if ( uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 ) { in1 = 0.0; break; }
		float d = c.w - textureLod( tDep, uv, 0.0 ).g; if ( d > 0.06 + c.w * 0.006 && d < ( t - pt ) * 1.5 + 0.5 ) { hit = 1.0; break; }
		pt = t; t *= 1.4;
	}
	if ( hit < 0.5 && ( in1 < 0.5 || textureLod( tDep, uv, 0.0 ).g < c.w ) ) return vec4( 0.0 ); // sem nada na frente: reflete o céu
	if ( hit > 0.5 ) { float a = pt, b = t; for ( int i = 0; i < 5; i ++ ) { float m = ( a + b ) * 0.5; c = uPV * vec4( p + r * m, 1.0 ); uv = c.xy / c.w * 0.5 + 0.5; if ( c.w > textureLod( tDep, uv, 0.0 ).g ) b = m; else a = m; } }
	vec2 e = smoothstep( vec2( 0.0 ), vec2( 0.1 ), uv ) * smoothstep( vec2( 1.0 ), vec2( 0.9 ), uv );
	vec3 q = textureLod( tPrev, uv, 0.0 ).rgb; q = q * q; q = min( q / ( 1.2 - min( q, 1.0 ) * 0.75 ), vec3( 1.5 ) );
	return vec4( q, e.x * e.y * fade );
}
`;

// o: puddle (poças), grime (sujeira em parede), dust (poeira em cima), macro (manchas), micro (grãos de perto), ms (tamanho do grão), bump
export function enrich(m, o = {}) {
  if (!m.isMeshStandardMaterial) return m;
  const P = o.puddle || 0, g = (v, d = 0) => (v ?? d).toFixed(3), prev = m.onBeforeCompile, pk = m.customProgramCacheKey.bind(m), key = JSON.stringify(o);
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    for (const k of ['uNz', 'uWet', 'uPud', 'uLT']) sh.uniforms[k] = LOOK[k]; if (P) for (const k of ['tPrev', 'tDep', 'uPV', 'uSSR']) sh.uniforms[k] = LOOK[k];
    let f = sh.fragmentShader; const after = (k, c) => { f = f.replace(`#include <${k}>`, `#include <${k}>\n${c}`); };
    f = 'uniform sampler2D uNz; uniform float uWet, uPud, uLT;\n' + (P ? TRACE : '') + f;
    after('color_fragment', /* glsl */`
      vec3 lkP = cameraPosition - vViewPosition * mat3( viewMatrix ), lkN = normalize( vNormal ) * mat3( viewMatrix ); if ( ! gl_FrontFacing ) lkN = - lkN;
      vec2 lkU = abs( lkN.y ) > 0.7 ? lkP.xz : abs( lkN.x ) > abs( lkN.z ) ? lkP.zy : lkP.xy;
      ${o.lite ? 'vec4 lkA = texture2D( uNz, lkU * 0.043 ), lkB = lkA.barg, lkC' : 'vec4 lkA = texture2D( uNz, lkU * 0.021 ), lkB = texture2D( uNz, lkU * 0.13 + 0.37 ), lkC'} = texture2D( uNz, lkU * ${g(o.ms, 1.7)} );
      float lkNear = 1.0 - smoothstep( 5.0, 20.0, length( vViewPosition ) ), lkH = ( lkC.b * 0.55 + lkC.a * 0.45 - 0.5 ) * lkNear, lkPud = 0.0, lkDamp = 0.0;
      diffuseColor.rgb *= 1.0 + ( lkA.r * 0.6 + lkB.g * 0.4 - 0.5 ) * ${g(o.macro, 0.8)};
      diffuseColor.rgb *= mix( vec3( 1.045, 1.0, 0.94 ), vec3( 0.955, 1.0, 1.05 ), lkB.b );
      diffuseColor.rgb *= 1.0 + lkH * ${g(o.micro, 0.55)};
      ${o.grime ? `if ( abs( lkN.y ) < 0.5 ) { float lkS = texture2D( uNz, vec2( lkU.x * 0.71, lkP.y * 0.037 ) ).g; float lkG = smoothstep( 2.3, 0.0, lkP.y + ( lkB.r - 0.5 ) * 3.2 ) * step( -0.5, lkP.y );
        diffuseColor.rgb *= 1.0 - ${g(o.grime)} * ( lkG * 0.5 + smoothstep( 0.52, 0.78, lkS ) * 0.34 ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.86, 0.95, 0.72 ), lkG * ${g(o.grime * 0.6)} ); }` : ''}
      ${o.dust ? `{ float lkT = smoothstep( 0.8, 0.96, lkN.y ) * smoothstep( 0.44, 0.64, lkA.g * 0.5 + lkB.r * 0.5 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.2, 0.18, 0.13 ) * ( 0.75 + lkC.b * 0.5 ), lkT * ${g(o.dust)} ); }` : ''}
      ${P ? `{ float lkW = texture2D( uNz, lkP.xz * 0.0163 + 0.13 ).r * 0.6 + texture2D( uNz, lkP.xz * 0.057 + 0.71 ).g * 0.34 + lkC.b * 0.05, lkL = mix( ${g(0.617 - P * 0.075)}, 0.47, uWet ), lkF = smoothstep( 0.985, 0.998, lkN.y ) * uPud;
        lkPud = smoothstep( lkL, lkL + 0.028, lkW ) * lkF; lkDamp = smoothstep( lkL - 0.055, lkL + 0.008, lkW ) * lkF; diffuseColor.rgb *= ( 1.0 - 0.4 * lkDamp ) * ( 1.0 - 0.5 * lkPud ); }` : ''}`);
    after('roughnessmap_fragment', `roughnessFactor = mix( clamp( roughnessFactor * ( 1.0 - lkDamp * 0.35 ) + ( lkB.r - 0.5 ) * 0.22 - lkH * 0.2, 0.05, 1.0 ), 0.03, lkPud );`);
    after('normal_fragment_maps', /* glsl */`
      ${o.lite ? '' : `{ vec3 sx = dFdx( - vViewPosition ), sy = dFdy( - vViewPosition ), r1 = cross( sy, nonPerturbedNormal ), r2 = cross( nonPerturbedNormal, sx ); float det = dot( sx, r1 ); vec3 gr = sign( det ) * ( dFdx( lkH ) * r1 + dFdy( lkH ) * r2 ) * ${g(o.bump, 0.012)};
        normal = normalize( abs( det ) * normal - gr * ( 1.0 - lkPud ) ); }`}
      ${P ? `if ( lkPud > 0.0 ) { vec2 rp = ( texture2D( uNz, lkP.xz * 0.35 + uLT * 0.021 ).rg + texture2D( uNz, lkP.xz * 0.9 - uLT * 0.034 ).gb - 1.0 ) * ( 0.022 + uWet * 0.05 ); normal = normalize( mix( normal, normalize( mat3( viewMatrix ) * vec3( rp.x, 1.0, rp.y ) ), lkPud ) ); }` : ''}`);
    if (P) {
      after('lights_physical_fragment', 'material.specularColor = mix( material.specularColor, vec3( 0.26 ), lkPud ); material.specularColorBlended = mix( material.specularColorBlended, vec3( 0.26 ), lkPud );');
      after('lights_fragment_maps', '#ifdef USE_ENVMAP\n if ( uSSR > 0.5 && lkPud > 0.03 ) { vec4 lkR = lkTrace( lkP, reflect( - geometryViewDir, normal ) * mat3( viewMatrix ) ); radiance = mix( radiance, mix( fogColor * 1.25, lkR.rgb, lkR.a ), lkPud ); }\n#endif');
    }
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => pk() + '|look' + key; return m;
}
