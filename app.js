(() => {
'use strict';
const $=id=>document.getElementById(id), canvas=$('board'), W=60,H=40;
const presets={glider:[[1,0],[2,1],[0,2],[1,2],[2,2]],blinker:[[0,1],[1,1],[2,1]],block:[[0,0],[1,0],[0,1],[1,1]]};
let cells=new Uint8Array(W*H),generation=0,timer=null,cursor=null,render;
const sources=[
'attribute vec2 pos; varying mediump vec2 uv; void main(){gl_Position=vec4(pos,0.,1.);uv=vec2((pos.x+1.)*.5,(1.-pos.y)*.5);}',
'precision mediump float; varying mediump vec2 uv; uniform sampler2D state; uniform vec2 cells; uniform vec2 keyCell; void main(){vec2 p=uv*cells; vec2 ij=floor(p); vec2 f=fract(p); float alive=texture2D(state,(ij+.5)/cells).r; float ink=step(.074,min(min(f.x,f.y),min(1.-f.x,1.-f.y))); vec3 bg=mix(vec3(.086,.145,.22),vec3(.033,.065,.117),ink); vec3 on=mix(vec3(.21,.72,.53),vec3(.55,.96,.75),f.y); vec3 c=mix(bg,on,alive*ink); if(all(equal(ij,keyCell))&&ink<.5)c=vec3(1.,.72,.30); gl_FragColor=vec4(c,1.);}'
];
function setup(){
 const gl=canvas.getContext('webgl',{antialias:false}); if(!gl) throw Error('WebGL indisponível.');
 function compile(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,sources[0]));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,sources[1]));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(p,'pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.uniform1i(gl.getUniformLocation(p,'state'),0);gl.uniform2f(gl.getUniformLocation(p,'cells'),W,H);
 const key=gl.getUniformLocation(p,'keyCell'),pixels=new Uint8Array(W*H);
 return ()=>{
  const width=Math.max(1,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2))),height=Math.max(1,Math.round(width*H/W));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  gl.viewport(0,0,canvas.width,canvas.height);for(let i=0;i<cells.length;i++)pixels[i]=cells[i]*255;
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,W,H,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,pixels);
  gl.uniform2f(key,...(cursor||[-1,-1]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 };
}
function setup2d(){
 const ctx=canvas.getContext('2d');
 if(!ctx) throw Error('Canvas 2D indisponível.');
 return ()=>{
  const width=Math.max(1,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2))),height=Math.max(1,Math.round(width*H/W));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  const cw=width/W,ch=height/H,gap=Math.min(cw,ch)*.14;
  ctx.fillStyle='#162538';ctx.fillRect(0,0,width,height);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   ctx.fillStyle=cells[y*W+x]?'#71e7b5':'#0a1423';
   ctx.fillRect(x*cw+gap/2,y*ch+gap/2,cw-gap,ch-gap);
  }
  if(cursor){ctx.strokeStyle='#ffcb78';ctx.lineWidth=Math.max(1,gap);ctx.strokeRect(cursor[0]*cw+gap/2,cursor[1]*ch+gap/2,cw-gap,ch-gap);}
 };
}
function refresh(){render();$('counter').textContent='Geração '+generation+' · '+cells.reduce((a,b)=>a+b,0)+' células vivas';}
function step(){cells=Conway.next(cells,W,H,$('wrap').checked);generation++;refresh();}
function pause(){clearInterval(timer);timer=null;$('play').textContent='Iniciar';$('step').disabled=false;}
function start(){timer=setInterval(step,1000/Number($('speed').value));$('play').textContent='Pausar';$('step').disabled=true;}
function reset(){pause();generation=0;cells.fill(0);}
function load(){reset();for(const [x,y] of presets[$('pattern').value])cells[(20+y-1)*W+(30+x-1)]=1;refresh();}
function fail(){pause();$('error').hidden=false;$('error').textContent='Não foi possível abrir o tabuleiro em WebGL. Experimente outro navegador ou verifique se a aceleração de hardware está habilitada.';for(const b of document.querySelectorAll('fieldset button,fieldset input,fieldset select'))b.disabled=true;}
try{render=setup();}catch(e){
 try{render=setup2d(); $('error').hidden=false; $('error').style.color='#a3f3d3'; $('error').setAttribute('role','status'); $('error').textContent='Modo compatível: Canvas 2D.';}
 catch(f){console.error(e,f);fail();return;}
}
$('play').onclick=()=>timer===null?start():pause();$('step').onclick=step;
$('clear').onclick=()=>{reset();refresh();};$('random').onclick=()=>{reset();for(let i=0;i<cells.length;i++)cells[i]=Math.random()<.24?1:0;refresh();};
$('load').onclick=load;$('speed').oninput=()=>{$('speed-value').value=$('speed').value;if(timer!==null){pause();start();}};
canvas.addEventListener('click',e=>{const box=canvas.getBoundingClientRect();const x=Math.max(0,Math.min(W-1,Math.floor((e.clientX-box.left)*W/box.width)));const y=Math.max(0,Math.min(H-1,Math.floor((e.clientY-box.top)*H/box.height)));cells[y*W+x]^=1;refresh();});
canvas.addEventListener('keydown',e=>{const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!move&&e.code!=='Space')return;e.preventDefault();cursor=cursor||[W>>1,H>>1];if(move){cursor[0]=Math.max(0,Math.min(W-1,cursor[0]+move[0]));cursor[1]=Math.max(0,Math.min(H-1,cursor[1]+move[1]));}else cells[cursor[1]*W+cursor[0]]^=1;refresh();});
canvas.addEventListener('blur',()=>{cursor=null;refresh();});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();});window.addEventListener('resize',refresh);load();
})();
