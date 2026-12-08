/* Controle DIY: milimetros, Z = altura, Y positivo = gatilhos.
   Superficies implicitas + marching tetrahedra. Sem dependencias externas. */
function controllerModel() {
  const P={wall:2.4,depth:32,stick:24,button:10.4,aux:6.6};
  const screw=[[-27,39],[27,39],[-61,-38],[61,-38]];
  const pcb=[[-15,9],[15,9],[-15,32],[15,32]];
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const box2=(x,y,a,b,r=0)=>{
    const qx=Math.abs(x)-a+r,qy=Math.abs(y)-b+r;
    return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r;
  };
  const capsule=(x,y,ax,ay,bx,by,r)=>{
    const vx=bx-ax,vy=by-ay,t=clamp(((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy),0,1);
    return Math.hypot(x-ax-vx*t,y-ay-vy*t)-r;
  };
  function outline(x,y) {
    return Math.min(box2(x,y-19,77,36,17),
      capsule(x,y,-51,7,-60,-39,23),capsule(x,y,51,7,60,-39,23));
  }
  const cylinder=(x,y,z,cx,cy,r,lo,hi)=>Math.max(Math.hypot(x-cx,y-cy)-r,lo-z,z-hi);
  const roundedExtrude=(d,z,half,r)=>Math.hypot(Math.max(d+r,0),Math.max(Math.abs(z)-half+r,0))+Math.min(Math.max(d+r,Math.abs(z)-half+r),0)-r;
  function field(x,y,z,part,p=P){
    const d=outline(x,y), half=p.depth/2,t=p.wall;
    let f=Math.max(roundedExtrude(d,z,half,3),-Math.max(d+t,Math.abs(z)-(half-t)));
    f=Math.max(f,part==='top'?-z:z);
    if(part==='bottom'){
      // Rebordo de alinhamento: base ligada a parede e labio com folga radial de 0,35 mm.
      const foot=Math.max(d+t-.4,-(d+t+1.65),-1-z,z);
      const lip=Math.max(d+t+.35,-(d+t+1.65),-.7-z,z-1.6);
      f=Math.min(f,foot,lip);
    }
    for(const [cx,cy] of screw){
      f=Math.min(f,cylinder(x,y,z,cx,cy,4.8,part==='top'?0:-half+t-.3,part==='top'?half-t+.3:0));
      f=Math.max(f,-cylinder(x,y,z,cx,cy,part==='top'?1.1:1.4,part==='top'?-1:-half-1,part==='top'?10:1));
      if(part==='bottom')f=Math.max(f,-cylinder(x,y,z,cx,cy,2.7,-half-1,-half+4.5));
    }
    if(part==='bottom')for(const[cx,cy]of pcb){
      f=Math.min(f,cylinder(x,y,z,cx,cy,3.8,-half+t-.2,-6));
      f=Math.max(f,-cylinder(x,y,z,cx,cy,1.1,-half+t+1.4,-5));
    }
    if(part==='top'){
      let holes=1e3;
      for(const cx of [-27,27])holes=Math.min(holes,Math.hypot(x-cx,y+14)-p.stick/2);
      for(const[cx,cy]of [[48,33],[59,22],[48,11],[37,22]])holes=Math.min(holes,Math.hypot(x-cx,y-cy)-p.button/2);
      holes=Math.min(holes,Math.min(box2(x+48,y-22,4.3,13.3),box2(x+48,y-22,13.3,4.3)));
      for(const cx of [-10,10])holes=Math.min(holes,Math.hypot(x-cx,y-27)-p.aux/2);
      holes=Math.min(holes,Math.hypot(x,y-8)-4.2);
      f=Math.max(f,-Math.max(holes,9-z,z-half-2));
    }
    // Passagem USB e quatro janelas para conjuntos de ombro a dimensionar.
    let ports=Math.max(box2(x,z,6,3.5,1.2),44-y,y-61);
    for(const cx of[-48,48])for(const cz of[-7.5,6.5])
      ports=Math.min(ports,Math.max(box2(x-cx,z-cz,10.5,3.3,1.2),43-y,y-62));
    return Math.max(f,-ports);
  }
  function mesh(part,step=1,p=P){
    if(!['top','bottom'].includes(part)||!Number.isFinite(step)||step<=0)throw new RangeError('Peça ou passo de malha inválido.');
    const lo=[-87.137,-66.137,-p.depth/2-2.137],hi=[87,59,p.depth/2+3];
    const nx=Math.ceil((hi[0]-lo[0])/step)+1,ny=Math.ceil((hi[1]-lo[1])/step)+1,nz=Math.ceil((hi[2]-lo[2])/step)+1;
    const vals=new Float32Array(nx*ny*nz), idx=(x,y,z)=>(z*ny+y)*nx+x;
    for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)vals[idx(i,j,k)]=field(lo[0]+i*step,lo[1]+j*step,lo[2]+k*step,part,p);
    const vertices=[],faces=[],edge=new Map();
    const tet=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
    function position(id){
      const i=id%nx,j=Math.floor(id/nx)%ny,k=Math.floor(id/(nx*ny));
      return [lo[0]+i*step,lo[1]+j*step,lo[2]+k*step];
    }
    function vertex(a,b){
      if(a>b){const c=a;a=b;b=c}
      const key=a+','+b;
      if(edge.has(key))return edge.get(key);
      const v=vals[a]/(vals[a]-vals[b]),pa=position(a),pb=position(b),n=vertices.length;
      vertices.push(pa.map((x,i)=>x+(pb[i]-x)*v));edge.set(key,n);return n;
    }
    function triangle(a,b,c,direction){
      const A=vertices[a],B=vertices[b],C=vertices[c];
      const u=B.map((v,i)=>v-A[i]),v=C.map((v,i)=>v-A[i]);
      const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      if(cross.reduce((s,v,i)=>s+v*direction[i],0)<0)faces.push([a,c,b]);else faces.push([a,b,c]);
    }
    for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const o=idx(i,j,k),ids=[o,o+1,o+nx,o+nx+1,o+nx*ny,o+nx*ny+1,o+nx*ny+nx,o+nx*ny+nx+1];
      let sign=0;for(let n=0;n<8;n++)if(vals[ids[n]]<0)sign|=1<<n;
      if(sign===0||sign===255)continue;
      for(const t of tet){
        const inside=[],outside=[];
        for(const c of t)(vals[ids[c]]<0?inside:outside).push(ids[c]);
        if(!inside.length||!outside.length)continue;
        const dir=[0,0,0];
        for(const id of outside){const q=position(id);for(let c=0;c<3;c++)dir[c]+=q[c]/outside.length}
        for(const id of inside){const q=position(id);for(let c=0;c<3;c++)dir[c]-=q[c]/inside.length}
        if(inside.length===1){const a=inside[0];triangle(vertex(a,outside[0]),vertex(a,outside[1]),vertex(a,outside[2]),dir)}
        else if(inside.length===3){const a=outside[0];triangle(vertex(a,inside[0]),vertex(a,inside[1]),vertex(a,inside[2]),dir)}
        else{
          const a=vertex(inside[0],outside[0]),b=vertex(inside[0],outside[1]),c=vertex(inside[1],outside[0]),d=vertex(inside[1],outside[1]);
          triangle(a,b,c,dir);triangle(b,d,c,dir);
        }
      }
    }
    return {vertices,faces,part,step,params:{...p}};
  }
  function check(m){
    const edges=new Map(),parent=m.vertices.map((_,i)=>i);
    const root=a=>{while(parent[a]!==a){parent[a]=parent[parent[a]];a=parent[a]}return a};
    let volume=0,degenerate=0;
    for(const f of m.faces){
      const[a,b,c]=f.map(i=>m.vertices[i]);
      volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;
      const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
      if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<1e-12)degenerate++;
      for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3],key=Math.min(a,b)+','+Math.max(a,b),e=edges.get(key)||[0,0];e[0]++;e[1]+=a<b?1:-1;edges.set(key,e);parent[root(a)]=root(b)}
    }
    const bounds=[0,1,2].map(i=>{let lo=Infinity,hi=-Infinity;for(const p of m.vertices){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i])}return [lo,hi]});
    return {vertices:m.vertices.length,triangles:m.faces.length,boundaryEdges:[...edges.values()].filter(e=>e[0]===1).length,nonManifoldEdges:[...edges.values()].filter(e=>e[0]!==2).length,orientationErrors:[...edges.values()].filter(e=>e[1]!==0).length,components:new Set(parent.map((_,i)=>root(i))).size,degenerate,volumeMm3:volume,boundsMm:bounds};
  }
  function stl(m){
    const out=['solid controle_'+m.part];
    for(const f of m.faces){
      const[a,b,c]=f.map(i=>m.vertices[i]),u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
      let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n);
      out.push('facet normal '+n.map(x=>(x/len).toFixed(5)).join(' '),'outer loop',... [a,b,c].map(p=>'vertex '+p.map(x=>x.toFixed(5)).join(' ')),'endloop','endfacet');
    }
    out.push('endsolid controle_'+m.part);return out.join('\n')+'\n';
  }
  return {P,screw,pcb,field,outline,mesh,check,stl};
}
