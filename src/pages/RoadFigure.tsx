import { Fragment, type ReactNode } from 'react'
import { useI18n } from '../i18n/runtime'

// An oblique view of the road, a plan view, and the vertical section through BP.
type Point = [number,number]
const ink='#192d42',blue='#1f5f97',warm='#b95518',paper='#fff',edge='#cbdbe9',soft='#4b6177'
const point=(a:Point,b:Point,t=1):Point=>[a[0]+b[0]*t,a[1]+b[1]*t]
const polar=(p:Point,a:number,r:number)=>point(p,[Math.cos(a),Math.sin(a)],r)
const rad=(o:Point,p:Point)=>Math.atan2(p[1]-o[1],p[0]-o[0])
const line=(a:Point,b:Point,c=ink,w=2,d='')=><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeDasharray={d||undefined} strokeLinecap="round"/>
const poly=(a:Point[],c:string,stroke='none',o=1)=><polygon points={a.join(' ')} fill={c} fillOpacity={o} stroke={stroke} strokeLinejoin="round" strokeWidth="1.2"/>
const dot=([cx,cy]:Point)=><circle cx={cx} cy={cy} r={4} fill={ink}/>
const label=([x,y]:Point,s:string,cls='label',k=1)=><text x={x} y={y} dy=".33em" className={cls} fontSize={k+'em'}>{s}</text>
const at=(p:Point,x:number,y:number,s:string,cls?:string,k?:number)=>label(point(p,[x,y]),s,cls,k)
function angle(o:Point,u:Point,v:Point,r:number,s:string,offset=23,c=blue) {
  let a=rad(o,u),b=rad(o,v)
  while(b<a)b+=2*Math.PI
  if(b-a>Math.PI){const t=b;b=a+2*Math.PI;a=t}
  const start=polar(o,a,r),end=polar(o,b,r)
  return <><path d={'M'+start+' A'+[r,r,0,0,1,end]} stroke={c} fill="none" strokeWidth="2.4"/>
    {s && label(polar(o,(a+b)/2,r+offset),s,c===blue?'angle':'elev',.91)}</>
}
const right=(a:Point,u:Point,v:Point)=><>{line(point(a,u),point(point(a,u),v),soft,1.8)}{line(point(a,v),point(point(a,u),v),soft,1.8)}</>
const arrow=(a:Point,b:Point,c=ink)=><>{line(a,b,c,2)}{poly([b,polar(b,rad(b,a)+.46,13),polar(b,rad(b,a)-.46,13)],c)}</>

function tower(P:Point,Q:Point){
 const u:Point=[62,-15.5],v:Point=[34,43],Up=point(P,u),Vp=point(P,v),Uq=point(Q,u),Vq=point(Q,v),X=point(Up,v),Y=point(Uq,v)
  const s:ReactNode[]=[]
 s.push(poly([P,Vp,X,point(X,[46,4]),point(Up,[46,6]),Up],soft,'none',.13))
 s.push(poly([P,Vp,Vq,Q],'#a5bdd1',soft),poly([Vp,X,Y,Vq],'#d5e5f1',soft))
 for(let i=0;i<8;i++){
   const a=point(Q,[0,10+i*23.7])
   for(let j=0;j<3;j++){
     const p=point(a,v,.11+.286*j),q=point(p,v,.194)
     s.push(poly([p,q,point(q,[0,12]),point(p,[0,12])],'#567b99'))
   }
   for(let j=0;j<4;j++){
     const p=point(point(a,v),u,.08+.224*j),q=point(p,u,.151)
     s.push(poly([p,q,point(q,[0,12]),point(p,[0,12])],'#85a9c3'))
   }
 }
 s.push(poly([Q,Uq,Y,Vq],'#eaf2f9',soft))
 const top=point(Q,[27,6])
 s.push(poly([top,point(top,[26,-6.5]),point(top,[40,11]),point(top,[14,17.5])],'#ccdfed',soft))
 return s.map((node,i)=><Fragment key={i}>{node}</Fragment>)
}
function spatial(index:number){
 const A:Point=[68,220],B:Point=[292,164],C:Point=[404,136],P:Point=[490,244],Q:Point=[490,41]
 const aux=index>=4,alpha=index>=7
  const s:ReactNode[]=[]
 s.push(poly([[8,220],[450,109],[635,259],[220,306]],blue,'none',.035))
 s.push(poly([[8,218],[600,70],[625,104],[33,252]],'#dbe4ed',edge))
 s.push(line([14,223],[604,75],paper,2.4),line([30,246],[620,99],paper,2.4))
 s.push(line([28,239],[617,91],paper,2.4,'13 12'))
 s.push(poly([B,P,Q],warm,'none',alpha ? .035 : .085),poly([A,B,P],blue,'none',.07))
 if(alpha)s.push(poly([B,C,Q],blue,'none',.16))
 s.push(arrow([32,229],[600,87],ink))
 s.push(line(A,P,blue,2.3),line(B,P,blue,2.6))
 s.push(line(B,Q,warm,2.8))
 if(aux)s.push(line(C,P,soft,2,'6 5'),right(C,[-14,3.5],[8,10]))
 if(alpha)s.push(line(C,Q,blue,2.5,'7 4'),line(B,C,blue,3.2))
 s.push(tower(P,Q),line(P,Q,ink,3.3))
 s.push(<g transform="translate(186 189) rotate(-14)"><ellipse cx="1" cy="5" rx="32" ry="11" fill={ink} opacity=".15"/><rect x="-27" y="-12" width="56" height="24" rx="8" fill={blue} stroke={paper} strokeWidth="1.4"/><path d="M-18 -9H10L18 -6V6L10 9H-18Z" fill={ink}/><rect x="-11" y="-8" width="19" height="16" rx="3" fill="#adcde4"/><path d="M24 -8v5M24 3v5" stroke={paper} strokeWidth="3"/></g>)
 s.push(angle(A,B,P,49,'30°',24))
 if(!alpha)s.push(angle(B,C,P,77,'60°',31))
 if(alpha)s.push(angle(B,Q,C,74,'α',28))
 else s.push(angle(B,Q,P,39,'',0,warm),at([391,102],-23,-17,'45°','elev',.95))
 s.push(dot(A),dot(B),dot(P),dot(Q))
 s.push(at(A,-6,-27,'A'),at(B,-12,-23,'B'),at(P,-17,21,'P'),at(Q,-15,-14,'Q'))
 if(aux)s.push(dot(C),at(C,10,-25,'C'))
 if(index>=1)s.push(at([186,189],-8,-34,'100 m','',.83))
 return s.map((node,i)=><Fragment key={i}>{node}</Fragment>)
}
function overhead(index:number){
 const A:Point=[65,63],B:Point=[319,63],C:Point=[446,63],P:Point=[446,283],D:Point=[577,63]
 const aux=index>=4
  const s:ReactNode[]=[]
 s.push(poly([[27,45],[592,45],[592,81],[27,81]],'#dbe4ed'))
 s.push(line([27,74],[590,74],paper,2,'14 10'))
 s.push(poly([A,B,P],blue,'none',aux ? .035 : .105),arrow([27,63],D))
 s.push(line(A,P,blue,2.5),line(B,P,blue,2.6))
 if(aux)s.push(poly([B,C,P],blue,'none',.11),line(C,P,soft,2,'6 5'),line(B,C,blue,3),right(C,[-16,0],[0,16]),dot(C),at(C,0,-23,'C'))
 s.push(angle(A,B,P,57,'30°',30),angle(B,C,P,50,'60°',29))
 if(index>=2)s.push(angle(P,A,B,56,'30°',32))
 s.push(dot(A),dot(B),dot(P),at(A,0,-23,'A'),at(B,0,-23,'B'),at(P,21,1,'P'))
 if(index>=1)s.push(label([192,32],'100 m','',.91))
 if(index>=3)s.push(label([335,174],'100 m','',.9))
 if(index>=5)s.push(label([383,32],'50 m','angle',.84))
 return s.map((node,i)=><Fragment key={i}>{node}</Fragment>)
}
function elevation(index:number){
 const B:Point=[170,266],P:Point=[400,266],Q:Point=[400,36]
  const s:ReactNode[]=[]
 s.push(poly([B,P,Q],warm,'none',.07),line([100,266],[535,266],edge,2))
 s.push(poly([P,Q,[466,36],[466,266]],'#d1e3ef',soft))
 for(let i=0;i<9;i++)for(let j=0;j<3;j++){
   const x=410+j*18,y=48+24*i
   s.push(poly([[x,y],[x+11,y],[x+11,y+14],[x,y+14]],'#84a7bf'))
 }
 s.push(line(B,P,blue,2.8),line(P,Q,ink,3),line(B,Q,warm,3),right(P,[-18,0],[0,-18]))
 s.push(angle(B,Q,P,65,'45°',33,warm),dot(B),dot(P),dot(Q))
 s.push(at(B,-16,14,'B'),at(P,0,23,'P'),at(Q,-13,-16,'Q'))
 if(index>=3)s.push(label([286,291],'100 m','angle',.9))
 if(index>=4)s.push(label([522,148],'100 m','',.95))
 if(index>=7)s.push(label([235,143],'100√2 m','elev',.9))
 return s.map((node,i)=><Fragment key={i}>{node}</Fragment>)
}

export function RoadFigure({index,view}:{index:number,view:number}) {
  const {text}=useI18n()
  const title=[
    text('道路上の A、B と、建物の足元 P、屋上 Q の位置関係','道路上的 A、B 与楼底 P、楼顶 Q 的相对位置'),
    text('真上から見た道路と建物の足元 P の位置関係','道路和楼底 P 的俯视图'),
    text('横から見た直角三角形 BPQ。B からの仰角は 45 度。','直角三角形 BPQ 的侧视图，B 处的仰角为 45°。'),
  ][view]
  return <>
    <svg className="road-figure" viewBox="0 0 650 314" role="img" aria-label={title}>
      {[spatial,overhead,elevation][view](index)}
    </svg>
    {view!==1 && <div className="road-key">
      <span>{view===0?text('地面上の AP・BP','地面上的 AP、BP'):text('水平距離 BP','水平距离 BP')}</span>
      <span>{view===0 && index<7?text('仰角 ∠PBQ = 45°','仰角 ∠PBQ = 45°'):text('屋上への視線 BQ','看向楼顶的视线 BQ')}</span>
    </div>}
  </>
}
