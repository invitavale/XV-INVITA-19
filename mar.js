"use strict";
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FR=`precision highp float;
uniform vec2 R;uniform float T,F,HF;uniform vec4 G[6];uniform sampler2D S;uniform vec2 SO,SS;
// luz refractada por la superficie: donde los rayos se juntan aparece la red de brillo
vec3 onda(vec2 p,float t,out float j){vec2 g=vec2(0.);float a=0.,b=0.,c=0.;
 p+=.35*vec2(sin(p.y*1.3+t*.4),cos(p.x*1.1-t*.33));
 for(int i=0;i<9;i++){float f=float(i),an=f*2.4+.7*sin(f*1.7),k=1.6+f*.62;vec2 d=vec2(cos(an),sin(an))*k;
  float ph=dot(p,d)+t*(.55+.13*f)+f*1.9,am=.30/(k*k)*(1.+.25*sin(f));
  g+=am*d*cos(ph);float s=-am*sin(ph)*1.;a+=s*d.x*d.x;b+=s*d.x*d.y;c+=s*d.y*d.y;}
 j=(1.+a)*(1.+c)-b*b;return vec3(g,a+c);}
float capa(vec2 p){vec2 f=fract(p)-.5;return dot(f,f);}
float red(vec2 p,float t){
 p+=vec2(sin(p.y*1.7+t*.9)+.6*sin(p.y*3.1-t*1.2+p.x),cos(p.x*1.5-t*.8)+.6*cos(p.x*2.9+t*1.1-p.y))*.17;
 mat2 A=mat2(.81,.59,-.59,.81),B=mat2(-.37,.93,-.93,-.37);
 float a=capa(p+vec2(t*.10,t*.07)),b=capa(A*p*1.13+vec2(-t*.09,t*.11)+.31),c=capa(B*p*.93+vec2(t*.05,-t*.12)+.67);
 return sqrt(min(a,min(b,c)))*1.9;}
float brillo(vec2 p,float t){float d=red(p,t);return pow(clamp(d,0.,1.2),5.5)*2.3+pow(clamp(d,0.,1.),2.)*.16;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float u=R.x/430.;vec2 q=px/u;float H=R.y/u;
 vec2 an=vec2(0.);float re=0.;
 for(int i=0;i<6;i++){float e=T-G[i].z;if(e<0.||e>4.)continue;vec2 v=q-G[i].xy;float r=length(v)+.01,fr=r-e*95.;
  float w=exp(-fr*fr/420.)*exp(-e*1.1)*G[i].w;an+=v/r*w*sin(fr*.21);re+=w*cos(fr*.21);}
 vec2 p=q/74.;p.y*=1.25;p+=an*.32;float j;vec3 o=onda(p,T,j);float j2;onda(p*.55+7.,T*.7,j2);
 float y=q.y/H;
 // cerca de la superficie se ve de lado (mas apretada); al bajar se abre
 float per=mix(1.55,1.,smoothstep(0.,.42,y));vec2 w=vec2(q.x-215.,q.y*per)/96.;w+=o.xy*.42+an*.20;
 float ma=.42+.58*smoothstep(-.9,.9,sin(q.x*.012+T*.23)+sin(q.y*.011-T*.19+1.));
 // el rojo y el azul se separan un poquito, como en la luz de verdad
 vec3 ca3=vec3(brillo(w+.014,T*.75),brillo(w,T*.75),brillo(w-.014,T*.75));
 ca3+=.38*vec3(brillo(w*1.75+4.2,T*.95));vec2 tx=F>.5?(q-vec2(215.,425.))/vec2(215.,225.):(q-vec2(215.,215.))/vec2(230.,120.);ca3*=ma*mix(1.,.40,y)*mix(F>.5?.38:.22,F>.5?1.:.72,smoothstep(.35,1.25,length(tx)));ca3=1.25*(1.-exp(-ca3*.95));float ca=ca3.g;
 vec3 col=mix(vec3(.10,.50,.68),vec3(.035,.30,.52),smoothstep(0.,.45,y));col=mix(col,vec3(.035,.13,.27),smoothstep(.40,1.,y));
 col*=1.+.30*o.x+.16*o.z;
 col+=ca3*vec3(.50,.80,.88)*.80;
 // rayos que entran desde arriba
 float rx=q.x+q.y*.30;float ra=sin(rx*.021+T*.17)+sin(rx*.037-T*.23+2.)+.7*sin(rx*.071+T*.31);
 col+=vec3(.35,.70,.82)*smoothstep(.5,2.6,ra)*.42*exp(-y*2.6);
 // chispas de sol
 col+=vec3(1.)*pow(clamp(ca-.9,0.,1.),2.)*1.2;
 col+=vec3(.8,.95,1.)*clamp(re,0.,1.)*.30;
 float bo=30.+7.*sin(q.x*.021+T*.9)+4.*sin(q.x*.047-T*1.3)+2.*sin(q.x*.093+T*1.9);
 float dy=q.y-bo;
 if(F>.5){vec2 z=q+(o.xy*26.+an*10.)*smoothstep(0.,40.,dy);vec2 uv=(vec2(z.x,z.y)+SO)/SS;
  vec3 f=texture2D(S,clamp(uv,0.,1.)).rgb;f=mix(f*vec3(.75,1.05,1.12),vec3(.06,.40,.60),.26)+ca3*vec3(.50,.80,.88)*.42;
  col=mix(f,col,smoothstep(20.,HF-SO.y-12.,q.y));}
 float al=F>.5?smoothstep(-.8,.8,dy):1.;
 if(F<.5){col=col*vec3(.62,.70,.78);dy=99.;}
 float es=exp(-dy*dy/5.)+.35*exp(-(dy-9.-3.*sin(q.x*.06+T))*(dy-9.-3.*sin(q.x*.06+T))/9.);
 col=mix(col,vec3(1.),clamp(es,0.,1.)*.88);
 
 gl_FragColor=vec4(col*al,al);}`;
function agua(cv,conFoto){const gl=cv.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:quieto});
 if(!gl){cv.style.background='linear-gradient(#2a8cc0,#0c447c)';return}
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FR));gl.linkProgram(P);gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(P,n),G=new Float32Array(24).fill(-99);let k=0,ver=false,W=0,tick=0;const t0=performance.now()-9000,ahora=()=>(performance.now()-t0)/1000;
 const talla=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);W=r.width;cv.width=r.width*d;cv.height=r.height*d;gl.viewport(0,0,cv.width,cv.height);
  if(conFoto){const f=$('#foto'),e=Math.max(W/f.naturalWidth,860/f.naturalHeight),u=430/W;gl.uniform2f(U('SS'),f.naturalWidth*e*u,f.naturalHeight*e*u);gl.uniform2f(U('SO'),(f.naturalWidth*e-W)*.52*u,690*u);gl.uniform1f(U('HF'),860*u)}
  gl.uniform2f(U('R'),cv.width,cv.height)};
 if(conFoto){gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,$('#foto'));for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
 gl.uniform1f(U('F'),conFoto?1:0);
 const gota=(x,y,f)=>{G.set([x,y,ahora(),f],k*4);k=(k+1)%6};
 const pinta=()=>{gl.uniform1f(U('T'),ahora());gl.uniform4fv(U('G'),G);gl.drawArrays(gl.TRIANGLES,0,3)};
 const bucle=()=>{if(!ver)return;if(tick++%2==0&&!document.documentElement.classList.contains('intro-activa'))pinta();requestAnimationFrame(bucle)};
 talla();addEventListener('resize',()=>{if(cv.getBoundingClientRect().width!==W){talla();pinta()}});
 cv.parentNode.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),u=430/r.width,y=e.clientY-r.top;if(y>30&&y<r.height)gota((e.clientX-r.left)*u,y*u,1)});
 let ult=0;cv.addEventListener('pointermove',e=>{if(performance.now()-ult<170)return;ult=performance.now();const r=cv.getBoundingClientRect(),u=430/r.width;gota((e.clientX-r.left)*u,(e.clientY-r.top)*u,.45)});
 if(quieto){pinta();return}
 setInterval(()=>{if(ver)conFoto&&gota(40+Math.random()*350,230+Math.random()*480,.5)},2300);
 new IntersectionObserver(e=>{const a=ver;ver=e[0].isIntersecting;if(ver&&!a)bucle()}).observe(cv);pinta()}
const listo=()=>{agua($('#agua1'),true);agua($('#agua2'),false)};$('#foto').decode().then(listo,listo);
const fin=new Date(document.body.dataset.ivFecha);const cu=()=>{let x=Math.max(0,fin-Date.now())/1e3|0;const z=n=>String(n).padStart(2,'0');$('#d').textContent=x/86400|0;$('#h').textContent=z(x/3600%24|0);$('#m').textContent=z(x/60%60|0);$('#s').textContent=z(x%60)};cu();setInterval(cu,1000);
let f=0,tm;const I=$$('#fo img'),D=$$('#pt i'),va=n=>{f=(n+3)%3;I.forEach((e,i)=>e.classList.toggle('on',i==f));D.forEach((e,i)=>e.classList.toggle('on',i==f));clearTimeout(tm);tm=setTimeout(()=>va(f+1),3000)};va(0);let x0;$('#fo').addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});$('#fo').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>35)va(f+(d<0?1:-1))});
$$('[data-v]').forEach(b=>b.onclick=()=>$('#'+b.dataset.v).showModal());$$('dialog').forEach(d=>d.onclick=()=>d.close());

const L=$$('.look'),E=$$('.pe');let li=0,lt;const mira=n=>{li=n;L.forEach((e,i)=>e.classList.toggle('on',i==n));E.forEach((e,i)=>{e.classList.toggle('on',i==n);e.setAttribute('aria-pressed',i==n)})};E.forEach((b,i)=>b.onclick=()=>{clearInterval(lt);mira(i)});
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();if(!quieto)lt=setInterval(()=>mira((li+1)%L.length),2600)}},{threshold:.5}).observe($('#looks'));
// el QR sube dentro de una burbuja; al llegar, la burbuja revienta y queda la tarjeta
const esc=$('#esc');let ocupada=false;
function sopla(){if(ocupada||quieto){esc.classList.remove('espera');return}ocupada=true;esc.classList.remove('espera');
 const n=$('.nido'),t=$('.tar'),b=$('.burb'),a=$('.anillo'),S=2700,rnd=(x,y)=>x+Math.random()*(y-x);
 for(let i=0;i<16;i++){const g=document.createElement('span'),d=rnd(6,24);g.className='go';g.style.cssText=`width:${d}px;height:${d}px`;esc.append(g);const x=rnd(-160,160);
  g.animate([{transform:`translate(${x}px,330px)`,opacity:0},{transform:`translate(${x+rnd(-20,20)}px,120px)`,opacity:.9,offset:.35},{transform:`translate(${x+rnd(-30,30)}px,-330px)`,opacity:0}],{duration:rnd(2300,4200),delay:rnd(0,1200),easing:'ease-out',fill:'both'}).onfinish=()=>g.remove()}
 n.animate([{transform:'translate(-26px,460px) scale(.35)'},{transform:'translate(24px,210px) scale(.62)',offset:.38},{transform:'translate(-13px,60px) scale(.86)',offset:.68},{transform:'translate(0,0) scale(1)'}],{duration:S,easing:'cubic-bezier(.3,.3,.3,1)',fill:'both'});
 t.animate([{transform:'rotate(-16deg) scale(.66)',filter:'blur(1.5px)'},{transform:'rotate(11deg) scale(.68)',filter:'blur(1px)',offset:.5},{transform:'rotate(-5deg) scale(.7)',filter:'blur(.6px)'}],{duration:S+500,easing:'ease-in-out',fill:'both'});
 b.animate([{opacity:1,transform:'scale(1,1)'},{opacity:1,transform:'scale(1.04,.96)',offset:.25},{opacity:1,transform:'scale(.97,1.03)',offset:.5},{opacity:1,transform:'scale(1.03,.97)',offset:.75},{opacity:1,transform:'scale(1,1)'}],{duration:S+500,fill:'both'}).onfinish=()=>{
  b.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.16)'}],{duration:170,easing:'ease-out',fill:'both'});
  a.animate([{opacity:.9,transform:'scale(1)'},{opacity:0,transform:'scale(1.5)'}],{duration:650,easing:'ease-out'});
  for(let i=0;i<26;i++){const g=document.createElement('span'),d=rnd(4,13),w=i/26*6.283+rnd(-.1,.1),R=rnd(185,265);g.className='go';g.style.cssText=`width:${d}px;height:${d}px;margin:${-d/2}px`;esc.append(g);
   g.animate([{transform:`translate(${Math.cos(w)*146}px,${Math.sin(w)*146}px)`,opacity:1},{transform:`translate(${Math.cos(w)*R}px,${Math.sin(w)*R+34}px) scale(.3)`,opacity:0}],{duration:rnd(550,950),easing:'cubic-bezier(.1,.7,.4,1)',fill:'both'}).onfinish=()=>g.remove()}
  t.animate([{transform:'rotate(-5deg) scale(.7)',filter:'blur(.6px)'},{transform:'rotate(2deg) scale(1.07)',filter:'none',offset:.5},{transform:'none',filter:'none'}],{duration:650,easing:'ease-out',fill:'both'}).onfinish=()=>ocupada=false}}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();$('.sob').classList.add('ya')}},{threshold:.9}).observe($('.sob'));
if(!quieto)esc.classList.add('espera');
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();sopla()}},{threshold:.55}).observe(esc);esc.onclick=sopla;
// enlaces y código QR: salen de los datos de <body>
$('#mapa').href=document.body.dataset.mapa;$('#subir').href=document.body.dataset.fotos;
{const c=$('#qrc'),x=c.getContext('2d'),q=qrcode(0,'M');q.addData(document.body.dataset.fotos);q.make();const n=q.getModuleCount(),k=12;c.width=c.height=n*k;x.fillStyle='#0b2c4f';for(let y=0;y<n;y++)for(let z=0;z<n;z++)if(q.isDark(y,z))x.fillRect(z*k,y*k,k,k)}
// música
{const a=$('#bgMusic'),b=$('#musica'),ve=()=>{b.classList.toggle('muda',a.paused);b.setAttribute('aria-label',a.paused?'Reproducir música':'Pausar música')};a.addEventListener('play',ve);a.addEventListener('pause',ve);b.onclick=()=>a.paused?a.play().catch(()=>{}):a.pause()}
// nombres muy largos: letra más pequeña en la entrada
document.addEventListener('invitavale:listo',e=>{const p=$('.pase');if(p&&e.detail)p.classList.toggle('nombre-largo',e.detail.nombre.length>24)});

function initializeIntro() {
    const intro = document.getElementById('introVideo');
    const video = document.getElementById('introClip');
    const saltar = document.getElementById('introSaltar');
    if (!intro || !video) { document.documentElement.classList.remove('intro-activa');  return; }

    let empezado = false;
    let saliendo = false;
    let vigilante = null;
    const SEGUNDOS_ANTES_DEL_FINAL = 1.5; // la luz empieza un poco antes de que acabe el video

    function iniciar() {
        if (empezado) return;
        empezado = true;

        // 1) Música: se llama dentro del mismo toque (requisito de iPhone/Android)
        startBackgroundMusic();

        // 2) Video
        intro.classList.add('reproduciendo');
        let promesa;
        try { promesa = video.play(); } catch (e) { salir(); return; }
        if (promesa && promesa.catch) promesa.catch(() => salir());

        // Si el video no arranca (internet muy lento), entramos igual
        vigilante = setTimeout(() => { if (video.currentTime < 0.3) salir(); }, 7000);
    }

    function salir() {
        if (saliendo) return;
        saliendo = true;
        clearTimeout(vigilante);

        intro.classList.add('saliendo');            // luz + acercamiento del video
        lanzarBurbujasIntro(intro.querySelector('.intro-burbujas'));

        setTimeout(() => {
            window.scrollTo(0, 0);
            document.documentElement.classList.remove('intro-activa');
            intro.classList.add('revelando');       // el destello se disuelve
            
        }, 1700);
        setTimeout(() => { intro.remove(); }, 3400);
    }

    intro.addEventListener('click', iniciar);
    intro.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); iniciar(); }
    });
    saltar.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!empezado) iniciar();
        salir();
    });

    video.addEventListener('timeupdate', () => {
        if (empezado && video.duration && video.duration - video.currentTime <= SEGUNDOS_ANTES_DEL_FINAL) salir();
    });
    video.addEventListener('ended', salir);
    video.addEventListener('error', () => { if (empezado) salir(); });
}

// Ráfaga de burbujas durante la transición
function lanzarBurbujasIntro(capa) {
    if (!capa || !capa.animate) return;
    const total = window.innerWidth < 600 ? 45 : 70;
    const alto = window.innerHeight;
    for (let i = 0; i < total; i++) {
        const b = document.createElement('span');
        const r = Math.random();
        const tam = r < 0.5 ? 6 + Math.random() * 10 : r < 0.85 ? 16 + Math.random() * 14 : 30 + Math.random() * 26;
        b.className = 'burbuja';
        b.style.width = b.style.height = tam + 'px';
        b.style.left = (Math.random() * 100) + '%';
        b.style.bottom = (-tam - Math.random() * 60) + 'px';
        capa.appendChild(b);
        const lado = (Math.random() - 0.5) * 80;
        b.animate([
            { transform: 'translate(0,0) scale(.6)', opacity: 0 },
            { transform: `translate(${lado * 0.5}px, ${-alto * 0.35}px) scale(.85)`, opacity: .95, offset: .25 },
            { transform: `translate(${lado}px, ${-alto * 1.15}px) scale(1)`, opacity: 0 }
        ], { duration: 1600 + Math.random() * 1400, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'both' });
    }
}

function startBackgroundMusic() {
    const audio = document.getElementById('bgMusic');
    const panel = document.getElementById('musica');
    if (panel) panel.hidden = false;
    if (!audio) return;

    // La canción empieza desde el segundo 0, junto con el video
    try { audio.currentTime = 0; } catch (e) {}
    const pr = audio.play();

    // Red de seguridad: si el navegador no la dejó arrancar con el toque,
    // el siguiente toque en cualquier parte la arranca.
    if (pr && pr.catch) {
        pr.catch(() => {
            const reintento = () => {
                audio.play().then(() => {
                    ['click', 'touchend'].forEach(ev => document.removeEventListener(ev, reintento, true));
                }).catch(() => {});
            };
            ['click', 'touchend'].forEach(ev => document.addEventListener(ev, reintento, true));
        });
    }
}

initializeIntro();
