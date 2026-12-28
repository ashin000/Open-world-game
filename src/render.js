import {TAU,RADIUS,dist,regions,clamp} from './world.js';
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{let l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const shade=(c,n)=>c.map(v=>Math.min(1,v*(.62+.38*Math.max(0,dot(n,norm([-.55,1,.42]))))));
export class Mesh{
 constructor(){this.data=[]}
 tri(a,b,c,color){let n=norm(cross(sub(b,a),sub(c,a))),rgb=shade(typeof color==='string'?hex(color):color,n);for(const p of [a,b,c])this.data.push(...p,...rgb)}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
 box(x,y,z,w,h,d,col,yaw=0){let a=[];for(let k=0;k<8;k++){let dx=(k&1?.5:-.5)*w,dz=(k&2?.5:-.5)*d;a.push([x+dx*Math.cos(yaw)+dz*Math.sin(yaw),y+(k&4?h:0),z-dx*Math.sin(yaw)+dz*Math.cos(yaw)])}
 for(let f of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])this.quad(...f.slice().reverse().map(i=>a[i]),col)
 }
 disk(x,y,z,r,col,segments=80){for(let i=0;i<segments;i++){let a=i/segments*TAU,b=(i+1)/segments*TAU;this.tri([x,y,z],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+r*Math.cos(a),y,z+r*Math.sin(a)],col)}}
 ring(x,y,z,r,w,col,segments=100){for(let i=0;i<segments;i++){let a=i/segments*TAU,b=(i+1)/segments*TAU;const p=(t,s)=>[x+Math.cos(t)*s,y,z+Math.sin(t)*s];this.quad(p(a,r),p(b,r),p(b,r-w),p(a,r-w),col)}}
 cone(x,y,z,r1,r2,h,col,n=10){for(let i=0;i<n;i++){let a=i/n*TAU,b=(i+1)/n*TAU;let p=(t,r,Y)=>[x+Math.cos(t)*r,Y,z+Math.sin(t)*r];this.quad(p(a,r1,y),p(a,r2,y+h),p(b,r2,y+h),p(b,r1,y),col);if(r2>0)this.tri([x,y+h,z],p(b,r2,y+h),p(a,r2,y+h),col)}}
 array(){return new Float32Array(this.data)}
}
function projection(fov,aspect,near,far){let f=1/Math.tan(fov/2),n=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*n,-1,0,0,2*far*near*n,0])}
function look(eye,target){let z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function mult(a,b){let c=new Float32Array(16);for(let k=0;k<4;k++)for(let i=0;i<4;i++)for(let j=0;j<4;j++)c[k*4+i]+=a[j*4+i]*b[k*4+j];return c}
const VS='attribute vec3 position;attribute vec3 color;uniform mat4 matrix;uniform vec3 eye;varying vec3 vColor;varying float fog;void main(){gl_Position=matrix*vec4(position,1.0);vColor=color;fog=smoothstep(76.0,310.0,distance(eye,position));}';
const FS='precision mediump float;varying vec3 vColor;varying float fog;void main(){gl_FragColor=vec4(mix(vColor,vec3(.58,.76,.79),fog),1.0);}';
function shader(gl,type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function scenery(world){let m=new Mesh();
 m.disk(0,-.8,0,650,'#387e98',120);m.disk(0,-.03,0,RADIUS,'#dbc18b');m.disk(0,0,0,RADIUS-12,'#719263');
 for(let i=0;i<3;i++)m.ring(0,-.015-i*.006,0,RADIUS+1+i*3,1,'#87b6b7');
 // Ground patches, winding regional roads and paths.
 for(let i=0;i<regions.length;i++){let q=regions[i];m.disk(q.x,.012,q.z,28,i===4?'#c5b38a':'#879875',32);if(i!==2){let a=Math.atan2(q.x,q.z),l=Math.hypot(q.x,q.z);m.box(q.x/2,.025,q.z/2,5,.018,l,'#b2a68a',a)}}
 for(let i=-2;i<=2;i++){m.box(i*24,.035,0,4,.02,66,'#777e70');m.box(0,.04,i*24,66,.02,4,'#777e70')}
 for(let b of world.scenery){
 if(b.kind==='tree'){m.cone(b.x,0,b.z,.43,.29,b.h*.66,'#82654c',7);m.cone(b.x,b.h*.46,b.z,2.7,.25,b.h*.65,'#406b51',8);m.cone(b.x,b.h*.66,b.z,2.15,.05,b.h*.53,'#557e56',8)}
 else if(b.kind==='wind'){for(let i=0;i<3;i++){let a=i*TAU/3;let x=b.x,y=b.y;let p=(r,k)=>[x+Math.sin(a)*r+Math.cos(a)*k,y+Math.cos(a)*r-Math.sin(a)*k,b.z+1.8];m.quad(p(.6,-.35),p(.6,.35),p(9,.65),p(10,-.18),'#dae5dd')}}
 else m.box(b.x,b.y,b.z,b.w,b.h,b.d,b.color);
 }
 return m.array();
}
function soldier(m,p,color,walking=false,clock=0){let y=p.y||0,a=p.yaw||0,s=Math.sin(a),c=Math.cos(a),at=(x,z)=>[p.x+x*c+z*s,p.z-x*s+z*c];const b=(x,z,dy,w,h,d,col)=>{let [X,Z]=at(x,z);m.box(X,y+dy,Z,w,h,d,col,a)};
 m.disk(p.x,.06,p.z,.72,'#4d6551',12);
 let stride=walking?Math.sin(clock*12)*.15:0;
 b(-.23,stride,.02,.34,.79,.39,'#34434b');b(.23,-stride,.02,.34,.79,.39,'#34434b');
 b(-.23,stride-.09,0,.39,.19,.66,'#222f35');b(.23,-stride-.09,0,.39,.19,.66,'#222f35');
 b(0,0,.78,.86,.85,.53,color);b(0,-.30,.88,.62,.65,.31,'#3d4544');b(0,.035,1.61,.52,.50,.47,'#bc9071');
 b(0,.02,1.93,.59,.22,.54,'#2b3d40');b(-.55,.12,.91,.23,.62,.29,color);b(.55,.19,1.02,.24,.52,.31,color);
 b(.48,.58,1.25,.16,.17,1.03,'#25353d');b(.48,.84,1.24,.09,.10,.6,'#182a32');b(.48,.57,1.11,.12,.19,.13,'#2c3a40');
}
export class Renderer {
 constructor(canvas){this.canvas=canvas;let gl=this.gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});if(!gl){this.software=true;this.ctx=canvas.getContext('2d');if(!this.ctx)throw Error('Canvas rendering is unavailable.');this.quality='medium';this.world=null;return}
 let p=this.program=gl.createProgram();gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,VS));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 this.pos=gl.getAttribLocation(p,'position');this.col=gl.getAttribLocation(p,'color');this.matrix=gl.getUniformLocation(p,'matrix');this.eye=gl.getUniformLocation(p,'eye');gl.enable(gl.DEPTH_TEST);gl.enableVertexAttribArray(this.pos);gl.enableVertexAttribArray(this.col);this.static=gl.createBuffer();this.dynamic=gl.createBuffer();this.quality='high';this.world=null}
 resize(){let scale=this.software?Math.min(1,this.quality==='low'?.65:.9):this.quality==='low'?.66:this.quality==='medium'?.9:Math.min(1.5,devicePixelRatio||1);let w=Math.max(1,Math.floor(this.canvas.clientWidth*scale)),h=Math.max(1,Math.floor(this.canvas.clientHeight*scale));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}}
 load(world){this.world=world;let gl=this.gl,data=scenery(world);if(this.software){this.staticData=data;return}gl.bindBuffer(gl.ARRAY_BUFFER,this.static);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);this.count=data.length/6}
 draw(buffer,count){let g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,buffer);g.vertexAttribPointer(this.pos,3,g.FLOAT,false,24,0);g.vertexAttribPointer(this.col,3,g.FLOAT,false,24,12);g.drawArrays(g.TRIANGLES,0,count)}
 render(m,menu=false,walking=false){if(m.world!==this.world)this.load(m.world);this.resize();let g=this.gl,p=m.player,angle=menu?Math.PI*.65+performance.now()/17000:p.yaw;
 let eye=menu?[Math.cos(angle)*78,40,Math.sin(angle)*78]:[p.x-Math.sin(angle)*7.1-Math.cos(angle)*.85,p.y+2.9,p.z-Math.cos(angle)*7.1+Math.sin(angle)*.85];
 let aim=menu?[0,2,0]:[p.x+Math.sin(angle)*80,p.y+1.35+Math.tan(p.pitch)*80,p.z+Math.cos(angle)*80];
 // Pull camera into narrow geometry without placing it through walls.
 if(!menu){for(let t=0;t<4;t++){if(m.world.boxes.some(b=>Math.abs(eye[0]-b.x)<b.w/2+.3&&Math.abs(eye[2]-b.z)<b.d/2+.3&&eye[1]<b.y+b.h)){eye[0]=(eye[0]+p.x)/2;eye[2]=(eye[2]+p.z)/2}else break}}
 let matrix=mult(projection(Math.PI/3.2,this.canvas.width/this.canvas.height,.12,750),look(eye,aim));if(!this.software){g.viewport(0,0,this.canvas.width,this.canvas.height);g.clearColor(.58,.76,.79,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(this.matrix,false,matrix);g.uniform3fv(this.eye,new Float32Array(eye));this.draw(this.static,this.count)}
 let mesh=new Mesh();
 for(let l of m.world.loot){if(l.taken||(!menu&&dist(l,p)>70))continue;let co={ammo:'#e4ab4a',armor:'#66cce7',medkit:'#e98979',weapon:'#69df9a'}[l.type],y=.22+Math.sin(performance.now()/600+l.x)*.12;mesh.box(l.x,y,l.z,.85,.36,.7,co,performance.now()/1800);mesh.ring(l.x,.065,l.z,1.05,.13,co,15)}
 if(m.mode==='royale'){mesh.ring(m.zone.x,.09,m.zone.z,m.zone.r,.65,'#68d9ec',150);mesh.ring(m.zone.x,.08,m.zone.z,m.zone.r+1.2,.2,'#c2f5f2',150)}
 for(let b of m.bots)if(b.alive&&dist(b,p)<125)soldier(mesh,b,'#c1755f',true,m.time+b.id);
 if(!menu)soldier(mesh,p,'#4c8180',walking,m.time);
 for(let fx of m.fx){if(fx.type==='shot'&&!menu){let x=p.x+Math.sin(p.yaw)*1.35+Math.cos(p.yaw)*.48,z=p.z+Math.cos(p.yaw)*1.35-Math.sin(p.yaw)*.48;mesh.cone(x,p.y+1.23,z,.17,.02,.38,'#ffdd70',6)}if(fx.type==='hit'){mesh.cone(fx.x,1.4,fx.z,.27,.01,.46,'#f1df99',6)}}
 let data=mesh.array();if(this.software){this.paint(matrix,eye,data);return}g.bindBuffer(g.ARRAY_BUFFER,this.dynamic);g.bufferData(g.ARRAY_BUFFER,data,g.DYNAMIC_DRAW);this.draw(this.dynamic,data.length/6)
 }
 paint(matrix,eye,dynamic){
 let ctx=this.ctx,w=this.canvas.width,h=this.canvas.height;
 ctx.fillStyle='#94c2c9';ctx.fillRect(0,0,w,h);
 let faces=[];
 function vertex(data,i){let x=data[i],y=data[i+1],z=data[i+2];return [matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12],matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13],matrix[3]*x+matrix[7]*y+matrix[11]*z+matrix[15]]}
 function clip(points){let output=[];for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length],ina=a[2]>.14,inb=b[2]>.14;if(ina)output.push(a);if(ina!==inb){let t=(.14-a[2])/(b[2]-a[2]);output.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.14])}}return output}
 for(let data of [this.staticData,dynamic])for(let i=0;i<data.length;i+=18){
 let a=vertex(data,i),b=vertex(data,i+6),c=vertex(data,i+12);
 if(a[2]<.14&&b[2]<.14&&c[2]<.14)continue;
 if(a[0]<-a[2]&&b[0]<-b[2]&&c[0]<-c[2]&&a[2]>0&&b[2]>0&&c[2]>0)continue;
 if(a[0]>a[2]&&b[0]>b[2]&&c[0]>c[2]&&a[2]>0&&b[2]>0&&c[2]>0)continue;
 let poly=clip([a,b,c]);if(poly.length<3)continue;
 let coords=poly.map(v=>[(v[0]/v[2]+1)*w/2,(1-v[1]/v[2])*h/2]);
 if(coords.every(v=>v[0]<0)||coords.every(v=>v[0]>w)||coords.every(v=>v[1]<0)||coords.every(v=>v[1]>h))continue;
 let depth=(a[2]+b[2]+c[2])/3;
 let fog=clamp((Math.hypot(data[i]-eye[0],data[i+1]-eye[1],data[i+2]-eye[2])-76)/234,0,1);
 // Keep large ground surfaces under objects despite painter sorting.
 let ground=Math.max(data[i+1],data[i+7],data[i+13])<.11;
 if(ground)depth=1000+(-Math.max(data[i+1],data[i+7],data[i+13]))*50+depth*.0001;
 const color=[.58,.76,.79].map((v,k)=>Math.round(255*(data[i+3+k]*(1-fog)+v*fog)));
 faces.push({coords,depth,fill:'rgb('+color.join(',')+')'})
 }
 faces.sort((a,b)=>b.depth-a.depth);
 for(let f of faces){ctx.fillStyle=f.fill;ctx.strokeStyle=f.fill;ctx.lineWidth=.65;ctx.beginPath();for(let i=0;i<f.coords.length;i++){let p=f.coords[i];if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p)}ctx.closePath();ctx.fill();ctx.stroke()}
 }

}
