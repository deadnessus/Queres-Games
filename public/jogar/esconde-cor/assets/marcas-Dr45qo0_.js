import{Ct as e,L as t,M as n,V as r,X as i,Y as a,ht as o,it as s,nt as c,pt as l,tt as u,wt as d}from"./index-DLRXa_oG.js";var f=Object.freeze({x:i.x,z:i.z,raio:4});Object.freeze([0,.1,.2]);var p=Object.freeze({largura:.42,margem:.56,pedacos:160,aneis:6,acima:.025,cor:`#efb52c`,pingos:.22}),m=e=>e.toFixed(4),h=`
varying vec3 vCirculoMundo;
`,g=`
uniform vec2 circuloCentro;
// o raio do meio da faixa, a meia largura e até onde vão os pingos (m)
uniform vec3 circuloMedidas;
float circuloSorteio( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}
float circuloRuido( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( circuloSorteio( i ), circuloSorteio( i + vec2( 1.0, 0.0 ) ), f.x ),
              mix( circuloSorteio( i + vec2( 0.0, 1.0 ) ), circuloSorteio( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
// a beira de dentro e a de fora (a distância do meio, em m) no rumo de q (o ponto, a partir do meio). O ruído é tirado
// no ponto da volta, e não numa textura que se repete: a beira muda ao longo da volta inteira, com ondas de uns 90 cm,
// montes de uns 30 cm e dedos de pó jogado (mais para fora; para dentro, só em parte da volta)
vec2 circuloBeiras( vec2 q ) {
  vec2 v = q / max( length( q ), 1e-4 ) * circuloMedidas.x;
  float onda1 = circuloRuido( v / 0.9 + vec2( 3.1, 7.3 ) ) - 0.5;
  float onda2 = circuloRuido( v / 0.9 + vec2( 11.7, 2.9 ) ) - 0.5;
  float monte1 = circuloRuido( v / 0.3 + vec2( 5.3, 17.9 ) ) - 0.5;
  float monte2 = circuloRuido( v / 0.3 + vec2( 23.1, 4.1 ) ) - 0.5;
  float dedo = max( circuloRuido( v / 0.16 + vec2( 41.0, 9.0 ) ) - 0.55, 0.0 );
  float dentro = circuloMedidas.x - circuloMedidas.y + 0.12 * onda1 + 0.06 * monte1
    - 0.25 * dedo * step( 0.5, circuloRuido( v / 0.5 + vec2( 61.0, 27.0 ) ) );
  float fora = circuloMedidas.x + circuloMedidas.y + 0.12 * onda2 + 0.06 * monte2 + 0.5 * dedo;
  return vec2( dentro, fora );
}
// o pó do círculo no ponto: a cobertura (0 a 1) e a cor (base: a do material)
float circuloPo( vec3 base, out vec3 cor ) {
  vec2 p = vCirculoMundo.xz;
  vec2 q = p - circuloCentro;
  float d = length( q );
  float px = length( fwidth( vCirculoMundo ) );
  vec2 beiras = circuloBeiras( q );
  // o quanto de pó: cheio no miolo da faixa, fino na beira (uns 10 cm), e falhas de uns 25 cm onde ficou ralo
  float m = min( d - beiras.x, beiras.y - d );
  float falha = smoothstep( 0.6, 0.78, circuloRuido( p / 0.25 + vec2( 31.0, 13.0 ) ) );
  float grosso = smoothstep( -0.03, 0.08, m ) * ( 1.0 - 0.6 * falha );
  // o grão do pó (uns 1,2 cm): de perto, a beira acaba aos poucos; de longe, a média dele (a mesma largura)
  float longe = smoothstep( 0.003, 0.009, px );
  float grao0 = circuloRuido( p / 0.012 + vec2( 13.0, 29.0 ) ), grao = mix( grao0, 0.5, longe );
  float cobre = mix( smoothstep( grao0 * 0.7, grao0 * 0.7 + 0.3, grosso ), smoothstep( 0.15, 0.85, grosso ), longe );
  // os pingos de pó em volta (de 0,7 a 2 cm, numa grade de 6 cm), mais perto da beira: cada um inteiro dentro da casa
  // dele, e a chance decidida no meio dele (senão a linha da chance corta o pingo; T-033)
  vec2 g = p / 0.06 + vec2( 7.0, 3.0 ), gi = floor( g ), gf = fract( g );
  float raio = 0.12 + 0.22 * circuloSorteio( gi + 5.7 ), aa = px / 0.06 + 0.02;
  vec2 meio = vec2( circuloSorteio( gi + 17.3 ), circuloSorteio( gi + 41.1 ) ) * ( 1.0 - 2.0 * ( raio + 0.07 ) ) + raio + 0.07;
  float dPingo = length( gf - meio ) + 0.08 * ( circuloRuido( g * 4.0 ) - 0.5 );
  vec2 qc = ( gi + meio - vec2( 7.0, 3.0 ) ) * 0.06 - circuloCentro;
  float dc = length( qc );
  vec2 bc = circuloBeiras( qc );
  float foraDaFaixa = max( bc.x - dc, dc - bc.y );
  float chance = 0.5 * ( 1.0 - smoothstep( 0.0, circuloMedidas.z, foraDaFaixa ) ) * step( -0.04, foraDaFaixa );
  float pingo = ( 1.0 - smoothstep( raio - aa, raio + aa, dPingo ) ) * step( circuloSorteio( gi ), chance );
  pingo = mix( pingo, chance * 0.175, smoothstep( 0.012, 0.03, px ) ); // (um pingo cobre 17,5% da casa, na média)
  // a cor: o grão do pó do boneco (GRAO.forca, pintura/grao.js), manchas de uns 20 e 70 cm onde o pó ficou mais
  // grosso ou mais fino, e mais funda nos montinhos (onde tem mais pó)
  float miuda = mix( circuloRuido( p / 0.07 + vec2( 9.0, 2.0 ) ), 0.5, smoothstep( 0.01, 0.03, px ) );
  float nuvem = circuloRuido( p / 0.2 + vec2( 5.0, 1.0 ) ) + 0.5 * miuda - 0.75 + 0.8 * ( circuloRuido( p / 0.7 + vec2( 2.3, 8.1 ) ) - 0.5 );
  float escura = 1.0 - sqrt( dot( base, vec3( 0.2126, 0.7152, 0.0722 ) ) );
  float montinho = smoothstep( 0.55, 0.8, circuloRuido( p / 0.18 + vec2( 53.0, 37.0 ) ) ) * grosso;
  cor = base * ( ${m(1-r.forca/2)} + ${m(r.forca)} * grao ) * ( 1.0 + ( 0.2 + 0.2 * escura ) * nuvem ) * ( 1.0 - 0.1 * montinho );
  return max( cobre, pingo );
}
`,_=`
{
  vec3 circuloCor;
  float circuloA = circuloPo( diffuseColor.rgb, circuloCor );
  diffuseColor.rgb = circuloCor;
  diffuseColor.a *= circuloA;
}
`;function v({mundo:t,deslocamento:n,preparar:r=e=>e}){let i=n,a=p.pedacos,m=p.aneis,v=f.raio-p.largura/2-p.margem,y=f.raio+p.largura/2+p.margem,b=m+1,x=new Float32Array((a+1)*b*3),S=[];for(let e=0;e<=a;e++){let n=e/a*Math.PI*2,r=Math.sin(n),o=Math.cos(n);for(let n=0;n<=m;n++){let a=v+(y-v)*(n/m),s=f.x+r*a,c=f.z+o*a,l=(t?t.chao.altura(s,c):0)+p.acima;x.set([s+i[0],l+i[1],c+i[2]],3*(e*b+n))}if(e<a)for(let t=0;t<m;t++){let n=e*b+t,r=n+b;S.push(n,n+1,r,n+1,r+1,r)}}let C=new c;C.setAttribute(`position`,new u(x,3)),C.setAttribute(`normal`,new u(new Float32Array(x.length).map((e,t)=>+(t%3==1)),3)),C.setIndex(S),C.computeBoundingSphere();let w={circuloCentro:{value:new e(f.x+i[0],f.z+i[2])},circuloMedidas:{value:new d(f.raio,p.largura/2,p.pingos)}},T=new o({name:`circulo-da-figueira`,color:new s(p.cor),roughness:.95,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});T.onBeforeCompile=e=>{Object.assign(e.uniforms,w),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
`+h).replace(`#include <project_vertex>`,`#include <project_vertex>
vCirculoMundo = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
`+h+g).replace(`#include <alphamap_fragment>`,_+`#include <alphamap_fragment>`)},T.customProgramCacheKey=()=>`circulo-da-figueira`;let E=r(T),D=new l(C,E);return D.name=`circulo-da-figueira`,D.receiveShadow=!0,D.renderOrder=2,D.visible=!1,{malha:D,mostrar(e){D.visible=!!e},get visivel(){return D.visible}}}var y=Object.freeze({assenta:1.2,some:3}),b=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)};function x({desde:e,ate:t},n){if(n>=t)return 0;let r=e===-1/0?1:b((n-e)/(y.assenta*1e3)),i=e===-1/0?y.some*1e3:Math.min(y.some*1e3,(t-e)/4);return r*b((t-n)/Math.max(1,i))}function S({uniformes:e=n,deslocamento:r=a,mundo:i=null}={}){let o=[],s=r,c=e=>i?.foraDoTronco?.(e,.06)??[...e];function l(e,n,{velha:r=!1}={}){if(!e||!Array.isArray(e.ponto)||!Number.isFinite(e.ate)||o.some(t=>t.ate===e.ate&&t.ponto.every((t,n)=>Math.abs(t-e.ponto[n])<1e-6))||Number.isFinite(n)&&n>=e.ate)return!1;for(o.push({ponto:[...e.ponto],desenho:c(e.ponto),ate:e.ate,desde:r||!Number.isFinite(n)?-1/0:n}),o.sort((e,t)=>e.ate-t.ate);o.length>t.marcas;)o.shift();return!0}function u(t){if(!Number.isFinite(t))return;for(let e=o.length-1;e>=0;e--)t>=o[e].ate&&o.splice(e,1);let n=e.parqueMarcas.value,r=0;for(let e of o){let i=x(e,t);i<=0||r>=n.length||n[r++].set(e.desenho[0]+s[0],e.desenho[1]+s[1],e.desenho[2]+s[2],i)}e.parqueMarcasN.value=r}function d(){o.length=0,e.parqueMarcasN.value=0}return{por:l,atualizar:u,limpar:d,get lista(){return o.map(e=>({ponto:[...e.ponto],ate:e.ate,desde:e.desde}))}}}export{v as n,f as r,S as t};