import{$ as e,B as t,H as n,K as r,Q as i,R as a,U as o,W as s,X as c,Y as l,Z as u,nt as d,q as f,rt as p}from"./index-C0_ZmjdY.js";var m=Object.freeze([`cabeca`,`peito`,`quadril`,`pe_E`,`pe_D`]);Object.freeze([[0,1.41,0],[0,1.13,0],[0,.8,0],[.1,.05,.035],[-.1,.05,.035]]),Object.freeze([[0,.466,.608],[0,.442,.33],[0,.446,0],[.1,.078,-.41],[-.1,.078,-.41]]),Object.freeze({longe:2.4,abaixo:.4,acima:2,corpo:2.2});var h=e=>e.flatMap(e=>e.map(e=>Math.round(e*1e3)/1e3+0)),g=Object.freeze({alcance:8,nuvem:.6,intervalo:1,mao:1.45,gravidade:9.8,voo:Object.freeze([.55,.055]),passos:24,alto:4}),_=(e,t,n)=>e?e.chao.altura(t,n):0;function v(e,t,n=null){let r=[e[0],e[1]+g.mao,e[2]],i=t[0],a=t[1],o=t[2],s=i-r[0],c=o-r[2],l=Math.hypot(s,c);if(l>g.alcance){let e=g.alcance/l;i=r[0]+s*e,o=r[2]+c*e,a=_(n,i,o),s=i-r[0],c=o-r[2],l=g.alcance}else{let e=_(n,i,o);a=Math.min(e+g.alto,Math.max(e,a))}let u=g.voo[0]+g.voo[1]*l,d=g.gravidade,f=[s/u,(a-r[1]+.5*d*u*u)/u,c/u];return{de:r,alvo:[i,a,o],v:f,tempo:u}}function y(e,t,n=[0,0,0]){return n[0]=e.de[0]+e.v[0]*t,n[1]=e.de[1]+e.v[1]*t-.5*g.gravidade*t*t,n[2]=e.de[2]+e.v[2]*t,n}function b(e,t){let n=g.passos,r=y(t,0),i=[0,0,0];for(let a=1;a<=n;a++){let o=t.tempo*(a-1)/n,s=t.tempo*a/n;y(t,s,i);let c=e?e.batida(r,i,0):1;if(i[1]<_(e,i[0],i[2])){let t=0,n=1;for(let a=0;a<12;a++){let a=(t+n)/2,o=r[0]+(i[0]-r[0])*a;r[1]+(i[1]-r[1])*a<_(e,o,r[2]+(i[2]-r[2])*a)?n=a:t=a}c=Math.min(c,n)}if(c<1||a===n){let e=c<1?c:1;return{ponto:[r[0]+(i[0]-r[0])*e,r[1]+(i[1]-r[1])*e,r[2]+(i[2]-r[2])*e],t:o+(s-o)*e,bateu:c<1}}r[0]=i[0],r[1]=i[1],r[2]=i[2]}return{ponto:t.alvo.slice(),t:t.tempo,bateu:!1}}var x=Object.freeze({raio:.11,maximo:8,branco:Object.freeze([.9,.89,.86]),giro:9,aspereza:.3,lados:32,mao:Object.freeze({lado:.25,baixo:.15,chega:.3,virada:60,vira:.8,fica:30,perto:.8})}),S=Object.freeze([[-.168,0],[-.168,.007],[-.166,.013],[-.162,.017],[-.157,.015],[-.153,.01],[-.147,.0065],[-.14,.0065],[-.133,.008],[-.126,.012],[-.115,.03],[-.1,.052],[-.08,.074],[-.055,.092],[-.025,.105],[.005,.11],[.035,.109],[.065,.1],[.09,.084],[.11,.06],[.124,.032],[.13,0]].map(Object.freeze));function C(){return new r(S.map(([e,t])=>new d(t,e)),x.lados)}var w=new p,T=[0,0,0];function E(e,t,n=new p,r=new p){let i=x.mao,a=Math.max(0,t),o=y(e,a,T);w.set(-e.v[2],0,e.v[0]),w.lengthSq()>1e-12&&w.normalize();let s=Math.max(0,1-a/i.chega),c=s*s;n.set(o[0]+w.x*i.lado*c,o[1]-i.baixo*c,o[2]+w.z*i.lado*c),r.set(e.v[0],e.v[1]-g.gravidade*a,e.v[2]),r.lengthSq()<1e-12&&r.set(0,1,0),r.normalize();let l=Math.max(0,1-a/i.vira),u=f.degToRad(i.fica+(i.virada-i.fica)*l*l);return u>0&&r.multiplyScalar(Math.cos(u)).addScaledVector(w,-Math.sin(u)).normalize(),{ponto:n,ponta:r}}function D({cena:t,mundo:n,nuvem:r,deslocamento:a,preparar:o=e=>e}){let d=a,f=o(new u({name:`balao-branco`,color:new s(.86,.85,.82),roughness:x.aspereza})),m=C(),h=[],_=[],y=new p,S=new p,w=new p,T=new p(0,1,0),D=new i,O=new p;function k(){let e=h.pop();return e||(e=new l(m,f),e.name=`balao`,e.castShadow=!0,t.add(e)),e.visible=!1,e}function A(e){let t=_.indexOf(e);t>=0&&_.splice(t,1),e.malha.visible=!1,h.push(e.malha)}function j({id:e=null,k:t=null,pes:r,alvo:i,h:a,ponto:o=null,tb:s=null,local:c=!1}){if(!c&&t!=null){let n=_.find(e=>e.local&&e.k===t);if(n)return n.id=e,n}_.length>=x.maximo&&A(_[0]);let l=v(r,i,n),u=o&&s!=null?{ponto:o,t:(s-a)/1e3}:b(n,l),d={id:e,k:t,voo:l,h:a,fim:a+u.t*1e3,ponto:u.ponto,malha:k(),local:c,giro:Math.random()*6};return _.push(d),d}function M(e,t=1/60,n=null){if(e!=null){n&&n.getWorldPosition(O);for(let i of[..._]){if(e>=i.fim){e-i.fim<1e3&&r.estouro({ponto:y.set(i.ponto[0]+d[0],i.ponto[1]+d[1],i.ponto[2]+d[2]),raio:g.nuvem,cor:x.branco}),A(i);continue}let a=(e-i.h)/1e3;E(i.voo,a,S,w),i.malha.position.set(S.x+d[0],S.y+d[1],S.z+d[2]),i.malha.quaternion.setFromUnitVectors(T,w),i.giro+=x.giro*t,i.malha.quaternion.multiply(D.setFromAxisAngle(T,i.giro)),i.malha.visible=a>=0&&(!n||i.malha.position.distanceToSquared(O)>=x.mao.perto**2)}}}function N(){for(let e of[..._])A(e)}let P=new l(new e(g.nuvem-.07,g.nuvem,48).rotateX(-Math.PI/2),new c({name:`mira-do-balao`,color:0xffffff,transparent:!0,opacity:.4,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));P.name=`mira-do-balao`,P.visible=!1,P.renderOrder=5,t.add(P);function F(e,t){if(!e||!t)return P.visible=!1,null;let r=b(n,v(e,t,n));return P.position.set(r.ponto[0]+d[0],r.ponto[1]+d[1]+.03,r.ponto[2]+d[2]),P.visible=!0,r.ponto}return{lancar:j,atualizar:M,limpar:N,mirar:F,get voando(){return _.length},get lista(){return _.map(e=>({id:e.id,k:e.k,h:e.h,fim:e.fim,ponto:e.ponto,local:e.local}))}}}var O=Object.freeze({x:t.x,z:t.z,raio:4});Object.freeze([0,.1,.2]);var k=Object.freeze({largura:.42,margem:.56,pedacos:160,aneis:6,acima:.025,cor:`#efb52c`,pingos:.22}),A=e=>e.toFixed(4),j=`
varying vec3 vCirculoMundo;
`,M=`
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
  cor = base * ( ${A(1-a.forca/2)} + ${A(a.forca)} * grao ) * ( 1.0 + ( 0.2 + 0.2 * escura ) * nuvem ) * ( 1.0 - 0.1 * montinho );
  return max( cobre, pingo );
}
`,N=`
{
  vec3 circuloCor;
  float circuloA = circuloPo( diffuseColor.rgb, circuloCor );
  diffuseColor.rgb = circuloCor;
  diffuseColor.a *= circuloA;
}
`;function P({mundo:e,deslocamento:t,preparar:r=e=>e}){let i=t,a=k.pedacos,c=k.aneis,f=O.raio-k.largura/2-k.margem,m=O.raio+k.largura/2+k.margem,h=c+1,g=new Float32Array((a+1)*h*3),_=[];for(let t=0;t<=a;t++){let n=t/a*Math.PI*2,r=Math.sin(n),o=Math.cos(n);for(let n=0;n<=c;n++){let a=f+(m-f)*(n/c),s=O.x+r*a,l=O.z+o*a,u=(e?e.chao.altura(s,l):0)+k.acima;g.set([s+i[0],u+i[1],l+i[2]],3*(t*h+n))}if(t<a)for(let e=0;e<c;e++){let n=t*h+e,r=n+h;_.push(n,n+1,r,n+1,r+1,r)}}let v=new o;v.setAttribute(`position`,new n(g,3)),v.setAttribute(`normal`,new n(new Float32Array(g.length).map((e,t)=>+(t%3==1)),3)),v.setIndex(_),v.computeBoundingSphere();let y={circuloCentro:{value:new d(O.x+i[0],O.z+i[2])},circuloMedidas:{value:new p(O.raio,k.largura/2,k.pingos)}},b=new u({name:`circulo-da-figueira`,color:new s(k.cor),roughness:.95,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});b.onBeforeCompile=e=>{Object.assign(e.uniforms,y),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
`+j).replace(`#include <project_vertex>`,`#include <project_vertex>
vCirculoMundo = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
`+j+M).replace(`#include <alphamap_fragment>`,N+`#include <alphamap_fragment>`)},b.customProgramCacheKey=()=>`circulo-da-figueira`;let x=r(b),S=new l(v,x);return S.name=`circulo-da-figueira`,S.receiveShadow=!0,S.renderOrder=2,S.visible=!1,{malha:S,mostrar(e){S.visible=!!e},get visivel(){return S.visible}}}export{m as a,g as i,x as n,h as o,D as r,P as t};