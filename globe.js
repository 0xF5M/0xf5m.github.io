/* F5M Digital Cyber Earth — original stylized geographic geometry. Interactive rotating visualization with equivalent Canvas 2D fallback. */
(()=>{const canvas=document.querySelector('#globe'),shell=document.querySelector('#orbShell'),mode=document.querySelector('#renderMode');
let gl,program,raf=0,visible=true,ready=false,last=0,lastRender=0,yaw=0,pitch=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fallbackCanvas=document.querySelector('#earthFallback');
let ctx=null,locations=null;
const D=Math.PI/180, centerLon=35*D,centerLat=16*D;
const point=(lat,lon,r=1)=>{let a=lat*D,b=lon*D-centerLon,x=Math.cos(a)*Math.sin(b),y=Math.sin(a),z=Math.cos(a)*Math.cos(b);return [r*x,r*(Math.cos(centerLat)*y-Math.sin(centerLat)*z),r*(Math.sin(centerLat)*y+Math.cos(centerLat)*z)]};
const mesh=[],land=[],network=[],nodes=[],ring=[];
const add=(arr,a,b)=>arr.push(...a,...b);
for(let a=-80;a<=80;a+=10)for(let b=-180;b<180;b+=4)add(mesh,point(a,b),point(a,b+4));
for(let b=-180;b<180;b+=15)for(let a=-90;a<90;a+=4)add(mesh,point(a,b),point(Math.min(a+4,90),b));
// Broadly simplified continent silhouettes for a decorative, non-navigational globe.
const polys=[
[[-17,37],[-5,36],[12,37],[24,32],[34,31],[39,20],[44,12],[51,11],[43,0],[40,-12],[36,-24],[29,-34],[18,-35],[12,-24],[12,-8],[5,5],[-6,5],[-16,13],[-17,25]],
[[-10,36],[-9,43],[0,50],[9,55],[18,59],[22,70],[31,70],[45,64],[54,56],[39,49],[29,41],[22,38],[12,43],[6,43],[0,37]],
[[28,40],[41,36],[48,30],[57,22],[51,12],[43,13],[35,29],[29,31]],
[[33,50],[42,64],[60,72],[90,75],[130,73],[169,66],[178,51],[147,44],[133,34],[122,21],[108,12],[105,0],[98,7],[95,20],[88,23],[84,15],[77,8],[71,21],[66,26],[58,35],[42,42]],
[[-168,65],[-145,70],[-125,73],[-100,78],[-78,72],[-55,53],[-63,42],[-80,28],[-89,18],[-101,21],[-115,31],[-126,45],[-147,58]],
[[-82,12],[-70,14],[-54,5],[-35,-6],[-40,-19],[-54,-36],[-68,-55],[-76,-43],[-72,-19],[-80,-3]],
[[112,-12],[127,-14],[143,-11],[153,-23],[150,-37],[135,-39],[115,-34]],[[46,-12],[50,-17],[47,-26],[44,-24]],[[-53,60],[-20,68],[-25,82],[-47,82],[-61,72]]
];
function contains(x,y,p){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[c,d]=p[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}return inside}
for(let a=-75;a<=77;a+=1.85)for(let b=-180;b<180;b+=2.0/Math.max(.36,Math.cos(a*D)))if(polys.some(p=>contains(b,a,p)))land.push(...point(a,b,1.003));
const hubs=[[21.5,39.2],[25.2,55.3],[51.5,-.1],[48.8,2.3],[52.5,13.4],[1.3,103.8],[19.1,72.9],[-1.3,36.8],[35.7,139.7],[40.7,-74]];
for(const h of hubs)nodes.push(...point(...h,1.013));
const origin=point(...hubs[0]);for(const h of hubs.slice(1)){const end=point(...h);let prev;for(let i=0;i<=48;i++){let t=i/48,v=origin.map((a,k)=>a*(1-t)+end[k]*t),len=Math.hypot(...v),r=1+.17*Math.sin(t*Math.PI);v=v.map(a=>a*r/len);if(prev)add(network,prev,v);prev=v;}}
for(let i=0;i<360;i+=3){let p=a=>[1.15*Math.cos(a*D),.27*Math.sin(a*D),.8*Math.sin(a*D)];add(ring,p(i),p(i+3));}
const batches=[{v:mesh,c:[0,.56,.54,.37],size:1},{v:land,c:[.08,.86,.75,.87],size:1.8,points:true},{v:network,c:[.23,.98,.92,.83],size:1},{v:nodes,c:[.67,1,.97,1],size:4,points:true},{v:ring,c:[0,.70,.64,.46],size:1,orbit:true}];
// All paths are illustrative only. Each category is active simultaneously.
const patterns={
ddos:{c:[1,.239,.302,1],pairs:[[2,0],[9,0],[8,0]]},
phishing:{c:[1,.875,.302,1],pairs:[[9,2],[3,5]]},
malware:{c:[1,.537,.141,1],pairs:[[8,4],[4,7]]},
ai:{c:[.749,.431,1,1],pairs:[[1,8],[9,5]]},
ransomware:{c:[1,.365,.682,1],pairs:[[6,3],[7,2]]},
identity:{c:[.208,.898,1,1],pairs:[[1,9],[5,4]]},
supplyChain:{c:[.510,.929,.325,1],pairs:[[8,6],[2,5]]},
web:{c:[.376,.518,1,1],pairs:[[0,4],[6,9]]},
exfiltration:{c:[.961,.969,1,1],pairs:[[7,1],[3,8]]}
};
for(const [type,pattern] of Object.entries(patterns)){
 const lines=[],paths=[];for(const [a,b] of pattern.pairs){const from=point(...hubs[a]),to=point(...hubs[b]),path=[];for(let i=0;i<=48;i++){const t=i/48,v=from.map((n,k)=>n*(1-t)+to[k]*t),m=Math.hypot(...v),r=1+.16*Math.sin(Math.PI*t),q=v.map(n=>n*r/m);if(i)add(lines,path[i-1],q);path.push(q)}paths.push(path)}
 pattern.paths=paths;batches.push({v:lines,c:[...pattern.c.slice(0,3),.83],size:1.5});
 pattern.pulse={v:[],c:pattern.c,size:6,points:true,dynamic:true};batches.push(pattern.pulse);
}
function updatePulses(now){Object.values(patterns).forEach((p,k)=>{p.pulse.v=p.paths.flatMap((path,i)=>path[Math.floor(((reduced.matches?i*13+k*7:now*(.019+k*.001)+i*13+k*7)%path.length))]);});}
function label(s){mode.textContent=s}
function fallback(){ready=false;shell.classList.remove('webgl');canvas.hidden=true;label('2D');start()}
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const err=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(err||'shader')}return s}
function init(){try{
 gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});if(!gl){fallback();return}
 const vs=shader(gl.VERTEX_SHADER,'attribute vec3 p; uniform float pointSize; uniform float yaw; uniform float pitch; varying float z; void main(){float c=cos(yaw),s=sin(yaw);vec3 v=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);float t=cos(pitch),u=sin(pitch);v=vec3(v.x,t*v.y-u*v.z,u*v.y+t*v.z);z=v.z;gl_Position=vec4(v.xy*.83,0.0,1.0);gl_PointSize=pointSize;}');
 const fs=shader(gl.FRAGMENT_SHADER,'precision mediump float; varying float z; uniform vec4 color; uniform float orbit; uniform float points; void main(){if(orbit<0.5 && z<0.0)discard; if(points>0.5 && length(gl_PointCoord-vec2(0.5))>0.5)discard;float shade=orbit>0.5?0.7:0.35+0.65*max(z,0.0);gl_FragColor=vec4(color.rgb,color.a*shade);}');
 program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'link');gl.deleteShader(vs);gl.deleteShader(fs);
 gl.useProgram(program);
 locations={p:gl.getAttribLocation(program,'p')};for(const k of ['pointSize','yaw','pitch','color','orbit','points'])locations[k]=gl.getUniformLocation(program,k);
 for(const b of batches){b.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.v),gl.STATIC_DRAW)}
 gl.enableVertexAttribArray(locations.p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);ready=true;canvas.hidden=false;shell.classList.add('webgl');label('WEBGL');start()
 }catch(e){console.warn('F5M globe: WebGL unavailable');fallback()}}
function drawGL(){const size=Math.min(900,Math.round(canvas.clientWidth*Math.min(1.7,devicePixelRatio||1)));if(!size)return;
 if(canvas.width!==size||canvas.height!==size){canvas.width=size;canvas.height=size}
 gl.viewport(0,0,size,size);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(program);
 gl.uniform1f(locations.yaw,yaw);gl.uniform1f(locations.pitch,pitch);
 for(const b of batches){gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);if(b.dynamic)gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.v),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(locations.p,3,gl.FLOAT,false,0,0);gl.uniform4fv(locations.color,b.c);gl.uniform1f(locations.pointSize,Math.max(1,b.size*size/450));gl.uniform1f(locations.orbit,b.orbit?1:0);gl.uniform1f(locations.points,b.points?1:0);gl.drawArrays(b.points?gl.POINTS:gl.LINES,0,b.v.length/3)} }
function drawFallback(){if(!fallbackCanvas)return;ctx=ctx||fallbackCanvas.getContext('2d');if(!ctx)return;
 const size=Math.min(650,Math.max(200,Math.round(fallbackCanvas.clientWidth*(devicePixelRatio||1))));if(fallbackCanvas.width!==size||fallbackCanvas.height!==size){fallbackCanvas.width=fallbackCanvas.height=size}ctx.clearRect(0,0,size,size);
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),half=size/2,scale=size*.415;
 const rotate=(x,y,z)=>{const xx=cy*x+sy*z,zz=-sy*x+cy*z;return [half+xx*scale,half-(cp*y-sp*zz)*scale,sp*y+cp*zz]};
 for(const b of batches){const [r,g,blue,a]=b.c;ctx.strokeStyle=ctx.fillStyle='rgba('+[Math.round(r*255),Math.round(g*255),Math.round(blue*255),a].join(',')+')';ctx.lineWidth=Math.max(.6,size/560);ctx.beginPath();for(let i=0;i<b.v.length;i+=b.points?3:6){const p=rotate(b.v[i],b.v[i+1],b.v[i+2]);if(p[2]<0&&!b.orbit)continue;if(b.points){const radius=b.size*size/800;ctx.moveTo(p[0]+radius,p[1]);ctx.arc(p[0],p[1],radius,0,Math.PI*2)}else{const q=rotate(b.v[i+3],b.v[i+4],b.v[i+5]);if(q[2]<0&&!b.orbit)continue;ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])}}b.points?ctx.fill():ctx.stroke()} }
function frame(now){if(!visible||document.hidden)return;if(!last)last=now;const dt=Math.min(100,now-last);last=now;
 if(!reduced.matches&&document.querySelector('#intro').classList.contains('gone'))yaw=(yaw+dt*.00065)%(2*Math.PI);
 if(now-lastRender>=(ready?30:55)||reduced.matches){lastRender=now;updatePulses(now);ready?drawGL():drawFallback()}
 if(!reduced.matches)raf=requestAnimationFrame(frame)}
function start(){cancelAnimationFrame(raf);last=lastRender=0;if(visible&&!document.hidden)raf=requestAnimationFrame(frame)}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});canvas.addEventListener('webglcontextrestored',init);
if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;visible?start():cancelAnimationFrame(raf)},{threshold:.05}).observe(shell);
document.addEventListener('visibilitychange',()=>document.hidden?cancelAnimationFrame(raf):start());window.addEventListener('resize',start,{passive:true});reduced.addEventListener?.('change',start);
window.F5MGlobe={redraw:start,mode:()=>ready?'WEBGL':'2D',available:()=>ready};init()})();
