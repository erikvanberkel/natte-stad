(()=>{var um=Math.PI*2,dt=(i,t,e)=>i<t?t:i>e?e:i,tn=(i,t,e)=>i+(t-i)*e,en=(i,t,e)=>{let n=dt((e-i)/(t-i),0,1);return n*n*(3-2*n)},ae=(i,t,e,n)=>tn(i,t,1-Math.exp(-e*n)),Ef=(i,t)=>dt((i-t)/1e3,0,.1),Ct=(i,t,e,n)=>Math.hypot(i-e,t-n),Ze=i=>(i=(i+Math.PI)%um,i<0?i+Math.PI:i-Math.PI),gs=(i,t,e,n)=>i+Ze(t-i)*(1-Math.exp(-e*n));function Nn(i){let t=i>>>0,e=()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296};return{next:e,range:(n,s)=>n+(s-n)*e(),int:(n,s)=>Math.floor(n+(s-n+1)*e()),pick:n=>n[Math.floor(e()*n.length)],chance:n=>e()<n}}var ue={minX:-500,maxX:500,minZ:-530,maxZ:530},nn=70,Ee=-2.2,ra=4,ke=.12,fm=8,zr=74,ot={WATER:0,ROAD:1,BIKE:2,WALK:3,PLAZA:4,GRASS:5,YARD:6,BUILDING:7,BRIDGE:8,TRAM:9,PARKING:10},Tf=[-430,-310,-200,-85,40,150,265,400],Af=[-90,-185,-280,-370,-460],Rf=[-430,-290,-150,40,170,300,420],Cf=[90,190,290,385,465],ii=40,If=[ii,-430],xs=6.2,Pf=9.6,zf=i=>i===ii,oa=i=>zf(i)?Pf:xs,dm={N:[["oud","spriet","oud","centrum","centrum","dobbel","oud"],["oud","oud","centrum","centrum","markt","centrum","oud"],["park","park","centrum","centrum","centrum","oud","oud"],["oud","oud","oud","station","centrum","oud","haven"]],S:[["terminal","terminal","kop","kop","kop","haven"],["terminal","terminal","zuid","zuid","zuid","haven"],["haven","haven","zuid","zuid","teil","teil"],["haven","zuid","zuid","zuid","teil","teil"]]},pm=[["N",0,1,2,2,"park"],["S",0,1,0,1,"terminal"],["S",4,5,2,3,"teil"]],pe={home:{x:-100,z:77,yaw:0,name:"Sjaan's houseboat"},snackbar:{x:66,z:204,yaw:Math.PI,name:"De Vette Meeuw"},workshop:{x:-108,z:-105,yaw:0,name:"Fenna's workshop"},tower:{x:80,z:104,yaw:Math.PI,name:"HavenBrein HQ"},depot:{x:360,z:140,yaw:Math.PI,name:"Fireworks depot"},depotGate:{x:360,z:104,yaw:Math.PI,name:"Depot gate"},terminalGate:{x:-290,z:275,yaw:0,name:"Terminal gate"},crane:{x:-262,z:97,yaw:0,name:"Crane 12"},hospital:{x:208,z:-282.5-6.2,yaw:0,name:"Sint-Druppel hospital"},police:{x:-142,z:-191.2-3,yaw:0,name:"Stadswacht station"},dropEast:{x:332,z:-98.4,yaw:0,name:"Old East"},station:{x:-22,z:-378,yaw:0,name:"Natte Stad Centraal"}},re={x:-270,z:83,legs:9,reach:-52,back:104};function Lf(i=1207){let t=Nn(i),e=ue.maxX-ue.minX,n=ue.maxZ-ue.minZ,s=new Uint8Array(e*n).fill(ot.GRASS),r={W:e,H:n,raster:s,nodes:[],edges:[],blocks:[],buildings:[],houses:[],colliders:[],ramps:[],lamps:[],trees:[],props:[],signs:[],parking:[],bikeRacks:[],containers:[],fences:[],umbrellas:[],landmarks:[],markings:[],poi:pe,crane:re},o=(C,R,z,G,V)=>{let W=dt(Math.round(C-ue.minX),0,e),J=dt(Math.round(z-ue.minX),0,e),ft=dt(Math.round(R-ue.minZ),0,n),Et=dt(Math.round(G-ue.minZ),0,n);for(let bt=ft;bt<Et;bt++)s.fill(V,bt*e+W,bt*e+J)};r.surface=(C,R)=>{let z=Math.floor(C-ue.minX),G=Math.floor(R-ue.minZ);return z<0||G<0||z>=e||G>=n?ot.GRASS:s[G*e+z]};let a=(C,R,z,G,V=50,W)=>{let J={x:C,z:R,hx:z/2,hz:G/2,top:V,...W};return r.colliders.push(J),J},l=(C,R,z,G=6,V)=>{let W={x:C,z:R,r:z,top:G,...V};return r.colliders.push(W),W};o(ue.minX,-nn,ue.maxX,nn,ot.WATER);let c=new Set,h=(C,R,z)=>C+R+","+z,f=new Map;for(let[C,R,z,G,V,W]of pm){let J={bank:C,i0:R,i1:z,j0:G,j1:V,kind:W};for(let ft=R;ft<=z;ft++)for(let Et=G;Et<=V;Et++)f.set(h(C,ft,Et),J);for(let ft=R+1;ft<=z;ft++)for(let Et=G;Et<=V;Et++)c.add(`${C}v${ft},${Et}`);for(let ft=G+1;ft<=V;ft++)for(let Et=R;Et<=z;Et++)c.add(`${C}h${Et},${ft}`);if(W==="terminal")for(let ft=R;ft<=z;ft++)c.add(`${C}h${ft},0`)}let u=new Map,d=(C,R)=>{let z=C+","+R;if(!u.has(z)){let G={id:r.nodes.length,x:C,z:R,legs:{},hv:oa(C),hh:xs};u.set(z,G),r.nodes.push(G)}return u.get(z)},p=(C,R,z,G=!1)=>{let V=z==="z"&&zf(C.x),W={id:r.edges.length,a:C,b:R,axis:z,tram:V,bridge:G,half:V?Pf:xs,lane:V?5.45:2.1,bike:V?8.55:5.15,len:z==="z"?R.z-C.z:R.x-C.x};return r.edges.push(W),z==="z"?(C.legs.s=W,R.legs.n=W):(C.legs.e=W,R.legs.w=W),W},g=(C,R,z)=>{let G=C==="N";for(let V=0;V<z.length;V++)for(let W=0;W<R.length-1;W++)c.has(`${C}h${W},${V}`)||p(d(R[W],z[V]),d(R[W+1],z[V]),"x");for(let V=0;V<R.length;V++)for(let W=0;W<z.length-1;W++){if(c.has(`${C}v${V},${W}`))continue;let J=d(R[V],z[W]),ft=d(R[V],z[W+1]);G?p(ft,J,"z"):p(J,ft,"z")}};g("N",Tf,Af),g("S",Rf,Cf);for(let C of If)p(d(C,-90),d(C,90),"z",!0);for(let C of r.edges)if(C.axis==="z"){let R=C.a.z+C.a.hh,z=C.b.z-C.b.hh;o(C.a.x-C.half,R,C.a.x+C.half,z,ot.BIKE);let G=C.half-2.1;o(C.a.x-G,R,C.a.x+G,z,ot.ROAD),C.tram&&o(C.a.x-3.4,R,C.a.x+3.4,z,ot.TRAM)}else{let R=C.a.x+C.a.hv,z=C.b.x-C.b.hv;o(R,C.a.z-C.half,z,C.a.z+C.half,ot.BIKE),o(R,C.a.z-C.half+2.1,z,C.a.z+C.half-2.1,ot.ROAD)}for(let C of r.nodes)C.count=Object.keys(C.legs).length,o(C.x-C.hv,C.z-C.hh,C.x+C.hv,C.z+C.hh,ot.ROAD),C.signal=C.count>=3,C.offset=((C.x*7+C.z*13)%16+16)%16;for(let C of[-1,1]){let R=C<0?-90+xs:nn,z=C<0?-nn:90-xs,G=C<0?[[-423.8,30.4],[49.6,480]]:[[-156.2,30.4],[49.6,480]];for(let[V,W]of G)o(V,R,W,z,ot.PLAZA)}for(let C of If){let R=oa(C);o(C-R,-zr,C+R,zr,ot.BRIDGE);for(let z of[-1,1])a(C+z*(R+.35),0,.7,zr*2+4,40,{kind:"rail",bridge:!0});r.landmarks.push({kind:C===ii?"cableBridge":"archBridge",x:C,half:R})}let m=[{x0:53,z0:200,x1:80,z1:224},{x0:-124,z0:-127,x1:-95,z1:-100},{x0:53,z0:100,x1:102,z1:150},{x0:326,z0:100,x1:394,z1:168},{x0:190,z0:-320,x1:226,z1:-290},{x0:-160,z0:-224,x1:-124,z1:-195}],x=C=>m.some(R=>C.x0<R.x1&&C.x1>R.x0&&C.z0<R.z1&&C.z1>R.z0),v=(C,R,z,G,V,W={})=>{let J={x:C,z:R,w:z,d:G,h:V,y:0,style:"brick",color:9067076,seed:Math.floor(t.next()*1e4),roof:"flat",shop:!1,solid:!0,...W};return r.buildings.push(J),J.solid&&(o(C-z/2,R-G/2,C+z/2,R+G/2,ot.BUILDING),a(C,R,z,G,J.y+V,{kind:"building"})),J},y=["Bakkerij Kruimel","Lek & Plak Fietsen","Caf\xE9 Laatste Tram","Nachtwinkel Nooit Dicht","Paraplu Paleis","Kapper Knip","Haring Harrie","Bami & Zonen","Wasserette Droog","Kaas en Zo","Boekhandel Ezelsoor","Tosti Totaal","Plantenasiel","Bloemen Bep","Drogist Hatsjoe","IJzerwaren Bout","Caf\xE9 De Regenpijp","Pannenkoek 10","Tweede Kansje","Koffie Verkeerd","Slagerij Worst","Platenzaak Kras","Snoep & Zo","Schoenen Sjokker"],M=0,w=(C,R,z,G=3.7,V=null)=>{let W={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[z],J=W[0]?C.d:C.w;r.signs.push({text:R,y:G,x:C.x+W[0]*(C.w/2+.36),z:C.z+W[1]*(C.d/2+.36),yaw:Math.atan2(W[0],W[1]),w:Math.min(J*.8,9),h:1.1,color:V??t.pick([16734780,16761404,3989759,16732064,8257418,16777215])})},b=(C,R)=>{let z=(R.x0+R.x1)/2,G=(R.z0+R.z1)/2,V=(C.x-z)/(R.x1-R.x0),W=(C.z-G)/(R.z1-R.z0);return Math.abs(V)>Math.abs(W)?V>0?"e":"w":W>0?"s":"n"},_=(C,R,z)=>{t.chance(z)&&(C.shop=!0,w(C,y[M++%y.length],b(C,R)))},S=(C,R,z=1)=>{r.trees.push({x:C,z:R,s:z,seed:t.next()}),l(C,R,.28,8,{kind:"tree"})},I=(C,R,z=1)=>{for(let[G,V]of[[0,0],[z,0],[-z,0],[0,z],[0,-z]]){let W=r.surface(C+G,R+V);if(W===ot.BUILDING||W===ot.WATER||W===ot.ROAD||W===ot.BIKE||W===ot.TRAM)return!1}return!0},A=(C,R,z,G=0,V)=>r.props.push({kind:C,x:R,z,yaw:G,...V}),L=C=>{o(C.x0,C.z0,C.x1,C.z1,ot.PARKING);let R=C.x1-C.x0,z=R>C.z1-C.z0,G=z?R:C.z1-C.z0,V=Math.floor((G-3)/3.1);for(let W=0;W<V;W++){let J=1.5+3.1*(W+.5);for(let ft of[0,1]){let Et=ft?-3.2:3.2,bt=z?C.x0+J:(ft?C.x1:C.x0)+Et,Ht=z?(ft?C.z1:C.z0)+Et:C.z0+J,ee=z?ft?Math.PI:0:ft?-Math.PI/2:Math.PI/2;!z&&C.x1-C.x0<15&&ft||z&&C.z1-C.z0<15&&ft||(r.parking.push({x:bt,z:Ht,yaw:ee,used:t.chance(.55)}),r.markings.push(z?{x:bt-1.55,z:Ht,w:.12,d:5}:{x:bt,z:Ht-1.55,w:5,d:.12}))}}},U=(C,R,z)=>{let G=C.x1-C.x0,V=C.z1-C.z0;if(G<=R&&V<=R)return z.push(C),z;let W=t.range(.42,.58);return G>V?(U({...C,x1:C.x0+G*W},R,z),U({...C,x0:C.x0+G*W},R,z)):(U({...C,z1:C.z0+V*W},R,z),U({...C,z0:C.z0+V*W},R,z)),z},k=[8013366,9395009,7031356,10185548,6111032,10910811,7622726],H=[14209732,12170408,13219738,10463395],B=[4808811,5993600,4018012,7307912,8162442,3753807],K=(C,R,z)=>{let G=C.x1-C.x0,V=C.z1-C.z0,W=(C.x0+C.x1)/2,J=(C.z0+C.z1)/2,ft=t.range(R,z),Et=t.chance(.62),bt=Et?t.pick(B):t.pick(H),Ht=Et?"glass":"concrete",ee=v(W,J,G,V,8,{style:"plinth",color:4869970,shop:!0}),N=t.int(0,3);if(N===0){let Se=8,de=0;for(;Se<ft;){let xe=Math.min(ft-Se,t.range(14,26)),gt=(de%2?1:-1)*Math.min(2.2,G*.07);v(W+gt,J-gt*.6,G*.8,V*.8,xe,{y:Se,style:Ht,color:bt,solid:!1,cap:!0}),Se+=xe,de++}}else N===1?(v(W-G*.2,J,G*.46,V*.84,ft-8,{y:8,style:Ht,color:bt,solid:!1}),v(W+G*.24,J,G*.42,V*.7,(ft-8)*.68,{y:8,style:Ht,color:t.pick(H),solid:!1})):N===2?(v(W,J,G*.88,V*.88,(ft-8)*.55,{y:8,style:Ht,color:bt,solid:!1}),v(W,J,G*.62,V*.62,(ft-8)*.45,{y:8+(ft-8)*.55,style:Ht,color:bt,solid:!1})):v(W,J,G*.82,V*.82,ft-8,{y:8,style:Ht,color:bt,solid:!1});return ee.top=ft,ee},X={centrum(C,R){for(let z of U(R,44,[])){if(x(z))continue;let G=t.next(),V={x0:z.x0+2.5,z0:z.z0+2.5,x1:z.x1-2.5,z1:z.z1-2.5};if(G<.14)L({x0:z.x0+1,z0:z.z0+1,x1:z.x1-1,z1:z.z1-1});else if(G<.26){for(let W=0;W<7;W++)S(t.range(V.x0,V.x1),t.range(V.z0,V.z1),t.range(.8,1.2));A("bench",(V.x0+V.x1)/2,(V.z0+V.z1)/2,t.range(0,6))}else if(G<.62)_(K(V,34,105),C,.8);else{let W=v((V.x0+V.x1)/2,(V.z0+V.z1)/2,V.x1-V.x0,V.z1-V.z0,t.range(14,28),{style:t.chance(.5)?"concrete":"brick",color:t.pick(t.chance(.5)?H:k)});_(W,C,.95)}}},kop(C,R){for(let z of U(R,56,[])){if(x(z))continue;let G={x0:z.x0+4,z0:z.z0+4,x1:z.x1-4,z1:z.z1-4};t.chance(.18)?L({x0:z.x0+1,z0:z.z0+1,x1:z.x1-1,z1:z.z1-1}):_(K(G,48,128),C,.7)}},oud(C,R){let G=(V,W,J,ft)=>{let Et=J-V>ft-W,bt=Et?V:W,Ht=Et?J:ft;for(;Ht-bt>9;){let ee=t.range(11,20);Ht-bt-ee<9&&(ee=Ht-bt);let N=Et?{x0:bt,x1:bt+ee,z0:W,z1:ft}:{x0:V,x1:J,z0:bt,z1:bt+ee};if(bt+=ee,x(N)||t.chance(.1))continue;let Se=v((N.x0+N.x1)/2,(N.z0+N.z1)/2,N.x1-N.x0,N.z1-N.z0,t.int(3,5)*3.3+1.2,{color:t.pick(k),roof:t.chance(.45)?"gable":"flat",ridge:Et?"x":"z"});_(Se,C,.4)}};o(R.x0+13,R.z0+13,R.x1-13,R.z1-13,ot.GRASS),G(R.x0,R.z0,R.x1,R.z0+13),G(R.x0,R.z1-13,R.x1,R.z1),G(R.x0,R.z0+13,R.x0+13,R.z1-13),G(R.x1-13,R.z0+13,R.x1,R.z1-13);for(let V=0;V<8;V++){let W=t.range(R.x0+13+3,R.x1-13-3),J=t.range(R.z0+13+3,R.z1-13-3);I(W,J,2)&&!x({x0:W,x1:W,z0:J,z1:J})&&S(W,J,t.range(.7,1.3))}},zuid(C,R){o(R.x0,R.z0,R.x1,R.z1,ot.GRASS);let z=(R.z0+R.z1)/2;o(R.x0,z-4,R.x1,z+4,ot.PLAZA),[R.z0+5.5,z-10,z+10,R.z1-5.5].forEach((V,W)=>{let J=R.x0;for(;R.x1-J>14;){let ft=Math.min(t.int(4,7),Math.floor((R.x1-J)/6.4));if(ft<2)break;let Et={x0:J,x1:J+ft*6.4,z0:V-5.5,z1:V+5.5};if(J=Et.x1+4.2,o(Et.x1,R.z0,Et.x1+4.2,R.z1,ot.PLAZA),x(Et))continue;if(t.chance(.13)){L(Et);continue}let bt=t.pick(k);o(Et.x0,Et.z0,Et.x1,Et.z1,ot.BUILDING),a((Et.x0+Et.x1)/2,V,Et.x1-Et.x0,11,9,{kind:"building"});for(let Ht=0;Ht<ft;Ht++)v(Et.x0+6.4*(Ht+.5),V,6.4,11,t.chance(.2)?9.3:6.4,{solid:!1,color:t.chance(.25)?t.pick(H):bt,roof:"gable",ridge:"x",style:"house",door:W===0||W===2?"n":"s"})}});for(let V=0;V<14;V++){let W=t.range(R.x0+2,R.x1-2),J=z+(t.chance(.5)?20:-20)+t.range(-3,3);I(W,J,1.5)&&!x({x0:W,x1:W,z0:J,z1:J})&&S(W,J,t.range(.5,.8))}},haven(C,R){o(R.x0,R.z0,R.x1,R.z1,ot.YARD);for(let z of U(R,62,[])){if(x(z))continue;let G={x0:z.x0+4,z0:z.z0+4,x1:z.x1-4,z1:z.z1-4};if(t.chance(.24))for(let V=0;V<3;V++)Z(G.x0+5+V*10,(G.z0+G.z1)/2,1,t.int(1,3),Math.PI/2);else v((G.x0+G.x1)/2,(G.z0+G.z1)/2,G.x1-G.x0,G.z1-G.z0,t.range(8,13),{style:"shed",color:t.pick([6255223,9080716,8082760,4151910,10721926]),roof:"saw"})}},park(C,R){o(R.x0,R.z0,R.x1,R.z1,ot.GRASS);let z=(R.x0+R.x1)/2,G=(R.z0+R.z1)/2;o(R.x0,G-2,R.x1,G+2,ot.PLAZA),o(z-2,R.z0,z+2,R.z1,ot.PLAZA),r.landmarks.push({kind:"pond",x:z-55,z:G+19,rx:26,rz:11});for(let V=0;V<62;V++){let W=t.range(R.x0+4,R.x1-4),J=t.range(R.z0+4,R.z1-4);Math.abs(W-z)<5||Math.abs(J-G)<5||((W-z+55)/30)**2+((J-G-19)/15)**2<1||S(W,J,t.range(.9,1.7))}for(let V=-4;V<=4;V++)V&&A("bench",z+V*22,G+3.2,Math.PI)},spriet(C,R){o(R.x0,R.z0,R.x1,R.z1,ot.GRASS);let z=(R.x0+R.x1)/2,G=R.z0+46;o(z-3,G,z+3,R.z1,ot.PLAZA),o(z-13,G-13,z+13,G+13,ot.PLAZA),l(z,G,6,150,{kind:"building"}),r.landmarks.push({kind:"spriet",x:z,z:G});for(let V=0;V<20;V++){let W=t.range(R.x0+3,R.x1-3),J=t.range(R.z0+3,R.z1-3);Ct(W,J,z,G)>20&&Math.abs(W-z)>6&&S(W,J,t.range(.9,1.5))}},dobbel(C,R){for(let V=0;V<5;V++)for(let W=0;W<3;W++){let J=R.x0+(R.x1-R.x0)*(V+.5)/5,ft=R.z0+(R.z1-R.z0)*(W+.5)/3+(V%2?4:-4);l(J,ft,1.7,30,{kind:"building"}),r.landmarks.push({kind:"die",x:J,z:ft,yaw:t.range(0,6.28),color:t.pick([15906354,15913546,15262416,14243131])})}},markt(C,R){let z=(R.x0+R.x1)/2,G=(R.z0+R.z1)/2,V=56,W=58;for(let J of[-1,1])o(z+J*20-8,G-W/2,z+J*20+8,G+W/2,ot.BUILDING),a(z+J*20,G,16,W,40,{kind:"building"});r.landmarks.push({kind:"markt",x:z,z:G,w:V,d:W,h:34});for(let J=-2;J<=2;J++)for(let ft of[-1,1])A("stall",z+ft*6.5,G+J*10,ft>0?-Math.PI/2:Math.PI/2,{solid:!0});for(let J of[-1,1])L(J<0?{x0:R.x0+1,z0:R.z0+1,x1:R.x1-1,z1:R.z0+15}:{x0:R.x0+1,z0:R.z1-15,x1:R.x1-1,z1:R.z1-1})},station(C,R){let z=(R.x0+R.x1)/2,G=R.x1-R.x0-8,V=R.z0+20;v(z,V,G,32,11,{style:"plinth",color:10134438,shop:!0,flatCap:!1}),r.landmarks.push({kind:"station",x:z,z:V,w:G,d:32}),w({x:z,z:V,w:G,d:32},"NATTE STAD CENTRAAL","s",8.2,16777215);for(let W=-3;W<=3;W++)W&&S(z+W*14,R.z1-10,.9)},teil(C,R){o(R.x0,R.z0,R.x1,R.z1,ot.PARKING);let z=(R.x0+R.x1)/2+18,G=(R.z0+R.z1)/2,V=28;for(let W=0;W<V;W++){let J=W/V*Math.PI*2,ft=z+Math.cos(J)*62,Et=G+Math.sin(J)*48,bt=-Math.sin(J)*62,Ht=Math.cos(J)*48;a(ft,Et,20,15.5,26,{kind:"building",yaw:Math.atan2(bt,Ht)});for(let ee=-7;ee<=7;ee+=1)for(let N=-7;N<=7;N+=1){let Se=Math.hypot(bt,Ht),de=ft+bt/Se*ee+Math.cos(J)*N,xe=Et+Ht/Se*ee+Math.sin(J)*N;o(de-.5,xe-.5,de+.5,xe+.5,ot.BUILDING)}}r.landmarks.push({kind:"teil",x:z,z:G,rx:62,rz:48});for(let W=0;W<4;W++){let J=R.z0+8+W*38;L({x0:R.x0+4,z0:J,x1:R.x0+62,z1:J+20})}for(let W of[[R.x0+72,R.z0+12],[R.x0+72,R.z1-12],[R.x1-10,R.z0+12],[R.x1-10,R.z1-12]])r.landmarks.push({kind:"floodlight",x:W[0],z:W[1]}),l(W[0],W[1],.8,40);ht(R.x1-34,R.z1-9,-Math.PI/2,12,5,2.4)},terminal(C,R){o(R.x0-4,nn,R.x1+4,R.z1+4,ot.YARD);for(let W of[-390,-330,-270,-210]){r.landmarks.push({kind:"quayCrane",x:W,z:re.z,twelve:W===re.x});for(let J of[-1,1])for(let ft of[-1,1])a(W+J*9,re.z+ft*9,1.6,1.6,40,{kind:"leg"})}for(let W=0;W<5;W++)for(let J=0;J<7;J++){let ft=-400+J*36,Et=128+W*28;Math.abs(ft+290)<12||t.chance(.12)||Z(ft,Et,2,t.int(1,4),Math.PI/2,4)}let z=R.x0-2,G=R.x1+2,V=R.z1+2;et(z,nn+1,z,V),et(z,V,-300,V),et(-280,V,G,V),et(G,V,G,151),et(G,133,G,nn+1),v(-304,R.z1-5,5,5,3.4,{style:"plinth",color:13219738}),ht(-365,107,Math.PI/2,13,5,2.8),ht(-190,262,-Math.PI/2,12,5,2.4)}},Q=[11879470,2976394,13666860,5012042,9146259,8009040,14735037];function Z(C,R,z,G,V,W=2){let J=z*W,ft=J*2.6,Et=Math.abs(Math.cos(V))<.5;for(let ee=0;ee<J;ee++){let N=Math.max(1,G-(t.chance(.3)?1:0));for(let Se=0;Se<N;Se++){let de=(ee-(J-1)/2)*2.6;r.containers.push({x:Et?C:C+de,z:Et?R+de:R,y:Se*2.62,yaw:V,color:t.pick(Q)})}}let bt=Et?12.2:ft,Ht=Et?ft:12.2;a(C,R,bt,Ht,G*2.62,{kind:"container"}),o(C-bt/2,R-Ht/2,C+bt/2,R+Ht/2,ot.BUILDING)}function et(C,R,z,G){r.fences.push({x0:C,z0:R,x1:z,z1:G}),a((C+z)/2,(R+G)/2,Math.abs(z-C)+.3,Math.abs(G-R)+.3,2.6,{kind:"fence"})}function ht(C,R,z,G,V,W){let J={x:C,z:R,yaw:z,len:G,wid:V,h:W,s:Math.sin(z),c:Math.cos(z)};r.ramps.push(J),a(C+J.s*(G/2+.2),R+J.c*(G/2+.2),V,.3,W,{yaw:z,kind:"ramp"});for(let ft of[-1,1])a(C+J.s*G*.2-J.c*ft*(V/2+.1),R+J.c*G*.2+J.s*ft*(V/2+.1),.2,G*.55,W*.55,{yaw:z,kind:"ramp"})}let wt=new Set,qt=(C,R,z)=>{let G=dm[C];for(let V=0;V<z.length-1;V++)for(let W=0;W<R.length-1;W++){if(wt.has(h(C,W,V)))continue;let J=f.get(h(C,W,V))??{i0:W,i1:W,j0:V,j1:V};for(let ee=J.i0;ee<=J.i1;ee++)for(let N=J.j0;N<=J.j1;N++)wt.add(h(C,ee,N));let ft=z[J.j0],Et=z[J.j1+1],bt={id:r.blocks.length,kind:G[V][W],x0:R[J.i0]+oa(R[J.i0]),x1:R[J.i1+1]-oa(R[J.i1+1]),z0:Math.min(ft,Et)+xs,z1:Math.max(ft,Et)-xs};r.blocks.push(bt),o(bt.x0,bt.z0,bt.x1,bt.z1,ot.WALK);let Ht={x0:bt.x0+ra,z0:bt.z0+ra,x1:bt.x1-ra,z1:bt.z1-ra};o(Ht.x0,Ht.z0,Ht.x1,Ht.z1,ot.PLAZA),X[bt.kind](bt,Ht)}};qt("N",Tf,Af),qt("S",Rf,Cf),o(53.6,200.2,80,224,ot.PLAZA);let tt=v(66,215,14,9,4.6,{style:"plinth",color:15254074,shop:!0});w(tt,"DE VETTE MEEUW","n",4,16734780);for(let C of[-1,0,1])A("table",66+C*4.4,208.4);r.landmarks.push({kind:"gull",x:66,z:211.5,y:4.6}),o(-124,-127,-95,-100,ot.PLAZA);let ut=v(-108,-117,14,12,6.2,{style:"shed",color:4160884,shop:!0});w(ut,"FENNA FIXT FIETSEN","s",4.4,8257418),o(53.6,100.2,102,150,ot.PLAZA),v(80,125,30,30,9,{style:"plinth",color:2304302,shop:!0}),v(80,125,24,24,60,{y:9,style:"glass",color:2042675,solid:!1}),v(83,122,20,20,54,{y:69,style:"glass",color:2042675,solid:!1}),r.landmarks.push({kind:"brein",x:80,z:125,y:123}),w({x:80,z:125,w:30,d:30},"HAVENBREIN","n",7,3989759),o(326,104,394,168,ot.YARD),et(328,110,352,110),et(368,110,392,110),et(328,110,328,166),et(392,110,392,166),et(328,166,392,166),v(360,157,40,14,7,{style:"shed",color:7227962,roof:"saw"}),Z(338,134,1,2,0),Z(383,132,1,1,0);let zt=v(208,-305,32,24,19,{style:"concrete",color:14209732,shop:!0});w(zt,"SINT-DRUPPEL","s",5,8257418);let Dt=v(-142,-209,32,24,13,{style:"concrete",color:10463395,shop:!0});w(Dt,"STADSWACHT","s",5,3989759);let mt=[[-100,63,15906354],[-60,63,4160884],[-20,63,9387834],[230,-63,2976394],[270,-63,11879470],[-260,-63,5012042],[-220,-63,14209732]];for(let[C,R,z]of mt)r.landmarks.push({kind:"houseboat",x:C,z:R,color:z,side:Math.sign(R)});r.tram={x:ii,z0:-486,z1:492,offset:1.75,stops:[-415,-232,-112,114,240,425]};for(let C of[-1,1]){let R=C<0?-492:498;o(ii-6,Math.min(R,C*466),ii+6,Math.max(R,C*466),ot.TRAM),r.landmarks.push({kind:"portal",x:ii,z:R,side:C});for(let z of[-1,1])a(ii+z*6.6,R,1.2,16,8);a(ii,R+C*8,14,1,8)}for(let C of r.edges){if(C.bridge){for(let W=-3;W<=3;W++)for(let J of[-1,1])r.lamps.push({x:C.a.x+J*(C.half-.25),z:W*20,y:ln(W*20),yaw:J>0?-Math.PI/2:Math.PI/2,fixed:!0});continue}let R=C.axis==="z",z=(R?C.a.z+C.a.hh:C.a.x+C.a.hv)+9,G=(R?C.b.z-C.b.hh:C.b.x-C.b.hv)-9,V=t.chance(.6);for(let W of[-1,1]){let J=W*(C.half+.7),ft=0;for(let Et=z+(W>0?7:0);Et<=G;Et+=7,ft++){let bt=R?C.a.x+J:Et,Ht=R?Et:C.a.z+J,ee=r.surface(bt,Ht);if(ee!==ot.WALK&&ee!==ot.PLAZA&&ee!==ot.YARD)continue;let N=R?W>0?-Math.PI/2:Math.PI/2:W>0?Math.PI:0;ft%4===0?r.lamps.push({x:bt,z:Ht,y:0,yaw:N}):ft%4===2&&V?S(bt,Ht,.8):t.chance(.13)?A("bin",bt,Ht,N):t.chance(.12)?A("bollard",bt,Ht):t.chance(.1)&&(A("rack",bt,Ht,N),r.bikeRacks.push({x:bt,z:Ht,yaw:R?0:Math.PI/2}))}}}for(let C=-410;C<470;C+=9)for(let R of[-1,1])r.surface(C,R*72)===ot.PLAZA&&Math.abs(C+100)>6&&A("bollard",C,R*71.4);for(let C=-400;C<460;C+=34)for(let R of[-1,1])r.surface(C,R*76)===ot.PLAZA&&Math.abs(C+100)>14&&A("bench",C,R*76,R>0?Math.PI:0);ht(-250,-77,Math.PI/2,11,4.6,2.1),ht(300,77,-Math.PI/2,11,4.6,2.1);let Tt=6;a(0,ue.minZ+Tt,e,2,40,{kind:"edge"}),a(0,ue.maxZ-Tt,e,2,40,{kind:"edge"}),a(ue.minX+Tt,0,2,n,40,{kind:"edge"}),a(ue.maxX-Tt,0,2,n,40,{kind:"edge"});for(let C=0;C<150;C++){let R=t.int(0,3),z=R<2?t.range(-480,480):R===2?t.range(-486,-446):t.range(432,486),G=R===0?t.range(-515,-476):R===1?t.range(482,515):t.range(-510,510);I(z,G,3)&&r.surface(z,G)===ot.GRASS&&Math.abs(z-ii)>14&&S(z,G,t.range(1,1.8))}for(let C of r.props)C.solid&&a(C.x,C.z,3,3,2.6,{kind:"stall"});let be=[[-100,76],[80,-76],[-255,-140],[-315,-325],[-22,-386],[95,-232],[207,-138],[330,-225],[440,-480],[-470,-480],[-290,270],[-398,77],[60,240],[365,122],[240,440],[440,300],[-60,238],[-220,338],[120,340],[460,77]];for(let[C,R]of be){let z=C,G=R;for(let V=0;V<400&&!Gt(z,G);V++){let W=V*2.4;z=C+Math.cos(W)*V*.15,G=R+Math.sin(W)*V*.15}r.umbrellas.push({x:z,z:G,id:r.umbrellas.length})}function Gt(C,R){return I(C,R,1.4)?!r.colliders.some(z=>z.r?Ct(C,R,z.x,z.z)<z.r+1:Math.abs(C-z.x)<z.hx+1&&Math.abs(R-z.z)<z.hz+1):!1}return r.walkable=Gt,r.groundHeight=(C,R)=>{let z=r.surface(C,R);if(z===ot.BRIDGE)return ln(R);if(z===ot.WATER)return Ee-3;for(let G of r.ramps){let V=C-G.x,W=R-G.z,J=V*G.s+W*G.c,ft=-V*G.c+W*G.s;if(Math.abs(J)<=G.len/2&&Math.abs(ft)<=G.wid/2)return(J+G.len/2)/G.len*G.h}return 0},r.footHeight=(C,R)=>{let z=r.groundHeight(C,R);if(z!==0)return z;let G=r.surface(C,R);return G===ot.ROAD||G===ot.BIKE||G===ot.TRAM?0:ke},r.isWater=(C,R)=>r.surface(C,R)===ot.WATER,r.lineOfSight=(C,R,z,G)=>{let V=Ct(C,R,z,G),W=Math.ceil(V/2);for(let J=1;J<W;J++){let ft=J/W;if(r.surface(C+(z-C)*ft,R+(G-R)*ft)===ot.BUILDING)return!1}return!0},_m(r),r}function ln(i){return Math.abs(i)>=zr?0:fm*(.5+.5*Math.cos(Math.PI*i/zr))}var mm={n:{x:0,z:-1},s:{x:0,z:1},e:{x:1,z:0},w:{x:-1,z:0}},gm={n:"s",s:"n",e:"w",w:"e"},xm={n:"e",e:"s",s:"w",w:"n"};function _m(i){i.other=(l,c)=>l.a===c?l.b:l.a,i.lane=(l,c,h)=>{let f=l.a===c,u=f?l.b:l.a;if(l.axis==="z"){let g=f?1:-1,m=c.x-g*h;return{x0:m,z0:c.z+g*c.hh,x1:m,z1:u.z-g*u.hh,dx:0,dz:g,to:u}}let d=f?1:-1,p=c.z+d*h;return{x0:c.x+d*c.hv,z0:p,x1:u.x-d*u.hv,z1:p,dx:d,dz:0,to:u}},i.exits=(l,c)=>{let h=[];l.legs[c]&&h.push({dir:c,e:l.legs[c],w:3});let f=xm[c];l.legs[f]&&h.push({dir:f,e:l.legs[f],w:1.4});let u=gm[f];return l.legs[u]&&!l.legs[c]&&h.push({dir:u,e:l.legs[u],w:1.4}),!h.length&&l.legs[u]&&h.push({dir:u,e:l.legs[u],w:1}),h},i.heading=(l,c)=>l.axis==="z"?l.a===c?"s":"n":l.a===c?"e":"w",i.dirVec=mm,i.nearestNode=(l,c)=>{let h=null,f=1/0;for(let u of i.nodes){let d=Ct(l,c,u.x,u.z);d<f&&(Math.sign(u.z)===Math.sign(c)||Math.abs(c)<74)&&(f=d,h=u)}return h},i.nearestEdge=(l,c)=>{let h=null,f=1/0;for(let u of i.edges){let d=u.axis==="x"?dt(l,u.a.x,u.b.x):u.a.x,p=u.axis==="z"?dt(c,u.a.z,u.b.z):u.a.z,g=Ct(l,c,d,p);g<f&&(f=g,h={e:u,x:d,z:p,d:g})}return h},i.route=(l,c)=>{let h=new Float64Array(i.nodes.length).fill(1/0),f=new Array(i.nodes.length).fill(null),u=new Set([l]);for(h[l.id]=0;u.size;){let p=null;for(let g of u)(!p||h[g.id]<h[p.id])&&(p=g);if(p===c)break;u.delete(p);for(let g in p.legs){let m=p.legs[g],x=i.other(m,p),v=h[p.id]+m.len;v<h[x.id]&&(h[x.id]=v,f[x.id]=p,u.add(x))}}if(h[c.id]===1/0)return[];let d=[];for(let p=c;p;p=f[p.id])d.unshift(p);return d};let t=[{x0:328,z0:110,x1:392,z1:166,gates:[[[360,102],[360,116]]]},{x0:-426,z0:71,x1:-158,z1:281.8,gates:[[[-290,288],[-291,272]],[[-153,142],[-166,142]]]}],e=(l,c)=>t.find(h=>l>h.x0&&l<h.x1&&c>h.z0&&c<h.z1);i.routePoints=(l,c,h,f)=>{let u=e(l,c),d=e(h,f);if(u===d)return u?o(u,l,c,h,f):a(l,c,h,f);let p=(y,M,w)=>y.gates.reduce((b,_)=>Ct(_[0][0],_[0][1],M,w)<Ct(b[0][0],b[0][1],M,w)?_:b).map(([b,_])=>({x:b,z:_})),g=[];if(u){let y=p(u,l,c);g=[...o(u,l,c,y[1].x,y[1].z),y[0]]}let m=[];if(d){let y=p(d,l,c);m=[y[0],y[1],...o(d,y[1].x,y[1].z,h,f)]}let x=g.length?g[g.length-1]:{x:l,z:c},v=m[0]??{x:h,z:f};return[...g,...a(x.x,x.z,v.x,v.z),...m.slice(1)]};let n=3,s=(l,c)=>[[0,0],[1.6,1.6],[-1.6,1.6],[1.6,-1.6],[-1.6,-1.6]].every(([h,f])=>i.surface(l+h,c+f)!==ot.BUILDING),r=(l,c)=>{let h=Ct(l.x,l.z,c.x,c.z);for(let f=0;f<=h;f+=1.5)if(!s(l.x+(c.x-l.x)*f/(h||1),l.z+(c.z-l.z)*f/(h||1)))return!1;return!0},o=(l,c,h,f,u)=>{let d={x:f,z:u};if(r({x:c,z:h},d))return[d];let p=Math.floor((l.x1-l.x0)/n),g=Math.floor((l.z1-l.z0)/n),m=(I,A)=>dt(Math.floor((A-l.z0)/n),0,g-1)*p+dt(Math.floor((I-l.x0)/n),0,p-1),x=I=>({x:l.x0+(I%p+.5)*n,z:l.z0+(Math.floor(I/p)+.5)*n}),v=m(c,h),y=m(f,u),M=new Int32Array(p*g).fill(-1);M[v]=v;let w=[v];for(let I=0;I<w.length&&M[y]<0;I++){let A=w[I],L=A%p;for(let U of[L>0?A-1:-1,L<p-1?A+1:-1,A-p,A+p]){if(U<0||U>=M.length||M[U]>=0)continue;let k=x(U);U!==y&&!s(k.x,k.z)||(M[U]=A,w.push(U))}}if(M[y]<0)return[d];let b=[d];for(let I=M[y];I!==v;I=M[I])b.unshift(x(I));let _=[],S={x:c,z:h};for(let I=0;I<b.length;I++){let A=b.length-1;for(;A>I&&!r(S,b[A]);)A--;_.push(b[A]),S=b[A],I=A}return _};i.keepRight=l=>Math.abs(l-ii)<11?5.45:2.1;let a=(l,c,h,f)=>{let u=i.nearestEdge(l,c),d=i.nearestEdge(h,f);if(u.e===d.e)return Ct(l,c,h,f)<30?[{x:h,z:f}]:[{x:d.x,z:d.z},{x:h,z:f}];let p=null,g=1/0;for(let m of[u.e.a,u.e.b])for(let x of[d.e.a,d.e.b]){let v=i.route(m,x);if(!v.length)continue;let y=Ct(u.x,u.z,m.x,m.z)+Ct(d.x,d.z,x.x,x.z);for(let M=1;M<v.length;M++)y+=Ct(v[M].x,v[M].z,v[M-1].x,v[M-1].z);y<g&&(g=y,p=v)}return[...(p??[]).map(m=>({x:m.x,z:m.z})),{x:d.x,z:d.z},{x:h,z:f}]};i.light=(l,c,h)=>{if(!l.signal)return"g";let f=(h+l.offset)%18,u=c==="z"?f:(f+9)%18;return u<6.2?"g":u<7.8?"y":"r"}}var Yi=16,Df=(i,t)=>(i+512)*1024+(t+512),aa=class{constructor(t){this.cells=new Map,this.stamp=0;for(let e of t)this.add(e)}add(t){t.mark=0,t.r===void 0&&(t.sin=Math.sin(t.yaw??0),t.cos=Math.cos(t.yaw??0));let e=t.r??Math.abs(t.hx*t.cos)+Math.abs(t.hz*t.sin),n=t.r??Math.abs(t.hx*t.sin)+Math.abs(t.hz*t.cos);for(let s=Math.floor((t.x-e)/Yi);s<=Math.floor((t.x+e)/Yi);s++)for(let r=Math.floor((t.z-n)/Yi);r<=Math.floor((t.z+n)/Yi);r++){let o=Df(s,r);this.cells.has(o)||this.cells.set(o,[]),this.cells.get(o).push(t)}}query(t,e,n,s){s.length=0,this.stamp++;for(let r=Math.floor((t-n)/Yi);r<=Math.floor((t+n)/Yi);r++)for(let o=Math.floor((e-n)/Yi);o<=Math.floor((e+n)/Yi);o++){let a=this.cells.get(Df(r,o));if(a)for(let l of a)l.mark!==this.stamp&&(l.mark=this.stamp,s.push(l))}return s}};function Tn(i,t,e,n){if(n.r!==void 0){let p=i-n.x,g=t-n.z,m=Math.hypot(p,g);return m>=e+n.r?null:m>1e-5?{nx:p/m,nz:g/m,depth:e+n.r-m}:{nx:1,nz:0,depth:e+n.r}}let s=i-n.x,r=t-n.z,o=s*n.cos-r*n.sin,a=s*n.sin+r*n.cos,l=dt(o,-n.hx,n.hx),c=dt(a,-n.hz,n.hz),h=o-l,f=a-c,u,d=Math.hypot(h,f);if(d>1e-5){if(d>=e)return null;h/=d,f/=d,u=e-d}else{let p=n.hx-Math.abs(o),g=n.hz-Math.abs(a);p<g?(h=Math.sign(o)||1,f=0,u=p+e):(h=0,f=Math.sign(a)||1,u=g+e)}return{nx:h*n.cos+f*n.sin,nz:-h*n.sin+f*n.cos,depth:u}}function ph(i,t){let e=i.x-t.x,n=i.z-t.z,s=1/0,r=0,o=0,a=[[i.cos,-i.sin],[i.sin,i.cos],[t.cos,-t.sin],[t.sin,t.cos]];for(let[u,d]of a){let p=i.hx*Math.abs(i.cos*u-i.sin*d)+i.hz*Math.abs(i.sin*u+i.cos*d),g=t.hx*Math.abs(t.cos*u-t.sin*d)+t.hz*Math.abs(t.sin*u+t.cos*d),m=e*u+n*d,x=p+g-Math.abs(m);if(x<=0)return null;if(x<s){s=x;let v=m<0?-1:1;r=u*v,o=d*v}}let l=0,c=0,h=0,f=(u,d)=>{for(let p of[-1,1])for(let g of[-1,1]){let m=u.x+p*u.hx*u.cos+g*u.hz*u.sin,x=u.z-p*u.hx*u.sin+g*u.hz*u.cos,v=m-d.x,y=x-d.z;Math.abs(v*d.cos-y*d.sin)<=d.hx+.02&&Math.abs(v*d.sin+y*d.cos)<=d.hz+.02&&(l+=m,c+=x,h++)}};return f(i,t),f(t,i),h?(l/=h,c/=h):(l=(i.x+t.x)/2,c=(i.z+t.z)/2),{nx:r,nz:o,depth:s,px:l,pz:c}}function Nf(i,t){let e=Tn(t.x,t.z,t.r,{...i,r:void 0});return e?{nx:-e.nx,nz:-e.nz,depth:e.depth,px:t.x-e.nx*t.r,pz:t.z-e.nz*t.r}:null}var Xn=.13,kf=.17,Uf=i=>i.gears??5,vm=(i,t)=>t<0?i.top*.3:i.top*.93*(t/Uf(i))**.92;function Ff(i,t,e){let n=i.spec,s=Math.abs(t),r=a=>Xn+(1-Xn)*(Math.abs(i.vf)/vm(n,a));if(i.shift=Math.max(0,i.shift-e),i.load=ae(i.load,i.shift>0?0:s,14,e),i.vf<-1||t<0&&i.vf<1?i.gear=-1:i.gear<1&&(i.gear=1),i.gear>0&&!i.shift&&i.grounded){let a=s>.8;i.gear<Uf(n)&&r(i.gear)>(a?.95:.66+.3*i.load)?(i.gear++,i.shift=kf):i.gear>1&&(a?r(i.gear-1)<.88:r(i.gear)<.34+.1*i.load)&&(i.gear--,i.shift=kf*.6)}let o=r(i.gear);return i.grounded?(i.gear<2&&(o=Math.max(o,Xn+s*.35)),o+=i.loose*s*.16):o=Xn+s*.9,i.rpm=ae(i.rpm,Math.min(1.02,o),i.grounded?14:6,e),i.shift>0?.3:1.13-.9*(i.rpm-.62)**2}var Of=9.8,ym={[ot.GRASS]:[.72,1.9],[ot.YARD]:[.92,.35],[ot.WALK]:[.97,.1],[ot.PLAZA]:[.97,.1]},Mm=[1,0],mh={hatch:{name:"Tuffer Kleintje",w:1.72,l:3.7,h:1.5,mass:950,acc:7,top:36,grip:1.35,drive:"f",turn:.9,soft:1.2,engine:"three",hp:100},sedan:{name:"Baron 300",w:1.84,l:4.6,h:1.45,mass:1350,acc:7.8,top:42,grip:1.4,drive:"r",turn:.82,engine:"four",hp:120},estate:{name:"Baron Combi",w:1.84,l:4.8,h:1.5,mass:1450,acc:7.2,top:40,grip:1.36,drive:"f",turn:.95,soft:1.1,engine:"four",hp:125},suv:{name:"Dijkgraaf",w:1.98,l:4.7,h:1.85,mass:1900,acc:7.2,top:39,grip:1.3,drive:"a",soft:1.35,engine:"six",hp:150},sport:{name:"Zoef R",w:1.92,l:4.3,h:1.2,mass:1200,acc:12,top:56,grip:1.75,drive:"r",turn:.9,gears:6,soft:.55,engine:"sport",hp:100},taxi:{name:"Baron Taxi",w:1.84,l:4.6,h:1.45,mass:1400,acc:8,top:43,grip:1.42,drive:"r",turn:.82,engine:"diesel",hp:120},van:{name:"Sjouwer",w:2,l:5.4,h:2.35,mass:2200,acc:6.2,top:35,grip:1.22,drive:"r",turn:1.15,soft:1.5,engine:"diesel",hp:160},truck:{name:"Sjouwer XXL",w:2.4,l:7.6,h:3.1,mass:5200,acc:5,top:30,grip:1.15,drive:"r",turn:1.25,gears:6,soft:1.3,engine:"truck",hp:260},limo:{name:"Baron Directie",w:1.9,l:5.6,h:1.45,mass:1900,acc:7.6,top:42,grip:1.36,drive:"r",turn:1.05,gears:6,soft:1.45,engine:"six",hp:160},wacht:{name:"Stadswacht",w:1.86,l:4.7,h:1.5,mass:1550,acc:9.6,top:48,grip:1.6,drive:"a",turn:.9,gears:6,soft:.8,engine:"five",hp:150,police:!0},wachtbus:{name:"Stadswacht bus",w:2.1,l:5.6,h:2.5,mass:2900,acc:8,top:42,grip:1.4,drive:"a",turn:1.1,soft:1.35,engine:"diesel",hp:260,police:!0},spuit:{name:"Waterkanon",w:2.5,l:7.8,h:3.2,mass:7500,acc:6,top:32,grip:1.25,drive:"a",turn:1.3,gears:6,soft:1.2,engine:"truck",hp:420,police:!0},fiets:{name:"Fiets",w:.5,l:1.8,h:1.1,mass:95,acc:5.5,top:11.5,grip:1.7,hp:40,bike:!0},bakfiets:{name:"Bakfiets",w:.85,l:2.4,h:1.1,mass:140,acc:4.6,top:10,grip:1.6,hp:60,bike:!0}},bm=1,la=class{constructor(t,e,n,s=0,r=8947848){let o=mh[t];this.id=bm++,this.type=t,this.spec=o,this.color=r,this.x=e,this.z=n,this.y=0,this.floor=0,this.climb=0,this.over=!1,this.vx=0,this.vz=0,this.vy=0,this.yaw=s,this.w=0,this.sin=Math.sin(s),this.cos=Math.cos(s),this.hx=o.w/2,this.hz=o.l/2,this.mass=o.mass,this.inertia=o.mass*(o.w*o.w+o.l*o.l)/12*1.25,this.throttle=0,this.brake=0,this.steer=0,this.hand=!1,this.steerAngle=0,this.wheelSpin=0,this.pitch=0,this.lean=0,this.roll=0,this.dive=0,this.heave=0,this.rollV=0,this.diveV=0,this.heaveV=0,this.surf=ot.ROAD,this.kerbs=[!1,!1],this.bump=0,this.scrape=0,this.hp=o.hp,this.grounded=!0,this.slip=0,this.speed=0,this.vf=0,this.gear=1,this.rpm=Xn,this.load=0,this.shift=0,this.loose=0,this.ax=0,this.ay=0,this.driver=null,this.ai=null,this.running=!1,this.burn=0,this.wreck=!1,this.sunk=0,this.siren=!1,this.jet=null,this.horn=0,this.dents=[],this.asleep=!1,this.locked=!1,this.gone=!1}get alive(){return!this.wreck&&!this.sunk}};function Bf(i,t,e){let n=Math.abs(i)/t,s=n<1?n*(1.5-.5*n*n):Math.max(e,1-(n-1)*.08);return i<0?-s:s}function Vf(i,t,e){let s=Math.abs(t)<Math.abs(i.steer)||t*i.steer<0?12:tn(12,8,dt(i.speed/30,0,1));i.steer+=dt(t-i.steer,-s*e,s*e)}function Wf(i,t,e){let n=i.spec;if(i.sunk){i.sunk+=t,i.vx*=1-1.5*t,i.vz*=1-1.5*t,i.x+=i.vx*t,i.z+=i.vz*t,i.y-=(i.sunk<2.5?.35:.9)*t,i.pitch=tn(i.pitch,.35,t),i.throttle=0;return}i.sin=Math.sin(i.yaw),i.cos=Math.cos(i.yaw);let s=i.sin,r=i.cos,o=-i.cos,a=i.sin,l=i.vx*s+i.vz*r,c=i.vx*o+i.vz*a,h=Math.hypot(l,c),f=i.driver&&!i.wreck,u=f?i.throttle:0,d=n.bike?1:Ff(i,u,t);if(i.scrape=Math.max(0,i.scrape-4*t),i.grounded){let _=f?i.brake:0;i.surf=e.surface(i.x,i.z);let[S,I]=ym[i.surf]??Mm,A=n.grip*S*Of,L=0;u>0&&(L=d*u*n.acc*Math.max(0,1-(Math.max(l,0)/n.top)**1.7)),u<0&&(L=u*n.acc*.7*Math.max(0,1-(Math.max(-l,0)/(n.top*.28))**2));let U=l;l+=L*t;let k=i.hand?A*tn(.42,.06,Math.abs(i.steer)*dt((h-3)/3,0,1)):0,H=.25+I+.0016*l*l+_*A*.95+k+(f?0:i.wreck?6:1.6)+(u===0&&!_?1.1:0);l=Math.abs(l)<=H*t?0:l-Math.sign(l)*H*t,i.ax=ae(i.ax,(l-U)/t,10,t);let B=dt(i.ax*.012,-.15,.1),K=n.drive==="r"?1:n.drive==="a"?.55:0,X=n.bike?0:Math.max(0,L),Q=Math.min(.6,X*(1-K)/(A*(.5-B))),Z=Math.min(.8,X*K/(A*(.5+B))),et=h>4&&l>0?Math.atan2(c,l):0,ht=n.bike?0:en(.09,.22,Math.abs(et));i.hand&&h>4?i.loose=1:K&&u>.5&&h>4&&(ht>.2||Z>.5&&Math.abs(i.steer)>.5)?i.loose=ae(i.loose,K*.75,3,t):i.loose=Math.max(0,i.loose-2.2*t);let wt=n.l*.6,qt=wt/2,tt=n.bike?.14:.11,ut=n.bike?.7:.62,zt=A*(.5-B)*Math.sqrt(1-Q*Q)*(1-.15*_)*(i.hand?1.15/n.grip:.96),Dt=A*(.5+B)*Math.sqrt(1-Z*Z)*(1-.25*_)*(i.hand?.45/n.grip:1-.45*i.loose),mt=(n.w*n.w+n.l*n.l)/12*(n.turn??1),Tt=A*qt/mt,be=Math.sqrt(A*wt/Math.tan(ut)),[Gt,C]=n.bike?[3,8]:i.loose>.3?[.5,2]:[be*.6,be*1.3],R=l<0?-1:1,z=R>0||i.hand?1:en(.25,.6,Math.abs(Math.atan2(c,-l))),G=dt((h-Gt)/(C-Gt),0,1)*z,V=R>0?ut:Math.min(ut,Math.atan(.75*A*wt/(l*l))),W=i.steer*et<0&&!i.hand?1-en(.24,.72,Math.abs(et)):1,J=n.bike?0:en(1,3,h)*en(.09,.22,Math.abs(Math.atan2(c,Math.abs(l)))),ft=i.hand?0:J*(1-Math.min(1,Math.abs(i.steer)*2)),Et=(i.steer*(.55+.45*Math.abs(i.steer))*W-R*Math.sign(c)*ft*.55)*tt,bt=-i.w,Ht=0,ee=0,N=t/2;for(let Se=0;Se<2;Se++){let de=R*Math.atan2(c+bt*qt,Math.max(Math.abs(l),1)),xe=dt(tn(i.steer*V,de+Et,G),-ut-ht*.2,ut+ht*.2);i.steerAngle+=dt(xe-i.steerAngle,-8*N,8*N);let gt=Math.max(Math.abs(l),2),Oe=Math.atan2(c+bt*qt,gt)-i.steerAngle*R;Ht=Math.atan2(c-bt*qt,gt);let Vt=-Bf(Oe,tt,.9)*zt,Yt=-Bf(Ht,i.hand?.45:tt*.92,.85)*Dt,P=bt+qt*(Vt-Yt)/mt*N;ee+=Math.max(0,R*Vt*Math.sin(i.steerAngle))*N;let E=Math.atan2(c,Math.max(Math.abs(l),1)),q=(R*(Vt+Yt)*Math.cos(E)-i.ax*Math.sin(E))/Math.max(h,4);P=tn(P,q*(1-ft),1-Math.exp(-N*tn(6+h*.4,i.hand?.9:4,i.loose)));let at=l*Math.tan(i.steerAngle)/wt*(1-ft);bt=tn(bt+dt(at-bt,-Tt*N,Tt*N),P,G),c+=tn(dt((at*qt-c)*Math.min(1,14*N),-A*N,A*N),(Vt+Yt)*N,G),i.ay=G*(Vt+Yt)+(1-G)*l*bt}l-=G*R*ee+(1-G)*bt*c*t,i.w=-bt,i.slip=G*Math.max(Math.abs(Ht)-tt*1.1,0)*h,_>.4&&h>9&&!n.bike&&(i.slip=Math.max(i.slip,1.6)),i.lean=tn(i.lean,dt(l*bt*.055,-.55,.55),7*t),i.vx=s*l+o*c,i.vz=r*l+a*c}else i.slip=0,i.ax=0,i.ay=0,i.w*=1-.4*t;n.bike||Sm(i,t),i.vf=l,i.speed=h,i.wheelSpin+=l/.33*t,i.x+=i.vx*t,i.z+=i.vz*t,i.yaw+=i.w*t,i.sin=Math.sin(i.yaw),i.cos=Math.cos(i.yaw);let p=e.groundHeight(i.x,i.z),g=p-i.floor,m=g*i.climb>0?Math.sign(g)*Math.min(Math.abs(g),Math.abs(i.climb))/t:0;i.vy-=Of*1.5*t;let x=i.y+i.vy*t;if(i.grounded&&p>i.y+1.2)i.y=x<0?0:x;else if(x<=p+.02){let _=m-i.vy;_>1.5&&(i.heaveV-=Math.min(_,10)*.16,_>7&&i.y-i.floor>.02?i.landed=_:i.bump=Math.max(i.bump,Math.min(1,_/8))),i.bump=Math.max(i.bump,Math.min(1,(Math.min(g,p-i.y)-m*t-.05)*4)),i.y=Math.min(p,i.y+(5+Math.max(0,m))*t),i.vy=dt(m,-6,9),i.grounded=!0}else i.y=x,i.grounded=x-p<.12;i.floor=p,i.climb=g,i.y<Ee+.3&&e.isWater(i.x,i.z)&&(i.sunk=.01,i.splash=!0,i.siren=!1);let v=n.l*.32,y=e.groundHeight(i.x+i.sin*v,i.z+i.cos*v),M=e.groundHeight(i.x-i.sin*v,i.z-i.cos*v),w=Math.max(Math.abs(y-p),Math.abs(M-p))>v*.3;w||(Hf(i,0,e.footHeight(i.x+i.sin*v,i.z+i.cos*v)-y>.06),Hf(i,1,e.footHeight(i.x-i.sin*v,i.z-i.cos*v)-M>.06));let b=i.grounded&&!w?-Math.atan2(y-M,v*2):i.pitch+(i.grounded?0:.35*t);i.pitch=tn(i.pitch,b,i.grounded?Math.min(1,14*t):1)}function Hf(i,t,e){if(i.kerbs[t]===e||(i.kerbs[t]=e,!i.grounded||i.speed<1.5))return;let n=dt(i.speed/16,.15,1);i.bump=Math.max(i.bump,n),i.heaveV+=(e?.4:-.25)*n,i.diveV+=(t?.5:-.5)*(e?1:-.6)*n}function Sm(i,t){let e=i.spec.soft??1,n=95/e,s=8/Math.sqrt(e);i.rollV+=((-i.ay*.0052*e-i.roll)*n-i.rollV*s)*t,i.diveV+=((-i.ax*.0038*e-i.dive)*n-i.diveV*s)*t,i.heaveV+=(-i.heave*n*1.4-i.heaveV*s)*t,i.roll=dt(i.roll+i.rollV*t,-.14,.14),i.dive=dt(i.dive+i.diveV*t,-.1,.1),i.heave=dt(i.heave+i.heaveV*t,-.14,.12)}var wm=i=>i.spec.bike||Math.abs(i.roll)+Math.abs(i.dive)+Math.abs(i.heave)<.002&&Math.abs(i.rollV)+Math.abs(i.diveV)+Math.abs(i.heaveV)<.01,Xf=i=>i.speed<.04&&Math.abs(i.w)<.02&&i.grounded&&!i.sunk&&wm(i),_s=i=>{i.siren=!1,i.jet=null};function qf(i,t,e,n,s){let r=e.px-i.x,o=e.pz-i.z,a=t?e.px-t.x:0,l=t?e.pz-t.z:0,c=()=>[i.vx+i.w*o-(t?t.vx+t.w*l:0),i.vz-i.w*r-(t?t.vz-t.w*a:0)],h=(y,M,w)=>{i.vx+=y*w/i.mass,i.vz+=M*w/i.mass,i.w+=(o*y-r*M)*w/i.inertia,t&&(t.vx-=y*w/t.mass,t.vz-=M*w/t.mass,t.w-=(l*y-a*M)*w/t.inertia,i.asleep=t.asleep=!1)},f=(y,M)=>{let w=o*y-r*M,b=1/i.mass+w*w/i.inertia;if(t){let _=l*y-a*M;b+=1/t.mass+_*_/t.inertia}return 1/b},[u,d]=c(),p=u*e.nx+d*e.nz;if(p>=0)return 0;let g=-(1+n)*p*f(e.nx,e.nz);h(e.nx,e.nz,g),[u,d]=c();let m=-e.nz,x=e.nx,v=u*m+d*x;return h(m,x,dt(-v*f(m,x),-g*s,g*s)),i.w=dt(i.w,-5,5),t&&(t.w=dt(t.w,-5,5)),-p}var Yf=(i,t,e,n)=>{i.scrape=Math.max(i.scrape,Math.min(1,Math.max(0,Math.abs(e*n.nx-t*n.nz)-1.5)/15))},Gf=[];function Zf(i,t,e){t.query(i.x,i.z,i.hz+1,Gf);let n=!1;for(let s of Gf){let r=s.kind==="ramp",o=i.y+(r?Math.abs(i.pitch)*i.hz:0)>s.top-.35;if(o&&!r||s.kind==="rail"&&i.y<-.5)continue;let a=s.r!==void 0?Nf(i,s):ph(i,s);if(!a)continue;if(r&&(o||i.over)){if(n=!0,o)continue;a.depth=0}i.x+=a.nx*a.depth,i.z+=a.nz*a.depth,Yf(i,i.vx,i.vz,a);let l=qf(i,null,a,.18,.25);l>.5&&e(i,null,l,a,s)}i.over=n}function gh(i,t,e){let n=i.x-t.x,s=i.z-t.z,r=i.hz+t.hz+.5;if(n*n+s*s>r*r||Math.abs(i.y-t.y)>1.6)return;let o=ph(i,t);if(!o)return;let a=1/i.mass+1/t.mass,l=t.fixed?1:i.fixed?0:1/i.mass/a;i.x+=o.nx*o.depth*l,i.z+=o.nz*o.depth*l,t.x-=o.nx*o.depth*(1-l),t.z-=o.nz*o.depth*(1-l);for(let h of[i,t])h.scrape!==void 0&&Yf(h,i.vx-t.vx,i.vz-t.vz,o);let c=qf(i,t,o,.2,.3);c>.5&&e(i,t,c,o,null)}var $f=[10134440,2830131,15000282,8003362,2047324,5991770,11897402,3753807,12896457,4600394,13787180],xh=["hatch","hatch","sedan","sedan","estate","suv","taxi","van","van","truck","sport"],Lr=(i,t=Math.random)=>({taxi:2369836,wacht:15922419,wachtbus:15922419,spuit:15922419})[i]??$f[Math.floor(t()*$f.length)],zi=class{constructor(t,e,n,s,r=0){this.city=t,this.v=e,this.bike=!!e.spec.bike,this.pts=[],this.i=0,this.cruise=this.bike?4.6+Math.random()*1.6:10+Math.random()*3.5,this.stuck=0,this.wait=0,this.blocked=null,this.think=Math.random()*.1,this.limit=this.cruise,this.panic=0,this.enter(n,s,r)}enter(t,e,n=0){let s=this.city.lane(t,e,this.bike?t.bike:t.lane);this.edge=t,this.from=e,this.lane=s,this.to=s.to;let r=Math.hypot(s.x1-s.x0,s.z1-s.z0),o=Math.max(2,Math.ceil(r/6));for(let u=0;u<=o;u++){let d=u/o;d*r<n||this.pts.push({x:s.x0+(s.x1-s.x0)*d,z:s.z0+(s.z1-s.z0)*d,turn:!1})}this.pts[this.pts.length-1].stop=s.to;let a=this.city.heading(t,e),l=this.city.exits(s.to,a),c=0;for(let u of l)c+=u.w;let h=Math.random()*c;this.next=l[l.length-1];for(let u of l)if(h-=u.w,h<=0){this.next=u;break}let f=this.city.lane(this.next.e,s.to,this.bike?this.next.e.bike:this.next.e.lane);if(this.next.dir!==a){let u=s.dx?f.x0:s.x1,d=s.dx?s.z1:f.z0;for(let p=1;p<7;p++){let g=p/7,m=1-g;this.pts.push({x:m*m*s.x1+2*m*g*u+g*g*f.x0,z:m*m*s.z1+2*m*g*d+g*g*f.z0,turn:!0})}}this.axis=t.axis}update(t,e){let n=this.v;for(;this.i<this.pts.length-2;){let f=this.pts[this.i],u=this.pts[this.i+1];if((n.x-f.x)*(u.x-f.x)+(n.z-f.z)*(u.z-f.z)<0&&Ct(n.x,n.z,f.x,f.z)>1.5||Ct(n.x,n.z,f.x,f.z)>14&&(n.x-f.x)*(u.x-f.x)+(n.z-f.z)*(u.z-f.z)<0)break;this.i++}this.pts.length-this.i<9&&this.enter(this.next.e,this.to),this.i>40&&(this.pts.splice(0,30),this.i-=30);let s=this.bike?2.2+n.speed*.3:3.2+n.speed*.42,r=this.i,o=Ct(n.x,n.z,this.pts[r].x,this.pts[r].z);for(;r<this.pts.length-1&&o<s;)o+=Ct(this.pts[r].x,this.pts[r].z,this.pts[r+1].x,this.pts[r+1].z),r++;let a=this.pts[r],l=Ze(Math.atan2(a.x-n.x,a.z-n.z)-n.yaw);n.steer=dt(-l*2.4,-1,1),this.think-=t,this.think<=0&&(this.think=.1,this.limit=this.assess(e));let c=this.panic>0?this.limit*1.7:this.limit;Math.abs(l)>.5&&(c=Math.min(c,5)),this.panic=Math.max(0,this.panic-t);let h=c-n.vf;n.throttle=h>.3?dt(h*.35,.12,this.bike?1:.75):0,n.brake=h<-.6?dt(-h*.22,.1,1):c<.2?.6:0,n.hand=!1,n.speed<.5&&!this.atLight?this.stuck+=t:this.stuck=Math.max(0,this.stuck-t*3),this.stuck>6&&(this.back=1.1,this.stuck=2.5),this.back>0&&(this.back-=t,n.brake=0,n.throttle=-.6,n.steer=-n.steer)}assess(t){let e=this.v,n=this.cruise;this.atLight=!1;let s=5+e.vf*e.vf/9,r=Ct(e.x,e.z,this.pts[this.i].x,this.pts[this.i].z),o=this.pts[this.i],a=[];for(let h=this.i;h<this.pts.length&&r<s+16;h++){let f=this.pts[h];if(h>this.i&&(r+=Ct(f.x,f.z,o.x,o.z)),o=f,f.turn&&(n=Math.min(n,(this.bike?3.6:5.6)+r*.35)),f.stop){let u=this.city.light(f.stop,this.axis,t.time),d=r-e.hz-5.2;!(this.bike&&this.next.dir==="x")&&d>-1.5&&(u==="r"||u==="y"&&d>e.vf*e.vf/11)&&this.panic<=0&&(n=Math.min(n,d<.6?0:Math.sqrt(2*3.2*d)),d<3&&(this.atLight=!0))}r<s+12&&a.push(f,r)}this.blocked=null;let l=(h,f,u)=>{let d=h.x-e.x,p=h.z-e.z,g=d*e.sin+p*e.cos;if(g<.2||g>s+14)return;let m=Math.abs(-d*e.cos+p*e.sin);if(g>7)for(let M=0;M<a.length;M+=2)m=Math.min(m,Math.max(0,Ct(h.x,h.z,a[M].x,a[M].z)-3));if(m>e.hx+f+.25)return;let x=g-e.hz-f-(this.bike?.6:1.7),v=Math.max(0,u),y=x<.3?Math.min(v,0):Math.sqrt(v*v+2*3.4*x);y<n&&(n=y,this.blocked=h)};for(let h of t.vehicles){if(h===e||Math.abs(h.x-e.x)>45||Math.abs(h.z-e.z)>45)continue;let f=Math.abs(h.sin*e.sin+h.cos*e.cos),u=f*h.hz+(1-f)*h.hx,d=f*h.hx+(1-f)*h.hz,p=h.x-e.x,g=h.z-e.z,m=p*e.sin+g*e.cos;if(m<.2||m>s+14||Math.abs(-p*e.cos+g*e.sin)>e.hx+d+.3)continue;let v=h.vx*e.sin+h.vz*e.cos,y=m-e.hz-u-(this.bike?.7:1.8),M=y<.3?0:Math.sqrt(Math.max(0,v)**2+2*3.4*y);M<n&&(n=M,this.blocked=h)}for(let h of t.peds)!h.inVehicle&&Math.abs(h.x-e.x)<26&&Math.abs(h.z-e.z)<26&&l(h,.5,0);let c=t.player;return!c.vehicle&&Math.abs(c.x-e.x)<30&&Math.abs(c.z-e.z)<30&&l(c,.6,0),this.panic>0&&(n=Math.max(n,7)),this.blocked&&e.speed<1&&!this.bike&&Math.random()<.012&&!this.atLight&&(e.horn=.5),n}},Gs=class{constructor(t,e,n){this.city=t,this.line=t.tram,this.dir=n,this.z=e,this.v=8,this.dwell=0,this.lastStop=null,this.bell=0,this.cars=[0,1,2].map(()=>({tram:this,x:0,z:0,y:0,hx:1.25,hz:5,sin:0,cos:1,yaw:0,pitch:0,vx:0,vz:0,w:0,mass:6e4,inertia:1e9,fixed:!0,spec:{l:10,w:2.5},speed:0})),this.place()}place(){this.cars.forEach((t,e)=>{t.x=this.line.x-this.dir*this.line.offset,t.z=this.z-this.dir*(5+e*10.3),t.y=this.city.groundHeight(t.x,t.z),t.cos=this.dir,t.sin=0,t.yaw=this.dir>0?0:Math.PI;let n=this.city.groundHeight(t.x,t.z+this.dir*4),s=this.city.groundHeight(t.x,t.z-this.dir*4);t.pitch=-Math.atan2(n-s,8),t.vz=this.v*this.dir,t.speed=this.v,t.vx=0,t.w=0,t.hidden=t.z<this.line.z0||t.z>this.line.z1})}update(t,e){let{stops:n,z0:s,z1:r}=this.line,o=12,a=f=>(f-this.z)*this.dir;for(let f of n){let u=a(f);u>-1&&u<40&&this.lastStop!==f&&(o=Math.min(o,Math.sqrt(Math.max(0,2*1.6*u))),u<.6&&(this.lastStop=f,this.dwell=5))}this.dwell>0&&(this.dwell-=t,o=0);for(let f of this.city.nodes){if(f.x!==this.line.x)continue;let u=a(f.z)-f.hh-4;u>-1&&u<45&&this.city.light(f,"z",e.time)!=="g"&&(o=Math.min(o,Math.sqrt(Math.max(0,2*1.8*u))))}let l=this.cars[0].x,c=(f,u)=>{let d=a(f.z);d>0&&d<26&&Math.abs(f.x-l)<1.4+u&&(o=Math.min(o,Math.sqrt(Math.max(0,2*2.4*(d-4.5)))),this.bell<=0&&(this.bell=1.6,e.fx.sound("tram",l,this.z)))};for(let f of e.vehicles)c(f,f.hx+.2);e.player.vehicle||c(e.player,.5),this.bell-=t,this.v+=dt(o-this.v,-2.6*t,1.3*t),this.z+=this.v*this.dir*t;let h=32;(this.dir>0&&this.z>r+h||this.dir<0&&this.z<s-h)&&(this.dir*=-1,this.lastStop=null,this.v=4,this.z=this.dir>0?s:r),this.place()}},ca=class{constructor(t){this.game=t,this.timer=0,this.parked=new Map,this.cars=26,this.bikes=12}hidden(t,e,n){let s=this.game,r=s.player,o=Ct(t,e,r.x,r.z);return o<n?!1:o>165||!s.city.lineOfSight(r.x,r.z,t,e)?!0:o>60&&(t-r.x)*s.view.x+(e-r.z)*s.view.z<-.2*o}clear(t,e,n){return!this.game.vehicles.some(s=>Ct(s.x,s.z,t,e)<n+s.hz)}spawnOnLane(t,e,n){let s=this.game,r=s.player;for(let o=0;o<14;o++){let a=s.city.edges[Math.floor(Math.random()*s.city.edges.length)],l=Math.random()<.5?a.a:a.b,c=s.city.lane(a,l,mh[t].bike?a.bike:a.lane),h=Math.hypot(c.x1-c.x0,c.z1-c.z0),f=6+Math.random()*Math.max(1,h-24),u=c.x0+c.dx*f,d=c.z0+c.dz*f;if(Ct(u,d,r.x,r.z)>n||!this.hidden(u,d,e)||!this.clear(u,d,7))continue;let g=s.addVehicle(t,u,d,Math.atan2(c.dx,c.dz),Lr(t));return g.y=s.city.groundHeight(u,d),g.driver=s.makeDriver(g),g.ai=new zi(s.city,g,a,l,f+2),g.vx=c.dx*6,g.vz=c.dz*6,g.spec.bike&&(g.vx*=.6,g.vz*=.6),g}return null}update(t){if(this.timer-=t,this.timer>0)return;this.timer=.25;let e=this.game,n=e.player,s=0,r=0;for(let a of e.vehicles){if(a.keep||a===n.vehicle||a===n.lastVehicle)continue;let l=Ct(a.x,a.z,n.x,n.z),c=a.wreck||a.sunk>6||!a.driver;if(l>215||l>120&&(c||a.ai?.stuck>5)&&this.hidden(a.x,a.z,90)||a.sunk>9){a.gone=!0;continue}a.ai instanceof zi&&(a.spec.bike?r++:s++)}let o=e.heat.level;s<this.cars-o*2&&this.spawnOnLane(xh[Math.floor(Math.random()*xh.length)],70,200),r<this.bikes&&this.spawnOnLane(Math.random()<.12?"bakfiets":"fiets",45,140);for(let[a,l]of[[e.city.parking,!1],[e.city.bikeRacks,!0]])for(let c of a){if(!l&&!c.used)continue;let h=Math.max(Math.abs(c.x-n.x),Math.abs(c.z-n.z)),f=l?80:130,u=this.parked.get(c);if(!u&&h<f&&!c.taken&&(h>45||this.fresh)){if(!this.clear(c.x,c.z,1.2))continue;let d=l?"fiets":xh[Math.floor(((c.x*13+c.z*7)%11+11)%11)],p=e.addVehicle(d==="truck"?"van":d,c.x,c.z,c.yaw,Lr(d));p.asleep=!0,p.parkedAt=c,this.parked.set(c,p)}else u&&(h>f+45||u.gone)&&(Ct(u.x,u.z,c.x,c.z)>6&&!u.gone?u.parkedAt=null:u.gone=!0,this.parked.delete(c))}this.fresh=!1}};var Kf=[3095366,7024435,3757119,11569724,8160136,2237994,11033146,3956608,5849195,14209732,2054742],Em=[2238510,3096405,4866616,1776928,5791072],_h=[15780004,14263418,11959376,9067064,6241576,16111805],vh=[2759956,7031338,12884562,1314830,9211020,10834218,14866109],Tm=[13121325,2060171,15906354,2238510,4160846,14711456,15394522,5914490],si=i=>i[Math.floor(Math.random()*i.length)],Am={bump:["Oi. Pavement is shared.","Do I look like a door?","Sorry. No, wait. You are sorry.","Personal space. Two metres. Tradition.","Lovely. Wet AND shoved."],hit:["I have a dentist for this!","My sandwich!","That is going in the neighbourhood app!","I only came out for milk!","Unbelievable. Truly average violence."],flee:["Not in this weather!","I am going home!","Somebody call somebody!","I knew I should have stayed in Gouda!","Run! But carefully, it is slippery!"],jack:["That is a lease!","My child seat is in there!","The clutch sticks, just so you know!","Take it. The MOT is due.","Not again!"],bike:["Hey! That one was already stolen!","My bike! Well. A bike.","It has no brakes! Enjoy!"],idle:["Nice weather for ducks.","It is not rain, it is atmosphere.","Just act normal.","Eight euros for a coffee.","The tram is late. Again.","You call this summer?","Dry spell at four, they said.","They are building another tower."],officer:["Come along, please!","Stop! In a calm manner!","That is a fine. That is also a fine!","I have a form for this!","Halt! I am wearing the wrong shoes!"],guard:["Restricted area!","You got a visitor badge?","Kees said no humans!"]},Rm=1,An=class{constructor(t,e,n="ped"){this.id=Rm++,this.role=n,this.x=t,this.z=e,this.y=0,this.vx=0,this.vz=0,this.vy=0,this.yaw=Math.random()*6.28,this.r=.32,this.hp=n==="ped"?45:70,this.maxHp=this.hp,this.state="walk",this.pose="walk",this.phase=Math.random()*6,this.gait=0,this.down=0,this.act=0,this.actKind=null,this.pace=1.15+Math.random()*.6,this.look=n==="officer"?{coat:1850194,pants:1450540,skin:si(_h),hair:si(vh),hat:"cap",hatColor:1850194,vest:14149962}:n==="guard"?{coat:2304302,pants:2304302,skin:si(_h),hair:si(vh),hat:"helmet",hatColor:3989759}:{coat:si(Kf),pants:si(Em),skin:si(_h),hair:si(vh),hat:Math.random()<.25?"beanie":null,hatColor:si(Kf),brolly:Math.random()<.55?si(Tm):null,scale:.92+Math.random()*.16},this.sayCool=0,this.stuck=0}get up(){return this.down<=0}},Jf=[];function Zi(i,t,e,n,s,r=12){let{city:o,world:a}=s;i.down>0?(i.vx=ae(i.vx,0,i.airborne?.2:4,n),i.vz=ae(i.vz,0,i.airborne?.2:4,n)):(i.vx=ae(i.vx,t,r,n),i.vz=ae(i.vz,e,r,n)),i.x+=i.vx*n,i.z+=i.vz*n,a.query(i.x,i.z,1.2,Jf);let l=!1;for(let u of Jf){if(i.y>u.top-.2||u.kind==="rail"&&i.y<-.5)continue;let d=Tn(i.x,i.z,i.r,u);if(!d)continue;i.x+=d.nx*d.depth,i.z+=d.nz*d.depth;let p=i.vx*d.nx+i.vz*d.nz;p<0&&(i.vx-=p*d.nx,i.vz-=p*d.nz),l=!0}let c=Math.hypot(i.vx,i.vz);if(i.gait=c,i.phase+=c*n*(c>3?1.9:2.5),(o.isWater(i.x,i.z)||o.surface(i.x,i.z)===ot.BRIDGE&&i.y<-.5)&&i.y<.6)return!i.swim&&i.y<Ee+.4&&(i.swim=!0,i.down=0,s.fx.burst("splash",i.x,Ee,i.z,1),s.fx.sound("splash",i.x,i.z)),i.vy=i.swim?0:i.vy-18*n,i.y=i.swim?ae(i.y,Ee-1.05,6,n):i.y+i.vy*n,i.airborne=!i.swim,l;i.swim&&(i.swim=!1,i.y=0,i.vy=0,i.climbed=.5);let f=o.footHeight(i.x,i.z);return i.vy-=20*n,i.y+=i.vy*n,i.y<=f?(i.y=i.y<f-.3?f:ae(i.y,f,25,n),i.vy=0,i.airborne=!1):i.y-f<.35&&i.vy<=0?(i.y=ae(i.y,f,18,n),i.airborne=!1,i.vy=0):i.airborne=!0,l}function Yn(i,t,e,n,s,r){i.immune>0||(i.vx=t,i.vz=e,i.vy=n,i.y+=.1,i.airborne=!0,i.down=Math.max(i.down,s),i.fallYaw=Math.atan2(t,e),i.spin=(Math.random()-.5)*8,i.state="down",r.fx.sound("thud",i.x,i.z))}function qn(i,t,e,n=1){i.sayCool>0||Math.random()>n||(i.sayCool=5+Math.random()*5,e.fx.say(i,si(Am[t])))}function Mh(i,t,e){if(i.sayCool-=t,i.act=Math.max(0,i.act-t),i.down>0){Zi(i,0,0,t,e),i.airborne||(i.down-=t),i.down<=0&&(i.hp=i.maxHp,i.state=i.role==="ped"?"flee":"walk",i.fear=6,i.threat={x:e.player.x,z:e.player.z},i.role==="ped"&&qn(i,"hit",e,.7));return}if(i.swim){let o=i.z>0?1:-1;Zi(i,0,o*1.8,t,e,4),i.yaw=o>0?0:Math.PI;return}let n=0,s=0;if(i.state==="flee"){i.fear-=t;let o=Math.atan2(i.x-i.threat.x,i.z-i.threat.z)+(i.veer??0);n=Math.sin(o)*5.2,s=Math.cos(o)*5.2,i.fear<=0&&(i.state="walk",i.goal=null)}else if(i.state==="idle")i.idle-=t,i.idle<=0&&(i.state="walk");else{i.goal||Cm(i,e);let o=i.goal,a=o.x-i.x,l=o.z-i.z,c=Math.hypot(a,l);if(c<.7)Im(i,e);else if(i.waiting){let h=i.waiting.node;(e.city.light(h,i.waiting.axis,e.time)==="r"||(i.waited+=t)>12)&&(i.waiting=null)}else n=a/c*i.pace,s=l/c*i.pace}for(let o of e.peds){if(o===i||Math.abs(o.x-i.x)>1||Math.abs(o.z-i.z)>1)continue;let a=Ct(i.x,i.z,o.x,o.z);a<.8&&a>.01&&(n+=(i.x-o.x)/a*.8,s+=(i.z-o.z)/a*.8)}for(let o of e.vehicles){if(o.speed<7||Math.abs(o.x-i.x)>16||Math.abs(o.z-i.z)>16)continue;let a=i.x-o.x,l=i.z-o.z,c=(a*o.vx+l*o.vz)/o.speed,h=(a*o.vz-l*o.vx)/o.speed;if(c>0&&c<o.speed*.75&&Math.abs(h)<o.hx+.9){let f=h>0?1:-1;Math.random()<.5&&(n=o.vz/o.speed*f*6,s=-o.vx/o.speed*f*6),qn(i,"flee",e,.05)}}let r=Zi(i,n,s,t,e);i.gait>.2&&(i.yaw=gs(i.yaw,Math.atan2(i.vx,i.vz),9,t)),r&&i.gait<.4&&(n||s)?(i.stuck+=t,i.stuck>1.2&&(i.stuck=0,i.goal=null,i.veer=(Math.random()-.5)*2.5)):i.stuck=0}function Dr(i,t,e,n,s){i.role!=="ped"||i.down>0||(i.state!=="flee"&&qn(i,"flee",s,.25),i.state="flee",i.fear=n,i.threat={x:t,z:e},i.veer=(Math.random()-.5)*.9)}function jf(i){let e=[];i.rings=i.blocks.map((n,s)=>[[n.x0+2.6,n.z0+2.6],[n.x1-2.6,n.z0+2.6],[n.x1-2.6,n.z1-2.6],[n.x0+2.6,n.z1-2.6]].map(([r,o],a)=>{let l={x:r,z:o,block:s,k:a,cross:[]};return e.push(l),l}));for(let n of e)for(let s of e){if(n.block===s.block)continue;let r=Math.abs(n.x-s.x),o=Math.abs(n.z-s.z);(r<.5&&o<26||o<.5&&r<26)&&n.cross.push({to:s,axis:r<.5?"x":"z",node:i.nearestNode((n.x+s.x)/2,(n.z+s.z)/2)})}}function Cm(i,t){let e=null,n=1/0;for(let s of t.city.rings)for(let r=0;r<4;r++){let o=s[r],a=s[(r+1)%4],l=Ct(o.x,o.z,a.x,a.z),c=dt(((i.x-o.x)*(a.x-o.x)+(i.z-o.z)*(a.z-o.z))/(l*l),0,1),h=Ct(i.x,i.z,o.x+(a.x-o.x)*c,o.z+(a.z-o.z)*c);h<n&&(n=h,e={ring:s,k:r,x:o.x+(a.x-o.x)*c,z:o.z+(a.z-o.z)*c})}i.spin2=Math.random()<.5?1:-1,i.ring=e.ring,i.corner=i.spin2>0?e.k:(e.k+1)%4,i.goal=n>1.2?{x:e.x,z:e.z}:yh(i.ring[i.corner=(i.corner+i.spin2+4)%4])}var yh=i=>({x:i.x+(Math.random()-.5)*1.6,z:i.z+(Math.random()-.5)*1.6});function Im(i,t){let e=i.ring[i.corner];if(Ct(e.x,e.z,i.x,i.z)<3&&e.cross.length&&Math.random()<.4){let n=e.cross[Math.floor(Math.random()*e.cross.length)];i.waiting={node:n.node,axis:n.axis},i.waited=0,i.ring=t.city.rings[n.to.block],i.corner=n.to.k,i.goal=yh(n.to);return}i.corner=(i.corner+i.spin2+4)%4,i.goal=yh(i.ring[i.corner]),Math.random()<.12&&(i.state="idle",i.idle=3+Math.random()*6,qn(i,"idle",t,.6))}function ha(i,t){let e=i.player;for(let r of i.peds)!r.keep&&Ct(r.x,r.z,e.x,e.z)>125&&(r.gone=!0);if(i.peds.reduce((r,o)=>r+(o.role==="ped"?1:0),0)>=t)return;let s=i.city.rings.filter(r=>e.x>r[0].x-95&&e.x<r[2].x+95&&e.z>r[0].z-95&&e.z<r[2].z+95);if(s.length)for(let r=0;r<8;r++){let o=s[Math.floor(Math.random()*s.length)],a=Math.floor(Math.random()*4),l=o[a],c=o[(a+1)%4],h=Math.random(),f=l.x+(c.x-l.x)*h,u=l.z+(c.z-l.z)*h,d=Ct(f,u,e.x,e.z);if(d>110||!(i.warm?d>8:i.population.hidden(f,u,38))||i.city.surface(f,u)!==ot.WALK)continue;let p=new An(f,u);p.y=.12,i.peds.push(p);return}}function Qf(i,t,e){if(i.sayCool-=t,i.act=Math.max(0,i.act-t),i.cool=Math.max(0,(i.cool??0)-t),i.down>0||i.swim){Mh(i,t,e);return}let n=e.player,s=i.role==="guard",r=Ct(i.x,i.z,n.x,n.z),o=n.free&&(s?i.alert>0:e.heat.level>0);s&&(n.free&&r<(n.brolly?7:15)&&e.city.lineOfSight(i.x,i.z,n.x,n.z)&&e.guardsActive&&(i.alert>0||qn(i,"guard",e),i.alert=9),i.alert=Math.max(0,(i.alert??0)-t));let a=i.post?.x??i.x,l=i.post?.z??i.z,c=1.6;if(o){let m=s||e.heat.unseen<1.5;if(a=m?n.x:e.heat.last.x,l=m?n.z:e.heat.last.z,c=s?5.4:5.9,qn(i,s?"guard":"officer",e,.004),n.vehicle&&n.vehicle.speed>6&&i.car?.alive&&Ct(i.x,i.z,i.car.x,i.car.z)<25&&(a=i.car.x,l=i.car.z,Ct(i.x,i.z,a,l)<3.4)){i.gone=!0,i.car.crew=(i.car.crew??0)+1,i.car.driver??=e.makeDriver(i.car);return}let x=n.vehicle?n.vehicle.hx+1.5:1.25;r<x+.4?(c=r<x*.8?0:c,(s||e.heat.level>=3&&!n.vehicle)&&i.cool<=0&&!n.vehicle&&(i.cool=1.1,i.act=.35,i.actKind="punch",n.hurt(s?12:9,e,(n.x-i.x)/r,(n.z-i.z)/r)),!s&&(!n.vehicle||n.vehicle.speed<2.5)&&(n.held=Math.max(n.held,.2))):!s&&e.heat.level>=3&&r<24&&r>3&&i.cool<=0&&e.city.lineOfSight(i.x,i.z,n.x,n.z)&&(i.cool=1.3+Math.random(),i.act=.3,i.actKind="shoot",e.shootPellet(i,n))}else if(i.car&&!s&&(a=i.car.x,l=i.car.z,Ct(i.x,i.z,a,l)<3.4)){i.gone=!0,i.car.crew=(i.car.crew??0)+1,i.car.driver??=e.makeDriver(i.car);return}let h=a-i.x,f=l-i.z,u=Math.hypot(h,f),d=0,p=0;if(u>.6&&c){let m=Math.atan2(h,f)+(i.sidestep>0?i.sideDir*1.35:0);d=Math.sin(m)*c,p=Math.cos(m)*c}i.sidestep=Math.max(0,(i.sidestep??0)-t),Zi(i,d,p,t,e)&&i.gait<c*.4&&u>1.5&&(i.sidestep=.9,i.sideDir=Math.random()<.5?1:-1),i.gait>.3?i.yaw=gs(i.yaw,Math.atan2(i.vx,i.vz),12,t):o&&(i.yaw+=Ze(Math.atan2(n.x-i.x,n.z-i.z)-i.yaw)*Math.min(1,10*t))}var ua=class{constructor(){this.points=0,this.unseen=0,this.last={x:0,z:0},this.seen=!1,this.peak=0,this.lock=0}get level(){return Math.min(5,Math.ceil(this.points))}get need(){return 8+this.level*5}crime(t,e,n,s,r=!1){if(s.peace||!r&&!(s.peds.some(c=>c.down<=0&&Ct(c.x,c.z,e,n)<(c.role==="officer"?70:38))||s.vehicles.some(c=>c.driver&&c!==s.player.vehicle&&Ct(c.x,c.z,e,n)<45)))return;let o=this.level,a=t>=1?5:this.points<1?1:4.4;this.points=dt(Math.max(this.points+t*(this.points>2?.55:1),this.points<.01&&t>.3?.6:0),0,Math.max(a,this.points)),this.unseen=Math.min(this.unseen,1),this.last={x:e,z:n},this.level>o&&s.fx.sound("heat")}set(t,e){this.points=t,this.unseen=0,this.last={x:e.player.x,z:e.player.z}}clear(){this.points=0,this.unseen=0}update(t,e){if(this.points<=0){this.seen=!1;return}this.points<.5&&(this.points=Math.max(0,this.points-t*.03));let n=e.player,s=n.vehicle?.spec.bike,r=n.vehicle?s?24:75:n.brolly?17:48;this.seen=!1;let o=(l,c,h)=>{!this.seen&&Ct(l,c,n.x,n.z)<h&&e.city.lineOfSight(l,c,n.x,n.z)&&(this.seen=!0)};for(let l of e.vehicles)l.spec.police&&l.alive&&l.driver&&o(l.x,l.z,r);for(let l of e.peds)l.role==="officer"&&l.down<=0&&o(l.x,l.z,r);let a=e.police.heli;a&&a.time>0&&Ct(a.x,a.z,n.x,n.z)<(n.brolly||s?12:45)&&n.y>-.5&&(this.seen=!0),this.seen?(this.unseen=0,this.last={x:n.x,z:n.z}):this.lock||(this.unseen+=t*(s?2.4:1)*(n.brolly?1.6:1),this.unseen>this.need&&(this.clear(),e.fx.toast("Lost them. Just another wet face in the crowd."),e.fx.sound("clear")))}},Vs=class{constructor(t){this.v=t,this.route=null,this.timer=0,this.stuck=0,this.back=0,this.jitter=Math.random()*6}update(t,e){let n=this.v,s=e.player,{city:r,heat:o}=e;n.siren=!0;let a=s.vehicle??s,l=Ct(n.x,n.z,a.x,a.z),c=o.unseen<1.5,h=c?a.x+a.vx*dt(l/30,0,1.1):o.last.x,f=c?a.z+a.vz*dt(l/30,0,1.1):o.last.z;this.timer-=t;let u=Math.sign(n.z)===Math.sign(a.z)&&Math.abs(n.z)>72&&Math.abs(a.z)>72,d=Math.abs(n.z)<90&&Math.abs(a.z)<90&&Math.abs(n.x-a.x)<19,p=c&&l<60&&(u||d)&&r.lineOfSight(n.x,n.z,a.x,a.z),g=45;if(p)this.route=null,this.search=null,!s.vehicle||s.vehicle.speed<4?g=dt((l-(s.vehicle?5:8))*1.1,0,30):o.level<2&&(g=Math.min(g,a.speed+4+l*.3));else{if(this.timer<=0||!this.route){if(this.timer=1.2+Math.random()*.6,!c&&Ct(n.x,n.z,o.last.x,o.last.z)<30){if(!this.search||Ct(n.x,n.z,this.search.x,this.search.z)<14){let U=r.nodes.filter(k=>Ct(k.x,k.z,o.last.x,o.last.z)<190);this.search=U[Math.floor(Math.random()*U.length)]??r.nodes[0]}}else c&&(this.search=null);let L=this.search??{x:h,z:f};this.route=r.routePoints(n.x,n.z,L.x,L.z),this.k=0}for(;this.k<this.route.length-1&&Ct(n.x,n.z,this.route[this.k].x,this.route[this.k].z)<11+n.speed*.25;)this.k++;let b=this.route[this.k],_=Ct(n.x,n.z,b.x,b.z);h=b.x,f=b.z;let S=Math.atan2(h-n.x,f-n.z),I=Math.abs(Math.cos(S))>.7?r.keepRight(n.x):2.1;h+=-Math.cos(S)*I,f+=Math.sin(S)*I;let A=this.route[this.k+1];A&&Math.abs(Ze(Math.atan2(A.x-b.x,A.z-b.z)-S))>.5&&(g=Math.min(g,9+Math.max(0,_-8)*.55)),this.search&&(g=Math.min(g,15))}let m=(a.vx*(n.x-a.x)+a.vz*(n.z-a.z))/Math.max(l,1);c&&m>4&&(g=Math.min(g,Math.max(8,26-m)));let x=Ze(Math.atan2(h-n.x,f-n.z)-n.yaw),v=(b,_)=>{let S=n.x+Math.sin(n.yaw+b)*_,I=n.z+Math.cos(n.yaw+b)*_,A=r.surface(S,I);return A===ot.WATER||A===ot.BUILDING},y=7+n.speed*.55;if(n.y<.5&&n.speed>3){let b=v(.35,y*.8),_=v(-.35,y*.8);b&&!_?x=Math.min(x,-.35):_&&!b&&(x=Math.max(x,.35)),v(0,y)&&(g=Math.min(g,8))}n.steer=dt(-x*2.2,-1,1),Math.abs(x)>.7&&(g=Math.min(g,10));let M=g-n.vf;n.throttle=M>0?dt(M*.4,0,1):0,n.brake=M<-1?dt(-M*.2,0,1):g<.5?1:0,n.hand=Math.abs(x)>1.1&&n.speed>9,n.speed<1&&g>2?this.stuck+=t:this.stuck=Math.max(0,this.stuck-t*2),this.stuck>1.3&&(this.back=1.3,this.stuck=0),this.back>0&&(this.back-=t,n.throttle=-1,n.brake=0,n.steer=-Math.sign(x||1));let w=!s.vehicle||s.vehicle.speed<2.5;if(c&&w&&l<17&&n.speed<6&&n.crew>0&&s.free&&(n.throttle=0,n.brake=1,n.speed<1.5))for(;n.crew>0;n.crew--){let b=n.crew%2?1:-1,_=new An(n.x-n.cos*b*(n.hx+.7),n.z+n.sin*b*(n.hx+.7),"officer");_.car=n,_.y=n.y,e.peds.push(_)}n.crew<=0&&(n.throttle=0,n.brake=1),n.type==="spuit"&&this.spray(t,e,l,c)}spray(t,e,n,s){let r=this.v,o=e.player,a=o.vehicle??o;if(r.jet=null,!s||n>30||!o.free||!e.city.lineOfSight(r.x,r.z,a.x,a.z))return;r.jet={x:a.x,y:a.y+.8,z:a.z};let l=(a.x-r.x)/n,c=(a.z-r.z)/n;o.vehicle?(a.vx+=l*7*t,a.vz+=c*7*t,a.w+=(Math.random()-.5)*3*t):(o.vx+=l*34*t,o.vz+=c*34*t,o.hurt(5*t,e))}},fa=class{constructor(t){this.game=t,this.timer=0,this.heli=null,this.block=20}spawnUnit(t,e=!1){let s=this.game.population.spawnOnLane(t,e?90:75,e?200:190);return s?(s.color=Lr(t),s.crew=t==="wachtbus"?4:2,e||(s.ai=new Vs(s)),s):null}update(t){let e=this.game,n=e.heat.level;this.timer-=t;for(let r of e.vehicles)if(!(!r.spec.police||r===e.player.vehicle)&&(n===0&&_s(r),!!r.driver&&(n>0&&!(r.ai instanceof Vs)&&Ct(r.x,r.z,e.player.x,e.player.z)<140&&(r.ai=new Vs(r)),n===0&&r.ai instanceof Vs))){r.hand=!1;let o=e.city.nearestEdge(r.x,r.z),l=(o.e.axis==="z"?r.cos>0:r.sin>0)?o.e.a:o.e.b,c=Math.max(0,o.e.axis==="z"?Math.abs(r.z-l.z)-l.hh:Math.abs(r.x-l.x)-l.hv);r.ai=new zi(e.city,r,o.e,l,Math.min(c+4,o.e.len-30))}if(this.timer<=0){this.timer=n?1.4:3;let r=e.vehicles.filter(a=>a.spec.police&&a.alive&&a.driver&&a!==e.player.vehicle),o=[1,2,3,4,6,7][n];if(r.length<o){let a="wacht";n>=4&&!r.some(l=>l.type==="spuit")?a="spuit":n>=3&&Math.random()<.3&&(a="wachtbus"),this.spawnUnit(a,n===0)}}let s=e.player.vehicle;if(this.block-=t,n>=3&&s&&s.speed>14&&this.block<=0){this.block=16;let r=s.vx/s.speed,o=s.vz/s.speed,a=e.city.nodes.find(l=>{let c=(l.x-s.x)*r+(l.z-s.z)*o;return c>95&&c<210&&Math.abs((l.x-s.x)*o-(l.z-s.z)*r)<12});if(a){let l=Math.abs(r)>Math.abs(o);for(let c of[-1,1]){let h=a.x+(l?0:c*2.9),f=a.z+(l?c*2.9:0);if(!e.population.clear(h,f,3))continue;let u=e.addVehicle("wacht",h,f,l?0:Math.PI/2,Lr("wacht"));u.siren=!0,u.barricade=!0;let d=new An(h-r*-3,f-o*-3,"officer");d.car=u,e.peds.push(d)}}}this.updateHeli(t,n)}updateHeli(t,e){let n=this.game,s=n.player;e>=5&&!this.heli&&(this.heli={x:s.x+160,z:s.z-160,y:70,vx:0,vz:0,yaw:0,time:45,rest:0});let r=this.heli;if(!r)return;r.time-=t,r.time<-35&&(r.time=45);let o=r.time<=0||e<4,a=o?r.x+200:s.x+Math.sin(n.time*.3)*16,l=o?r.z-200:s.z+Math.cos(n.time*.3)*16;r.vx=ae(r.vx,dt((a-r.x)*.8,-34,34),1.2,t),r.vz=ae(r.vz,dt((l-r.z)*.8,-34,34),1.2,t),r.x+=r.vx*t,r.z+=r.vz*t,r.y=ae(r.y,o?130:42,.6,t),r.yaw+=Ze(Math.atan2(s.x-r.x,s.z-r.z)-r.yaw)*Math.min(1,1.5*t),e<4&&Ct(r.x,r.z,s.x,s.z)>260&&(this.heli=null)}};var ys=class extends Error{},Pm={S:"Sjaan",R:"Rinus",F:"Fenna",K:"Kees",W:"Van Weelde"},pa=class{constructor(t,e=0){this.game=t,this.chapter=e,this.run=null,this.active=null,this.line=null,this.failed=null,this.job=null,this.spill=0,this.props=[],this.cool=1,this.intro=e===0}get endless(){return this.game.found.size>=this.game.city.umbrellas.length}get next(){return $i[this.chapter]??null}bump(t){this.onBump&&this.onBump(t)}start(t){let e=this.game;this.failed=null,this.active=t,this.run=t.run(e,this),e.fx.title(t.title,t.side?"Odd job":`Chapter ${$i.indexOf(t)+1}`)}abort(t){this.active&&(this.failed={ch:this.active,reason:t},this.clean(),this.game.fx.failed(t))}clean(){let t=this.game;for(let e of this.props)e.keep=!1,e.role&&e.role!=="ped"&&(e.gone=!0),e.locked=!1,e.immortal=!1;this.props=[],this.run=null,this.active=null,this.line=null,this.onBump=null,t.cutscene=null,t.timer=null,t.meter=null,t.objective=null,t.waypoint=null,t.markers=[],t.targets=[],t.guardsActive=!1,t.peace=!1,t.heat.lock=0,t.passenger=null,t.player.state==="crane"&&t.leaveCrane(),this.cool=2}complete(){let t=this.game,e=this.active,n=this.pay??e.pay;this.clean(),t.player.money+=n,this.pay=null,e.side||(this.chapter=$i.indexOf(e)+1),t.fx.done(e.title,n),t.fx.save()}update(t,e){let n=this.game;if(this.dt=t,this.inp=e,this.line&&(this.line.t-=t,(this.line.t<=0||e.skip&&n.cutscene)&&(this.line=null)),this.run){try{this.run.next().done&&this.complete()}catch(o){if(!(o instanceof ys))throw o;this.abort(o.message)}return}if(this.cool-=t,this.intro){this.intro=!1,this.start($i[0]);return}let s=n.player;n.markers=[];let r=[];this.next&&r.push([this.next,pe[this.next.at]]),this.chapter>=2&&r.push([Dm,{x:pe.snackbar.x+9,z:pe.snackbar.z}]);for(let[o,a]of r)if(n.markers.push({x:a.x,z:a.z,kind:o.side?"job":"story"}),s.free&&!s.vehicle&&this.cool<=0&&Ct(s.x,s.z,a.x,a.z)<1.9){if(n.heat.level>0)n.prompt={key:"!",text:"Lose the Stadswacht first"};else if(n.prompt={key:"E",text:`${o.side?"Odd job":"Start"}: ${o.title}`},e.use){this.start(o);return}}n.waypoint=this.next?{x:pe[this.next.at].x,z:pe[this.next.at].z}:null,n.objective=this.next?`See ${this.next.who} at ${pe[this.next.at].name}`:null,!n.prompt&&s.free&&!s.vehicle&&s.hp<100&&Ct(s.x,s.z,pe.snackbar.x-4,207.5)<4&&(n.prompt={key:"E",text:"Kroket, \u20AC4"},e.use&&s.money>=4&&(s.money-=4,s.hp=Math.min(100,s.hp+50),n.fx.sound("eat"),n.fx.toast("Too hot. Eaten anyway.")))}};function*zm(i,t){let e=0;for(;e<t;)e+=i.dt,yield}function*ed(i,t,e){let n={who:Pm[t]??t,text:e,t:1.3+e.length*.052};for(i.line=n;i.line===n;)yield}function Zn(i,t){let e=(function*(){for(let[n,s]of t)yield*ed(i,n,s)})();return{tick(){this.done||(this.done=e.next().done)}}}function*ri(i,t,e){let n=i.game;n.cutscene={...t,t:0},yield*zm(i,.5);for(let[s,r,o]of e)o&&(n.cutscene={...o,t:0}),yield*ed(i,s,r);n.cutscene=null,i.inp.skip=!1}function*Pn(i,t,e={}){let n=i.game,s=n.player,r=e.r??5;for(n.objective=e.text;;){e.tick?.();let o=e.need&&s.vehicle!==e.need,a=e.calm&&n.heat.level>0,l=o?e.need:t;if(n.waypoint=a&&!o?null:{x:l.x,z:l.z},n.markers=[{x:l.x,z:l.z,kind:o?"car":"goal",r}],n.objective=o?e.lost??`Get back in the ${e.need.spec.name}`:a?"Lose the Stadswacht":e.text,e.onFoot&&s.vehicle&&Ct(s.x,s.z,t.x,t.z)<r+9&&(n.objective="Get out of the vehicle and walk to the marker (F)"),e.need&&!e.need.alive)throw new ys(e.broken??"The vehicle is a write-off.");if(n.timer&&n.timer.t<=0)throw new ys(n.timer.why);if(n.timer&&(n.timer.t-=i.dt),!o&&!a&&s.free&&Ct(s.x,s.z,t.x,t.z)<r&&(!e.onFoot||!s.vehicle)&&(!s.vehicle||s.vehicle.speed<(e.speed??6))&&(!e.ok||e.ok()))break;yield}n.markers=[],n.waypoint=null}var $e=(i,t,e,n,s,r,o=0,a=0,l=0)=>({x:i,y:t,z:e,tx:n,ty:s,tz:r,dx:o,dy:a,dz:l});function vs(i,t,e,n,s,r){let o=new An(e,n);return o.keep=!0,o.yaw=s,o.state="idle",o.idle=1e9,o.name=t,o.immune=1e9,o.y=.12,Object.assign(o.look,{brolly:null,scale:1},r),i.game.peds.push(o),i.props.push(o),o}var td={coat:15328470,pants:3817800,hair:10132122,hat:"cap",hatColor:14243131,scale:1.05},da={coat:4160884,pants:2238510,hair:14243131,hat:null},Lm={coat:1909808,pants:1909808,hair:14866109,hat:null,scale:1.04},$i=[{title:"Last Shift",at:"home",who:"yourself",pay:60,*run(i,t){let e=i.player,n=pe.home;yield*ri(t,$e(n.x+26,13,n.z+24,n.x,1,n.z-8,-.7,-.35,-.4),[["K","Dear Sjaan. Thank you for twenty-three years on Crane 12."],["K","Your position has been optimised. I am the optimisation. My name is Kees.",$e(e.x+2.6,1.9,e.z+3.4,e.x,1.45,e.z,.08,0,0)],["S","They gave the software a name and me a tote bag."],["K","The tote bag is a loan."],["R","Sjaan? Rinus, from the snack bar. Heard the news. I put chips on for you. Mayonnaise is free today.",$e(n.x-5,2.6,n.z+9,n.x+8,.8,n.z+3)]]);let s=i.car.alive?i.car:i.ownCar();s.keep=!0,yield*Pn(t,s,{r:99,need:s,lost:"Get in your yellow Tuffer (F)",text:""}),i.timer={label:"Chips going cold",t:105,total:105,why:"The chips went cold. Rinus is hurt."};let r=Zn(t,[["S","On my way. If the chips are cold I am having a second bad thing today."],["R","Down the quay, over to the tram road, then south. Mind the cyclists. Legally they are always right."]]);yield*Pn(t,pe.snackbar,{r:6,need:s,text:"Drive to De Vette Meeuw before the chips go cold",tick:()=>r.tick()}),i.timer=null;let o=pe.snackbar,a=vs(t,"Rinus",o.x+2,o.z+3,Math.PI,td);e.vehicle&&i.leave(),yield*ri(t,$e(o.x-5,2.1,o.z-5,a.x,1.4,a.z,.15,0,.05),[["R","You drove here like a woman with no job."],["S","I drove here like a woman with chips."],["R","I might have something for you. Transport. Slightly greasy. Nobody asks what is in a drum if it smells bad enough."],["S","Is it legal?"],["R","It is lunch, Sjaan. Eat."]])}},{title:"Fresh Grease",at:"snackbar",who:"Rinus",pay:180,*run(i,t){let e=pe.snackbar,n=i.player;vs(t,"Rinus",e.x+2,e.z+3,Math.PI,td);let s=i.addVehicle("van",e.x-8.5,e.z+1,Math.PI,15254074);s.keep=!0,s.gift=!0,s.asleep=!0,t.props.push(s),yield*ri(t,$e(e.x-4,2.2,e.z-6,e.x,1.3,e.z+1,.12,0,0),[["R","Three drums of used frying fat. Three customers. Fenna runs her delivery bikes on it."],["S","And the other two?"],["R","I did not ask, and I advise the same. The lids are loose, so drive like there is soup on the seat."]]);let r=100;i.meter={label:"Grease on board",v:1},t.onBump=f=>{n.vehicle===s&&(r=Math.max(0,r-Math.max(0,f-4)*1.25),i.meter.v=r/100,f>6&&i.fx.burst("grease",s.x,1.2,s.z,1))};let o=()=>{if(r<=0)throw new ys("The A-road is now a slide. The drums are empty.")},a={need:s,r:6,broken:"The van is finished. So is the fat."},l=Zn(t,[["S","Twenty-three years lifting forty tonnes without a scratch. Now this."],["R","It is the same job, only it smells."]]);yield*Pn(t,pe.workshop,{...a,text:"Deliver a drum to Fenna's workshop, across the river",tick:()=>{l.tick(),o()}}),i.fx.toast("One drum delivered");let c=Zn(t,[["F","Is that the good stuff? My bikes smell like Saturday night. Customers follow them home."]]);yield*Pn(t,pe.station,{...a,text:"Deliver a drum to Natte Stad Centraal",tick:()=>{c.tick(),o()}}),i.fx.toast("Two drums delivered"),i.heat.set(1.6,i);let h=Zn(t,[["S","Rinus. The Stadswacht is looking at my tyres. My tyres are looking very shiny."],["R","Leaking without a permit. Shake them off first, then the last one. Old East."]]);yield*Pn(t,pe.dropEast,{...a,calm:!0,text:"Deliver the last drum in Old East",tick:()=>{h.tick(),o()}}),t.pay=100+Math.round(r)*2,i.fx.toast(`Grease saved: ${Math.round(r)}%`)}},{title:"A Borrowed Bike",at:"workshop",who:"Fenna",pay:260,*run(i,t){let e=pe.workshop,n=i.player;vs(t,"Fenna",e.x+2,e.z-2.4,0,da);let s=i.addVehicle("fiets",e.x-3,e.z+1,Math.PI/2,4160884);s.keep=!0,s.gift=!0,s.asleep=!0,t.props.push(s),yield*ri(t,$e(e.x-4,2,e.z+5,e.x+1,1.3,e.z-2,.1,0,0),[["F","You are the crane lady! I built a key that opens any HavenBrein crane. Ten minutes ago a courier stole it."],["S","On what?"],["F","My cargo bike."],["S","So he stole the key, and the bike, from a bike thief."],["F","Bike redistributor. Take that one. Hold Shift to pedal harder. And nobody looks twice at a cyclist here, not even the Stadswacht."]]);let r=i.city.nearestEdge(e.x+30,-90).e,o=i.addVehicle("bakfiets",0,0,0,14243131),a=Math.max(4,e.x+26-r.a.x),l=i.city.lane(r,r.a,r.bike);o.x=l.x0+a,o.z=l.z0,o.yaw=Math.PI/2,o.sin=1,o.cos=0,o.keep=!0,o.locked=!0,o.driver=i.makeDriver(o),o.hp=1e6,t.props.push(o),o.ai=new zi(i.city,o,r,r.a,a+2),o.ai.cruise=7.4;let c=Zn(t,[["S","Sir! Your basket is somebody else's!"],["F","Just knock him off. Politely."]]),h=0,f=0;for(i.objective="Catch the courier and knock him off the cargo bike";o.driver;){c.tick(),f+=t.dt,o.ai.panic=1,o.ai.cruise=f<6?5.6:7.4;let p=Ct(n.x,n.z,o.x,o.z);if(i.markers=[{x:o.x,z:o.z,kind:"foe"}],i.waypoint={x:o.x,z:o.z},h=p>170?h+t.dt:0,h>6)throw new ys("The courier got away, ringing his bell.");if(o.sunk)break;p<2.3&&n.vehicle&&n.free&&(i.unseat(o,o.vx*1.2+o.cos*3,o.vz*1.2-o.sin*3),i.fx.sound("crash",o.x,o.z)),yield}let u={x:o.x+1.2,z:o.z+1.2},d=Zn(t,[["S",'Got it. It says "do not lose" on it.'],["F","That was a note to myself."]]);yield*Pn(t,u,{r:2.6,text:"Pick up the crane key"}),i.fx.sound("collect"),yield*Pn(t,e,{r:5,calm:!0,text:"Bring the key back to Fenna",tick:()=>d.tick()})}},{title:"Paper Trail",at:"workshop",who:"Fenna",pay:420,*run(i,t){let e=pe.workshop,n=pe.tower,s=i.player,r=vs(t,"Fenna",e.x+2,e.z-2.4,0,da),o=i.addVehicle("sedan",e.x-4,e.z+1.5,Math.PI/2,4600394);o.keep=!0,o.gift=!0,o.asleep=!0,t.props.push(o),yield*ri(t,$e(e.x-3,2,e.z+5,e.x+1,1.3,e.z-2,.1,0,0),[["F","The key works, but it wants a password. The password is on paper. In the director's office."],["S","The man who automated the harbour writes his password on paper?"],["F","Maximiliaan van Weelde does not trust computers. He told a magazine."],["S","Get in. I will wait outside with the engine running, like in films nobody finishes."]]),r.gone=!0,i.passenger="Fenna",yield*Pn(t,n,{r:7,need:o,text:"Drive Fenna to the HavenBrein tower"}),i.passenger=null;let a=vs(t,"Fenna",n.x+1,n.z+1,0,da);a.immune=1e9,yield*ri(t,$e(n.x-15,2.4,n.z-9,n.x,9,n.z+9,.2,.25,0),[["F","Two minutes. If I am not back, sell my bikes."],["S","They are not your bikes."],["K","Good evening. An unregistered cyclist is in the lift.",$e(n.x-9,5,n.z-12,n.x,30,n.z+21,0,.6,0)],["F","Drive! Drive! It was on a sticky note!",$e(n.x-6,1.8,n.z-6,n.x+1,1.3,n.z+1)]]),a.gone=!0,i.passenger="Fenna",i.heat.set(3,i);let l=Zn(t,[["F",'The password is "password". With a capital. He underlined the capital.'],["S","Twenty-three years I gave these people."],["K","Sjaan. Your turning radius is suboptimal."],["S","Is he in the RADIO?"]]);yield*Pn(t,e,{r:7,calm:!0,need:o,text:"Bring Fenna home",tick:()=>l.tick()})}},{title:"Early New Year",at:"workshop",who:"Fenna",pay:650,*run(i,t){let e=pe.workshop,n=i.player;vs(t,"Fenna",e.x+2,e.z-2.4,0,da),yield*ri(t,$e(e.x-4,2,e.z+5,e.x+1,1.3,e.z-2,.1,0,0),[["F","Before you touch a crane, Kees has to go blind. Four sensor masts. And you need something to reach them."],["S","A ladder?"],["F","Confiscated fireworks. There is a van full in the depot across the river. Four guards, one gate."],["S","It is not even New Year."],["F","It is somewhere."]]);let s=pe.depot,r=i.addVehicle("van",s.x,s.z+2,Math.PI,8003362);r.keep=!0,r.gift=!0,r.asleep=!0,t.props.push(r);for(let[h,f]of[[-12,-18],[12,-20],[-10,2],[14,4]]){let u=new An(s.x+h,s.z+f,"guard");u.post={x:s.x+h,z:s.z+f},u.keep=!0,i.peds.push(u),t.props.push(u)}i.guardsActive=!0;let o=Zn(t,[["F","An open umbrella helps. Nobody here looks under umbrellas. It would be rude."]]);yield*Pn(t,r,{r:99,need:r,lost:"Steal the van from the fireworks depot",text:"",tick:()=>o.tick()}),i.heat.set(1.8,i),n.ammo.pijl+=12,n.ammo.knaller+=8,n.item=3,i.fx.toast("Drainpipe rockets \xD712 \xB7 Bangers \xD78"),i.guardsActive=!1;let a=Zn(t,[["S","There is a drainpipe in here with a trigger on it."],["F","Hold the right mouse button to aim, left to celebrate. Four masts, they are on your map."]]),l=[[268,78],[-62,84.5],[-168,292.5],[30.9-1.2,286]];i.targets=l.map(([h,f],u)=>({id:u,x:h,z:f,h:9,hp:1}));let c=4;for(;c>0;){a.tick();let h=i.targets.filter(u=>u.hp>0);h.length<c&&(c=h.length,i.fx.toast(c?`${c} mast${c>1?"s":""} to go`:"Kees is blind"),c===3&&(t.line={who:"Kees",text:"I appear to have something in my eye.",t:4}),c===1&&(t.line={who:"Kees",text:"Sjaan. This is not in your job description. You do not have a job description.",t:5})),i.objective="Take out the four HavenBrein sensor masts",i.markers=h.map(u=>({x:u.x,z:u.z,kind:"foe",high:u.h}));let f=h.sort((u,d)=>Ct(u.x,u.z,n.x,n.z)-Ct(d.x,d.z,n.x,n.z))[0];i.waypoint=f?{x:f.x,z:f.z}:null,h.length&&!i.has(3)&&!i.has(2)&&!n.vehicle&&(n.ammo.pijl+=4,i.fx.toast("Found four more rockets in your raincoat")),yield}yield*Pn(t,pe.home,{r:9,calm:!0,text:"Lie low at the houseboat"})}},{title:"Crane 12",at:"home",who:"yourself",pay:2500,*run(i,t){let e=i.player,n=pe.home;yield*ri(t,$e(n.x+6,2.4,n.z+7,n.x,1.3,n.z,-.1,0,0),[["F","Van Weelde is at the terminal tonight, showing Kees to investors. The server is in the boot of his limousine."],["S","Why is it in the boot?"],["F","He does not trust the cloud either."],["S","Then I would like to do one more shift."]]);let s=i.addVehicle("limo",re.x,re.z+3,Math.PI/2,1316635);s.keep=!0,s.locked=!0,s.immortal=!0,s.asleep=!0,t.props.push(s);let r=vs(t,"Van Weelde",re.x-6,re.z+17,0,Lm);i.guardsActive=!0;for(let[h,f]of[[-290,262],[-280,180],[-256,112],[-285,112]]){let u=new An(h,f,"guard");u.post={x:h,z:f},u.keep=!0,i.peds.push(u),t.props.push(u)}let o=Zn(t,[["F","The gate is on the south side. The ladder is at the foot of Crane 12."],["S","I know where my crane is, Fenna."]]);yield*Pn(t,pe.crane,{r:2.6,onFoot:!0,text:"Get to the foot of Crane 12 in the terminal",tick:()=>o.tick()}),i.guardsActive=!1,i.peace=!0,i.heat.clear(),i.enterCrane(),yield*ri(t,$e(re.x+24,14,re.z+30,re.x,8,re.z,-.6,.5,-.3),[["K","Unauthorised human in cabin 12. Please state your purpose."],["S","Maintenance."],["W","Is that... is that the TOTE BAG woman?",$e(r.x+2.4,1.8,r.z+3.2,r.x,1.5,r.z)]]),i.fx.toast("W/S trolley \xB7 A/D sideways \xB7 Space up \xB7 Shift down \xB7 E grab","long");let a=Zn(t,[["S","Lower the hook onto the roof. Let the swing die. Never rush a load."],["K","I calculate a zero percent chance that you will... oh."]]);for(;!s.sunk;){a.tick();let h=i.crane.load===s;i.objective=h?"Swing it out over the river and let go":"Pick up the limousine with the crane",i.markers=h?[{x:re.x,z:48,kind:"goal",r:8}]:[{x:s.x,z:s.z,kind:"goal",r:3}],!h&&s.z<64&&!s.sunk&&s.grounded&&(s.sunk=.01),yield}yield*ri(t,$e(re.x+20,6,66,s.x,0,s.z,-.4,.2,0),[["K","Sjaan. I am experiencing... Maas."],["W","My car! My company! My sandwiches were in there!",$e(r.x+2.4,1.8,r.z+3.2,r.x,1.5,r.z)],["S","Load delivered. Shift over.",$e(re.x+24,14,re.z+30,re.x,12,re.z)]]),i.leaveCrane();let l=i.addVehicle("sport",pe.crane.x+9,pe.crane.z+8,0,15906354);l.keep=!0,l.gift=!0,l.asleep=!0,t.props.push(l),i.peace=!1,i.heat.set(4,i);let c=Zn(t,[["F","Every siren in the city is heading your way. I left you something fast."],["S","Is it stolen?"],["F","It is yellow. I thought of you."]]);yield*Pn(t,pe.home,{r:9,calm:!0,text:"Get home. Preferably dry.",tick:()=>c.tick()}),e.vehicle&&i.leave(),yield*ri(t,$e(n.x+7,2.2,n.z+6,n.x,1.3,n.z-2,-.1,.05,0),[["R","The terminal called. They need someone who can work the cranes by hand. Funny, that."],["S","Tell them my rates have been optimised."],["F","So what now?"],["S","Chips.",$e(n.x+30,16,n.z+26,n.x,1,n.z-8,-.5,.5,.2)]]),i.fx.credits()}}],Dm={title:"Hot Snacks",side:!0,pay:0,*run(i,t){let e=i.player,n=i.city.rings.flat().filter(r=>{let o=Ct(r.x,r.z,e.x,e.z);return o>110&&o<330&&r.z>90}),s=0;t.line={who:"Rinus",text:"Four orders, all hungry, all rude. Go!",t:3.5},i.timer={label:"Snacks going cold",t:75,total:75,why:"Cold kroket. The customer has written a review."};for(let r=0;r<4;r++){let o=n[Math.floor(Math.random()*n.length)];yield*Pn(t,o,{r:4.5,speed:9,text:`Deliver order ${r+1} of 4`}),s+=40+Math.round(i.timer.t*.4),i.timer.t=Math.min(90,i.timer.t+34),i.fx.sound("coin")}t.pay=s}};var Nm=new Proxy({},{get:()=>()=>{}}),Ki=[{id:"fists",name:"Bare hands"},{id:"brolly",name:"Umbrella"},{id:"knaller",name:"Bangers"},{id:"pijl",name:"Drainpipe rockets"}],km={coat:15906354,pants:2240572,skin:15252888,hair:9409174,hat:"hood",hatColor:15906354,brolly:15029037,braid:!0},bh=class extends An{constructor(t,e){super(t,e,"player"),this.look=km,this.hp=100,this.maxHp=100,this.state="foot",this.vehicle=null,this.lastVehicle=null,this.money=20,this.item=0,this.ammo={knaller:3,pijl:0},this.brolly=!1,this.held=0,this.arrest=0,this.out=null,this.entering=null,this.aiming=!1,this.aim={x:0,y:0,z:1},this.safe=0,this.breath=0}get free(){return!this.out&&this.state!=="crane"&&this.state!=="scene"}hurt(t,e,n=0,s=0){!this.free||this.safe>0||e.cutscene||(this.hp-=t,this.sinceHurt=0,e.fx.hurt(t),(n||s)&&(this.vx+=n*3,this.vz+=s*3),this.hp<=0&&e.knockOut())}},Nr=class{constructor({fx:t=Nm,save:e=null,seed:n}={}){this.city=Lf(n),jf(this.city),this.world=new aa(this.city.colliders),this.fx=t,this.time=0,this.clock=e?.clock??17.2,this.vehicles=[],this.peds=[],this.shots=[],this.cash=[],this.targets=[],this.view={x:0,z:1},this.player=new bh(pe.home.x+3,pe.home.z+1),this.player.y=.12,this.heat=new ua,this.population=new ca(this),this.population.fresh=!0,this.police=new fa(this),this.trams=[new Gs(this.city,-300,1),new Gs(this.city,210,-1),new Gs(this.city,20,1)],this.found=new Set(e?.found??[]),this.prompt=null,this.cutscene=null,this.timer=null,this.meter=null,this.objective=null,this.waypoint=null,this.markers=[],this.crane={x:re.x,z:re.z,hook:14,sx:0,sz:0,svx:0,svz:0,vx:0,vz:0,load:null},this.stats={crashes:0,jump:0,distance:0},this.guardsActive=!1,this.peace=!1,e&&Object.assign(this.player,{money:e.money,ammo:{...e.ammo}}),this.story=new pa(this,e?.chapter??0),this.ownCar(),this.warm=!0;for(let s=0;s<60;s++)ha(this,44);for(let s=0;s<60;s++)this.population.timer=0,this.population.fresh=!0,this.population.update(1);this.warm=!1}save(){let t=this.player;return{v:1,chapter:this.story.chapter,money:t.money,ammo:t.ammo,found:[...this.found],clock:this.clock}}ownCar(){this.car&&(this.car.gone=!0,this.vehicles=this.vehicles.filter(e=>!e.gone));let t=this.addVehicle("hatch",-92,80,Math.PI/2,15906354);return t.own=!0,t.keep=!0,t.asleep=!0,this.car=t,t}addVehicle(t,e,n,s,r){let o=new la(t,e,n,s,r);return this.vehicles.push(o),o}makeDriver(t){return{look:new An(0,0,t.spec.police?"officer":"ped").look}}step(t,e){this.time+=t,this.cutscene||(this.clock=(this.clock+t/55)%24),this.view={x:Math.sin(e.yaw),z:Math.cos(e.yaw)},this.prompt=null,this.story.update(t,e);let n=this.player;this.cutscene&&(e={...e,mx:0,my:0,attack:!1,aim:!1,enter:!1,use:!1,jump:!1,hand:!0,run:!1,brolly:!1,frozen:!0}),n.out?this.updateOut(t):n.state==="crane"?this.updateCrane(t,e):n.vehicle?this.drive(t,e):this.walk(t,e),n.safe=Math.max(0,n.safe-t),n.held=Math.max(0,n.held-t),n.sinceHurt=(n.sinceHurt??9)+t,n.sinceHurt>8&&n.hp<55&&!n.out&&(n.hp=Math.min(55,n.hp+4*t)),n.free&&n.held>0&&this.heat.level>0?(n.arrest+=t*(n.vehicle?.42:n.gait>5?.25:.62),n.arrest>=1&&this.arrested()):n.arrest=Math.max(0,n.arrest-t*.8);for(let r of this.trams)r.update(t,this);for(let r of this.vehicles)if(r.horn=Math.max(0,r.horn-t),!r.held&&(r.ai&&r.driver&&r.alive&&r!==n.vehicle&&r.ai.update(t,this),!(r.asleep&&!r.driver&&r.speed<.05&&!r.burn))){if(Wf(r,t,this.city),r.asleep=!r.driver&&Xf(r),r.sunk){r.splash&&this.splash(r);continue}Zf(r,this.world,this.onHit),r.landed&&(r.landed>9&&this.damage(r,(r.landed-8)*2),this.fx.sound("land",r.x,r.z,dt(r.landed/12,.55,1.1)),r===n.vehicle&&this.fx.shake(.25),r.landed=0),r.bump&&(r.bump>.25&&this.fx.sound("kerb",r.x,r.z,r.bump),r===n.vehicle&&this.fx.shake(r.bump*.16),r.bump=0),r.wreck?r.burn=Math.max(0,r.burn-t):r.hp<r.spec.hp*.18&&!r.spec.bike&&(r.burn+=t,r.burn>5&&this.blowUp(r))}n.vehicle&&Object.assign(n,{x:n.vehicle.x,y:n.vehicle.y,z:n.vehicle.z,yaw:n.vehicle.yaw});let s=this.vehicles;for(let r=0;r<s.length;r++){let o=s[r];if(!(o.sunk||o.held)){for(let a=r+1;a<s.length;a++){let l=s[a];l.sunk||l.held||o.asleep&&l.asleep||gh(o,l,this.onHit)}for(let a of this.trams)for(let l of a.cars)!l.hidden&&Math.abs(l.x-o.x)<9&&Math.abs(l.z-o.z)<12&&gh(o,l,this.onHit)}}this.peopleVsVehicles(t);for(let r of this.peds)r.role==="ped"?Mh(r,t,this):Qf(r,t,this);this.updateShots(t),this.updateCash(t),this.heat.update(t,this),this.police.update(t),this.cutscene||this.population.update(t),(this.pedTick=(this.pedTick??0)-t)<0&&(this.pedTick=.2,ha(this,this.heat.level>3?24:42)),s.some(r=>r.gone)&&(this.vehicles=s.filter(r=>!r.gone)),this.peds.some(r=>r.gone)&&(this.peds=this.peds.filter(r=>!r.gone)),this.collect()}walk(t,e){let n=this.player;if(n.entering){let f=n.entering;f.t+=t;let u=f.v;n.x=ae(n.x,u.x-u.cos*-f.side*(u.hx+.2),9,t),n.z=ae(n.z,u.z+u.sin*-f.side*(u.hx+.2),9,t),n.yaw=gs(n.yaw,u.yaw,10,t),u.gone||u.wreck?n.entering=null:f.t>(u.spec.bike?.25:.5)&&this.board(u);return}if(n.down>0){Zi(n,0,0,t,this),n.airborne||(n.down-=t);return}let s=Math.min(1,Math.hypot(e.mx,e.my)),r=e.yaw+Math.atan2(-e.mx,e.my);n.aiming=e.aim&&!n.brolly;let o=n.swim?2.4:n.aiming?1.7:e.run?7:3.9;n.brolly&&(o*=.86),n.held>0&&(o*=.62),n.act>.12&&(o*=.45);let a=s>.05?Math.sin(r)*o*s:0,l=s>.05?Math.cos(r)*o*s:0;e.jump&&!n.airborne&&!n.swim&&(n.vy=6.6,n.y+=.36,n.airborne=!0),n.brolly&&n.airborne&&n.vy<-2.2&&(n.vy=-2.2);let c=n.vy;Zi(n,a,l,t,this,n.airborne?2.5:n.swim?4:13),!n.airborne&&c<-13&&!n.swim&&(n.hurt((-c-12)*6,this),Yn(n,n.vx,n.vz,1,1,this)),n.climbed>0&&(n.climbed-=t),n.act=Math.max(0,n.act-t),n.aiming||n.act>0?n.yaw=gs(n.yaw,e.yaw,18,t):n.gait>.4&&(n.yaw=gs(n.yaw,Math.atan2(n.vx,n.vz),12,t)),n.aim=e.aimDir??{x:Math.sin(e.yaw),y:0,z:Math.cos(e.yaw)},n.swim&&(n.brolly=!1),e.brolly&&!n.swim&&(n.brolly=!n.brolly,this.fx.sound("brolly")),e.item!==void 0&&e.item!==null&&this.selectItem(e.item),e.attack&&n.act<=0&&!n.swim&&this.attack();for(let f of this.peds){if(f.down>0||Math.abs(f.x-n.x)>1||Math.abs(f.z-n.z)>1)continue;let u=Ct(f.x,f.z,n.x,n.z);if(u<.64&&u>.01){let d=(.64-u)/u;f.x+=(f.x-n.x)*d,f.z+=(f.z-n.z)*d,f.role==="ped"&&(n.gait>6&&Math.random()<.06&&Yn(f,n.vx*.7,n.vz*.7,1.5,1.4,this),qn(f,"bump",this,.25))}}let h=this.nearestVehicle();if(h&&!n.airborne&&(this.prompt??={key:"F",text:h.locked?"Locked":h.driver?`Borrow ${h.spec.name}, against advice`:h.own?"Your trusty Tuffer":`Take ${h.spec.name}`},e.enter&&!h.locked)){let f=(h.x-n.x)*h.cos-(h.z-n.z)*h.sin>0?-1:1;n.entering={v:h,t:0,side:(h.spec.bike,f)},n.brolly=!1,this.fx.sound("door",n.x,n.z),h.driver&&this.jack(h),h.throttle=0,h.brake=1,h.ai=null}}selectItem(t){let e=this.player,n=Ki.length;if(t==="next"||t==="prev"){let s=e.item;for(let r=0;r<n&&(s=(s+(t==="next"?1:n-1))%n,!this.has(s));r++);e.item=s}else this.has(t)&&(e.item=t)}has(t){let e=Ki[t]?.id;return!!e&&(!(e in this.player.ammo)||this.player.ammo[e]>0||this.story.endless)}nearestVehicle(){let t=this.player,e=null,n=2.4;for(let s of this.vehicles){if(!s.alive||s.held||s.speed>7||Math.abs(s.y-t.y)>1.6)continue;let r=Tn(t.x,t.z,2.4,{...s,r:void 0});if(!r)continue;let o=2.4-r.depth+(s.spec.bike?.3:0);o<n&&(n=o,e=s)}return e}jack(t){let e=new An(t.x-t.cos*(t.hx+1),t.z+t.sin*(t.hx+1),t.spec.police?"officer":"ped");e.look=t.driver.look,e.y=t.y,t.spec.police&&(e.car=null),this.peds.push(e),t.driver=null,t.running=!0,_s(t),Yn(e,-t.cos*2.5,t.sin*2.5,1.5,1.6,this),e.sayCool=0,qn(e,t.spec.bike?"bike":"jack",this),this.heat.crime(t.spec.police?1.2:t.spec.bike?.15:.55,t.x,t.z,this,t.spec.police)}board(t){let e=this.player;e.entering=null,e.vehicle=t,e.lastVehicle=t,e.state="drive",t.driver=e,t.ai=null,t.asleep=!1,t.siren=!1,t.barricade=!1,t.parkedAt&&(t.parkedAt.taken=!0,this.population.parked.delete(t.parkedAt),t.parkedAt=null,!t.own&&!t.gift&&this.heat.crime(t.spec.bike?0:.3,t.x,t.z,this)),(t.spec.bike||!t.running)&&this.fx.sound(t.spec.bike?"bell":"start",t.x,t.z),t.running=!1,this.fx.toast(t.spec.name,"car")}leave(t=null){let e=this.player,n=e.vehicle;if(!n)return;e.vehicle=null,e.state="foot",n.driver=null,n.throttle=0,n.steer=0,n.hand=!1,_s(n);let s=[[1,0],[-1,0],[0,-1],[0,1]],r=null;for(let[o,a]of s){let l=n.x+n.cos*o*(n.hx+.55)+n.sin*a*(n.hz+.6),c=n.z-n.sin*o*(n.hx+.55)+n.cos*a*(n.hz+.6);if(!this.world.query(l,c,1,[]).some(f=>n.y<f.top&&Tn(l,c,.35,f))){r={x:l,z:c};break}}r??={x:n.x,z:n.z},e.x=r.x,e.z=r.z,e.y=n.sunk?Math.max(n.y,Ee):n.y+.1,e.vx=n.vx*.5,e.vz=n.vz*.5,e.vy=0,e.yaw=n.yaw,e.swim=!1,t?Yn(e,t.x,t.z,4,1.1,this):n.speed>9&&(Yn(e,n.vx*.8,n.vz*.8,1.5,1.1,this),e.hurt(n.speed*.9,this)),this.fx.sound("door",e.x,e.z)}drive(t,e){let n=this.player,s=n.vehicle;if(e.frozen)s.throttle=0,s.brake=1,s.steer=0,s.hand=!1;else{let r=e.my;if(s.throttle=r>0?r:0,s.brake=0,r<0?s.vf>1?s.brake=-r:s.throttle=r:r>0&&s.vf<-1&&(s.throttle=0,s.brake=r),s.spec.bike&&e.run&&r>0&&s.vf<s.spec.top*1.15&&(s.vx+=s.sin*2.2*t,s.vz+=s.cos*2.2*t),Vf(s,e.mx,t),s.hand=e.hand,e.horn&&s.horn<.1){s.horn=.45,s.spec.bike&&this.fx.sound("bell",s.x,s.z);for(let o of this.peds)Ct(o.x,o.z,s.x,s.z)<10&&Dr(o,s.x,s.z,1.5,this)}s.spec.police&&e.use&&(s.siren=!s.siren),e.attack&&n.act<=0&&this.has(2)&&Ki[n.item].id==="knaller"&&(n.act=.6,this.throwBanger()),e.item!==void 0&&e.item!==null&&this.selectItem(e.item)}if(n.act=Math.max(0,n.act-t),n.x=s.x,n.z=s.z,n.y=s.y,n.yaw=s.yaw,n.vx=s.vx,n.vz=s.vz,n.gait=0,n.phase+=Math.max(0,s.vf)*t*1.6,this.stats.distance+=s.speed*t,!s.grounded&&s.speed>8)this.air=(this.air??0)+t;else{if(this.air>.7){let r=Math.round(this.air*s.speed);this.fx.toast(`Airborne: ${r} metres`),n.money+=r,this.stats.jump=Math.max(this.stats.jump,r)}this.air=0}if(s.sunk>.8){this.leave(),n.swim=!1;return}if(s.wreck){this.leave();return}e.enter&&this.leave()}attack(){let t=this.player,e=Ki[t.item].id;if(e==="knaller"){if(!this.has(2)){t.item=0;return}t.act=.5,t.actKind="throw",this.throwBanger();return}if(e==="pijl"){if(!this.has(3)){t.item=0;return}t.act=.7,t.actKind="shoot",this.fireRocket();return}let n=e==="brolly";n&&(t.brolly=!1),t.act=n?.5:.36,t.actKind=n?"swing":"punch",this.fx.sound("whoosh",t.x,t.z);let s=n?2.2:1.55,r=Math.sin(t.yaw),o=Math.cos(t.yaw);for(let a of this.peds){if(a.down>0)continue;let l=a.x-t.x,c=a.z-t.z,h=Math.hypot(l,c);h>s||(l*r+c*o)/(h||1)<.35||(a.hp-=n?34:22,this.fx.sound("hit",a.x,a.z),this.fx.burst("stars",a.x,a.y+1.5,a.z,1),a.hp<=0||n||Math.random()<.35?Yn(a,l/h*4.5,c/h*4.5,2.4,a.hp<=0?9:2.2,this):(a.vx+=l/h*4,a.vz+=c/h*4,Dr(a,t.x,t.z,7,this)),a.role==="guard"&&(a.alert=12),a.role==="ped"&&(qn(a,"hit",this,.6),Math.random()<.4&&this.dropCash(a.x,a.z)),this.heat.crime(a.role==="officer"?1:a.role==="guard"?0:.3,a.x,a.z,this,a.role==="officer"),this.alarm(t.x,t.z,14))}for(let a of this.vehicles)if(a.alive&&!a.spec.bike&&Tn(t.x+r,t.z+o,.5,{...a,r:void 0})){this.damage(a,n?5:2),this.fx.sound("dent",a.x,a.z),a.driver&&a.ai&&(a.ai.panic=5);break}}throwBanger(){let t=this.player;this.story.endless||t.ammo.knaller--;let e=t.vehicle,n=e?{x:this.view.x,y:.15,z:this.view.z}:t.aim;this.shots.push({kind:"knaller",x:t.x+n.x*(e?1.6:.6),y:t.y+1.5,z:t.z+n.z*(e?1.6:.6),vx:n.x*13+t.vx*.7,vy:4.4+n.y*13,vz:n.z*13+t.vz*.7,t:1.7,mine:!0}),this.fx.sound("fuse",t.x,t.z)}fireRocket(){let t=this.player;this.story.endless||t.ammo.pijl--;let e=t.aim;this.shots.push({kind:"pijl",x:t.x+e.x*1.1,y:t.y+1.45,z:t.z+e.z*1.1,vx:e.x*46,vy:e.y*46+1,vz:e.z*46,t:2.4,mine:!0}),t.vx-=e.x*2.5,t.vz-=e.z*2.5,this.fx.sound("rocket",t.x,t.z),this.heat.crime(.4,t.x,t.z,this)}shootPellet(t,e){let n=Ct(t.x,t.z,e.x,e.z),s=.05,r=(e.x-t.x)/n+(Math.random()-.5)*s,o=(e.z-t.z)/n+(Math.random()-.5)*s;this.shots.push({kind:"pellet",x:t.x+r*.7,y:t.y+1.4,z:t.z+o*.7,vx:r*42,vy:0,vz:o*42,t:.9}),this.fx.sound("pop",t.x,t.z)}updateShots(t){let e=this.player;for(let n of this.shots){n.t-=t;let s=n.kind==="knaller"?1:3;for(let r=0;r<s&&!n.done;r++){let o=t/s;n.kind==="knaller"?n.vy-=16*o:n.kind==="pijl"&&(n.vy-=2*o),n.x+=n.vx*o,n.y+=n.vy*o,n.z+=n.vz*o;let a=this.city.isWater(n.x,n.z)?Ee:this.city.footHeight(n.x,n.z),l=this.world.query(n.x,n.z,.4,[]).some(h=>n.y<h.top&&h.kind!=="edge"&&Tn(n.x,n.z,.12,h)),c=this.vehicles.find(h=>!h.sunk&&Math.abs(h.x-n.x)<5&&Math.abs(h.z-n.z)<5&&n.y<h.y+h.spec.h&&n.y>h.y&&Tn(n.x,n.z,.1,{...h,r:void 0}));if(n.kind==="knaller")n.y<a+.06&&(n.y=a+.06,n.vy=Math.abs(n.vy)*.35,n.vx*=.7,n.vz*=.7,this.city.isWater(n.x,n.z)&&(n.done=!0,this.fx.burst("splash",n.x,Ee,n.z,.3))),l&&(n.x-=n.vx*o*2,n.z-=n.vz*o*2,n.vx*=-.35,n.vz*=-.35);else if(n.kind==="pellet")l||c&&c!==e.vehicle?n.done=!0:c&&c===e.vehicle?(this.damage(c,1.6),n.done=!0,this.fx.burst("spark",n.x,n.y,n.z,.3)):!e.vehicle&&Ct(n.x,n.z,e.x,e.z)<.55&&Math.abs(n.y-e.y-1)<1&&(e.hurt(7,this,n.vx/42,n.vz/42),n.done=!0);else{let h=this.targets.find(u=>u.hp>0&&Ct(u.x,u.z,n.x,n.z)<1.3&&n.y<u.h+1),f=this.peds.find(u=>u.down<=0&&Ct(u.x,u.z,n.x,n.z)<.7&&n.y<u.y+1.9&&n.y>u.y);(l||c||h||f||n.y<a||n.t<=0)&&(n.done=!0,this.explode(n.x,Math.max(n.y,a),n.z,1,!0,!0))}}n.t<=0&&!n.done&&(n.done=!0,n.kind==="knaller"&&this.explode(n.x,n.y,n.z,.8,!0,!1))}this.shots=this.shots.filter(n=>!n.done)}explode(t,e,n,s,r,o){let a=6.5*s;this.fx.burst(o?"firework":"explosion",t,e,n,s),this.fx.sound("boom",t,n,s);let l=this.player;this.fx.shake(dt(1.2-Ct(t,n,l.x,l.z)/40,0,.8)*s);for(let c of this.peds){let h=Ct(c.x,c.z,t,n);if(h<a){c.hp-=40;let f=(1-h/a)*9+3;(c.down<=0||c.airborne)&&Yn(c,(c.x-t)/(h||1)*f,(c.z-n)/(h||1)*f,4,6,this),c.role==="officer"&&this.heat.crime(r?.8:0,t,n,this,r)}else h<40&&Dr(c,t,n,9,this)}if(!l.vehicle&&l.free){let c=Ct(l.x,l.z,t,n);c<a&&Math.abs(l.y-e)<5&&(l.hurt(38*(1-c/a)*s,this),Yn(l,(l.x-t)/(c||1)*6,(l.z-n)/(c||1)*6,4,1.2,this))}for(let c of this.vehicles){let h=Math.max(0,Ct(c.x,c.z,t,n)-c.hx);if(h>a||c.sunk||c.held)continue;let f=1-h/a,u=Ct(c.x,c.z,t,n)||1,d=f*9e3*s/c.mass;c.vx+=(c.x-t)/u*d,c.vz+=(c.z-n)/u*d,c.w+=(Math.random()-.5)*d*.5,c.vy+=d*.6,c.asleep=!1,d>2&&(c.y+=.15,c.grounded=!1),this.damage(c,62*f*s),c.spec.bike&&c.driver&&c.driver!==l&&this.unseat(c,c.vx,c.vz),c.ai&&(c.ai.panic=8)}for(let c of this.targets)c.hp>0&&Ct(c.x,c.z,t,n)<a*.7&&this.breakTarget(c);r&&this.heat.crime(.7,t,n,this)}breakTarget(t){t.hp=0,t.fall=0,this.fx.sound("crash",t.x,t.z),this.fx.burst("spark",t.x,t.h*.8,t.z,2)}blowUp(t){if(t.wreck)return;t.wreck=!0,t.hp=0,t.burn=t.spec.bike?0:20,t.color=1710360,_s(t),t.vy=5,t.y+=.2,t.grounded=!1,t.w+=(Math.random()-.5)*4;let e=t.driver,n=this.player;e===n?(this.leave({x:-t.cos*7,z:t.sin*7}),n.hurt(35,this)):e&&this.unseat(t,-t.cos*5,t.sin*5),t.driver=null,t.ai=null,this.explode(t.x,t.y+.5,t.z,1.15,!1,!1)}unseat(t,e,n){let s=new An(t.x-t.cos*(t.spec.bike?0:t.hx+.8),t.z+t.sin*(t.spec.bike?0:t.hx+.8),t.spec.police?"officer":"ped");return s.look=t.driver.look,s.y=t.y+.4,t.driver=null,t.ai=null,_s(t),this.peds.push(s),Yn(s,dt(e,-12,12),dt(n,-12,12),3.2,3.5,this),qn(s,"hit",this,.7),s}damage(t,e){t.immortal||(t.hp=Math.max(0,t.hp-e))}alarm(t,e,n){for(let s of this.peds)Ct(s.x,s.z,t,e)<n&&Dr(s,t,e,6,this)}splash(t){if(t.splash=!1,this.fx.burst("splash",t.x,Ee,t.z,3),this.fx.sound("splash",t.x,t.z,2),t.driver&&t.driver!==this.player){let e=this.unseat(t,0,0);e.down=0,e.y=Ee,e.role="ped"}}onHit=(t,e,n,s,r)=>{let o=this.player,a=o.vehicle,l=!!a&&(t===a||e===a);if(n>2){let h=dt(n/14,.1,1);this.fx.sound(n>8?"crash":"dent",s.px,s.pz,h),n>4&&this.fx.burst("spark",s.px,t.y+.6,s.pz,dt(n/12,.3,1.5)),l&&n>4&&(this.fx.shake(dt(n/30,0,.6)),this.stats.crashes++,this.story.bump(n))}for(let[h,f]of[[t,e],[e,t]]){if(!h||h.fixed||!h.spec?.name)continue;let u=f?2*f.mass/(f.mass+h.mass):1,d=Math.max(0,n-5)*dt(u,.2,1.7)*(h===a?.7:1.2);if(d>0&&(this.damage(h,d),n>7&&!h.spec.bike&&h.dents.length<14)){let p=s.px-h.x,g=s.pz-h.z;h.dents.push({x:-(p*h.cos-g*h.sin),z:p*h.sin+g*h.cos,p:dt(n/26,.1,.55)}),h.dented=!0}if(h.spec.bike&&h.driver&&n*u>5.5){let p=f??h;h===a?(this.leave({x:h.vx*.6+(f?p.vx*.5:0),z:h.vz*.6+(f?p.vz*.5:0)}),o.hurt(n*1.1,this)):(this.unseat(h,h.vx+(f?p.vx*.4:0),h.vz+(f?p.vz*.4:0)),f===a&&this.heat.crime(.45,h.x,h.z,this))}else h===a&&n>13&&o.hurt((n-13)*1.5,this);h.ai&&f===a&&n>3&&(h.ai.panic=4)}let c=t===a?e:t;l&&c?.driver&&c.spec?.name&&n>4&&this.heat.crime(c.spec.police?.35:.1+n*.008,s.px,s.pz,this,c.spec.police&&n>7)};peopleVsVehicles(){let t=this.player,e=t.vehicle||t.out||t.state==="crane"||t.entering?this.peds:[...this.peds,t],n=[...this.vehicles];for(let s of this.trams)for(let r of s.cars)r.hidden||n.push(r);for(let s of n){if(s.sunk||s.held)continue;let r=s.hz+.6;for(let o of e){if(Math.abs(o.x-s.x)>r||Math.abs(o.z-s.z)>r||Math.abs(o.y-s.y)>1.5||o.swim||o===t&&t.y>s.y+(s.spec.h??3)-.3)continue;let a=Tn(o.x,o.z,o.r,{x:s.x,z:s.z,hx:s.hx,hz:s.hz,sin:s.sin,cos:s.cos});if(!a)continue;o.x+=a.nx*a.depth,o.z+=a.nz*a.depth;let l=s.vx*a.nx+s.vz*a.nz;if(l<3.2||o.down>0)continue;let c=s.spec.bike?.5:1;o.hp-=l*4*c,Yn(o,s.vx*.75+a.nx*3,s.vz*.75+a.nz*3,2+l*.22,o===t?1.3:3+l*.3,this),this.fx.burst("stars",o.x,o.y+1.4,o.z,1),o===t?(t.hp+=l*4*c,t.hurt(l*2.4*c,this)):(qn(o,"hit",this,.4),s===t.vehicle&&(this.heat.crime(o.role==="officer"?1:s.spec.bike?.12:.5,o.x,o.z,this,o.role==="officer"),this.alarm(o.x,o.z,20),o.role==="ped"&&Math.random()<.3&&this.dropCash(o.x,o.z)))}}if(t.vehicle&&t.vehicle.speed>6)for(let s of this.targets)s.hp>0&&Tn(s.x,s.z,.6,{...t.vehicle,r:void 0})&&(this.breakTarget(s),this.damage(t.vehicle,12))}dropCash(t,e){this.cash.push({x:t+Math.random()-.5,z:e+Math.random()-.5,n:5+Math.floor(Math.random()*30),t:40})}updateCash(t){let e=this.player;for(let n of this.cash)n.t-=t,!e.vehicle&&e.free&&Ct(n.x,n.z,e.x,e.z)<1.1&&(n.t=0,e.money+=n.n,this.fx.sound("coin"),this.fx.toast(`+ \u20AC${n.n}`));this.cash=this.cash.filter(n=>n.t>0)}collect(){let t=this.player;if(t.free)for(let e of this.city.umbrellas){if(this.found.has(e.id)||Ct(e.x,e.z,t.x,t.z)>(t.vehicle?2.4:1.4)||t.y<-1)continue;this.found.add(e.id),t.money+=50,this.fx.sound("collect");let n=this.found.size,s=n===this.city.umbrellas.length;this.fx.toast(s?"All umbrellas found. Fireworks are now on the house.":`Lost umbrella ${n} of ${this.city.umbrellas.length} \xB7 \u20AC50`),this.fx.save()}}knockOut(){this.goOut("ko")}arrested(){this.goOut("arrest")}goOut(t){let e=this.player;e.out||(e.vehicle&&t==="ko"&&this.leave(),e.vehicle&&this.leave(),e.out={kind:t,t:0},e.hp=Math.max(0,e.hp),t==="ko"&&Yn(e,e.vx,e.vz,1,99,this),this.fx.out(t),this.story.abort(t==="ko"?"Sjaan needs a lie-down.":"Sjaan is filling in forms."))}updateOut(t){let e=this.player;if(e.out.t+=t,Zi(e,0,0,t,this),e.out.t<3.6)return;let n=e.out.kind==="ko",s=n?pe.hospital:pe.police,r=Math.floor(e.money*(n?.1:.15));e.money-=r,n||(e.ammo={knaller:0,pijl:0}),e.out=null,e.down=0,e.hp=100,e.state="foot",e.arrest=0,e.held=0,e.safe=3,e.swim=!1,e.airborne=!1,e.item=0,e.brolly=!1,this.heat.clear(),this.police.heli=null,this.teleport(s.x,s.z,s.yaw),this.fx.toast(n?`Sint-Druppel patched you up. Own risk: \u20AC${r}`:`Released with a stern leaflet. Fine: \u20AC${r}`)}teleport(t,e,n=0){let s=this.player;s.vehicle&&this.leave(),Object.assign(s,{x:t,z:e,y:.12,vx:0,vz:0,vy:0,yaw:n,swim:!1,down:0});for(let r of this.vehicles)r.keep||(r.gone=!0);this.vehicles=this.vehicles.filter(r=>!r.gone),this.population.parked.clear(),this.peds=this.peds.filter(r=>r.keep),this.warm=!0,this.population.fresh=!0;for(let r=0;r<40;r++)ha(this,36);for(let r=0;r<40;r++)this.population.timer=0,this.population.fresh=!0,this.population.update(1);this.warm=!1,this.fx.moved()}enterCrane(){let t=this.player;t.vehicle&&this.leave(),t.state="crane",t.brolly=!1,Object.assign(this.crane,{x:re.x,z:re.z-8,hook:14,sx:0,sz:0,svx:0,svz:0,vx:0,vz:0,load:null})}leaveCrane(){let t=this.player;t.state="foot",Object.assign(t,{x:pe.crane.x,z:pe.crane.z,y:0,vx:0,vz:0,vy:0})}updateCrane(t,e){let n=this.crane,s=this.player,r=dt(e.mx*5-n.vx*1.1,-5,5),o=dt(-e.my*6-n.vz*.9,-6,6),a=n.vx,l=n.vz;n.vx+=r*t,n.vz+=o*t,n.x+=n.vx*t,n.z+=n.vz*t,Math.abs(n.x-re.x)>6.5&&(n.x=re.x+Math.sign(n.x-re.x)*6.5,n.vx=0),n.z<re.z+re.reach&&(n.z=re.z+re.reach,n.vz=0),n.z>re.back&&(n.z=re.back,n.vz=0),n.moving=Math.hypot(n.vx,n.vz);let c=(e.hand?1:0)-(e.run?1:0),h=n.load?n.load.spec.h+.1:.9,f=this.city.isWater(n.x+n.sx,n.z+n.sz);n.hook=dt(n.hook+c*5*t,f?Ee+(n.load?n.load.spec.h-1:1):h,24);let u=30-n.hook;for(let[m,x,v,y]of[["sx","svx",a,n.vx],["sz","svz",l,n.vz]]){let M=(y-v)/Math.max(t,1e-4);n[x]+=(-(9.8/u)*n[m]-M*.8-n[x]*.35)*t,n[m]+=n[x]*t}let d=n.x+n.sx,p=n.z+n.sz,g=n.load;if(g)g.x=d,g.z=p,g.y=n.hook-g.spec.h,g.vx=n.vx+n.svx,g.vz=n.vz+n.svz,g.vy=0,g.yaw=ae(g.yaw,Math.PI/2,.6,t),g.sin=Math.sin(g.yaw),g.cos=Math.cos(g.yaw),this.prompt={key:"E",text:this.city.isWater(d,p)?"Let go. You know you want to.":"Release"},e.use&&(g.held=!1,g.asleep=!1,g.grounded=!1,n.load=null,this.fx.sound("clunk"));else{let m=this.vehicles.find(x=>x.alive&&!x.spec.bike&&Ct(x.x,x.z,d,p)<2&&Math.abs(x.y+x.spec.h-n.hook)<1.1);m&&(this.prompt={key:"E",text:`Grab ${m.spec.name}`},e.use&&(n.load=m,m.held=!0,m.asleep=!1,this.fx.sound("clunk")))}s.x=re.x,s.z=re.z,s.y=27,s.vx=0,s.vz=0,s.gait=0}};var kd=0,su=1,Ud=2;var Cs=1,Fd=2,gr=3,rs=0,dn=1,pn=2,Gi=0,xr=1,os=2,ru=3,ou=4,Tl=5;var Is=100,Od=101,Bd=102,Hd=103,Gd=104,Vd=200,Al=201,Wd=202,Xd=203,au=204,vo=205,qd=206,Yd=207,Zd=208,$d=209,Kd=210,Jd=211,jd=212,Qd=213,tp=214,Ya=0,Za=1,$a=2,rr=3,Ka=4,Ja=5,ja=6,Qa=7,lu=0,ep=1,np=2,Ei=0,yo=1,Mo=2,bo=3,Ps=4,So=5,wo=6,Eo=7;var cu=300,Vi=301,as=302,To=303,Ao=304,tl=1e3,_i=1001,el=1002,Le=1003,Rl=1004;var hu=1005;var Rn=1006,ip=1007;var zs=1008;var zn=1009,uu=1010,fu=1011,_r=1012,Cl=1013,ui=1014,On=1015,We=1016,Il=1017,Pl=1018,Ls=1020,du=35902,pu=35899,mu=1021,gu=1022,fi=1023,yi=1026,Ti=1027,zl=1028,Ll=1029,ls=1030,Dl=1031;var Nl=1033,Ro=33776,Co=33777,Io=33778,Po=33779,kl=35840,Ul=35841,Fl=35842,Ol=35843,Bl=36196,Hl=37492,Gl=37496,Vl=37488,Wl=37489,zo=37490,Xl=37491,ql=37808,Yl=37809,Zl=37810,$l=37811,Kl=37812,Jl=37813,jl=37814,Ql=37815,tc=37816,ec=37817,nc=37818,ic=37819,sc=37820,rc=37821,oc=36492,ac=36494,lc=36495,cc=36283,hc=36284,Lo=36285,uc=36286;var Vr=2300,nl=2301,Xa=2302,Zh=2303,$h=2400,Kh=2401,Jh=2402;var sp=3200;var fc=0,rp=1,Wi="",cn="srgb",Wr="srgb-linear",Xr="linear",_e="srgb";var qa=7680;var op=519,ap=512,lp=513,cp=514,xu=515,hp=516,up=517,_u=518,vu=519,fp=35044;var yu="300 es",Kn=2e3,or=2001;function Um(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var Fm={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Fm.Float16Array=Float16Array);function Om(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function qr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function dp(){let i=qr("canvas");return i.style.display="block",i}var nd={},ar=null;function Mu(...i){let t="THREE."+i.shift();ar?ar("log",t,...i):console.log(t,...i)}function pp(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Zt(...i){i=pp(i);let t="THREE."+i.shift();if(ar)ar("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Jt(...i){i=pp(i);let t="THREE."+i.shift();if(ar)ar("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function vi(...i){let t=i.join(" ");t in nd||(nd[t]=!0,Zt(...i))}function mp(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var gp={[Ya]:Ya,[$a]:ja,[Ka]:Ka,[rr]:Ja,[Za]:Za,[ja]:$a,[Qa]:Qa,[Ja]:rr},Mi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},xn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Sh=Math.PI/180,Yr=180/Math.PI;function Do(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(xn[i&255]+xn[i>>8&255]+xn[i>>16&255]+xn[i>>24&255]+"-"+xn[t&255]+xn[t>>8&255]+"-"+xn[t>>16&15|64]+xn[t>>24&255]+"-"+xn[e&63|128]+xn[e>>8&255]+"-"+xn[e>>16&255]+xn[e>>24&255]+xn[n&255]+xn[n>>8&255]+xn[n>>16&255]+xn[n>>24&255]).toLowerCase()}function fe(i,t,e){return Math.max(t,Math.min(e,i))}function Bm(i,t){return(i%t+t)%t}function wh(i,t,e){return(1-e)*i+e*t}function dc(i){return Math.pow(2,Math.floor(Math.log2(i)))}function bu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hm(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=bu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Gm(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=bu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Ot=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(fe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(fe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},vn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],f=n[s+3],u=r[o+0],d=r[o+1],p=r[o+2],g=r[o+3];if(f!==g||l!==u||c!==d||h!==p){let m=l*u+c*d+h*p+f*g;m<0&&(u=-u,d=-d,p=-p,g=-g,m=-m);let x=1-a;if(m<.9995){let v=Math.acos(m),y=Math.sin(v);x=Math.sin(x*v)/y,a=Math.sin(a*v)/y,l=l*x+u*a,c=c*x+d*a,h=h*x+p*a,f=f*x+g*a}else{l=l*x+u*a,c=c*x+d*a,h=h*x+p*a,f=f*x+g*a;let v=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=v,c*=v,h*=v,f*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],f=r[o],u=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+h*f+l*d-c*u,t[e+1]=l*p+h*u+c*f-a*d,t[e+2]=c*p+h*d+a*u-l*f,t[e+3]=h*p-a*f-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),f=a(r/2),u=l(n/2),d=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=u*h*f+c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f-u*d*p;break;case"YXZ":this._x=u*h*f+c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f+u*d*p;break;case"ZXY":this._x=u*h*f-c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f-u*d*p;break;case"ZYX":this._x=u*h*f-c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f+u*d*p;break;case"YZX":this._x=u*h*f+c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f-u*d*p;break;case"XZY":this._x=u*h*f-c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f+u*d*p;break;default:Zt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=n+a+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>f){let d=2*Math.sqrt(1+n-a-f);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>f){let d=2*Math.sqrt(1+a-n-f);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+f-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(fe(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},F=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(id.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(id.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),f=2*(r*n-o*e);return this.x=e+l*c+o*f-a*h,this.y=n+l*h+a*c-r*f,this.z=s+l*f+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this.z=fe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this.z=fe(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(fe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Eh.copy(this).projectOnVector(t),this.sub(Eh)}reflect(t){return this.sub(Eh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(fe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Eh=new F,id=new vn,te=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],d=n[5],p=n[8],g=s[0],m=s[3],x=s[6],v=s[1],y=s[4],M=s[7],w=s[2],b=s[5],_=s[8];return r[0]=o*g+a*v+l*w,r[3]=o*m+a*y+l*b,r[6]=o*x+a*M+l*_,r[1]=c*g+h*v+f*w,r[4]=c*m+h*y+f*b,r[7]=c*x+h*M+f*_,r[2]=u*g+d*v+p*w,r[5]=u*m+d*y+p*b,r[8]=u*x+d*M+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],f=h*o-a*c,u=a*l-h*r,d=c*r-o*l,p=e*f+n*u+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/p;return t[0]=f*g,t[1]=(s*c-h*n)*g,t[2]=(a*n-s*o)*g,t[3]=u*g,t[4]=(h*e-s*l)*g,t[5]=(s*r-a*e)*g,t[6]=d*g,t[7]=(n*l-c*e)*g,t[8]=(o*e-n*r)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return vi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Th.makeScale(t,e)),this}rotate(t){return vi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Th.makeRotation(-t)),this}translate(t,e){return vi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Th.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Th=new te,sd=new te().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),rd=new te().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Vm(){let i={enabled:!0,workingColorSpace:Wr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===_e&&(s.r=Fi(s.r),s.g=Fi(s.g),s.b=Fi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===_e&&(s.r=sr(s.r),s.g=sr(s.g),s.b=sr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Wi?Xr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Wr]:{primaries:t,whitePoint:n,transfer:Xr,toXYZ:sd,fromXYZ:rd,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:cn},outputColorSpaceConfig:{drawingBufferColorSpace:cn}},[cn]:{primaries:t,whitePoint:n,transfer:_e,toXYZ:sd,fromXYZ:rd,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:cn}}}),i}var ce=Vm();function Fi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function sr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ws,il=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ws===void 0&&(Ws=qr("canvas")),Ws.width=t.width,Ws.height=t.height;let s=Ws.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Ws}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=qr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Fi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Fi(e[n]/255)*255):e[n]=Fi(e[n]);return{data:e,width:t.width,height:t.height}}else return Zt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Wm=0,lr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Wm++}),this.uuid=Do(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ah(s[o].image)):r.push(Ah(s[o]))}else r=Ah(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ah(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?il.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Zt("Texture: Unable to serialize Texture."),{})}var Xm=0,Rh=new F,Cn=class i extends Mi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=_i,s=_i,r=Rn,o=zs,a=fi,l=zn,c=i.DEFAULT_ANISOTROPY,h=Wi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Xm++}),this.uuid=Do(),this.name="",this.source=new lr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ot(0,0),this.repeat=new Ot(1,1),this.center=new Ot(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new te,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Rh).x}get height(){return this.source.getSize(Rh).y}get depth(){return this.source.getSize(Rh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Zt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Zt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==cu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case tl:t.x=t.x-Math.floor(t.x);break;case _i:t.x=t.x<0?0:1;break;case el:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case tl:t.y=t.y-Math.floor(t.y);break;case _i:t.y=t.y<0?0:1;break;case el:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Cn.DEFAULT_IMAGE=null;Cn.DEFAULT_MAPPING=cu;Cn.DEFAULT_ANISOTROPY=1;var Ae=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=fe(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],p=l[9],g=l[2],m=l[6],x=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-g)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+g)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+x-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(c+1)/2,M=(d+1)/2,w=(x+1)/2,b=(h+u)/4,_=(f+g)/4,S=(p+m)/4;return y>M&&y>w?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=b/n,r=_/n):M>w?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=S/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=_/r,s=S/r),this.set(n,s,r,e),this}let v=Math.sqrt((m-p)*(m-p)+(f-g)*(f-g)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(m-p)/v,this.y=(f-g)/v,this.z=(u-h)/v,this.w=Math.acos((c+d+x-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=fe(this.x,t.x,e.x),this.y=fe(this.y,t.y,e.y),this.z=fe(this.z,t.z,e.z),this.w=fe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=fe(this.x,t,e),this.y=fe(this.y,t,e),this.z=fe(this.z,t,e),this.w=fe(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(fe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},sl=class extends Mi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Rn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Ae(0,0,t,e),this.scissorTest=!1,this.viewport=new Ae(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Cn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Rn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=t,l.height=e,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new lr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fe=class extends sl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Zr=class extends Cn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=_i,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var rl=class extends Cn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=_i,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Qt=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,l,c,h,f,u,d,p,g,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,f,u,d,p,g,m)}set(t,e,n,s,r,o,a,l,c,h,f,u,d,p,g,m){let x=this.elements;return x[0]=t,x[4]=e,x[8]=n,x[12]=s,x[1]=r,x[5]=o,x[9]=a,x[13]=l,x[2]=c,x[6]=h,x[10]=f,x[14]=u,x[3]=d,x[7]=p,x[11]=g,x[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Xs.setFromMatrixColumn(t,0).length(),r=1/Xs.setFromMatrixColumn(t,1).length(),o=1/Xs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=o*h,d=o*f,p=a*h,g=a*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=d+p*c,e[5]=u-g*c,e[9]=-a*l,e[2]=g-u*c,e[6]=p+d*c,e[10]=o*l}else if(t.order==="YXZ"){let u=l*h,d=l*f,p=c*h,g=c*f;e[0]=u+g*a,e[4]=p*a-d,e[8]=o*c,e[1]=o*f,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=g+u*a,e[10]=o*l}else if(t.order==="ZXY"){let u=l*h,d=l*f,p=c*h,g=c*f;e[0]=u-g*a,e[4]=-o*f,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=g-u*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let u=o*h,d=o*f,p=a*h,g=a*f;e[0]=l*h,e[4]=p*c-d,e[8]=u*c+g,e[1]=l*f,e[5]=g*c+u,e[9]=d*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let u=o*l,d=o*c,p=a*l,g=a*c;e[0]=l*h,e[4]=g-u*f,e[8]=p*f+d,e[1]=f,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*f+p,e[10]=u-g*f}else if(t.order==="XZY"){let u=o*l,d=o*c,p=a*l,g=a*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+g,e[5]=o*h,e[9]=d*f-p,e[2]=p*f-d,e[6]=a*h,e[10]=g*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(qm,t,Ym)}lookAt(t,e,n){let s=this.elements;return kn.subVectors(t,e),kn.lengthSq()===0&&(kn.z=1),kn.normalize(),Ji.crossVectors(n,kn),Ji.lengthSq()===0&&(Math.abs(n.z)===1?kn.x+=1e-4:kn.z+=1e-4,kn.normalize(),Ji.crossVectors(n,kn)),Ji.normalize(),ma.crossVectors(kn,Ji),s[0]=Ji.x,s[4]=ma.x,s[8]=kn.x,s[1]=Ji.y,s[5]=ma.y,s[9]=kn.y,s[2]=Ji.z,s[6]=ma.z,s[10]=kn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],d=n[13],p=n[2],g=n[6],m=n[10],x=n[14],v=n[3],y=n[7],M=n[11],w=n[15],b=s[0],_=s[4],S=s[8],I=s[12],A=s[1],L=s[5],U=s[9],k=s[13],H=s[2],B=s[6],K=s[10],X=s[14],Q=s[3],Z=s[7],et=s[11],ht=s[15];return r[0]=o*b+a*A+l*H+c*Q,r[4]=o*_+a*L+l*B+c*Z,r[8]=o*S+a*U+l*K+c*et,r[12]=o*I+a*k+l*X+c*ht,r[1]=h*b+f*A+u*H+d*Q,r[5]=h*_+f*L+u*B+d*Z,r[9]=h*S+f*U+u*K+d*et,r[13]=h*I+f*k+u*X+d*ht,r[2]=p*b+g*A+m*H+x*Q,r[6]=p*_+g*L+m*B+x*Z,r[10]=p*S+g*U+m*K+x*et,r[14]=p*I+g*k+m*X+x*ht,r[3]=v*b+y*A+M*H+w*Q,r[7]=v*_+y*L+M*B+w*Z,r[11]=v*S+y*U+M*K+w*et,r[15]=v*I+y*k+M*X+w*ht,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],d=t[14],p=t[3],g=t[7],m=t[11],x=t[15],v=l*d-c*u,y=a*d-c*f,M=a*u-l*f,w=o*d-c*h,b=o*u-l*h,_=o*f-a*h;return e*(g*v-m*y+x*M)-n*(p*v-m*w+x*b)+s*(p*y-g*w+x*_)-r*(p*M-g*b+m*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],d=t[11],p=t[12],g=t[13],m=t[14],x=t[15],v=e*a-n*o,y=e*l-s*o,M=e*c-r*o,w=n*l-s*a,b=n*c-r*a,_=s*c-r*l,S=h*g-f*p,I=h*m-u*p,A=h*x-d*p,L=f*m-u*g,U=f*x-d*g,k=u*x-d*m,H=v*k-y*U+M*L+w*A-b*I+_*S;if(H===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/H;return t[0]=(a*k-l*U+c*L)*B,t[1]=(s*U-n*k-r*L)*B,t[2]=(g*_-m*b+x*w)*B,t[3]=(u*b-f*_-d*w)*B,t[4]=(l*A-o*k-c*I)*B,t[5]=(e*k-s*A+r*I)*B,t[6]=(m*M-p*_-x*y)*B,t[7]=(h*_-u*M+d*y)*B,t[8]=(o*U-a*A+c*S)*B,t[9]=(n*A-e*U-r*S)*B,t[10]=(p*b-g*M+x*v)*B,t[11]=(f*M-h*b-d*v)*B,t[12]=(a*I-o*L-l*S)*B,t[13]=(e*L-n*I+s*S)*B,t[14]=(g*y-p*w-m*v)*B,t[15]=(h*w-f*y+u*v)*B,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,f=a+a,u=r*c,d=r*h,p=r*f,g=o*h,m=o*f,x=a*f,v=l*c,y=l*h,M=l*f,w=n.x,b=n.y,_=n.z;return s[0]=(1-(g+x))*w,s[1]=(d+M)*w,s[2]=(p-y)*w,s[3]=0,s[4]=(d-M)*b,s[5]=(1-(u+x))*b,s[6]=(m+v)*b,s[7]=0,s[8]=(p+y)*_,s[9]=(m-v)*_,s[10]=(1-(u+g))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=Xs.set(s[0],s[1],s[2]).length(),a=Xs.set(s[4],s[5],s[6]).length(),l=Xs.set(s[8],s[9],s[10]).length();r<0&&(o=-o),oi.copy(this);let c=1/o,h=1/a,f=1/l;return oi.elements[0]*=c,oi.elements[1]*=c,oi.elements[2]*=c,oi.elements[4]*=h,oi.elements[5]*=h,oi.elements[6]*=h,oi.elements[8]*=f,oi.elements[9]*=f,oi.elements[10]*=f,e.setFromRotationMatrix(oi),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=Kn,l=!1){let c=this.elements,h=2*r/(e-t),f=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),p,g;if(l)p=r/(o-r),g=o*r/(o-r);else if(a===Kn)p=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===or)p=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Kn,l=!1){let c=this.elements,h=2/(e-t),f=2/(n-s),u=-(e+t)/(e-t),d=-(n+s)/(n-s),p,g;if(l)p=1/(o-r),g=o/(o-r);else if(a===Kn)p=-2/(o-r),g=-(o+r)/(o-r);else if(a===or)p=-1/(o-r),g=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Xs=new F,oi=new Qt,qm=new F(0,0,0),Ym=new F(1,1,1),Ji=new F,ma=new F,kn=new F,od=new Qt,ad=new vn,hn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],f=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(fe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-fe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(fe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-fe(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(fe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-fe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Zt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return od.makeRotationFromQuaternion(t),this.setFromRotationMatrix(od,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ad.setFromEuler(this),this.setFromQuaternion(ad,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hn.DEFAULT_ORDER="XYZ";var $r=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Zm=0,ld=new F,qs=new vn,Li=new Qt,ga=new F,kr=new F,$m=new F,Km=new vn,cd=new F(1,0,0),hd=new F(0,1,0),ud=new F(0,0,1),fd={type:"added"},Jm={type:"removed"},Ys={type:"childadded",child:null},Ch={type:"childremoved",child:null},Ih=!0,Ph=!0,Ve=class i extends Mi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Zm++}),this.uuid=Do(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new F,e=new hn,n=new vn,s=new F(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Qt},normalMatrix:{value:new te}}),this.matrix=new Qt,this.matrixWorld=new Qt,this.matrixAutoUpdate=Ih,this.matrixWorldAutoUpdate=Ph,this.matrixWorldNeedsUpdate=!1,this.layers=new $r,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return qs.setFromAxisAngle(t,e),this.quaternion.multiply(qs),this}rotateOnWorldAxis(t,e){return qs.setFromAxisAngle(t,e),this.quaternion.premultiply(qs),this}rotateX(t){return this.rotateOnAxis(cd,t)}rotateY(t){return this.rotateOnAxis(hd,t)}rotateZ(t){return this.rotateOnAxis(ud,t)}translateOnAxis(t,e){return ld.copy(t).applyQuaternion(this.quaternion),this.position.add(ld.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(cd,t)}translateY(t){return this.translateOnAxis(hd,t)}translateZ(t){return this.translateOnAxis(ud,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Li.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ga.copy(t):ga.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),kr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Li.lookAt(kr,ga,this.up):Li.lookAt(ga,kr,this.up),this.quaternion.setFromRotationMatrix(Li),s&&(Li.extractRotation(s.matrixWorld),qs.setFromRotationMatrix(Li),this.quaternion.premultiply(qs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Jt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(fd),Ys.child=t,this.dispatchEvent(Ys),Ys.child=null):Jt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Jm),Ch.child=t,this.dispatchEvent(Ch),Ch.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Li.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Li.multiply(t.parent.matrixWorld)),t.applyMatrix4(Li),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(fd),Ys.child=t,this.dispatchEvent(Ys),Ys.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(kr,t,$m),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(kr,Km,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),f=o(t.shapes),u=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return vi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ih}static set DEFAULT_MATRIX_AUTO_UPDATE(t){vi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ih=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return vi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Ph}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){vi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Ph=t}};Ve.DEFAULT_UP=new F(0,1,0);var rn=class extends Ve{constructor(){super(),this.isGroup=!0,this.type="Group"}},jm={type:"move"},cr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new rn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new rn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new rn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let g of t.hand.values()){let m=e.getJointPose(g,n),x=this._getHandJoint(c,g);m!==null&&(x.matrix.fromArray(m.transform.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=m.radius),x.visible=m!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,p=.005;c.inputState.pinching&&u>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(jm)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new rn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},xp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ai={h:0,s:0,l:0},Ms={h:0,s:0,l:0};function zh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Lt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=cn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ce.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=ce.workingColorSpace){return this.r=t,this.g=e,this.b=n,ce.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=ce.workingColorSpace){if(t=Bm(t,1),e=fe(e,0,1),n=fe(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=zh(o,r,t+1/3),this.g=zh(o,r,t),this.b=zh(o,r,t-1/3)}return ce.colorSpaceToWorking(this,s),this}setStyle(t,e=cn){function n(r){r!==void 0&&parseFloat(r)<1&&Zt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Zt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Zt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=cn){let n=xp[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Zt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Fi(t.r),this.g=Fi(t.g),this.b=Fi(t.b),this}copyLinearToSRGB(t){return this.r=sr(t.r),this.g=sr(t.g),this.b=sr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=cn){return ce.workingToColorSpace(_n.copy(this),t),Math.round(fe(_n.r*255,0,255))*65536+Math.round(fe(_n.g*255,0,255))*256+Math.round(fe(_n.b*255,0,255))}getHexString(t=cn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ce.workingColorSpace){ce.workingToColorSpace(_n.copy(this),e);let n=_n.r,s=_n.g,r=_n.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let f=o-a;switch(c=h<=.5?f/(o+a):f/(2-o-a),o){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ce.workingColorSpace){return ce.workingToColorSpace(_n.copy(this),e),t.r=_n.r,t.g=_n.g,t.b=_n.b,t}getStyle(t=cn){ce.workingToColorSpace(_n.copy(this),t);let e=_n.r,n=_n.g,s=_n.b;return t!==cn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ai),this.setHSL(ai.h+t,ai.s+e,ai.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ai),t.getHSL(Ms),ai.s===0&&(ai.h=Ms.h),Ms.s===0&&(Ms.h=ai.h);let n=wh(ai.h,Ms.h,e),s=wh(ai.s,Ms.s,e),r=wh(ai.l,Ms.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},_n=new Lt;Lt.NAMES=xp;var Kr=class i{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Lt(t),this.density=e}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var hr=class extends Ve{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hn,this.environmentIntensity=1,this.environmentRotation=new hn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},li=new F,Di=new F,Lh=new F,Ni=new F,Zs=new F,$s=new F,dd=new F,Dh=new F,Nh=new F,kh=new F,Uh=new Ae,Fh=new Ae,Oh=new Ae,Jr=class i{constructor(t=new F,e=new F,n=new F){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),li.subVectors(t,e),s.cross(li);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){li.subVectors(s,e),Di.subVectors(n,e),Lh.subVectors(t,e);let o=li.dot(li),a=li.dot(Di),l=li.dot(Lh),c=Di.dot(Di),h=Di.dot(Lh),f=o*c-a*a;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(c*l-a*h)*u,p=(o*h-a*l)*u;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ni)===null?!1:Ni.x>=0&&Ni.y>=0&&Ni.x+Ni.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Ni)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ni.x),l.addScaledVector(o,Ni.y),l.addScaledVector(a,Ni.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Uh.setScalar(0),Fh.setScalar(0),Oh.setScalar(0),Uh.fromBufferAttribute(t,e),Fh.fromBufferAttribute(t,n),Oh.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Uh,r.x),o.addScaledVector(Fh,r.y),o.addScaledVector(Oh,r.z),o}static isFrontFacing(t,e,n,s){return li.subVectors(n,e),Di.subVectors(t,e),li.cross(Di).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return li.subVectors(this.c,this.b),Di.subVectors(this.a,this.b),li.cross(Di).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Zs.subVectors(s,n),$s.subVectors(r,n),Dh.subVectors(t,n);let l=Zs.dot(Dh),c=$s.dot(Dh);if(l<=0&&c<=0)return e.copy(n);Nh.subVectors(t,s);let h=Zs.dot(Nh),f=$s.dot(Nh);if(h>=0&&f<=h)return e.copy(s);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(n).addScaledVector(Zs,o);kh.subVectors(t,r);let d=Zs.dot(kh),p=$s.dot(kh);if(p>=0&&d<=p)return e.copy(r);let g=d*c-l*p;if(g<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector($s,a);let m=h*p-d*f;if(m<=0&&f-h>=0&&d-p>=0)return dd.subVectors(r,s),a=(f-h)/(f-h+(d-p)),e.copy(s).addScaledVector(dd,a);let x=1/(m+g+u);return o=g*x,a=u*x,e.copy(n).addScaledVector(Zs,o).addScaledVector($s,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},bi=class{constructor(t=new F(1/0,1/0,1/0),e=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ci.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ci.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ci.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,ci):ci.fromBufferAttribute(r,o),ci.applyMatrix4(t.matrixWorld),this.expandByPoint(ci);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),xa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),xa.copy(n.boundingBox)),xa.applyMatrix4(t.matrixWorld),this.union(xa)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,ci),ci.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Ur),_a.subVectors(this.max,Ur),Ks.subVectors(t.a,Ur),Js.subVectors(t.b,Ur),js.subVectors(t.c,Ur),!Bh(Qm,Ks,Js,js,_a)))return!1;ji.subVectors(Js,Ks),Qi.subVectors(js,Js),bs.subVectors(Ks,js);let e=[0,-ji.z,ji.y,0,-Qi.z,Qi.y,0,-bs.z,bs.y,ji.z,0,-ji.x,Qi.z,0,-Qi.x,bs.z,0,-bs.x,-ji.y,ji.x,0,-Qi.y,Qi.x,0,-bs.y,bs.x,0];return Bh(e,Ks,Js,js,_a)?(va.crossVectors(ji,Qi),e=[va.x,va.y,va.z],Bh(e,Ks,Js,js,_a)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ci).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ci).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ki[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ki[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ki[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ki[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ki[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ki[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ki[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ki[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ki),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ki=[new F,new F,new F,new F,new F,new F,new F,new F],ci=new F,xa=new bi,Ks=new F,Js=new F,js=new F,ji=new F,Qi=new F,bs=new F,Ur=new F,_a=new F,va=new F,Ss=new F,Qm=[1,0,0,0,1,0,0,0,1];function Bh(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ss.fromArray(i,r);let a=s.x*Math.abs(Ss.x)+s.y*Math.abs(Ss.y)+s.z*Math.abs(Ss.z),l=t.dot(Ss),c=e.dot(Ss),h=n.dot(Ss);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Ge=new F,ya=new Ot,tg=0,Ue=class extends Mi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:tg++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=fp,this.updateRanges=[],this.gpuType=On,this.version=0,this._normalizationScale=t!==void 0?bu(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)ya.fromBufferAttribute(this,e),ya.applyMatrix3(t),this.setXY(e,ya.x,ya.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix3(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hm(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Gm(t,this.array)}};var jr=class extends Ue{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Qr=class extends Ue{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Xt=class extends Ue{constructor(t,e,n){super(new Float32Array(t),e,n)}},eg=new bi,Fr=new F,Hh=new F,Si=class{constructor(t=new F,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):eg.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fr.subVectors(t,this.center);let e=Fr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Fr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Hh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fr.copy(t.center).add(Hh)),this.expandByPoint(Fr.copy(t.center).sub(Hh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ng=0,$n=new Qt,Gh=new Ve,Qs=new F,Un=new bi,Or=new bi,gi=new F,Ma=new F,ba=new F,Me=class i extends Mi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ng++}),this.uuid=Do(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Um(t)?Qr:jr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new te().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return $n.makeRotationFromQuaternion(t),this.applyMatrix4($n),this}rotateX(t){return $n.makeRotationX(t),this.applyMatrix4($n),this}rotateY(t){return $n.makeRotationY(t),this.applyMatrix4($n),this}rotateZ(t){return $n.makeRotationZ(t),this.applyMatrix4($n),this}translate(t,e,n){return $n.makeTranslation(t,e,n),this.applyMatrix4($n),this}scale(t,e,n){return $n.makeScale(t,e,n),this.applyMatrix4($n),this}lookAt(t){return Gh.lookAt(t),Gh.updateMatrix(),this.applyMatrix4(Gh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qs).negate(),this.translate(Qs.x,Qs.y,Qs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Xt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Zt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new bi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Jt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Un.setFromBufferAttribute(r),this.morphTargetsRelative?(Ma.addVectors(this.boundingBox.min,Un.min),ba.addVectors(this.boundingBox.max,Un.max),this.boundingBox.expandByPoint(Ma),this.boundingBox.expandByPoint(ba)):(this.boundingBox.expandByPoint(Un.min),this.boundingBox.expandByPoint(Un.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Jt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Si);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Jt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(t){let n=this.boundingSphere.center;if(Un.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Or.setFromBufferAttribute(a),this.morphTargetsRelative?(Ma.addVectors(Un.min,Or.min),ba.addVectors(Un.max,Or.max),Un.expandByPoint(Ma),Un.expandByPoint(ba)):(Un.expandByPoint(Or.min),Un.expandByPoint(Or.max))}Un.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)gi.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(gi));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)gi.fromBufferAttribute(a,c),l&&(Qs.fromBufferAttribute(t,c),gi.add(Qs)),s=Math.max(s,n.distanceToSquared(gi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Jt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Jt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ue(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)a[I]=new F,l[I]=new F;let h=new F,f=new F,u=new F,d=new Ot,p=new Ot,g=new Ot,m=new F,x=new F;function v(I,A,L){c[I]=c[A]=c[L]=1,h.fromBufferAttribute(n,I),f.fromBufferAttribute(n,A),u.fromBufferAttribute(n,L),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,A),g.fromBufferAttribute(r,L),f.sub(h),u.sub(h),p.sub(d),g.sub(d);let U=1/(p.x*g.y-g.x*p.y);isFinite(U)&&(m.copy(f).multiplyScalar(g.y).addScaledVector(u,-p.y).multiplyScalar(U),x.copy(u).multiplyScalar(p.x).addScaledVector(f,-g.x).multiplyScalar(U),a[I].add(m),a[A].add(m),a[L].add(m),l[I].add(x),l[A].add(x),l[L].add(x))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let I=0,A=y.length;I<A;++I){let L=y[I],U=L.start,k=L.count;for(let H=U,B=Math.min(t.count,U+k);H<B;H+=3)v(t.getX(H+0),t.getX(H+1),t.getX(H+2))}let M=new F,w=new F,b=new F,_=new F;function S(I){b.fromBufferAttribute(s,I),_.copy(b);let A=a[I];M.copy(A),M.sub(b.multiplyScalar(b.dot(A))).normalize(),M.lengthSq()===0&&(Math.abs(_.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(_,M).normalize()),w.crossVectors(_,A);let U=w.dot(l[I])<0?-1:1;o.setXYZW(I,M.x,M.y,M.z,U)}for(let I=0,A=n.count;I<A;++I)c[I]&&S(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ue(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let s=new F,r=new F,o=new F,a=new F,l=new F,c=new F,h=new F,f=new F;if(t)for(let u=0,d=t.count;u<d;u+=3){let p=t.getX(u+0),g=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,g),o.fromBufferAttribute(e,m),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)gi.fromBufferAttribute(t,e),gi.normalize(),t.setXYZ(e,gi.x,gi.y,gi.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,f=a.normalized,u=new c.constructor(l.length*h),d=0,p=0;for(let g=0,m=l.length;g<m;g++){a.isInterleavedBufferAttribute?d=l[g]*a.data.stride+a.offset:d=l[g]*h;for(let x=0;x<h;x++)u[p++]=c[d++]}return new Ue(u,h,f)}if(this.index===null)return Zt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,f=c.length;h<f;h++){let u=c[h],d=t(u,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let f=o[c];this.addGroup(f.start,f.count,f.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Vh=new F,ig=new F,sg=new te,hi=class{constructor(t=new F(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Vh.subVectors(n,e).cross(ig.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Vh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||sg.getNormalMatrix(t),s=this.coplanarPoint(Vh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},rg=0,wi=class extends Mi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:rg++}),this.uuid=Do(),this.name="",this.type="Material",this.blending=xr,this.side=rs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=au,this.blendDst=vo,this.blendEquation=Is,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Lt(0,0,0),this.blendAlpha=0,this.depthFunc=rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=op,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=qa,this.stencilZFail=qa,this.stencilZPass=qa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Zt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Zt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Lt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new hi().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ot().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ot().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ui=new F,Wh=new F,Sa=new F,wa=new F,ur=class{constructor(t=new F,e=new F(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ui)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ui.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ui.copy(this.origin).addScaledVector(this.direction,e),Ui.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Wh.copy(t).add(e).multiplyScalar(.5),Sa.copy(e).sub(t).normalize(),wa.copy(this.origin).sub(Wh);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Sa),a=wa.dot(this.direction),l=-wa.dot(Sa),c=wa.lengthSq(),h=Math.abs(1-o*o),f,u,d,p;if(h>0)if(f=o*l-a,u=o*a-l,p=r*h,f>=0)if(u>=-p)if(u<=p){let g=1/h;f*=g,u*=g,d=f*(f+o*u+2*a)+u*(o*f+u+2*l)+c}else u=r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;else u<=-p?(f=Math.max(0,-(-o*r+a)),u=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c):u<=p?(f=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(f=Math.max(0,-(o*r+a)),u=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c);else u=o>0?-r:r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Wh).addScaledVector(Sa,u),d}intersectSphere(t,e){if(t.radius<0)return null;Ui.subVectors(t.center,this.origin);let n=Ui.dot(this.direction),s=Ui.dot(Ui)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,o=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,o=(t.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(a=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Ui)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,f=t.x-o.x,u=t.y-o.y,d=t.z-o.z,p=e.x-o.x,g=e.y-o.y,m=e.z-o.z,x=n.x-o.x,v=n.y-o.y,y=n.z-o.z,M=Math.abs(l),w=Math.abs(c),b=Math.abs(h),_,S,I,A,L,U,k,H,B,K,X,Q;if(M>=w&&M>=b?(I=l,U=f,B=p,Q=x,l>=0?(_=c,S=h,A=u,L=d,k=g,H=m,K=v,X=y):(_=h,S=c,A=d,L=u,k=m,H=g,K=y,X=v)):w>=b?(I=c,U=u,B=g,Q=v,c>=0?(_=h,S=l,A=d,L=f,k=m,H=p,K=y,X=x):(_=l,S=h,A=f,L=d,k=p,H=m,K=x,X=y)):(I=h,U=d,B=m,Q=y,h>=0?(_=l,S=c,A=f,L=u,k=p,H=g,K=x,X=v):(_=c,S=l,A=u,L=f,k=g,H=p,K=v,X=x)),I===0)return null;let Z=_/I,et=S/I,ht=1/I,wt=A-Z*U,qt=L-et*U,tt=k-Z*B,ut=H-et*B,zt=K-Z*Q,Dt=X-et*Q,mt=zt*ut-Dt*tt,Tt=wt*Dt-qt*zt,be=tt*qt-ut*wt;if(s){if(mt<0||Tt<0||be<0)return null}else if((mt<0||Tt<0||be<0)&&(mt>0||Tt>0||be>0))return null;let Gt=mt+Tt+be;if(Gt===0)return null;let C=ht*(mt*U+Tt*B+be*Q);return(Gt>0?C<0:C>0)?null:this.at(C/Gt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},yn=class extends wi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.combine=lu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},pd=new Qt,ws=new ur,Ea=new Si,md=new F,Ta=new F,Aa=new F,Ra=new F,gd=new F,xd=new F,_d=new F,Ca=new Ot,Ia=new Ot,Pa=new Ot,Xh=new Ae,za=new Ae,vd=new F,La=new F,$t=class extends Ve{constructor(t=new Me,e=new yn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(o&&l){za.setScalar(0);for(let c=0,h=o.length;c<h;c++){let f=l[c];f!==0&&(Xh.fromBufferAttribute(o[c],e),a?za.addScaledVector(Xh,f):za.addScaledVector(Xh.sub(n),f))}n.add(za)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ea.copy(n.boundingSphere),Ea.applyMatrix4(r),ws.copy(t.ray).recast(t.near),!(Ea.containsPoint(ws.origin)===!1&&(ws.intersectSphere(Ea,md)===null||ws.origin.distanceToSquared(md)>(t.far-t.near)**2))&&(pd.copy(r).invert(),ws.copy(t.ray).applyMatrix4(pd),!(n.boundingBox!==null&&ws.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ws)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,g=u.length;p<g;p++){let m=u[p],x=o[m.materialIndex],v=Math.max(m.start,d.start),y=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let M=v,w=y;M<w;M+=3){let b=a.getX(M),_=a.getX(M+1),S=a.getX(M+2);s=Da(this,x,t,n,c,h,f,b,_,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),g=Math.min(a.count,d.start+d.count);for(let m=p,x=g;m<x;m+=3){let v=a.getX(m),y=a.getX(m+1),M=a.getX(m+2);s=Da(this,o,t,n,c,h,f,v,y,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,g=u.length;p<g;p++){let m=u[p],x=o[m.materialIndex],v=Math.max(m.start,d.start),y=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let M=v,w=y;M<w;M+=3){let b=M,_=M+1,S=M+2;s=Da(this,x,t,n,c,h,f,b,_,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),g=Math.min(l.count,d.start+d.count);for(let m=p,x=g;m<x;m+=3){let v=m,y=m+1,M=m+2;s=Da(this,o,t,n,c,h,f,v,y,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function og(i,t,e,n,s,r,o,a){let l;if(t.side===dn?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===rs,a),l===null)return null;La.copy(a),La.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(La);return c<e.near||c>e.far?null:{distance:c,point:La.clone(),object:i}}function Da(i,t,e,n,s,r,o,a,l,c){i.getVertexAttribute("position",a,Ta),i.getVertexAttribute("position",l,Aa),i.getVertexAttribute("position",c,Ra);let h=og(i,t,e,n,Ta,Aa,Ra,vd);if(h){let f=new F;Jr.getBarycoord(vd,Ta,Aa,Ra,f),s&&(i.getVertexAttribute("uv",a,Ca),i.getVertexAttribute("uv",l,Ia),i.getVertexAttribute("uv",c,Pa),h.uv=new Ot().addScaledVector(Ca,f.x).addScaledVector(Ia,f.y).addScaledVector(Pa,f.z)),r&&(i.getVertexAttribute("uv1",a,Ca),i.getVertexAttribute("uv1",l,Ia),i.getVertexAttribute("uv1",c,Pa),h.uv1=new Ot().addScaledVector(Ca,f.x).addScaledVector(Ia,f.y).addScaledVector(Pa,f.z)),o&&(i.getVertexAttribute("normal",a,gd),i.getVertexAttribute("normal",l,xd),i.getVertexAttribute("normal",c,_d),h.normal=new F().addScaledVector(gd,f.x).addScaledVector(xd,f.y).addScaledVector(_d,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new F,materialIndex:0};Jr.getNormal(Ta,Aa,Ra,u.normal),h.face=u,h.barycoord=f}return h}var to=class extends Cn{constructor(t=null,e=1,n=1,s,r,o,a,l,c=Le,h=Le,f,u){super(null,o,a,l,c,h,s,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var eo=class extends Ue{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},tr=new Qt,yd=new Qt,Na=[],Md=new bi,ag=new Qt,Br=new $t,Hr=new Si,Jn=class extends $t{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new eo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,ag)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new bi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,tr),Md.copy(t.boundingBox).applyMatrix4(tr),this.boundingBox.union(Md)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Si),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,tr),Hr.copy(t.boundingSphere).applyMatrix4(tr),this.boundingSphere.union(Hr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Br.geometry=this.geometry,Br.material=this.material,Br.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Hr.copy(this.boundingSphere),Hr.applyMatrix4(n),t.ray.intersectsSphere(Hr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,tr),yd.multiplyMatrices(n,tr),Br.matrixWorld=yd,Br.raycast(t,Na);for(let o=0,a=Na.length;o<a;o++){let l=Na[o];l.instanceId=r,l.object=this,e.push(l)}Na.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new eo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new to(new Float32Array(s*this.count),s,this.count,zl,On));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Es=new Si,lg=new Ot(.5,.5),ka=new F,es=class{constructor(t=new hi,e=new hi,n=new hi,s=new hi,r=new hi,o=new hi){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Kn,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],d=r[7],p=r[8],g=r[9],m=r[10],x=r[11],v=r[12],y=r[13],M=r[14],w=r[15];if(s[0].setComponents(c-o,d-h,x-p,w-v).normalize(),s[1].setComponents(c+o,d+h,x+p,w+v).normalize(),s[2].setComponents(c+a,d+f,x+g,w+y).normalize(),s[3].setComponents(c-a,d-f,x-g,w-y).normalize(),n)s[4].setComponents(l,u,m,M).normalize(),s[5].setComponents(c-l,d-u,x-m,w-M).normalize();else if(s[4].setComponents(c-l,d-u,x-m,w-M).normalize(),e===Kn)s[5].setComponents(c+l,d+u,x+m,w+M).normalize();else if(e===or)s[5].setComponents(l,u,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Es.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Es.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Es)}intersectsSprite(t){Es.center.set(0,0,0);let e=lg.distanceTo(t.center);return Es.radius=.7071067811865476+e,Es.applyMatrix4(t.matrixWorld),this.intersectsSphere(Es)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ka.x=s.normal.x>0?t.max.x:t.min.x,ka.y=s.normal.y>0?t.max.y:t.min.y,ka.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ka)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},bd=new Qt,ol=class i{constructor(){this.coordinateSystem=Kn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];bd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new es),n[s].setFromProjectionMatrix(bd,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new es),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var al=class extends wi{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Lt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},ll=new F,cl=new F,Sd=new Qt,Gr=new ur,Ua=new Si,qh=new F,wd=new F,hl=class extends Ve{constructor(t=new Me,e=new al){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)ll.fromBufferAttribute(e,s-1),cl.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=ll.distanceTo(cl);t.setAttribute("lineDistance",new Xt(n,1))}else Zt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ua.copy(n.boundingSphere),Ua.applyMatrix4(s),Ua.radius+=r,t.ray.intersectsSphere(Ua)===!1)return;Sd.copy(s).invert(),Gr.copy(t.ray).applyMatrix4(Sd);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let g=d,m=p-1;g<m;g+=c){let x=h.getX(g),v=h.getX(g+1),y=Fa(this,t,Gr,l,x,v,g);y&&e.push(y)}if(this.isLineLoop){let g=h.getX(p-1),m=h.getX(d),x=Fa(this,t,Gr,l,g,m,p-1);x&&e.push(x)}}else{let d=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let g=d,m=p-1;g<m;g+=c){let x=Fa(this,t,Gr,l,g,g+1,g);x&&e.push(x)}if(this.isLineLoop){let g=Fa(this,t,Gr,l,p-1,d,p-1);g&&e.push(g)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Fa(i,t,e,n,s,r,o){let a=i.geometry.attributes.position;if(ll.fromBufferAttribute(a,s),cl.fromBufferAttribute(a,r),e.distanceSqToSegment(ll,cl,qh,wd)>n)return;qh.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(qh);if(!(c<t.near||c>t.far))return{distance:c,point:wd.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Ed=new F,Td=new F,no=class extends hl{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Ed.fromBufferAttribute(e,s),Td.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Ed.distanceTo(Td);t.setAttribute("lineDistance",new Xt(n,1))}else Zt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var ul=class extends wi{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Lt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ad=new Qt,jh=new ur,Oa=new Si,Ba=new F,fr=class extends Ve{constructor(t=new Me,e=new ul){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Oa.copy(n.boundingSphere),Oa.applyMatrix4(s),Oa.radius+=r,t.ray.intersectsSphere(Oa)===!1)return;Ad.copy(s).invert(),jh.copy(t.ray).applyMatrix4(Ad);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let p=u,g=d;p<g;p++){let m=c.getX(p);Ba.fromBufferAttribute(f,m),Rd(Ba,m,l,s,t,e,this)}}else{let u=Math.max(0,o.start),d=Math.min(f.count,o.start+o.count);for(let p=u,g=d;p<g;p++)Ba.fromBufferAttribute(f,p),Rd(Ba,p,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Rd(i,t,e,n,s,r,o){let a=jh.distanceSqToPoint(i);if(a<e){let l=new F;jh.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var io=class extends Cn{constructor(t=[],e=Vi,n,s,r,o,a,l,c,h){super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ts=class extends Cn{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Oi=class extends Cn{constructor(t,e,n=ui,s,r,o,a=Le,l=Le,c,h=yi,f=1){if(h!==yi&&h!==Ti)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new lr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},so=class extends Oi{constructor(t,e=ui,n=Vi,s,r,o=Le,a=Le,l,c=yi){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ro=class extends Cn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},un=class i extends Me{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],f=[],u=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Xt(c,3)),this.setAttribute("normal",new Xt(h,3)),this.setAttribute("uv",new Xt(f,2));function p(g,m,x,v,y,M,w,b,_,S,I){let A=M/_,L=w/S,U=M/2,k=w/2,H=b/2,B=_+1,K=S+1,X=0,Q=0,Z=new F;for(let et=0;et<K;et++){let ht=et*L-k;for(let wt=0;wt<B;wt++){let qt=wt*A-U;Z[g]=qt*v,Z[m]=ht*y,Z[x]=H,c.push(Z.x,Z.y,Z.z),Z[g]=0,Z[m]=0,Z[x]=b>0?1:-1,h.push(Z.x,Z.y,Z.z),f.push(wt/_),f.push(1-et/S),X+=1}}for(let et=0;et<S;et++)for(let ht=0;ht<_;ht++){let wt=u+ht+B*et,qt=u+ht+B*(et+1),tt=u+(ht+1)+B*(et+1),ut=u+(ht+1)+B*et;l.push(wt,qt,ut),l.push(qt,tt,ut),Q+=6}a.addGroup(d,Q,I),d+=Q,u+=X}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},oo=class i extends Me{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],l=[],c=[],h=e/2,f=Math.PI/2*t,u=e,d=2*f+u,p=n*2+r,g=s+1,m=new F,x=new F;for(let v=0;v<=p;v++){let y=0,M=0,w=0,b=0;if(v<=n){let I=v/n,A=I*Math.PI/2;M=-h-t*Math.cos(A),w=t*Math.sin(A),b=-t*Math.cos(A),y=I*f}else if(v<=n+r){let I=(v-n)/r;M=-h+I*e,w=t,b=0,y=f+I*u}else{let I=(v-n-r)/n,A=I*Math.PI/2;M=h+t*Math.sin(A),w=t*Math.cos(A),b=t*Math.sin(A),y=f+u+I*f}let _=Math.max(0,Math.min(1,y/d)),S=0;v===0?S=-.5/s:v===p&&(S=.5/s);for(let I=0;I<=s;I++){let A=I/s,L=A*Math.PI*2,U=Math.sin(L),k=Math.cos(L);x.x=-w*k,x.y=M,x.z=w*U,a.push(x.x,x.y,x.z),m.set(-w*k,b,w*U),m.normalize(),l.push(m.x,m.y,m.z),c.push(A+S,_)}if(v>0){let I=(v-1)*g;for(let A=0;A<s;A++){let L=I+A,U=I+A+1,k=v*g+A,H=v*g+A+1;o.push(L,U,k),o.push(U,H,k)}}}this.setIndex(o),this.setAttribute("position",new Xt(a,3)),this.setAttribute("normal",new Xt(l,3)),this.setAttribute("uv",new Xt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},ao=class i extends Me{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],l=[],c=new F,h=new Ot;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let d=n+f/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[u]/t+1)/2,h.y=(o[u+1]/t+1)/2,l.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Xt(o,3)),this.setAttribute("normal",new Xt(a,3)),this.setAttribute("uv",new Xt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Mn=class i extends Me{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],f=[],u=[],d=[],p=0,g=[],m=n/2,x=0;v(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Xt(f,3)),this.setAttribute("normal",new Xt(u,3)),this.setAttribute("uv",new Xt(d,2));function v(){let M=new F,w=new F,b=0,_=(e-t)/n;for(let S=0;S<=r;S++){let I=[],A=S/r,L=A*(e-t)+t;for(let U=0;U<=s;U++){let k=U/s,H=k*l+a,B=Math.sin(H),K=Math.cos(H);w.x=L*B,w.y=-A*n+m,w.z=L*K,f.push(w.x,w.y,w.z),M.set(B,_,K).normalize(),u.push(M.x,M.y,M.z),d.push(k,1-A),I.push(p++)}g.push(I)}for(let S=0;S<s;S++)for(let I=0;I<r;I++){let A=g[I][S],L=g[I+1][S],U=g[I+1][S+1],k=g[I][S+1];(t>0||I!==0)&&(h.push(A,L,k),b+=3),(e>0||I!==r-1)&&(h.push(L,U,k),b+=3)}c.addGroup(x,b,0),x+=b}function y(M){let w=p,b=new Ot,_=new F,S=0,I=M===!0?t:e,A=M===!0?1:-1;for(let U=1;U<=s;U++)f.push(0,m*A,0),u.push(0,A,0),d.push(.5,.5),p++;let L=p;for(let U=0;U<=s;U++){let H=U/s*l+a,B=Math.cos(H),K=Math.sin(H);_.x=I*K,_.y=m*A,_.z=I*B,f.push(_.x,_.y,_.z),u.push(0,A,0),b.x=B*.5+.5,b.y=K*.5*A+.5,d.push(b.x,b.y),p++}for(let U=0;U<s;U++){let k=w+U,H=L+U;M===!0?h.push(H,H+1,k):h.push(H+1,H,k),S+=3}c.addGroup(x,S,M===!0?1:2),x+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Bi=class i extends Mn{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},fl=class i extends Me{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new Xt(r,3)),this.setAttribute("normal",new Xt(r.slice(),3)),this.setAttribute("uv",new Xt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let y=new F,M=new F,w=new F;for(let b=0;b<e.length;b+=3)d(e[b+0],y),d(e[b+1],M),d(e[b+2],w),l(y,M,w,v)}function l(v,y,M,w){let b=w+1,_=[];for(let S=0;S<=b;S++){_[S]=[];let I=v.clone().lerp(M,S/b),A=y.clone().lerp(M,S/b),L=b-S;for(let U=0;U<=L;U++)U===0&&S===b?_[S][U]=I:_[S][U]=I.clone().lerp(A,U/L)}for(let S=0;S<b;S++)for(let I=0;I<2*(b-S)-1;I++){let A=Math.floor(I/2);I%2===0?(u(_[S][A+1]),u(_[S+1][A]),u(_[S][A])):(u(_[S][A+1]),u(_[S+1][A+1]),u(_[S+1][A]))}}function c(v){let y=new F;for(let M=0;M<r.length;M+=3)y.x=r[M+0],y.y=r[M+1],y.z=r[M+2],y.normalize().multiplyScalar(v),r[M+0]=y.x,r[M+1]=y.y,r[M+2]=y.z}function h(){let v=new F;for(let y=0;y<r.length;y+=3){v.x=r[y+0],v.y=r[y+1],v.z=r[y+2];let M=m(v)/2/Math.PI+.5,w=x(v)/Math.PI+.5;o.push(M,1-w)}p(),f()}function f(){for(let v=0;v<o.length;v+=6){let y=o[v+0],M=o[v+2],w=o[v+4],b=Math.max(y,M,w),_=Math.min(y,M,w);b>.9&&_<.1&&(y<.2&&(o[v+0]+=1),M<.2&&(o[v+2]+=1),w<.2&&(o[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function d(v,y){let M=v*3;y.x=t[M+0],y.y=t[M+1],y.z=t[M+2]}function p(){let v=new F,y=new F,M=new F,w=new F,b=new Ot,_=new Ot,S=new Ot;for(let I=0,A=0;I<r.length;I+=9,A+=6){v.set(r[I+0],r[I+1],r[I+2]),y.set(r[I+3],r[I+4],r[I+5]),M.set(r[I+6],r[I+7],r[I+8]),b.set(o[A+0],o[A+1]),_.set(o[A+2],o[A+3]),S.set(o[A+4],o[A+5]),w.copy(v).add(y).add(M).divideScalar(3);let L=m(w);g(b,A+0,v,L),g(_,A+2,y,L),g(S,A+4,M,L)}}function g(v,y,M,w){w<0&&v.x===1&&(o[y]=v.x-1),M.x===0&&M.z===0&&(o[y]=w/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function x(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var lo=class i extends fl{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Hi=class i extends Me{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,f=t/a,u=e/l,d=[],p=[],g=[],m=[];for(let x=0;x<h;x++){let v=x*u-o;for(let y=0;y<c;y++){let M=y*f-r;p.push(M,-v,0),g.push(0,0,1),m.push(y/a),m.push(1-x/l)}}for(let x=0;x<l;x++)for(let v=0;v<a;v++){let y=v+c*x,M=v+c*(x+1),w=v+1+c*(x+1),b=v+1+c*x;d.push(y,M,b),d.push(M,w,b)}this.setIndex(d),this.setAttribute("position",new Xt(p,3)),this.setAttribute("normal",new Xt(g,3)),this.setAttribute("uv",new Xt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},co=class i extends Me{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],l=[],c=[],h=[],f=t,u=(e-t)/s,d=new F,p=new Ot;for(let g=0;g<=s;g++){for(let m=0;m<=n;m++){let x=r+m/n*o;d.x=f*Math.cos(x),d.y=f*Math.sin(x),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}f+=u}for(let g=0;g<s;g++){let m=g*(n+1);for(let x=0;x<n;x++){let v=x+m,y=v,M=v+n+1,w=v+n+2,b=v+1;a.push(y,M,b),a.push(M,w,b)}}this.setIndex(a),this.setAttribute("position",new Xt(l,3)),this.setAttribute("normal",new Xt(c,3)),this.setAttribute("uv",new Xt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var fn=class i extends Me{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],f=new F,u=new F,d=[],p=[],g=[],m=[];for(let x=0;x<=n;x++){let v=[],y=x/n,M=o+y*a,w=t*Math.cos(M),b=Math.sqrt(t*t-w*w),_=0;x===0&&o===0?_=.5/e:x===n&&l===Math.PI&&(_=-.5/e);for(let S=0;S<=e;S++){let I=S/e,A=s+I*r;f.x=-b*Math.cos(A),f.y=w,f.z=b*Math.sin(A),p.push(f.x,f.y,f.z),u.copy(f).normalize(),g.push(u.x,u.y,u.z),m.push(I+_,1-y),v.push(c++)}h.push(v)}for(let x=0;x<n;x++)for(let v=0;v<e;v++){let y=h[x][v+1],M=h[x][v],w=h[x+1][v],b=h[x+1][v+1];(x!==0||o>0)&&d.push(y,M,b),(x!==n-1||l<Math.PI)&&d.push(M,w,b)}this.setIndex(d),this.setAttribute("position",new Xt(p,3)),this.setAttribute("normal",new Xt(g,3)),this.setAttribute("uv",new Xt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var ho=class i extends Me{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],f=[],u=new F,d=new F,p=new F;for(let g=0;g<=n;g++){let m=o+g/n*a;for(let x=0;x<=s;x++){let v=x/s*r;d.x=(t+e*Math.cos(m))*Math.cos(v),d.y=(t+e*Math.cos(m))*Math.sin(v),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),u.x=t*Math.cos(v),u.y=t*Math.sin(v),p.subVectors(d,u).normalize(),h.push(p.x,p.y,p.z),f.push(x/s),f.push(g/n)}}for(let g=1;g<=n;g++)for(let m=1;m<=s;m++){let x=(s+1)*g+m-1,v=(s+1)*(g-1)+m-1,y=(s+1)*(g-1)+m,M=(s+1)*g+m;l.push(x,v,M),l.push(v,y,M)}this.setIndex(l),this.setAttribute("position",new Xt(c,3)),this.setAttribute("normal",new Xt(h,3)),this.setAttribute("uv",new Xt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Ds(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Cd(s))s.isRenderTargetTexture?(Zt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Cd(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function bn(i){let t={};for(let e=0;e<i.length;e++){let n=Ds(i[e]);for(let s in n)t[s]=n[s]}return t}function Cd(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function cg(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Su(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ce.workingColorSpace}var Xi={clone:Ds,merge:bn},hg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ug=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ie=class extends wi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=hg,this.fragmentShader=ug,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ds(t.uniforms),this.uniformsGroups=cg(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Lt().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ot().fromArray(s.value);break;case"v3":this.uniforms[n].value=new F().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Ae().fromArray(s.value);break;case"m3":this.uniforms[n].value=new te().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Qt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},dr=class extends Ie{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Be=class extends wi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Lt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=fc,this.normalScale=new Ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var dl=class extends wi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=sp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},pl=class extends wi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function er(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Ha(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var ns=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];t:{e:{let o;n:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break e}o=e.length;break n}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break e}o=n,n=0;break n}break t}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ml=class extends ns{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$h,endingEnd:$h}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Kh:r=t,a=2*e-n;break;case Jh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Kh:o=t,l=2*n-e;break;case Jh:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),g=p*p,m=g*p,x=-u*m+2*u*g-u*p,v=(1+u)*m+(-1.5-2*u)*g+(-.5+u)*p+1,y=(-1-d)*m+(1.5+d)*g+.5*p,M=d*m-d*g;for(let w=0;w!==a;++w)r[w]=x*o[h+w]+v*o[c+w]+y*o[l+w]+M*o[f+w];return r}},gl=class extends ns{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(s-e),f=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*f+o[l+u]*h;return r}},xl=class extends ns{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},_l=class extends ns{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,f=this.outTangents;if(!h||!f){let p=(n-e)/(s-e),g=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*g+o[l+m]*p;return r}let u=a*2,d=t-1;for(let p=0;p!==a;++p){let g=o[c+p],m=o[l+p],x=d*u+p*2,v=f[x],y=f[x+1],M=t*u+p*2,w=h[M],b=h[M+1],_=dg(n,e,v,w,s);r[p]=_p(_,g,y,b,m)}return r}};function _p(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function fg(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function dg(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=_p(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let l=fg(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Fn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=er(e,this.TimeBufferType),this.values=er(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:er(t.times,Array),values:er(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Ha(t.settings)&&(n.settings={inTangents:er(t.settings.inTangents,Array),outTangents:er(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new xl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new gl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ml(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new _l(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Vr:e=this.InterpolantFactoryMethodDiscrete;break;case nl:e=this.InterpolantFactoryMethodLinear;break;case Xa:e=this.InterpolantFactoryMethodSmooth;break;case Zh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Zt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Vr;case this.InterpolantFactoryMethodLinear:return nl;case this.InterpolantFactoryMethodSmooth:return Xa;case this.InterpolantFactoryMethodBezier:return Zh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Ha(this.settings)&&(Id(this.settings.inTangents,t),Id(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Ha(this.settings)&&(Pd(this.settings.inTangents,t),Pd(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Jt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Jt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){Jt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){Jt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&Om(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Jt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Xa,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let f=a*n,u=f-n,d=f+n;for(let p=0;p!==n;++p){let g=e[f+p];if(g!==e[u+p]||g!==e[d+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let f=a*n,u=o*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Ha(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Id(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Pd(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Fn.prototype.ValueTypeName="";Fn.prototype.TimeBufferType=Float32Array;Fn.prototype.ValueBufferType=Float32Array;Fn.prototype.DefaultInterpolation=nl;var is=class extends Fn{constructor(t,e,n){super(t,e,n)}};is.prototype.ValueTypeName="bool";is.prototype.ValueBufferType=Array;is.prototype.DefaultInterpolation=Vr;is.prototype.InterpolantFactoryMethodLinear=void 0;is.prototype.InterpolantFactoryMethodSmooth=void 0;var vl=class extends Fn{constructor(t,e,n,s){super(t,e,n,s)}};vl.prototype.ValueTypeName="color";var yl=class extends Fn{constructor(t,e,n,s){super(t,e,n,s)}};yl.prototype.ValueTypeName="number";var Ml=class extends ns{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)vn.slerpFlat(r,0,o,c-a,o,c,l);return r}},uo=class extends Fn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Ml(this.times,this.values,this.getValueSize(),t)}};uo.prototype.ValueTypeName="quaternion";uo.prototype.InterpolantFactoryMethodSmooth=void 0;var ss=class extends Fn{constructor(t,e,n){super(t,e,n)}};ss.prototype.ValueTypeName="string";ss.prototype.ValueBufferType=Array;ss.prototype.DefaultInterpolation=Vr;ss.prototype.InterpolantFactoryMethodLinear=void 0;ss.prototype.InterpolantFactoryMethodSmooth=void 0;var bl=class extends Fn{constructor(t,e,n,s){super(t,e,n,s)}};bl.prototype.ValueTypeName="vector";var Sl=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},vp=new Sl,wl=class{constructor(t){this.manager=t!==void 0?t:vp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};wl.DEFAULT_MATERIAL_NAME="__DEFAULT";var As=class extends Ve{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Lt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},fo=class extends As{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ve.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Lt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Yh=new Qt,zd=new F,Ld=new F,pr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ot(512,512),this.mapType=zn,this.map=null,this.mapPass=null,this.matrix=new Qt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new es,this._frameExtents=new Ot(1,1),this._viewportCount=1,this._viewports=[new Ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;zd.setFromMatrixPosition(t.matrixWorld),e.position.copy(zd),Ld.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Ld),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Yh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Yh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===or||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(Yh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Ga=new F,Va=new vn,xi=new F,po=class extends Ve{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qt,this.projectionMatrix=new Qt,this.projectionMatrixInverse=new Qt,this.coordinateSystem=Kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ga,Va,xi),xi.x===1&&xi.y===1&&xi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ga,Va,xi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Ga,Va,xi),xi.x===1&&xi.y===1&&xi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ga,Va,xi.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},ts=new F,Dd=new Ot,Nd=new Ot,sn=class extends po{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Yr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Sh*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Yr*2*Math.atan(Math.tan(Sh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ts.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ts.x,ts.y).multiplyScalar(-t/ts.z),ts.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ts.x,ts.y).multiplyScalar(-t/ts.z)}getViewSize(t,e){return this.getViewBounds(t,Dd,Nd),e.subVectors(Nd,Dd)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Sh*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Qh=class extends pr{constructor(){super(new sn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Yr*2*t.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||s!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=s,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},mo=class extends As{constructor(t,e,n=0,s=Math.PI/3,r=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ve.DEFAULT_UP),this.updateMatrix(),this.target=new Ve,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Qh}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},tu=class extends pr{constructor(){super(new sn(90,1,.5,500)),this.isPointLightShadow=!0}},go=class extends As{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new tu}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Rs=class extends po{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},eu=class extends pr{constructor(){super(new Rs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},xo=class extends As{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ve.DEFAULT_UP),this.updateMatrix(),this.target=new Ve,this.shadow=new eu}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var nr=-90,ir=1,mr=class extends Ve{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new sn(nr,ir,t,e);s.layers=this.layers,this.add(s);let r=new sn(nr,ir,t,e);r.layers=this.layers,this.add(r);let o=new sn(nr,ir,t,e);o.layers=this.layers,this.add(o);let a=new sn(nr,ir,t,e);a.layers=this.layers,this.add(a);let l=new sn(nr,ir,t,e);l.layers=this.layers,this.add(l);let c=new sn(nr,ir,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Kn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===or)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let g=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=g,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},El=class extends sn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},_o=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=pg.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function pg(){this._document.hidden===!1&&this.reset()}var wu="\\[\\]\\.:\\/",mg=new RegExp("["+wu+"]","g"),Eu="[^"+wu+"]",gg="[^"+wu.replace("\\.","")+"]",xg=/((?:WC+[\/:])*)/.source.replace("WC",Eu),_g=/(WCOD+)?/.source.replace("WCOD",gg),vg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Eu),yg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Eu),Mg=new RegExp("^"+xg+_g+vg+yg+"$"),bg=["material","materials","bones","map"],Wa=["__proto__","constructor","prototype"],nu=class{constructor(t,e,n){let s=n||Ce.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ce=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(mg,"")}static parseTrackName(t){let e=Mg.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);bg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Zt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Wa.includes(n)||Wa.includes(e.objectIndex)||Wa.includes(s)||Wa.includes(r)){Jt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Jt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Jt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Jt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Jt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Jt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;Jt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){Jt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ce.Composite=nu;Ce.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ce.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ce.prototype.GetterByBindingType=[Ce.prototype._getValue_direct,Ce.prototype._getValue_array,Ce.prototype._getValue_arrayElement,Ce.prototype._getValue_toArray];Ce.prototype.SetterByBindingTypeAndVersioning=[[Ce.prototype._setValue_direct,Ce.prototype._setValue_direct_setNeedsUpdate,Ce.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ce.prototype._setValue_array,Ce.prototype._setValue_array_setNeedsUpdate,Ce.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ce.prototype._setValue_arrayElement,Ce.prototype._setValue_arrayElement_setNeedsUpdate,Ce.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ce.prototype._setValue_fromArray,Ce.prototype._setValue_fromArray_setNeedsUpdate,Ce.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var QM=new Float32Array(1);var iu=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function Tu(i,t,e,n){let s=Sg(n);switch(e){case mu:return i*t;case zl:return i*t/s.components*s.byteLength;case Ll:return i*t/s.components*s.byteLength;case ls:return i*t*2/s.components*s.byteLength;case Dl:return i*t*2/s.components*s.byteLength;case gu:return i*t*3/s.components*s.byteLength;case fi:return i*t*4/s.components*s.byteLength;case Nl:return i*t*4/s.components*s.byteLength;case Ro:case Co:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Io:case Po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ul:case Ol:return Math.max(i,16)*Math.max(t,8)/4;case kl:case Fl:return Math.max(i,8)*Math.max(t,8)/2;case Bl:case Hl:case Vl:case Wl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Gl:case zo:case Xl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ql:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Yl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Zl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case $l:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Kl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Jl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case jl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Ql:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case tc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case ec:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case nc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ic:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case sc:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case rc:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case oc:case ac:case lc:return Math.ceil(i/4)*Math.ceil(t/4)*16;case cc:case hc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Lo:case uc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Sg(i){switch(i){case zn:case uu:return{byteLength:1,components:1};case _r:case fu:case We:return{byteLength:2,components:1};case Il:case Pl:return{byteLength:2,components:4};case ui:case Cl:case On:return{byteLength:4,components:1};case du:case pu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Zt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Hp(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Eg(i){let t=new WeakMap;function e(l,c){let h=l.array,f=l.usage,u=h.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,h,f),l.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){let f=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,f);else{u.sort(s);let d=0;for(let p=1;p<u.length;p++){let g=u[d],m=u[p];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++d,u[d]=m)}u.length=d+1;for(let p=0,g=u.length;p<g;p++){let m=u[p];i.bufferSubData(h,m.start*f.BYTES_PER_ELEMENT,f,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let f=t.get(l);(!f||f.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var Tg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ag=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Rg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Cg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ig=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Pg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,zg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Lg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Dg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Ng=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,kg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ug=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Og=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Bg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Hg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Gg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Vg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Wg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Xg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,qg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Yg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Zg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,$g=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Kg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Jg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ex="gl_FragColor = linearToOutputTexel( gl_FragColor );",nx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ix=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,sx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,rx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ox=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ax=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,lx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,cx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ux=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,fx=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,dx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,px=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,mx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,gx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,xx=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,_x=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,vx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,yx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Mx=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,bx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Sx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,wx=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ex=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Tx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ax=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Rx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Cx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ix=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Px=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,zx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Lx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Dx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Nx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,kx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ux=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Fx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ox=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Bx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Gx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Vx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Wx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Xx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Zx=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,$x=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Kx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Jx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,t1=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,e1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,n1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,i1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,s1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,r1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,o1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,a1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,l1=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,c1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,h1=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,u1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,f1=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,d1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,p1=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,m1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,g1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,x1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_1=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,v1=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,y1=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,M1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,b1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,S1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,w1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,E1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,T1=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,A1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,R1=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,C1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,I1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,P1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,z1=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,L1=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,D1=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,N1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,k1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,U1=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,F1=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,O1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,B1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,H1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,G1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,V1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,W1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,X1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,q1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Y1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Z1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,K1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,J1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,j1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Q1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,t_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,e_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,n_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,i_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,s_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,oe={alphahash_fragment:Tg,alphahash_pars_fragment:Ag,alphamap_fragment:Rg,alphamap_pars_fragment:Cg,alphatest_fragment:Ig,alphatest_pars_fragment:Pg,aomap_fragment:zg,aomap_pars_fragment:Lg,batching_pars_vertex:Dg,batching_vertex:Ng,begin_vertex:kg,beginnormal_vertex:Ug,bsdfs:Fg,iridescence_fragment:Og,bumpmap_pars_fragment:Bg,clipping_planes_fragment:Hg,clipping_planes_pars_fragment:Gg,clipping_planes_pars_vertex:Vg,clipping_planes_vertex:Wg,color_fragment:Xg,color_pars_fragment:qg,color_pars_vertex:Yg,color_vertex:Zg,common:$g,defaultnormal_vertex:Kg,displacementmap_pars_vertex:Jg,displacementmap_vertex:jg,emissivemap_fragment:Qg,emissivemap_pars_fragment:tx,colorspace_fragment:ex,colorspace_pars_fragment:nx,envmap_fragment:ix,envmap_common_pars_fragment:sx,envmap_pars_fragment:rx,envmap_pars_vertex:ox,envmap_physical_pars_fragment:xx,envmap_vertex:ax,fog_vertex:lx,fog_pars_vertex:cx,fog_fragment:hx,fog_pars_fragment:ux,gradientmap_pars_fragment:fx,lightmap_pars_fragment:dx,lights_lambert_fragment:px,lights_lambert_pars_fragment:mx,lights_pars_begin:gx,lights_toon_fragment:_x,lights_toon_pars_fragment:vx,lights_phong_fragment:yx,lights_phong_pars_fragment:Mx,lights_physical_fragment:bx,lights_physical_pars_fragment:Sx,lights_fragment_begin:wx,lights_fragment_maps:Ex,lights_fragment_end:Tx,lightprobes_pars_fragment:Ax,logdepthbuf_fragment:Rx,logdepthbuf_pars_fragment:Cx,logdepthbuf_pars_vertex:Ix,logdepthbuf_vertex:Px,map_fragment:zx,map_pars_fragment:Lx,map_particle_fragment:Dx,map_particle_pars_fragment:Nx,metalnessmap_fragment:kx,metalnessmap_pars_fragment:Ux,morphinstance_vertex:Fx,morphcolor_vertex:Ox,morphnormal_vertex:Bx,morphtarget_pars_vertex:Hx,morphtarget_vertex:Gx,normal_fragment_begin:Vx,normal_fragment_maps:Wx,normal_pars_fragment:Xx,normal_pars_vertex:qx,normal_vertex:Yx,normalmap_pars_fragment:Zx,clearcoat_normal_fragment_begin:$x,clearcoat_normal_fragment_maps:Kx,clearcoat_pars_fragment:Jx,iridescence_pars_fragment:jx,opaque_fragment:Qx,packing:t1,premultiplied_alpha_fragment:e1,project_vertex:n1,dithering_fragment:i1,dithering_pars_fragment:s1,roughnessmap_fragment:r1,roughnessmap_pars_fragment:o1,shadowmap_pars_fragment:a1,shadowmap_pars_vertex:l1,shadowmap_vertex:c1,shadowmask_pars_fragment:h1,skinbase_vertex:u1,skinning_pars_vertex:f1,skinning_vertex:d1,skinnormal_vertex:p1,specularmap_fragment:m1,specularmap_pars_fragment:g1,tonemapping_fragment:x1,tonemapping_pars_fragment:_1,transmission_fragment:v1,transmission_pars_fragment:y1,uv_pars_fragment:M1,uv_pars_vertex:b1,uv_vertex:S1,worldpos_vertex:w1,background_vert:E1,background_frag:T1,backgroundCube_vert:A1,backgroundCube_frag:R1,cube_vert:C1,cube_frag:I1,depth_vert:P1,depth_frag:z1,distance_vert:L1,distance_frag:D1,equirect_vert:N1,equirect_frag:k1,linedashed_vert:U1,linedashed_frag:F1,meshbasic_vert:O1,meshbasic_frag:B1,meshlambert_vert:H1,meshlambert_frag:G1,meshmatcap_vert:V1,meshmatcap_frag:W1,meshnormal_vert:X1,meshnormal_frag:q1,meshphong_vert:Y1,meshphong_frag:Z1,meshphysical_vert:$1,meshphysical_frag:K1,meshtoon_vert:J1,meshtoon_frag:j1,points_vert:Q1,points_frag:t_,shadow_vert:e_,shadow_frag:n_,sprite_vert:i_,sprite_frag:s_},Uo=class extends Fe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new io(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new un(5,5,5),r=new Ie({name:"CubemapFromEquirect",uniforms:Ds(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:dn,blending:Gi});r.uniforms.tEquirect.value=e;let o=new $t(s,r),a=e.minFilter;return e.minFilter===zs&&(e.minFilter=Rn),new mr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},gc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new mr(1,10,null),this._boxMesh=new $t(new un(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Vi||t.mapping===as?(this._cubemapMaterial===null&&(this._cubemapMaterial=Mp(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=yp(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Mp(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=yp(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function xc(i,t,e){return new Uo(i,{minFilter:zs,generateMipmaps:t,type:We,colorSpace:Wr,depthBuffer:e})}function Mr(i,t,e){return new Ie({name:i,uniforms:t,vertexShader:oe.cube_vert,fragmentShader:e,side:dn,blending:Gi,depthTest:!1,depthWrite:!1})}function yp(i){return Mr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Mp(i){return Mr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var r_=256,bp=256,o_=512,Cu=class{constructor(t){this._cubeMapGenerator=new gc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(dc(6/r),16),r_),a=Math.min(2*o,bp),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=xc(o,!1,!1),n.texture.minFilter=Rn);let f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=a_());let u=this._blurMaterial.uniforms;return u.envMap.value=f.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(f.width/a),u.sourceSize.value=a,u.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Vi||t.mapping===as?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(dc(s),bp),o_);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=xc(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function a_(){return Mr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var It={common:{diffuse:{value:new Lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new te}},envmap:{envMap:{value:null},envMapRotation:{value:new te},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new te}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new te}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new te},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new te},normalScale:{value:new Ot(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new te},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new te}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new te}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new te}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Lt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0},uvTransform:{value:new te}},sprite:{diffuse:{value:new Lt(16777215)},opacity:{value:1},center:{value:new Ot(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}}},Ri={basic:{uniforms:bn([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.fog]),vertexShader:oe.meshbasic_vert,fragmentShader:oe.meshbasic_frag},lambert:{uniforms:bn([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.fog,It.lights,{emissive:{value:new Lt(0)},envMapIntensity:{value:1}}]),vertexShader:oe.meshlambert_vert,fragmentShader:oe.meshlambert_frag},phong:{uniforms:bn([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.fog,It.lights,{emissive:{value:new Lt(0)},specular:{value:new Lt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:oe.meshphong_vert,fragmentShader:oe.meshphong_frag},standard:{uniforms:bn([It.common,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.roughnessmap,It.metalnessmap,It.fog,It.lights,{emissive:{value:new Lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag},toon:{uniforms:bn([It.common,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.gradientmap,It.fog,It.lights,{emissive:{value:new Lt(0)}}]),vertexShader:oe.meshtoon_vert,fragmentShader:oe.meshtoon_frag},matcap:{uniforms:bn([It.common,It.bumpmap,It.normalmap,It.displacementmap,It.fog,{matcap:{value:null}}]),vertexShader:oe.meshmatcap_vert,fragmentShader:oe.meshmatcap_frag},points:{uniforms:bn([It.points,It.fog]),vertexShader:oe.points_vert,fragmentShader:oe.points_frag},dashed:{uniforms:bn([It.common,It.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:oe.linedashed_vert,fragmentShader:oe.linedashed_frag},depth:{uniforms:bn([It.common,It.displacementmap]),vertexShader:oe.depth_vert,fragmentShader:oe.depth_frag},normal:{uniforms:bn([It.common,It.bumpmap,It.normalmap,It.displacementmap,{opacity:{value:1}}]),vertexShader:oe.meshnormal_vert,fragmentShader:oe.meshnormal_frag},sprite:{uniforms:bn([It.sprite,It.fog]),vertexShader:oe.sprite_vert,fragmentShader:oe.sprite_frag},background:{uniforms:{uvTransform:{value:new te},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:oe.background_vert,fragmentShader:oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new te}},vertexShader:oe.backgroundCube_vert,fragmentShader:oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:oe.cube_vert,fragmentShader:oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:oe.equirect_vert,fragmentShader:oe.equirect_frag},distance:{uniforms:bn([It.common,It.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:oe.distance_vert,fragmentShader:oe.distance_frag},shadow:{uniforms:bn([It.lights,It.fog,{color:{value:new Lt(0)},opacity:{value:1}}]),vertexShader:oe.shadow_vert,fragmentShader:oe.shadow_frag}};Ri.physical={uniforms:bn([Ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new te},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new te},clearcoatNormalScale:{value:new Ot(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new te},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new te},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new te},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new te},sheen:{value:0},sheenColor:{value:new Lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new te},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new te},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new te},transmissionSamplerSize:{value:new Ot},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new te},attenuationDistance:{value:0},attenuationColor:{value:new Lt(0)},specularColor:{value:new Lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new te},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new te},anisotropyVector:{value:new Ot},anisotropyMap:{value:null},anisotropyMapTransform:{value:new te}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag};var pc={r:0,b:0,g:0},l_=new Qt,Gp=new te;Gp.set(-1,0,0,0,1,0,0,0,1);function c_(i,t,e,n,s,r){let o=new Lt(0),a=s===!0?0:1,l,c,h=null,f=0,u=null,d=new WeakMap,p=null;function g(w){let b=w.isScene===!0?w.background:null;if(b&&b.isTexture){let _=b.mapping;(_===Vi||_===as||_===To||_===Ao)&&w.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(w):b=t.get(b)}return b}function m(w){let b=w.background,_=d.get(w);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},d.set(w,_));let S=w.backgroundBlurriness;if(_.texture!==b||_.version!==b.pmremVersion||_.blurriness!==S){let I=b.image;if(!(I&&(b.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;p===null&&(p=new Cu(i)),_.renderTarget=p.fromTexture(b,S,_.renderTarget),_.texture!==b&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),b.addEventListener("dispose",_.onTextureDispose),_.texture=b),_.version=b.pmremVersion,_.blurriness=S}return _.renderTarget.texture}function x(w){let b=!1,_=g(w);_===null?y(o,a):_&&_.isColor&&(y(_,1),b=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(w,b){let _=g(b);_&&_.isCubeTexture?(c===void 0&&(c=new $t(new un(1,1,1),new Ie({name:"BackgroundCubeMaterial",uniforms:Ds(Ri.backgroundCube.uniforms),vertexShader:Ri.backgroundCube.vertexShader,fragmentShader:Ri.backgroundCube.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,I,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(l_.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Gp),c.material.toneMapped=ce.getTransfer(_.colorSpace)!==_e,(h!==_||f!==_.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,u=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new $t(new Hi(2,2),new Ie({name:"BackgroundMaterial",uniforms:Ds(Ri.background.uniforms),vertexShader:Ri.background.vertexShader,fragmentShader:Ri.background.fragmentShader,side:rs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=ce.getTransfer(_.colorSpace)!==_e,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,f=_.version,u=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function y(w,b){w.getRGB(pc,Su(i)),e.buffers.color.setClear(pc.r,pc.g,pc.b,b,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(w,b=1){o.set(w),a=b,y(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(w){a=w,y(o,a)},render:x,addToRenderList:v,dispose:M}}function h_(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(L,U,k,H,B){let K=!1,X=f(L,H,k,U);r!==X&&(r=X,c(r.object)),K=d(L,H,k,B),K&&p(L,H,k,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(K||o)&&(o=!1,M(L,U,k,H),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return i.createVertexArray()}function c(L){return i.bindVertexArray(L)}function h(L){return i.deleteVertexArray(L)}function f(L,U,k,H){let B=H.wireframe===!0,K=n[U.id];K===void 0&&(K={},n[U.id]=K);let X=L.isInstancedMesh===!0?L.id:0,Q=K[X];Q===void 0&&(Q={},K[X]=Q);let Z=Q[k.id];Z===void 0&&(Z={},Q[k.id]=Z);let et=Z[B];return et===void 0&&(et=u(l()),Z[B]=et),et}function u(L){let U=[],k=[],H=[];for(let B=0;B<e;B++)U[B]=0,k[B]=0,H[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:k,attributeDivisors:H,object:L,attributes:{},index:null}}function d(L,U,k,H){let B=r.attributes,K=U.attributes,X=0,Q=k.getAttributes();for(let Z in Q)if(Q[Z].location>=0){let ht=B[Z],wt=K[Z];if(wt===void 0&&(Z==="instanceMatrix"&&L.instanceMatrix&&(wt=L.instanceMatrix),Z==="instanceColor"&&L.instanceColor&&(wt=L.instanceColor)),ht===void 0||ht.attribute!==wt||wt&&ht.data!==wt.data)return!0;X++}return r.attributesNum!==X||r.index!==H}function p(L,U,k,H){let B={},K=U.attributes,X=0,Q=k.getAttributes();for(let Z in Q)if(Q[Z].location>=0){let ht=K[Z];ht===void 0&&(Z==="instanceMatrix"&&L.instanceMatrix&&(ht=L.instanceMatrix),Z==="instanceColor"&&L.instanceColor&&(ht=L.instanceColor));let wt={};wt.attribute=ht,ht&&ht.data&&(wt.data=ht.data),B[Z]=wt,X++}r.attributes=B,r.attributesNum=X,r.index=H}function g(){let L=r.newAttributes;for(let U=0,k=L.length;U<k;U++)L[U]=0}function m(L){x(L,0)}function x(L,U){let k=r.newAttributes,H=r.enabledAttributes,B=r.attributeDivisors;k[L]=1,H[L]===0&&(i.enableVertexAttribArray(L),H[L]=1),B[L]!==U&&(i.vertexAttribDivisor(L,U),B[L]=U)}function v(){let L=r.newAttributes,U=r.enabledAttributes;for(let k=0,H=U.length;k<H;k++)U[k]!==L[k]&&(i.disableVertexAttribArray(k),U[k]=0)}function y(L,U,k,H,B,K,X){X===!0?i.vertexAttribIPointer(L,U,k,B,K):i.vertexAttribPointer(L,U,k,H,B,K)}function M(L,U,k,H){g();let B=H.attributes,K=k.getAttributes(),X=U.defaultAttributeValues;for(let Q in K){let Z=K[Q];if(Z.location>=0){let et=B[Q];if(et===void 0&&(Q==="instanceMatrix"&&L.instanceMatrix&&(et=L.instanceMatrix),Q==="instanceColor"&&L.instanceColor&&(et=L.instanceColor)),et!==void 0){let ht=et.normalized,wt=et.itemSize,qt=t.get(et);if(qt===void 0)continue;let tt=qt.buffer,ut=qt.type,zt=qt.bytesPerElement,Dt=ut===i.INT||ut===i.UNSIGNED_INT||et.gpuType===Cl;if(et.isInterleavedBufferAttribute){let mt=et.data,Tt=mt.isInterleavedBuffer===!0?mt.stride:mt.itemSize,be=et.offset;if(mt.isInstancedInterleavedBuffer||mt.isInstancedBufferAttribute){for(let Gt=0;Gt<Z.locationSize;Gt++)x(Z.location+Gt,mt.meshPerAttribute);L.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=mt.meshPerAttribute*mt.count)}else for(let Gt=0;Gt<Z.locationSize;Gt++)m(Z.location+Gt);i.bindBuffer(i.ARRAY_BUFFER,tt);for(let Gt=0;Gt<Z.locationSize;Gt++)y(Z.location+Gt,wt/Z.locationSize,ut,ht,Tt*zt,(be+wt/Z.locationSize*Gt)*zt,Dt)}else{if(et.isInstancedBufferAttribute){for(let mt=0;mt<Z.locationSize;mt++)x(Z.location+mt,et.meshPerAttribute);L.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=et.meshPerAttribute*et.count)}else for(let mt=0;mt<Z.locationSize;mt++)m(Z.location+mt);i.bindBuffer(i.ARRAY_BUFFER,tt);for(let mt=0;mt<Z.locationSize;mt++)y(Z.location+mt,wt/Z.locationSize,ut,ht,wt*zt,wt/Z.locationSize*mt*zt,Dt)}}else if(X!==void 0){let ht=X[Q];if(ht!==void 0)switch(ht.length){case 2:i.vertexAttrib2fv(Z.location,ht);break;case 3:i.vertexAttrib3fv(Z.location,ht);break;case 4:i.vertexAttrib4fv(Z.location,ht);break;default:i.vertexAttrib1fv(Z.location,ht)}}}}v()}function w(){I();for(let L in n){let U=n[L];for(let k in U){let H=U[k];for(let B in H){let K=H[B];for(let X in K)h(K[X].object),delete K[X];delete H[B]}}delete n[L]}}function b(L){if(n[L.id]===void 0)return;let U=n[L.id];for(let k in U){let H=U[k];for(let B in H){let K=H[B];for(let X in K)h(K[X].object),delete K[X];delete H[B]}}delete n[L.id]}function _(L){for(let U in n){let k=n[U];for(let H in k){let B=k[H];if(B[L.id]===void 0)continue;let K=B[L.id];for(let X in K)h(K[X].object),delete K[X];delete B[L.id]}}}function S(L){for(let U in n){let k=n[U],H=L.isInstancedMesh===!0?L.id:0,B=k[H];if(B!==void 0){for(let K in B){let X=B[K];for(let Q in X)h(X[Q].object),delete X[Q];delete B[K]}delete k[H],Object.keys(k).length===0&&delete n[U]}}}function I(){A(),o=!0,r!==s&&(r=s,c(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:A,dispose:w,releaseStatesOfGeometry:b,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:g,enableAttribute:m,disableUnusedAttributes:v}}function u_(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function f_(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==fi&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let S=_===We&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==zn&&_!==On&&!S&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Zt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Zt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Zt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),x=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:g,maxCubemapSize:m,maxAttributes:x,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:M,maxSamples:w,samples:b}}function d_(i){let t=this,e=null,n=0,s=!1,r=!1,o=new hi,a=new te,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||s;return s=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let p=f.clippingPlanes,g=f.clipIntersection,m=f.clipShadows,x=i.get(f);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{let v=r?0:n,y=v*4,M=x.clippingState||null;l.value=M,M=h(p,u,y,d);for(let w=0;w!==y;++w)M[w]=e[w];x.clippingState=M,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,p){let g=f!==null?f.length:0,m=null;if(g!==0){if(m=l.value,p!==!0||m===null){let x=d+g*4,v=u.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<x)&&(m=new Float32Array(x));for(let y=0,M=d;y!==g;++y,M+=4)o.copy(f[y]).applyMatrix4(v,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}var Sp=256,p_=3,m_=20,Vp=256,Wp=16,g_=3,x_=new F,__=new Lt,yr=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new gc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=x_}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,u=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,g=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,g===null&&(t.background=l.getClearColor(__));let m=new mr(n,s,h);return m.position.copy(a),m.update(l,t),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=d,l.autoClearStencil=p,t.background=g,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Sp,dc(t))}_fromTexture(t,e){t.mapping===Vi||t.mapping===as?this._setSize(t.image.length===0?Sp:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=xc(t,!1,!1),n=Math.log2(t)-p_;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=xc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=v_(),this._integrationMaterial=y_());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Wp);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-g_)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(Vp*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=M_());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function v_(){return Mr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Vp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function y_(){return Mr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Wp}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function M_(){return Mr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${m_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function b_(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,d=!1){return u==null?null:d?o(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===To||d===Ao)if(t.has(u)){let p=t.get(u).texture;return a(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let g=new Uo(p.height);return g.fromEquirectangularTexture(i,u),t.set(u,g),u.addEventListener("dispose",c),a(g.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,p=d===To||d===Ao,g=d===Vi||d===as;if(p||g){let m=e.get(u),x=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==x)return n===null&&(n=new yr(i)),m=p?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),m.texture;if(m!==void 0)return m.texture;{let v=u.image;return p&&v&&v.height>0||g&&v&&l(v)?(n===null&&(n=new yr(i)),m=p?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function a(u,d){return d===To?u.mapping=Vi:d===Ao&&(u.mapping=as),u}function l(u){let d=0,p=6;for(let g=0;g<p;g++)u[g]!==void 0&&d++;return d===p}function c(u){let d=u.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function S_(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&vi("WebGLRenderer: "+n+" extension not supported."),s}}}function w_(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let g=r.get(p);g&&(t.remove(g),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,g){return s[g.id]!==void 0||(g.addEventListener("dispose",a),s[g.id]=new WeakRef(g),o.register(g,g.id,g),e.memory.geometries++),g}function h(p){let g=p.attributes;for(let m in g)t.update(g[m],i.ARRAY_BUFFER)}function f(p){let g=p.index,m=p.attributes.position,x=0;if(m===void 0)return;let v=g!==null?g.count:m.count-1,y=m.count>=65535?Qr:jr,M=new y(Math.ceil(v/3)*6,1),w=M.array;if(g!==null){let _=g.array;x=g.version;for(let S=0,I=0;S<v;S+=3){let A=_[S+0],L=_[S+1],U=_[S+2];w[I++]=A,w[I++]=L,w[I++]=L,w[I++]=U,w[I++]=U,w[I++]=A}}else{x=m.version;for(let _=0,S=0;_<v;_+=3){let I=_+0,A=_+1,L=_+2;w[S++]=I,w[S++]=A,w[S++]=A,w[S++]=L,w[S++]=L,w[S++]=I}}M.version=x;let b=r.get(p);b&&t.remove(b),r.set(p,M)}function u(p){let g=r.get(p);if(g){let m=p.index;m!==null&&g.version<m.version&&f(p)}else f(p);return r.get(p)}function d(){for(let p in s){let g=s[p].deref();g!==void 0&&l(g)}}return{get:c,update:h,getWireframeAttribute:u,dispose:d}}function E_(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,u){i.drawElements(n,u,r,f*o),e.update(u,n,1)}function c(f,u,d){d!==0&&(i.drawElementsInstanced(n,u,r,f*o,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let g=0;for(let m=0;m<d;m++)g+=u[m];e.update(g,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function T_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:Jt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function A_(i,t,e){let n=new WeakMap,s=new Ae;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==f){let I=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",I)};u!==void 0&&u.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],y=0;d===!0&&(y=1),p===!0&&(y=2),g===!0&&(y=3);let M=a.attributes.position.count*y,w=1;M>t.maxTextureSize&&(w=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let b=new Float32Array(M*w*4*f),_=new Zr(b,M,w,f);_.type=On,_.needsUpdate=!0;let S=y*4;for(let A=0;A<f;A++){let L=m[A],U=x[A],k=v[A],H=M*w*4*A;for(let B=0;B<L.count;B++){let K=B*S;d===!0&&(s.fromBufferAttribute(L,B),b[H+K+0]=s.x,b[H+K+1]=s.y,b[H+K+2]=s.z,b[H+K+3]=0),p===!0&&(s.fromBufferAttribute(U,B),b[H+K+4]=s.x,b[H+K+5]=s.y,b[H+K+6]=s.z,b[H+K+7]=0),g===!0&&(s.fromBufferAttribute(k,B),b[H+K+8]=s.x,b[H+K+9]=s.y,b[H+K+10]=s.z,b[H+K+11]=k.itemSize===4?s.w:1)}}u={count:f,texture:_,size:new Ot(M,w)},n.set(a,u),a.addEventListener("dispose",I)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let g=0;g<c.length;g++)d+=c[g];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function R_(i,t,e,n,s){let r=new WeakMap;function o(c){let h=s.render.frame,f=c.geometry,u=t.get(c,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var C_={[yo]:"LINEAR_TONE_MAPPING",[Mo]:"REINHARD_TONE_MAPPING",[bo]:"CINEON_TONE_MAPPING",[Ps]:"ACES_FILMIC_TONE_MAPPING",[wo]:"AGX_TONE_MAPPING",[Eo]:"NEUTRAL_TONE_MAPPING",[So]:"CUSTOM_TONE_MAPPING"};function I_(i,t,e,n,s,r){let o=new Fe(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Me;h.setAttribute("position",new Xt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Xt([0,2,0,0,2,0],2));let f=new dr({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new $t(h,f),d=new Rs(-1,1,1,-1,0,1),p=null,g=null,m=!1,x,v=null,y=[],M=!1,w=performance.now();this.setSize=function(b,_){o.setSize(b,_),a!==null&&a.setSize(b,_),l!==null&&l.setSize(b,_);for(let S=0;S<y.length;S++){let I=y[S];I.setSize&&I.setSize(b,_)}},this.setEffects=function(b){y=b,M=y.length>0&&y[0].isRenderPass===!0;let _=o.width,S=o.height;y.length>0&&a===null&&(a=new Fe(_,S,{type:We,depthBuffer:!1,stencilBuffer:!1}),l=new Fe(_,S,{type:We,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&y.some(A=>A.needsDepthTexture===!0);I!==(o.depthTexture!==null)&&(I===!0&&c===null&&(c=new Oi(_,S),r===!0&&(c.format=Ti,c.type=Ls)),o.dispose(),o.depthTexture=I?c:null,o.resolveDepthBuffer=I,o.storeMultisampledDepthBuffer=I);for(let A=0;A<y.length;A++){let L=y[A];L.setSize&&L.setSize(_,S),I&&L.needsDepthTexture===!0&&L.setDepthTexture&&L.setDepthTexture(c)}},this.begin=function(b,_){if(m||b.toneMapping===Ei&&y.length===0)return!1;if(v=_,_!==null){let S=_.width,I=_.height;(o.width!==S||o.height!==I)&&this.setSize(S,I)}return M===!1&&b.setRenderTarget(o),x=b.toneMapping,b.toneMapping=Ei,!0},this.hasRenderPass=function(){return M},this.end=function(b){b.toneMapping=x,m=!0;let _=performance.now(),S=(_-w)/1e3;w=_;let I=o,A=a;for(let L=0;L<y.length;L++){let U=y[L];U.enabled!==!1&&(U.render(b,A,I,S),U.needsSwap!==!1&&(I=A,A=A===a?l:a))}if(p!==b.outputColorSpace||g!==b.toneMapping){p=b.outputColorSpace,g=b.toneMapping,f.defines={},ce.getTransfer(p)===_e&&(f.defines.SRGB_TRANSFER="");let L=C_[g];L&&(f.defines[L]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=I.texture,b.setRenderTarget(v),b.render(u,d),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),f.dispose()}}var Xp=new Cn,qp=new Oi(1,1),Yp=new so(1),Zp=new Zr,$p=new rl,Kp=new io,wp=[],Ep=[],Tp=new Float32Array(16),Ap=new Float32Array(9),Rp=new Float32Array(4);function br(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=wp[s];if(r===void 0&&(r=new Float32Array(s),wp[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ke(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Je(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function vc(i,t){let e=Ep[t];e===void 0&&(e=new Int32Array(t),Ep[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function P_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function z_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;i.uniform2fv(this.addr,t),Je(e,t)}}function L_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ke(e,t))return;i.uniform3fv(this.addr,t),Je(e,t)}}function D_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;i.uniform4fv(this.addr,t),Je(e,t)}}function N_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Je(e,t)}else{if(Ke(e,n))return;Rp.set(n),i.uniformMatrix2fv(this.addr,!1,Rp),Je(e,n)}}function k_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Je(e,t)}else{if(Ke(e,n))return;Ap.set(n),i.uniformMatrix3fv(this.addr,!1,Ap),Je(e,n)}}function U_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Je(e,t)}else{if(Ke(e,n))return;Tp.set(n),i.uniformMatrix4fv(this.addr,!1,Tp),Je(e,n)}}function F_(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function O_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;i.uniform2iv(this.addr,t),Je(e,t)}}function B_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;i.uniform3iv(this.addr,t),Je(e,t)}}function H_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;i.uniform4iv(this.addr,t),Je(e,t)}}function G_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function V_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;i.uniform2uiv(this.addr,t),Je(e,t)}}function W_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;i.uniform3uiv(this.addr,t),Je(e,t)}}function X_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;i.uniform4uiv(this.addr,t),Je(e,t)}}function yc(i){return i.version===0&&(i.compareFunction=vu,i.needsUpdate=!0),i}function q_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=yc(qp):r=Xp,e.setTexture2D(t||r,s)}function Y_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||$p,s)}function Z_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=yc(Yp):r=Kp,e.setTextureCube(t||r,s)}function $_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Zp,s)}function K_(i){switch(i){case 5126:return P_;case 35664:return z_;case 35665:return L_;case 35666:return D_;case 35674:return N_;case 35675:return k_;case 35676:return U_;case 5124:case 35670:return F_;case 35667:case 35671:return O_;case 35668:case 35672:return B_;case 35669:case 35673:return H_;case 5125:return G_;case 36294:return V_;case 36295:return W_;case 36296:return X_;case 35678:case 36198:case 36298:case 36306:case 35682:return q_;case 35679:case 36299:case 36307:return Y_;case 35680:case 36300:case 36308:case 36293:return Z_;case 36289:case 36303:case 36311:case 36292:return $_}}function J_(i,t){i.uniform1fv(this.addr,t)}function j_(i,t){let e=br(t,this.size,2);i.uniform2fv(this.addr,e)}function Q_(i,t){let e=br(t,this.size,3);i.uniform3fv(this.addr,e)}function tv(i,t){let e=br(t,this.size,4);i.uniform4fv(this.addr,e)}function ev(i,t){let e=br(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function nv(i,t){let e=br(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function iv(i,t){let e=br(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function sv(i,t){i.uniform1iv(this.addr,t)}function rv(i,t){i.uniform2iv(this.addr,t)}function ov(i,t){i.uniform3iv(this.addr,t)}function av(i,t){i.uniform4iv(this.addr,t)}function lv(i,t){i.uniform1uiv(this.addr,t)}function cv(i,t){i.uniform2uiv(this.addr,t)}function hv(i,t){i.uniform3uiv(this.addr,t)}function uv(i,t){i.uniform4uiv(this.addr,t)}function fv(i,t,e){let n=this.cache,s=t.length,r=vc(e,s);Ke(n,r)||(i.uniform1iv(this.addr,r),Je(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=yc(qp):o=Xp;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function dv(i,t,e){let n=this.cache,s=t.length,r=vc(e,s);Ke(n,r)||(i.uniform1iv(this.addr,r),Je(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||$p,r[o])}function pv(i,t,e){let n=this.cache,s=t.length,r=vc(e,s);Ke(n,r)||(i.uniform1iv(this.addr,r),Je(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=yc(Yp):o=Kp;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function mv(i,t,e){let n=this.cache,s=t.length,r=vc(e,s);Ke(n,r)||(i.uniform1iv(this.addr,r),Je(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Zp,r[o])}function gv(i){switch(i){case 5126:return J_;case 35664:return j_;case 35665:return Q_;case 35666:return tv;case 35674:return ev;case 35675:return nv;case 35676:return iv;case 5124:case 35670:return sv;case 35667:case 35671:return rv;case 35668:case 35672:return ov;case 35669:case 35673:return av;case 5125:return lv;case 36294:return cv;case 36295:return hv;case 36296:return uv;case 35678:case 36198:case 36298:case 36306:case 35682:return fv;case 35679:case 36299:case 36307:return dv;case 35680:case 36300:case 36308:case 36293:return pv;case 36289:case 36303:case 36311:case 36292:return mv}}var Iu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=K_(e.type)}},Pu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=gv(e.type)}},zu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Au=/(\w+)(\])?(\[|\.)?/g;function Cp(i,t){i.seq.push(t),i.map[t.id]=t}function xv(i,t,e){let n=i.name,s=n.length;for(Au.lastIndex=0;;){let r=Au.exec(n),o=Au.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Cp(e,c===void 0?new Iu(a,i,t):new Pu(a,i,t));break}else{let f=e.map[a];f===void 0&&(f=new zu(a),Cp(e,f)),e=f}}}var vr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);xv(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Ip(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var _v=37297,vv=0;function yv(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Pp=new te;function Mv(i){ce._getMatrix(Pp,ce.workingColorSpace,i);let t=`mat3( ${Pp.elements.map(e=>e.toFixed(4))} )`;switch(ce.getTransfer(i)){case Xr:return[t,"LinearTransferOETF"];case _e:return[t,"sRGBTransferOETF"];default:return Zt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function zp(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+yv(i.getShaderSource(t),a)}else return r}function bv(i,t){let e=Mv(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Sv={[yo]:"Linear",[Mo]:"Reinhard",[bo]:"Cineon",[Ps]:"ACESFilmic",[wo]:"AgX",[Eo]:"Neutral",[So]:"Custom"};function wv(i,t){let e=Sv[t];return e===void 0?(Zt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var mc=new F;function Ev(){ce.getLuminanceCoefficients(mc);let i=mc.x.toFixed(4),t=mc.y.toFixed(4),e=mc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Tv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ko).join(`
`)}function Av(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Rv(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ko(i){return i!==""}function Lp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Dp(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Cv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Lu(i){return i.replace(Cv,Iv)}function Iv(i,t){let e=oe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Lu(e)}var Pv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Np(i){return i.replace(Pv,zv)}function zv(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function kp(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Lv={[Cs]:"SHADOWMAP_TYPE_PCF",[gr]:"SHADOWMAP_TYPE_VSM"};function Dv(i){return Lv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Nv={[as]:"ENVMAP_MODE_REFRACTION"};function kv(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Nv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Uv={[lu]:"ENVMAP_BLENDING_MULTIPLY",[ep]:"ENVMAP_BLENDING_MIX",[np]:"ENVMAP_BLENDING_ADD"};function Fv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Uv[i.combine]||"ENVMAP_BLENDING_NONE"}function Ov(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Dv(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=kv(e),f=Fv(e),u=Tv(e),d=Av(r),p=s.createProgram(),g,m,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(ko).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(ko).join(`
`),m.length>0&&(m+=`
`)):(g=[kp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ko).join(`
`),m=[kp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ei?"#define TONE_MAPPING":"",e.toneMapping!==Ei?oe.tonemapping_pars_fragment:"",e.toneMapping!==Ei?wv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",oe.colorspace_pars_fragment,bv("linearToOutputTexel",e.outputColorSpace),Ev(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ko).join(`
`)),o=Lu(o),o=Lp(o,e),o=Dp(o,e),a=Lu(a),a=Lp(a,e),a=Dp(a,e),o=Np(o),a=Np(a),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===yu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===yu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=x+g+o,y=x+m+a,M=Ip(s,s.VERTEX_SHADER,v),w=Ip(s,s.FRAGMENT_SHADER,y);s.attachShader(p,M),s.attachShader(p,w),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(A){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(p)||"",U=s.getShaderInfoLog(M)||"",k=s.getShaderInfoLog(w)||"",H=L.trim(),B=U.trim(),K=k.trim(),X=!0,Q=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,M,w);else{let Z=zp(s,M,"vertex"),et=zp(s,w,"fragment");Jt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+H+`
`+Z+`
`+et)}else H!==""?Zt("WebGLProgram: Program Info Log:",H):(B===""||K==="")&&(Q=!1);Q&&(A.diagnostics={runnable:X,programLog:H,vertexShader:{log:B,prefix:g},fragmentShader:{log:K,prefix:m}})}s.deleteShader(M),s.deleteShader(w),_=new vr(s,p),S=Rv(s,p)}let _;this.getUniforms=function(){return _===void 0&&b(this),_};let S;this.getAttributes=function(){return S===void 0&&b(this),S};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,_v)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=vv++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=w,this}var Bv=0,Du=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Nu(t),e.set(t,n)),n}},Nu=class{constructor(t){this.id=Bv++,this.code=t,this.usedTimes=0}};function Hv(i){return i===ls||i===zo||i===Lo}function Gv(i,t,e,n,s,r){let o=new $r,a=new Du,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,S,I,A,L,U){let k=A.fog,H=L.geometry,B=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,K=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,X=t.get(_.envMap||B,K),Q=u[_.type],Z=n.precision;_.precision!==null&&(Z=n.getMaxPrecision(_.precision),Z!==_.precision&&Zt("WebGLProgram.getParameters:",_.precision,"not supported, using",Z,"instead."));let et=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,ht=et!==void 0?et.length:0,wt=0;H.morphAttributes.position!==void 0&&(wt=1),H.morphAttributes.normal!==void 0&&(wt=2),H.morphAttributes.color!==void 0&&(wt=3);let qt,tt,ut,zt;if(Q){let Rt=Ri[Q];qt=Rt.vertexShader,tt=Rt.fragmentShader}else{qt=_.vertexShader,tt=_.fragmentShader;let Rt=a.getVertexShaderStage(_),se=a.getFragmentShaderStage(_);a.update(_,Rt,se),ut=Rt.id,zt=se.id}let Dt=i.getRenderTarget(),mt=i.state.buffers.depth.getReversed(),Tt=L.isInstancedMesh===!0,be=L.isBatchedMesh===!0,Gt=!!_.map,C=!!_.matcap,R=!!X,z=R&&X.isPMREMTexture===!0,G=!!_.aoMap,V=!!_.lightMap,W=!!_.bumpMap&&_.wireframe===!1,J=!!_.normalMap,ft=!!_.displacementMap,Et=!!_.emissiveMap,bt=!!_.metalnessMap,Ht=!!_.roughnessMap,ee=_.anisotropy>0,N=_.clearcoat>0,Se=_.diffuseRoughness>0,de=_.dispersion>0,xe=_.retroreflectivity>0,gt=_.iridescence>0,Oe=_.sheen>0,Vt=_.transmission>0,Yt=ee&&!!_.anisotropyMap,P=N&&!!_.clearcoatMap,E=N&&!!_.clearcoatNormalMap,q=N&&!!_.clearcoatRoughnessMap,at=Se&&!!_.diffuseRoughnessMap,rt=gt&&!!_.iridescenceMap,xt=gt&&!!_.iridescenceThicknessMap,vt=Oe&&!!_.sheenColorMap,it=Oe&&!!_.sheenRoughnessMap,st=!!_.specularMap,_t=!!_.specularColorMap,Nt=!!_.specularIntensityMap,D=Vt&&!!_.transmissionMap,nt=Vt&&!!_.thicknessMap,lt=!!_.gradientMap,pt=!!_.alphaMap,St=_.alphaTest>0,At=!!_.alphaHash,Kt=!!_.extensions,ct=Ei;_.toneMapped&&(Dt===null||Dt.isXRRenderTarget===!0)&&(ct=i.toneMapping);let ie=z?X.isCompressedCubeTexture?X.image[0].mipmaps:X.mipmaps:null,Bt={shaderID:Q,shaderType:_.type,shaderName:_.name,vertexShader:qt,fragmentShader:tt,defines:_.defines,customVertexShaderID:ut,customFragmentShaderID:zt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:Z,batching:be,batchingColor:be&&L._colorsTexture!==null,instancing:Tt,instancingColor:Tt&&L.instanceColor!==null,instancingMorph:Tt&&L.morphTexture!==null,outputColorSpace:Dt===null?i.outputColorSpace:Dt.isXRRenderTarget===!0?Dt.texture.colorSpace:ce.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Gt,matcap:C,envMap:R,envMapMode:R&&X.mapping,envMapPMREM:z,envMapMaxLod:z?ie.length-1:null,envMapSize:z?ie[0].width:null,aoMap:G,lightMap:V,bumpMap:W,normalMap:J,displacementMap:ft,emissiveMap:Et,normalMapObjectSpace:J&&_.normalMapType===rp,normalMapTangentSpace:J&&_.normalMapType===fc,packedNormalMap:J&&_.normalMapType===fc&&Hv(_.normalMap.format),metalnessMap:bt,roughnessMap:Ht,anisotropy:ee,anisotropyMap:Yt,clearcoat:N,clearcoatMap:P,clearcoatNormalMap:E,clearcoatRoughnessMap:q,diffuseRoughness:Se,diffuseRoughnessMap:at,dispersion:de,retroreflection:xe,iridescence:gt,iridescenceMap:rt,iridescenceThicknessMap:xt,sheen:Oe,sheenColorMap:vt,sheenRoughnessMap:it,specularMap:st,specularColorMap:_t,specularIntensityMap:Nt,transmission:Vt,transmissionMap:D,thicknessMap:nt,gradientMap:lt,opaque:_.transparent===!1&&_.blending===xr&&_.alphaToCoverage===!1,alphaMap:pt,alphaTest:St,alphaHash:At,combine:_.combine,mapUv:Gt&&d(_.map.channel),aoMapUv:G&&d(_.aoMap.channel),lightMapUv:V&&d(_.lightMap.channel),bumpMapUv:W&&d(_.bumpMap.channel),normalMapUv:J&&d(_.normalMap.channel),displacementMapUv:ft&&d(_.displacementMap.channel),emissiveMapUv:Et&&d(_.emissiveMap.channel),metalnessMapUv:bt&&d(_.metalnessMap.channel),roughnessMapUv:Ht&&d(_.roughnessMap.channel),anisotropyMapUv:Yt&&d(_.anisotropyMap.channel),clearcoatMapUv:P&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:E&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:at&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:rt&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:xt&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:vt&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:it&&d(_.sheenRoughnessMap.channel),specularMapUv:st&&d(_.specularMap.channel),specularColorMapUv:_t&&d(_.specularColorMap.channel),specularIntensityMapUv:Nt&&d(_.specularIntensityMap.channel),transmissionMapUv:D&&d(_.transmissionMap.channel),thicknessMapUv:nt&&d(_.thicknessMap.channel),alphaMapUv:pt&&d(_.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(J||ee),vertexNormals:!!H.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!H.attributes.uv&&(Gt||pt),fog:!!k,useFog:_.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||H.attributes.normal===void 0&&J===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:mt,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:H.attributes.position!==void 0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:ht,morphTextureStride:wt,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:U.filter(Rt=>Rt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:ct,decodeVideoTexture:Gt&&_.map.isVideoTexture===!0&&ce.getTransfer(_.map.colorSpace)===_e,decodeVideoTextureEmissive:Et&&_.emissiveMap.isVideoTexture===!0&&ce.getTransfer(_.emissiveMap.colorSpace)===_e,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===pn,flipSided:_.side===dn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Kt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Kt&&_.extensions.multiDraw===!0||be)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Bt.vertexUv1s=l.has(1),Bt.vertexUv2s=l.has(2),Bt.vertexUv3s=l.has(3),l.clear(),Bt}function g(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let I in _.defines)S.push(I),S.push(_.defines[I]);return _.isRawShaderMaterial===!1&&(m(S,_),x(S,_)),S.push(_.customProgramCacheKey),S.join()}function m(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function x(_,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function v(_){let S=u[_.type],I;if(S){let A=Ri[S];I=Xi.clone(A.uniforms)}else I=_.uniforms;return I}function y(_,S){let I=h.get(S);return I!==void 0?++I.usedTimes:(I=new Ov(i,S,_,s),c.push(I),h.set(S,I)),I}function M(_){if(--_.usedTimes===0){let S=c.indexOf(_);c[S]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function w(_){a.remove(_)}function b(){a.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:v,acquireProgram:y,releaseProgram:M,releaseShaderCache:w,programs:c,dispose:b}}function Vv(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Wv(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Up(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Fp(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function a(u,d,p,g,m,x){let v=i[t];return v===void 0?(v={id:u.id,object:u,geometry:d,material:p,materialVariant:o(u),groupOrder:g,renderOrder:u.renderOrder,z:m,group:x},i[t]=v):(v.id=u.id,v.object=u,v.geometry=d,v.material=p,v.materialVariant=o(u),v.groupOrder=g,v.renderOrder=u.renderOrder,v.z=m,v.group=x),t++,v}function l(u,d,p,g,m,x,v){v.reversedDepth===!0&&(m=-m);let y=a(u,d,p,g,m,x);p.transmission>0?n.push(y):p.transparent===!0?s.push(y):e.push(y)}function c(u,d,p,g,m,x){let v=a(u,d,p,g,m,x);p.transmission>0?n.unshift(v):p.transparent===!0?s.unshift(v):e.unshift(v)}function h(u,d){e.length>1&&e.sort(u||Wv),n.length>1&&n.sort(d||Up),s.length>1&&s.sort(d||Up)}function f(){for(let u=t,d=i.length;u<d;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:f,sort:h}}function Xv(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Fp,i.set(n,[o])):s>=r.length?(o=new Fp,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function qv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new F,color:new Lt};break;case"SpotLight":e={position:new F,direction:new F,color:new Lt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new F,color:new Lt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new F,skyColor:new Lt,groundColor:new Lt};break;case"RectAreaLight":e={color:new Lt,position:new F,halfWidth:new F,halfHeight:new F};break}return i[t.id]=e,e}}}function Yv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Zv=0;function $v(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Kv(i){let t=new qv,e=Yv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new F,r=new Qt,o=new Qt;function a(c){let h=0,f=0,u=0,d=0,p=0,g=0,m=0,x=0,v=0,y=0,M=0,w=0,b=0,_=0,S=0,I=0;c.sort($v);for(let L=0,U=c.length;L<U;L++){let k=c[L],H=k.color,B=k.intensity,K=k.distance,X=null;if(k.shadow&&k.shadow.map&&(k.shadow.map.texture.format===ls?X=k.shadow.map.texture:X=k.shadow.map.depthTexture||k.shadow.map.texture),k.isAmbientLight)h+=H.r*B,f+=H.g*B,u+=H.b*B;else if(k.isSunLight){let Q=t.get(k);if(Q.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let Z=k.shadow,et=e.get(k);et.shadowIntensity=Z.intensity,et.shadowBias=Z.bias,et.shadowNormalBias=Z.normalBias,et.shadowRadius=Z.radius,et.shadowMapSize.copy(Z.mapSize).multiply(Z.getFrameExtents()),n.sunShadow[p]=et,n.sunShadowMap[p]=X;let ht=Z.getViewportCount();for(let wt=0;wt<ht;wt++)n.sunShadowMatrix[g+wt]=Z.getMatrix(wt),n.sunShadowCascade[g+wt]=Z._cascadeData[wt];g+=ht,p++}n.sun[d]=Q,d++}else if(k.isDirectionalLight){let Q=t.get(k);if(Q.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let Z=k.shadow,et=e.get(k);et.shadowIntensity=Z.intensity,et.shadowBias=Z.bias,et.shadowNormalBias=Z.normalBias,et.shadowRadius=Z.radius,et.shadowMapSize=Z.mapSize,n.directionalShadow[m]=et,n.directionalShadowMap[m]=X,n.directionalShadowMatrix[m]=k.shadow.matrix,w++}n.directional[m]=Q,m++}else if(k.isSpotLight){let Q=t.get(k);Q.position.setFromMatrixPosition(k.matrixWorld),Q.color.copy(H).multiplyScalar(B),Q.distance=K,Q.coneCos=Math.cos(k.angle),Q.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),Q.decay=k.decay,n.spot[v]=Q;let Z=k.shadow;if(k.map&&(n.spotLightMap[S]=k.map,S++,Z.updateMatrices(k),k.castShadow&&I++),n.spotLightMatrix[v]=Z.matrix,k.castShadow){let et=e.get(k);et.shadowIntensity=Z.intensity,et.shadowBias=Z.bias,et.shadowNormalBias=Z.normalBias,et.shadowRadius=Z.radius,et.shadowMapSize=Z.mapSize,n.spotShadow[v]=et,n.spotShadowMap[v]=X,_++}v++}else if(k.isRectAreaLight){let Q=t.get(k);Q.color.copy(H).multiplyScalar(B),Q.halfWidth.set(k.width*.5,0,0),Q.halfHeight.set(0,k.height*.5,0),n.rectArea[y]=Q,y++}else if(k.isPointLight){let Q=t.get(k);if(Q.color.copy(k.color).multiplyScalar(k.intensity),Q.distance=k.distance,Q.decay=k.decay,k.castShadow){let Z=k.shadow,et=e.get(k);et.shadowIntensity=Z.intensity,et.shadowBias=Z.bias,et.shadowNormalBias=Z.normalBias,et.shadowRadius=Z.radius,et.shadowMapSize=Z.mapSize,et.shadowCameraNear=Z.camera.near,et.shadowCameraFar=Z.camera.far,n.pointShadow[x]=et,n.pointShadowMap[x]=X,n.pointShadowMatrix[x]=k.shadow.matrix,b++}n.point[x]=Q,x++}else if(k.isHemisphereLight){let Q=t.get(k);Q.skyColor.copy(k.color).multiplyScalar(B),Q.groundColor.copy(k.groundColor).multiplyScalar(B),n.hemi[M]=Q,M++}}y>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=It.LTC_FLOAT_1,n.rectAreaLTC2=It.LTC_FLOAT_2):(n.rectAreaLTC1=It.LTC_HALF_1,n.rectAreaLTC2=It.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let A=n.hash;(A.sunLength!==d||A.directionalLength!==m||A.pointLength!==x||A.spotLength!==v||A.rectAreaLength!==y||A.hemiLength!==M||A.numSunShadows!==p||A.numDirectionalShadows!==w||A.numPointShadows!==b||A.numSpotShadows!==_||A.numSpotMaps!==S)&&(n.sun.length=d,n.directional.length=m,n.spot.length=v,n.rectArea.length=y,n.point.length=x,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=g,n.sunShadowCascade.length=g,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+S-I,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=I,A.sunLength=d,A.directionalLength=m,A.pointLength=x,A.spotLength=v,A.rectAreaLength=y,A.hemiLength=M,A.numSunShadows=p,A.numDirectionalShadows=w,A.numPointShadows=b,A.numSpotShadows=_,A.numSpotMaps=S,n.version=Zv++)}function l(c,h){let f=0,u=0,d=0,p=0,g=0,m=0,x=h.matrixWorldInverse;for(let v=0,y=c.length;v<y;v++){let M=c[v];if(M.isSunLight){let w=n.sun[f];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(x),f++}else if(M.isDirectionalLight){let w=n.directional[u];w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(x),u++}else if(M.isSpotLight){let w=n.spot[p];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(x),w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(x),p++}else if(M.isRectAreaLight){let w=n.rectArea[g];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(x),o.identity(),r.copy(M.matrixWorld),r.premultiply(x),o.extractRotation(r),w.halfWidth.set(M.width*.5,0,0),w.halfHeight.set(0,M.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),g++}else if(M.isPointLight){let w=n.point[d];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(x),d++}else if(M.isHemisphereLight){let w=n.hemi[m];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(x),m++}}}return{setup:a,setupView:l,state:n}}function Op(i){let t=new Kv(i),e=[],n=[],s=[];function r(f){h.camera=f,e.length=0,n.length=0,s.length=0}function o(f){f.isLightProbeGrid?s.push(f):e.push(f)}function a(f){n.push(f)}function l(){t.setup(e),s.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){t.setupView(e,f)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Jv(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Op(i),t.set(s,[a])):r>=o.length?(a=new Op(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var jv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Qv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ty=[new F(1,0,0),new F(-1,0,0),new F(0,1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1)],ey=[new F(0,-1,0),new F(0,-1,0),new F(0,0,1),new F(0,0,-1),new F(0,-1,0),new F(0,-1,0)],Bp=new Qt,No=new F,Ru=new F;function ny(i,t,e){let n=new es,s=new Ot,r=new Ot,o=new Ae,a=new dl,l=new pl,c={},h=e.maxTextureSize,f={[rs]:dn,[dn]:rs,[pn]:pn},u=new Ie({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ot},radius:{value:4}},vertexShader:jv,fragmentShader:Qv}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let p=new Me;p.setAttribute("position",new Ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new $t(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Cs;let x=this.type;this.render=function(b,_,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===Fd&&(Zt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Cs);let I=i.getRenderTarget(),A=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),U=i.state;U.setBlending(Gi),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let k=x!==this.type;k&&_.traverse(function(H){H.material&&(Array.isArray(H.material)?H.material.forEach(B=>B.needsUpdate=!0):H.material.needsUpdate=!0)});for(let H=0,B=b.length;H<B;H++){let K=b[H],X=K.shadow;if(X===void 0){Zt("WebGLShadowMap:",K,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);let Q=X.getFrameExtents();s.multiply(Q),r.copy(X.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Q.x),s.x=r.x*Q.x,X.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Q.y),s.y=r.y*Q.y,X.mapSize.y=r.y));let Z=i.state.buffers.depth.getReversed();if(X.camera._reversedDepth=Z,X.map===null||k===!0){if(X.map!==null&&(X.map.depthTexture!==null&&(X.map.depthTexture.dispose(),X.map.depthTexture=null),X.map.dispose()),this.type===gr){if(K.isPointLight){Zt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}X.map=new Fe(s.x,s.y,{format:ls,type:We,minFilter:Rn,magFilter:Rn,generateMipmaps:!1}),X.map.texture.name=K.name+".shadowMap",X.map.depthTexture=new Oi(s.x,s.y,On),X.map.depthTexture.name=K.name+".shadowMapDepth",X.map.depthTexture.format=yi,X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Le,X.map.depthTexture.magFilter=Le}else K.isPointLight?(X.map=new Uo(s.x),X.map.depthTexture=new so(s.x,ui)):(X.map=new Fe(s.x,s.y),X.map.depthTexture=new Oi(s.x,s.y,ui)),X.map.depthTexture.name=K.name+".shadowMap",X.map.depthTexture.format=yi,this.type===Cs?(X.map.depthTexture.compareFunction=Z?_u:xu,X.map.depthTexture.minFilter=Rn,X.map.depthTexture.magFilter=Rn):(X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Le,X.map.depthTexture.magFilter=Le);X.camera.updateProjectionMatrix()}X.map.isWebGLCubeRenderTarget!==!0&&(X.map.width!==s.x||X.map.height!==s.y)&&X.map.setSize(s.x,s.y);let et=X.map.isWebGLCubeRenderTarget?6:X.getViewportCount();K.isPointLight!==!0&&X.updateMatrices(K,S);let ht=(X.camera.layers.mask&4294967294)!==0?X.camera.layers:S.layers;for(let wt=0;wt<et;wt++){let qt=X.getCamera(wt);if(K.isPointLight){let tt=X.camera,ut=X.matrix,zt=K.distance||tt.far;zt!==tt.far&&(tt.far=zt,tt.updateProjectionMatrix()),No.setFromMatrixPosition(K.matrixWorld),tt.position.copy(No),Ru.copy(tt.position),Ru.add(ty[wt]),tt.up.copy(ey[wt]),tt.lookAt(Ru),tt.updateMatrixWorld(),ut.makeTranslation(-No.x,-No.y,-No.z),Bp.multiplyMatrices(tt.projectionMatrix,tt.matrixWorldInverse),X._frustum.setFromProjectionMatrix(Bp,tt.coordinateSystem,tt.reversedDepth)}if(X.map.isWebGLCubeRenderTarget)i.setRenderTarget(X.map,wt),i.clear();else{wt===0&&(i.setRenderTarget(X.map),i.clear());let tt=X.getViewport(wt);o.set(r.x*tt.x,r.y*tt.y,r.x*tt.z,r.y*tt.w),U.viewport(o)}n=X.getFrustum(wt),M(_,S,qt,K,ht,this.type)}X.isPointLightShadow!==!0&&this.type===gr&&v(X,S),X.needsUpdate=!1}x=this.type,m.needsUpdate=!1,i.setRenderTarget(I,A,L)};function v(b,_){let S=t.update(g);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null?b.mapPass=new Fe(s.x,s.y,{format:ls,type:We}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(_,null,S,u,g,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(_,null,S,d,g,null)}function y(b,_,S,I){let A=null,L=S.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(L!==void 0)A=L;else if(A=S.isPointLight===!0?l:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let U=A.uuid,k=_.uuid,H=c[U];H===void 0&&(H={},c[U]=H);let B=H[k];B===void 0&&(B=A.clone(),H[k]=B,_.addEventListener("dispose",w)),A=B}if(A.visible=_.visible,A.wireframe=_.wireframe,I===gr?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:f[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,S.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let U=i.properties.get(A);U.light=S}return A}function M(b,_,S,I,A,L){if(b.visible===!1)return;if(b.layers.test(A)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&L===gr)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,b.matrixWorld);let H=t.update(b),B=b.material;if(Array.isArray(B)){let K=H.groups;for(let X=0,Q=K.length;X<Q;X++){let Z=K[X],et=B[Z.materialIndex];if(et&&et.visible){let ht=y(b,et,I,L);b.onBeforeShadow(i,b,_,S,H,ht,Z),i.renderBufferDirect(S,null,H,ht,b,Z),b.onAfterShadow(i,b,_,S,H,ht,Z)}}}else if(B.visible){let K=y(b,B,I,L);b.onBeforeShadow(i,b,_,S,H,K,null),i.renderBufferDirect(S,null,H,K,b,null),b.onAfterShadow(i,b,_,S,H,K,null)}}let k=b.children;for(let H=0,B=k.length;H<B;H++)M(k[H],_,S,I,A,L)}function w(b){b.target.removeEventListener("dispose",w);for(let S in c){let I=c[S],A=b.target.uuid;A in I&&(I[A].dispose(),delete I[A])}}}function iy(i,t){function e(){let D=!1,nt=new Ae,lt=null,pt=new Ae(0,0,0,0);return{setMask:function(St){lt!==St&&!D&&(i.colorMask(St,St,St,St),lt=St)},setLocked:function(St){D=St},setClear:function(St,At,Kt,ct,ie){ie===!0&&(St*=ct,At*=ct,Kt*=ct),nt.set(St,At,Kt,ct),pt.equals(nt)===!1&&(i.clearColor(St,At,Kt,ct),pt.copy(nt))},reset:function(){D=!1,lt=null,pt.set(-1,0,0,0)}}}function n(){let D=!1,nt=!1,lt=null,pt=null,St=null;return{setReversed:function(At){if(nt!==At){let Kt=t.get("EXT_clip_control");At?Kt.clipControlEXT(Kt.LOWER_LEFT_EXT,Kt.ZERO_TO_ONE_EXT):Kt.clipControlEXT(Kt.LOWER_LEFT_EXT,Kt.NEGATIVE_ONE_TO_ONE_EXT),nt=At;let ct=St;St=null,this.setClear(ct)}},getReversed:function(){return nt},setTest:function(At){At?mt(i.DEPTH_TEST):Tt(i.DEPTH_TEST)},setMask:function(At){lt!==At&&!D&&(i.depthMask(At),lt=At)},setFunc:function(At){if(nt&&(At=gp[At]),pt!==At){switch(At){case Ya:i.depthFunc(i.NEVER);break;case Za:i.depthFunc(i.ALWAYS);break;case $a:i.depthFunc(i.LESS);break;case rr:i.depthFunc(i.LEQUAL);break;case Ka:i.depthFunc(i.EQUAL);break;case Ja:i.depthFunc(i.GEQUAL);break;case ja:i.depthFunc(i.GREATER);break;case Qa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}pt=At}},setLocked:function(At){D=At},setClear:function(At){St!==At&&(St=At,nt&&(At=1-At),i.clearDepth(At))},reset:function(){D=!1,lt=null,pt=null,St=null,nt=!1}}}function s(){let D=!1,nt=null,lt=null,pt=null,St=null,At=null,Kt=null,ct=null,ie=null;return{setTest:function(Bt){D||(Bt?mt(i.STENCIL_TEST):Tt(i.STENCIL_TEST))},setMask:function(Bt){nt!==Bt&&!D&&(i.stencilMask(Bt),nt=Bt)},setFunc:function(Bt,Rt,se){(lt!==Bt||pt!==Rt||St!==se)&&(i.stencilFunc(Bt,Rt,se),lt=Bt,pt=Rt,St=se)},setOp:function(Bt,Rt,se){(At!==Bt||Kt!==Rt||ct!==se)&&(i.stencilOp(Bt,Rt,se),At=Bt,Kt=Rt,ct=se)},setLocked:function(Bt){D=Bt},setClear:function(Bt){ie!==Bt&&(i.clearStencil(Bt),ie=Bt)},reset:function(){D=!1,nt=null,lt=null,pt=null,St=null,At=null,Kt=null,ct=null,ie=null}}}let r=new e,o=new n,a=new s,l={},c=new WeakMap,h={},f={},u={},d=new WeakMap,p=[],g=null,m=!1,x=null,v=null,y=null,M=null,w=null,b=null,_=null,S=new Lt(0,0,0),I=0,A=!1,L=null,U=null,k=null,H=null,B=null,K=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,Q=0,Z=i.getParameter(i.VERSION);Z.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(Z)[1]),X=Q>=1):Z.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),X=Q>=2);let et=null,ht={},wt=i.getParameter(i.SCISSOR_BOX),qt=i.getParameter(i.VIEWPORT),tt=new Ae().fromArray(wt),ut=new Ae().fromArray(qt);function zt(D,nt,lt,pt){let St=new Uint8Array(4),At=i.createTexture();i.bindTexture(D,At),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Kt=0;Kt<lt;Kt++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(nt,0,i.RGBA,1,1,pt,0,i.RGBA,i.UNSIGNED_BYTE,St):i.texImage2D(nt+Kt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,St);return At}let Dt={};Dt[i.TEXTURE_2D]=zt(i.TEXTURE_2D,i.TEXTURE_2D,1),Dt[i.TEXTURE_CUBE_MAP]=zt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Dt[i.TEXTURE_2D_ARRAY]=zt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Dt[i.TEXTURE_3D]=zt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),mt(i.DEPTH_TEST),o.setFunc(rr),J(!1),ft(su),mt(i.CULL_FACE),V(Gi);function mt(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function Tt(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function be(D,nt){return D===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===nt&&u[i.READ_FRAMEBUFFER]===nt?!1:(i.bindFramebuffer(i.FRAMEBUFFER,nt),u[i.DRAW_FRAMEBUFFER]=nt,u[i.READ_FRAMEBUFFER]=nt,!0):u[D]===nt?!1:(i.bindFramebuffer(D,nt),u[D]=nt,!0)}function Gt(D){return D===i.FRAMEBUFFER&&(D=i.DRAW_FRAMEBUFFER),u[D]||null}function C(D,nt){let lt=p,pt=!1;if(D){lt=d.get(nt),lt===void 0&&(lt=[],d.set(nt,lt));let St=D.textures;if(lt.length!==St.length||lt[0]!==i.COLOR_ATTACHMENT0){for(let At=0,Kt=St.length;At<Kt;At++)lt[At]=i.COLOR_ATTACHMENT0+At;lt.length=St.length,pt=!0}}else lt[0]!==i.BACK&&(lt[0]=i.BACK,pt=!0);pt&&i.drawBuffers(lt)}function R(D){return g!==D?(i.useProgram(D),g=D,!0):!1}let z={[Is]:i.FUNC_ADD,[Od]:i.FUNC_SUBTRACT,[Bd]:i.FUNC_REVERSE_SUBTRACT};z[Hd]=i.MIN,z[Gd]=i.MAX;let G={[Vd]:i.ZERO,[Al]:i.ONE,[Wd]:i.SRC_COLOR,[au]:i.SRC_ALPHA,[Kd]:i.SRC_ALPHA_SATURATE,[Zd]:i.DST_COLOR,[qd]:i.DST_ALPHA,[Xd]:i.ONE_MINUS_SRC_COLOR,[vo]:i.ONE_MINUS_SRC_ALPHA,[$d]:i.ONE_MINUS_DST_COLOR,[Yd]:i.ONE_MINUS_DST_ALPHA,[Jd]:i.CONSTANT_COLOR,[jd]:i.ONE_MINUS_CONSTANT_COLOR,[Qd]:i.CONSTANT_ALPHA,[tp]:i.ONE_MINUS_CONSTANT_ALPHA};function V(D,nt,lt,pt,St,At,Kt,ct,ie,Bt){if(D===Gi){m===!0&&(Tt(i.BLEND),m=!1);return}if(m===!1&&(mt(i.BLEND),m=!0),D!==Tl){if(D!==x||Bt!==A){if((v!==Is||w!==Is)&&(i.blendEquation(i.FUNC_ADD),v=Is,w=Is),Bt)switch(D){case xr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case os:i.blendFunc(i.ONE,i.ONE);break;case ru:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ou:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Jt("WebGLState: Invalid blending: ",D);break}else switch(D){case xr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case os:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ru:Jt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ou:Jt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Jt("WebGLState: Invalid blending: ",D);break}y=null,M=null,b=null,_=null,S.set(0,0,0),I=0,x=D,A=Bt}return}St=St||nt,At=At||lt,Kt=Kt||pt,(nt!==v||St!==w)&&(i.blendEquationSeparate(z[nt],z[St]),v=nt,w=St),(lt!==y||pt!==M||At!==b||Kt!==_)&&(i.blendFuncSeparate(G[lt],G[pt],G[At],G[Kt]),y=lt,M=pt,b=At,_=Kt),(ct.equals(S)===!1||ie!==I)&&(i.blendColor(ct.r,ct.g,ct.b,ie),S.copy(ct),I=ie),x=D,A=!1}function W(D,nt){D.side===pn?Tt(i.CULL_FACE):mt(i.CULL_FACE);let lt=D.side===dn;nt&&(lt=!lt),J(lt),D.blending===xr&&D.transparent===!1?V(Gi):V(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);let pt=D.stencilWrite;a.setTest(pt),pt&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),bt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?mt(i.SAMPLE_ALPHA_TO_COVERAGE):Tt(i.SAMPLE_ALPHA_TO_COVERAGE)}function J(D){L!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),L=D)}function ft(D){D!==kd?(mt(i.CULL_FACE),D!==U&&(D===su?i.cullFace(i.BACK):D===Ud?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Tt(i.CULL_FACE),U=D}function Et(D){D!==k&&(X&&i.lineWidth(D),k=D)}function bt(D,nt,lt){D?(mt(i.POLYGON_OFFSET_FILL),(H!==nt||B!==lt)&&(H=nt,B=lt,o.getReversed()&&(nt=-nt,lt=-lt),i.polygonOffset(nt,lt))):Tt(i.POLYGON_OFFSET_FILL)}function Ht(D){D?mt(i.SCISSOR_TEST):Tt(i.SCISSOR_TEST)}function ee(D){D===void 0&&(D=i.TEXTURE0+K-1),et!==D&&(i.activeTexture(D),et=D)}function N(D,nt,lt){lt===void 0&&(et===null?lt=i.TEXTURE0+K-1:lt=et);let pt=ht[lt];pt===void 0&&(pt={type:void 0,texture:void 0},ht[lt]=pt),(pt.type!==D||pt.texture!==nt)&&(et!==lt&&(i.activeTexture(lt),et=lt),i.bindTexture(D,nt||Dt[D]),pt.type=D,pt.texture=nt)}function Se(){let D=ht[et];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function de(){try{i.compressedTexImage2D(...arguments)}catch(D){Jt("WebGLState:",D)}}function xe(){try{i.compressedTexImage3D(...arguments)}catch(D){Jt("WebGLState:",D)}}function gt(){try{i.texSubImage2D(...arguments)}catch(D){Jt("WebGLState:",D)}}function Oe(){try{i.texSubImage3D(...arguments)}catch(D){Jt("WebGLState:",D)}}function Vt(){try{i.compressedTexSubImage2D(...arguments)}catch(D){Jt("WebGLState:",D)}}function Yt(){try{i.compressedTexSubImage3D(...arguments)}catch(D){Jt("WebGLState:",D)}}function P(){try{i.texStorage2D(...arguments)}catch(D){Jt("WebGLState:",D)}}function E(){try{i.texStorage3D(...arguments)}catch(D){Jt("WebGLState:",D)}}function q(){try{i.texImage2D(...arguments)}catch(D){Jt("WebGLState:",D)}}function at(){try{i.texImage3D(...arguments)}catch(D){Jt("WebGLState:",D)}}function rt(D){return f[D]!==void 0?f[D]:i.getParameter(D)}function xt(D,nt){f[D]!==nt&&(i.pixelStorei(D,nt),f[D]=nt)}function vt(D){tt.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),tt.copy(D))}function it(D){ut.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),ut.copy(D))}function st(D,nt){let lt=c.get(nt);lt===void 0&&(lt=new WeakMap,c.set(nt,lt));let pt=lt.get(D);pt===void 0&&(pt=i.getUniformBlockIndex(nt,D.name),i.uniformBlockBinding(nt,pt,pt),lt.set(D,pt))}function _t(D,nt,lt){let St=c.get(nt).get(D);l[St]!==lt&&(i.bindBufferBase(i.UNIFORM_BUFFER,St,lt),l[St]=lt)}function Nt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},et=null,ht={},u={},l={},d=new WeakMap,p=[],g=null,m=!1,x=null,v=null,y=null,M=null,w=null,b=null,_=null,S=new Lt(0,0,0),I=0,A=!1,L=null,U=null,k=null,H=null,B=null,tt.set(0,0,i.canvas.width,i.canvas.height),ut.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:mt,disable:Tt,bindFramebuffer:be,getBoundFramebuffer:Gt,drawBuffers:C,useProgram:R,setBlending:V,setMaterial:W,setFlipSided:J,setCullFace:ft,setLineWidth:Et,setPolygonOffset:bt,setScissorTest:Ht,activeTexture:ee,bindTexture:N,unbindTexture:Se,compressedTexImage2D:de,compressedTexImage3D:xe,texImage2D:q,texImage3D:at,pixelStorei:xt,getParameter:rt,updateUBOMapping:st,uniformBlockBinding:_t,texStorage2D:P,texStorage3D:E,texSubImage2D:gt,texSubImage3D:Oe,compressedTexSubImage2D:Vt,compressedTexSubImage3D:Yt,scissor:vt,viewport:it,reset:Nt}}function sy(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ot,h=new WeakMap,f=new Set,u,d=new WeakMap,p=new Set,g=new FinalizationRegistry(P=>p.delete(P)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(P,E){return m?new OffscreenCanvas(P,E):qr("canvas")}function v(P,E,q){let at=1,rt=Yt(P);if((rt.width>q||rt.height>q)&&(at=q/Math.max(rt.width,rt.height)),at<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let xt=Math.floor(at*rt.width),vt=Math.floor(at*rt.height);u===void 0&&(u=x(xt,vt));let it=E?x(xt,vt):u;return it.width=xt,it.height=vt,it.getContext("2d").drawImage(P,0,0,xt,vt),Zt("WebGLRenderer: Texture has been resized from ("+rt.width+"x"+rt.height+") to ("+xt+"x"+vt+")."),it}else return"data"in P&&Zt("WebGLRenderer: Image in DataTexture is too big ("+rt.width+"x"+rt.height+")."),P;return P}function y(P){return P.type===On&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:P.generateMipmaps}function M(P){i.generateMipmap(P)}function w(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(P,E,q,at,rt,xt=!1){if(P!==null){if(i[P]!==void 0)return i[P];Zt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let vt;at&&(vt=t.get("EXT_texture_norm16"),vt||Zt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let it=E;if(E===i.RED&&(q===i.FLOAT&&(it=i.R32F),q===i.HALF_FLOAT&&(it=i.R16F),q===i.UNSIGNED_BYTE&&(it=i.R8),q===i.UNSIGNED_SHORT&&vt&&(it=vt.R16_EXT),q===i.SHORT&&vt&&(it=vt.R16_SNORM_EXT)),E===i.RED_INTEGER&&(q===i.UNSIGNED_BYTE&&(it=i.R8UI),q===i.UNSIGNED_SHORT&&(it=i.R16UI),q===i.UNSIGNED_INT&&(it=i.R32UI),q===i.BYTE&&(it=i.R8I),q===i.SHORT&&(it=i.R16I),q===i.INT&&(it=i.R32I)),E===i.RG&&(q===i.FLOAT&&(it=i.RG32F),q===i.HALF_FLOAT&&(it=i.RG16F),q===i.UNSIGNED_BYTE&&(it=i.RG8),q===i.UNSIGNED_SHORT&&vt&&(it=vt.RG16_EXT),q===i.SHORT&&vt&&(it=vt.RG16_SNORM_EXT)),E===i.RG_INTEGER&&(q===i.UNSIGNED_BYTE&&(it=i.RG8UI),q===i.UNSIGNED_SHORT&&(it=i.RG16UI),q===i.UNSIGNED_INT&&(it=i.RG32UI),q===i.BYTE&&(it=i.RG8I),q===i.SHORT&&(it=i.RG16I),q===i.INT&&(it=i.RG32I)),E===i.RGB_INTEGER&&(q===i.UNSIGNED_BYTE&&(it=i.RGB8UI),q===i.UNSIGNED_SHORT&&(it=i.RGB16UI),q===i.UNSIGNED_INT&&(it=i.RGB32UI),q===i.BYTE&&(it=i.RGB8I),q===i.SHORT&&(it=i.RGB16I),q===i.INT&&(it=i.RGB32I)),E===i.RGBA_INTEGER&&(q===i.UNSIGNED_BYTE&&(it=i.RGBA8UI),q===i.UNSIGNED_SHORT&&(it=i.RGBA16UI),q===i.UNSIGNED_INT&&(it=i.RGBA32UI),q===i.BYTE&&(it=i.RGBA8I),q===i.SHORT&&(it=i.RGBA16I),q===i.INT&&(it=i.RGBA32I)),E===i.RGB&&(q===i.UNSIGNED_SHORT&&vt&&(it=vt.RGB16_EXT),q===i.SHORT&&vt&&(it=vt.RGB16_SNORM_EXT),q===i.UNSIGNED_INT_5_9_9_9_REV&&(it=i.RGB9_E5),q===i.UNSIGNED_INT_10F_11F_11F_REV&&(it=i.R11F_G11F_B10F)),E===i.RGBA){let st=xt?Xr:ce.getTransfer(rt);q===i.FLOAT&&(it=i.RGBA32F),q===i.HALF_FLOAT&&(it=i.RGBA16F),q===i.UNSIGNED_BYTE&&(it=st===_e?i.SRGB8_ALPHA8:i.RGBA8),q===i.UNSIGNED_SHORT&&vt&&(it=vt.RGBA16_EXT),q===i.SHORT&&vt&&(it=vt.RGBA16_SNORM_EXT),q===i.UNSIGNED_SHORT_4_4_4_4&&(it=i.RGBA4),q===i.UNSIGNED_SHORT_5_5_5_1&&(it=i.RGB5_A1)}return(it===i.R16F||it===i.R32F||it===i.RG16F||it===i.RG32F||it===i.RGBA16F||it===i.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function _(P,E){let q;return P?E===null||E===ui||E===Ls?q=i.DEPTH24_STENCIL8:E===On?q=i.DEPTH32F_STENCIL8:E===_r&&(q=i.DEPTH24_STENCIL8,Zt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===ui||E===Ls?q=i.DEPTH_COMPONENT24:E===On?q=i.DEPTH_COMPONENT32F:E===_r&&(q=i.DEPTH_COMPONENT16),q}function S(P,E){return y(P)===!0||P.isFramebufferTexture&&P.minFilter!==Le&&P.minFilter!==Rn?Math.log2(Math.max(E.width,E.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?E.mipmaps.length:1}function I(P){let E=new WeakRef(P);n.get(P).__ref=E,p.add(E),g.register(P,E,E)}function A(P){let E=n.get(P).__ref;E!==void 0&&(p.delete(E),g.unregister(E))}function L(P){k(P.target)}function U(P){H(P.target)}function k(P){P.removeEventListener("dispose",L),A(P),K(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&f.delete(P)}function H(P){P.removeEventListener("dispose",U),A(P),Q(P)}function B(){for(let P of p){let E=P.deref();E!==void 0&&(E.isRenderTarget===!0?H(E):k(E))}p.clear(),f.clear()}function K(P){let E=n.get(P);if(E.__webglInit===void 0)return;let q=P.source,at=d.get(q);if(at){let rt=at[E.__cacheKey];rt.usedTimes--,rt.usedTimes===0&&X(P),Object.keys(at).length===0&&d.delete(q)}n.remove(P)}function X(P){let E=n.get(P);i.deleteTexture(E.__webglTexture);let q=P.source,at=d.get(q);delete at[E.__cacheKey],o.memory.textures--}function Q(P){let E=n.get(P);E.__depthDisposeCallback&&E.__depthDisposeCallback();let q=P.depthTexture;if(q&&q.renderTarget===P&&k(q),P.isWebGLCubeRenderTarget)for(let rt=0;rt<6;rt++){if(Array.isArray(E.__webglFramebuffer[rt]))for(let xt=0;xt<E.__webglFramebuffer[rt].length;xt++)i.deleteFramebuffer(E.__webglFramebuffer[rt][xt]);else i.deleteFramebuffer(E.__webglFramebuffer[rt]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[rt])}else{if(Array.isArray(E.__webglFramebuffer))for(let rt=0;rt<E.__webglFramebuffer.length;rt++)i.deleteFramebuffer(E.__webglFramebuffer[rt]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let rt=0;rt<E.__webglColorRenderbuffer.length;rt++)E.__webglColorRenderbuffer[rt]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[rt]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let at=P.textures;for(let rt=0,xt=at.length;rt<xt;rt++){let vt=n.get(at[rt]);vt.__webglTexture&&(i.deleteTexture(vt.__webglTexture),o.memory.textures--),n.remove(at[rt])}n.remove(P)}let Z=0;function et(){Z=0}function ht(){return Z}function wt(P){Z=P}function qt(){let P=Z;return P>=s.maxTextures&&Zt("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),Z+=1,P}function tt(P){let E=[];return E.push(P.wrapS),E.push(P.wrapT),E.push(P.wrapR||0),E.push(P.magFilter),E.push(P.minFilter),E.push(P.anisotropy),E.push(P.internalFormat),E.push(P.format),E.push(P.type),E.push(P.generateMipmaps),E.push(P.mipmapsAutoUpdate),E.push(P.premultiplyAlpha),E.push(P.flipY),E.push(P.unpackAlignment),E.push(P.colorSpace),E.join()}function ut(P,E){let q=n.get(P);if(P.isVideoTexture&&Oe(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&q.__version!==P.version){let at=P.image;if(at===null)Zt("WebGLRenderer: Texture marked for update but no image data found.");else if(at.complete===!1)Zt("WebGLRenderer: Texture marked for update but image is incomplete");else{V(q,P,E);return}}else P.isExternalTexture&&(q.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,q.__webglTexture,i.TEXTURE0+E)}function zt(P,E){let q=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){V(q,P,E);return}else P.isExternalTexture&&(q.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,q.__webglTexture,i.TEXTURE0+E)}function Dt(P,E){let q=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){V(q,P,E);return}e.bindTexture(i.TEXTURE_3D,q.__webglTexture,i.TEXTURE0+E)}function mt(P,E){let q=n.get(P);if(P.version>0&&q.__version!==P.version){W(q,P,E);return}e.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture,i.TEXTURE0+E)}let Tt={[tl]:i.REPEAT,[_i]:i.CLAMP_TO_EDGE,[el]:i.MIRRORED_REPEAT},be={[Le]:i.NEAREST,[Rl]:i.NEAREST_MIPMAP_NEAREST,[hu]:i.NEAREST_MIPMAP_LINEAR,[Rn]:i.LINEAR,[ip]:i.LINEAR_MIPMAP_NEAREST,[zs]:i.LINEAR_MIPMAP_LINEAR},Gt={[ap]:i.NEVER,[vu]:i.ALWAYS,[lp]:i.LESS,[xu]:i.LEQUAL,[cp]:i.EQUAL,[_u]:i.GEQUAL,[hp]:i.GREATER,[up]:i.NOTEQUAL};function C(P,E){let q=E.magFilter,at=E.minFilter;if(E.type===On&&E.format!==yi&&E.format!==Ti&&t.has("OES_texture_float_linear")===!1&&((q!==Le||at!==Le&&at!==Rl)&&vi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),q=Le,at=at!==Le&&at!==Rn&&E.mipmaps.length>0?Rl:Le),i.texParameteri(P,i.TEXTURE_WRAP_S,Tt[E.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,Tt[E.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,Tt[E.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,be[q]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,be[at]),E.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,Gt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===Le||E.minFilter!==hu&&E.minFilter!==zs||E.type===On&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let rt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,rt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function R(P,E){let q=!1;P.__webglInit===void 0&&(P.__webglInit=!0,E.addEventListener("dispose",L),I(E));let at=E.source,rt=d.get(at);rt===void 0&&(rt={},d.set(at,rt));let xt=tt(E);if(xt!==P.__cacheKey){rt[xt]===void 0&&(rt[xt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,q=!0),rt[xt].usedTimes++;let vt=rt[P.__cacheKey];vt!==void 0&&(rt[P.__cacheKey].usedTimes--,vt.usedTimes===0&&X(E)),P.__cacheKey=xt,P.__webglTexture=rt[xt].texture}return q}function z(P,E,q){return Math.floor(Math.floor(P/q)/E)}function G(P,E,q,at){let xt=P.updateRanges;if(xt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,q,at,E.data);else{xt.sort((Nt,D)=>Nt.start-D.start);let vt=0;for(let Nt=1;Nt<xt.length;Nt++){let D=xt[vt],nt=xt[Nt],lt=D.start+D.count,pt=z(nt.start,E.width,4),St=z(D.start,E.width,4);nt.start<=lt+1&&pt===St&&z(nt.start+nt.count-1,E.width,4)===pt?D.count=Math.max(D.count,nt.start+nt.count-D.start):(++vt,xt[vt]=nt)}xt.length=vt+1;let it=e.getParameter(i.UNPACK_ROW_LENGTH),st=e.getParameter(i.UNPACK_SKIP_PIXELS),_t=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let Nt=0,D=xt.length;Nt<D;Nt++){let nt=xt[Nt],lt=Math.floor(nt.start/4),pt=Math.ceil(nt.count/4),St=lt%E.width,At=Math.floor(lt/E.width),Kt=pt,ct=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,St),e.pixelStorei(i.UNPACK_SKIP_ROWS,At),e.texSubImage2D(i.TEXTURE_2D,0,St,At,Kt,ct,q,at,E.data)}P.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,it),e.pixelStorei(i.UNPACK_SKIP_PIXELS,st),e.pixelStorei(i.UNPACK_SKIP_ROWS,_t)}}function V(P,E,q){let at=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(at=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(at=i.TEXTURE_3D);let rt=R(P,E),xt=E.source;e.bindTexture(at,P.__webglTexture,i.TEXTURE0+q);let vt=n.get(xt);if(xt.version!==vt.__version||rt===!0){if(e.activeTexture(i.TEXTURE0+q),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let ct=ce.getPrimaries(ce.workingColorSpace),ie=E.colorSpace===Wi?null:ce.getPrimaries(E.colorSpace),Bt=E.colorSpace===Wi||ct===ie?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Bt)}e.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment);let st=v(E.image,!1,s.maxTextureSize);st=Vt(E,st);let _t=r.convert(E.format,E.colorSpace),Nt=r.convert(E.type),D=b(E.internalFormat,_t,Nt,E.normalized,E.colorSpace,E.isVideoTexture);C(at,E);let nt,lt=E.mipmaps,pt=E.isVideoTexture!==!0,St=vt.__version===void 0||rt===!0,At=xt.dataReady,Kt=S(E,st);if(E.isDepthTexture)D=_(E.format===Ti,E.type),St&&(pt?e.texStorage2D(i.TEXTURE_2D,1,D,st.width,st.height):e.texImage2D(i.TEXTURE_2D,0,D,st.width,st.height,0,_t,Nt,null));else if(E.isDataTexture)if(lt.length>0){pt&&St&&e.texStorage2D(i.TEXTURE_2D,Kt,D,lt[0].width,lt[0].height);for(let ct=0,ie=lt.length;ct<ie;ct++)nt=lt[ct],pt?At&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,nt.width,nt.height,_t,Nt,nt.data):e.texImage2D(i.TEXTURE_2D,ct,D,nt.width,nt.height,0,_t,Nt,nt.data);E.generateMipmaps=!1}else pt?(St&&e.texStorage2D(i.TEXTURE_2D,Kt,D,st.width,st.height),At&&G(E,st,_t,Nt)):e.texImage2D(i.TEXTURE_2D,0,D,st.width,st.height,0,_t,Nt,st.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){pt&&St&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Kt,D,lt[0].width,lt[0].height,st.depth);for(let ct=0,ie=lt.length;ct<ie;ct++)if(nt=lt[ct],E.format!==fi)if(_t!==null)if(pt){if(At)if(E.layerUpdates.size>0){let Bt=Tu(nt.width,nt.height,E.format,E.type);for(let Rt of E.layerUpdates){let se=nt.data.subarray(Rt*Bt/nt.data.BYTES_PER_ELEMENT,(Rt+1)*Bt/nt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,Rt,nt.width,nt.height,1,_t,se)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,0,nt.width,nt.height,st.depth,_t,nt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ct,D,nt.width,nt.height,st.depth,0,nt.data,0,0);else Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else pt?At&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,ct,0,0,0,nt.width,nt.height,st.depth,_t,Nt,nt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ct,D,nt.width,nt.height,st.depth,0,_t,Nt,nt.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{pt&&St&&e.texStorage2D(i.TEXTURE_2D,Kt,D,lt[0].width,lt[0].height);for(let ct=0,ie=lt.length;ct<ie;ct++)nt=lt[ct],E.format!==fi?_t!==null?pt?At&&e.compressedTexSubImage2D(i.TEXTURE_2D,ct,0,0,nt.width,nt.height,_t,nt.data):e.compressedTexImage2D(i.TEXTURE_2D,ct,D,nt.width,nt.height,0,nt.data):Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):pt?At&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,nt.width,nt.height,_t,Nt,nt.data):e.texImage2D(i.TEXTURE_2D,ct,D,nt.width,nt.height,0,_t,Nt,nt.data)}else if(E.isDataArrayTexture)if(pt){if(St&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Kt,D,st.width,st.height,st.depth),At)if(E.layerUpdates.size>0){let ct=Tu(st.width,st.height,E.format,E.type);for(let ie of E.layerUpdates){let Bt=st.data.subarray(ie*ct/st.data.BYTES_PER_ELEMENT,(ie+1)*ct/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ie,st.width,st.height,1,_t,Nt,Bt)}E.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,_t,Nt,st.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,D,st.width,st.height,st.depth,0,_t,Nt,st.data);else if(E.isData3DTexture)pt?(St&&e.texStorage3D(i.TEXTURE_3D,Kt,D,st.width,st.height,st.depth),At&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,_t,Nt,st.data)):e.texImage3D(i.TEXTURE_3D,0,D,st.width,st.height,st.depth,0,_t,Nt,st.data);else if(E.isFramebufferTexture){if(St)if(pt)e.texStorage2D(i.TEXTURE_2D,Kt,D,st.width,st.height);else{let ct=st.width,ie=st.height;for(let Bt=0;Bt<Kt;Bt++)e.texImage2D(i.TEXTURE_2D,Bt,D,ct,ie,0,_t,Nt,null),ct>>=1,ie>>=1}}else if(E.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let ct=i.canvas;if(ct.getAttribute("content")!=="drawable"&&ct.setAttribute("content","drawable"),st.hasAttribute("drawable")||st.setAttribute("drawable",""),st.parentNode!==ct){ct.appendChild(st),f.add(E),ct.onpaint=se=>{let He=se.changedElements;for(let ei of f)He.includes(ei.image)&&(ei.needsUpdate=!0)},ct.requestPaint();return}let ie;try{ie=ct.getElementImageDefaultSize(st)}catch(se){if(se.name!=="InvalidStateError")throw se;ct.requestPaint();return}let Bt=Math.ceil(ie.width),Rt=Math.ceil(ie.height);if(Bt===0||Rt===0)return;(St||P.__width!==Bt||P.__height!==Rt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Bt,Rt,0,i.RGBA,i.UNSIGNED_BYTE,null),P.__width=Bt,P.__height=Rt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,st,{width:Bt,height:Rt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(lt.length>0){if(pt&&St){let ct=Yt(lt[0]);e.texStorage2D(i.TEXTURE_2D,Kt,D,ct.width,ct.height)}for(let ct=0,ie=lt.length;ct<ie;ct++)nt=lt[ct],pt?At&&e.texSubImage2D(i.TEXTURE_2D,ct,0,0,_t,Nt,nt):e.texImage2D(i.TEXTURE_2D,ct,D,_t,Nt,nt);E.generateMipmaps=!1}else if(pt){if(St){let ct=Yt(st);e.texStorage2D(i.TEXTURE_2D,Kt,D,ct.width,ct.height)}At&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,_t,Nt,st)}else e.texImage2D(i.TEXTURE_2D,0,D,_t,Nt,st);y(E)&&E.mipmapsAutoUpdate===!0&&M(at),vt.__version=xt.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function W(P,E,q){if(E.image.length!==6)return;let at=R(P,E),rt=E.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+q);let xt=n.get(rt);if(rt.version!==xt.__version||at===!0){e.activeTexture(i.TEXTURE0+q);let vt=ce.getPrimaries(ce.workingColorSpace),it=E.colorSpace===Wi?null:ce.getPrimaries(E.colorSpace),st=E.colorSpace===Wi||vt===it?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);let _t=E.isCompressedTexture||E.image[0].isCompressedTexture,Nt=E.image[0]&&E.image[0].isDataTexture,D=[];for(let Rt=0;Rt<6;Rt++)!_t&&!Nt?D[Rt]=v(E.image[Rt],!0,s.maxCubemapSize):D[Rt]=Nt?E.image[Rt].image:E.image[Rt],D[Rt]=Vt(E,D[Rt]);let nt=D[0],lt=r.convert(E.format,E.colorSpace),pt=r.convert(E.type),St=b(E.internalFormat,lt,pt,E.normalized,E.colorSpace),At=E.isVideoTexture!==!0,Kt=xt.__version===void 0||at===!0,ct=rt.dataReady,ie=S(E,nt);C(i.TEXTURE_CUBE_MAP,E);let Bt;if(E.isDepthTexture){if(St=_(E.format===Ti,E.type),Kt)if(At)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,St,nt.width,nt.height);else for(let Rt=0;Rt<6;Rt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,St,nt.width,nt.height,0,lt,pt,null)}else if(_t){At&&Kt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ie,St,nt.width,nt.height);for(let Rt=0;Rt<6;Rt++){Bt=D[Rt].mipmaps;for(let se=0;se<Bt.length;se++){let He=Bt[se];E.format!==fi?lt!==null?At?ct&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,se,0,0,He.width,He.height,lt,He.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,se,St,He.width,He.height,0,He.data):Zt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):At?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,se,0,0,He.width,He.height,lt,pt,He.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,se,St,He.width,He.height,0,lt,pt,He.data)}}}else{if(Bt=E.mipmaps,At&&Kt){Bt.length>0&&ie++;let Rt=Yt(D[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ie,St,Rt.width,Rt.height)}for(let Rt=0;Rt<6;Rt++)if(Nt){At?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,0,0,D[Rt].width,D[Rt].height,lt,pt,D[Rt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,St,D[Rt].width,D[Rt].height,0,lt,pt,D[Rt].data);for(let se=0;se<Bt.length;se++){let ei=Bt[se].image[Rt].image;At?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,se+1,0,0,ei.width,ei.height,lt,pt,ei.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,se+1,St,ei.width,ei.height,0,lt,pt,ei.data)}}else{At?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,0,0,lt,pt,D[Rt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,0,St,lt,pt,D[Rt]);for(let se=0;se<Bt.length;se++){let He=Bt[se];At?ct&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,se+1,0,0,lt,pt,He.image[Rt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Rt,se+1,St,lt,pt,He.image[Rt])}}}y(E)&&E.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),xt.__version=rt.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function J(P,E,q,at,rt,xt){let vt=r.convert(q.format,q.colorSpace),it=r.convert(q.type),st=b(q.internalFormat,vt,it,q.normalized,q.colorSpace),_t=n.get(E),Nt=n.get(q);if(Nt.__renderTarget=E,!_t.__hasExternalTextures){let D=Math.max(1,E.width>>xt),nt=Math.max(1,E.height>>xt);rt===i.TEXTURE_3D||rt===i.TEXTURE_2D_ARRAY?e.texImage3D(rt,xt,st,D,nt,E.depth,0,vt,it,null):e.texImage2D(rt,xt,st,D,nt,0,vt,it,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),gt(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,at,rt,Nt.__webglTexture,0,xe(E)):(rt===i.TEXTURE_2D||rt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&rt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,at,rt,Nt.__webglTexture,xt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ft(P,E,q){if(i.bindRenderbuffer(i.RENDERBUFFER,P),E.depthBuffer){let at=E.depthTexture,rt=at&&at.isDepthTexture?at.type:null,xt=_(E.stencilBuffer,rt),vt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;gt(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,xe(E),xt,E.width,E.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,xe(E),xt,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,xt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,vt,i.RENDERBUFFER,P)}else{let at=E.textures;for(let rt=0;rt<at.length;rt++){let xt=at[rt],vt=r.convert(xt.format,xt.colorSpace),it=r.convert(xt.type),st=b(xt.internalFormat,vt,it,xt.normalized,xt.colorSpace);gt(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,xe(E),st,E.width,E.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,xe(E),st,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,st,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Et(P,E,q){let at=E.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let rt=n.get(E.depthTexture);rt.__renderTarget=E;let xt=at?E.depthTexture.image[0]:E.depthTexture.image;(!rt.__webglTexture||xt.width!==E.width||xt.height!==E.height)&&(xt.width=E.width,xt.height=E.height,E.depthTexture.needsUpdate=!0),at?mt(E.depthTexture,0):ut(E.depthTexture,0);let vt=rt.__webglTexture,it=xe(E),st=at?i.TEXTURE_CUBE_MAP_POSITIVE_X+q:i.TEXTURE_2D,_t=E.depthTexture.format===Ti?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(E.depthTexture.format===yi)gt(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,_t,st,vt,0,it):i.framebufferTexture2D(i.FRAMEBUFFER,_t,st,vt,0);else if(E.depthTexture.format===Ti)gt(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,_t,st,vt,0,it):i.framebufferTexture2D(i.FRAMEBUFFER,_t,st,vt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function bt(P){let E=n.get(P),q=P.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==P.depthTexture){let at=P.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),at){let rt=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,at.removeEventListener("dispose",rt)};at.addEventListener("dispose",rt),E.__depthDisposeCallback=rt}E.__boundDepthTexture=at}if(P.depthTexture&&!E.__autoAllocateDepthBuffer)if(q)for(let at=0;at<6;at++)Et(E.__webglFramebuffer[at],P,at);else P.texture.mipmaps.length>0?Et(E.__webglFramebuffer[0],P,0):Et(E.__webglFramebuffer,P,0);else if(q){E.__webglDepthbuffer=[];for(let at=0;at<6;at++)if(e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[at]),E.__webglDepthbuffer[at]===void 0)E.__webglDepthbuffer[at]=i.createRenderbuffer(),ft(E.__webglDepthbuffer[at],P,!1);else{let rt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=E.__webglDepthbuffer[at];i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,rt,i.RENDERBUFFER,xt)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),ft(E.__webglDepthbuffer,P,!1);else{let rt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,rt,i.RENDERBUFFER,xt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ht(P,E,q){let at=n.get(P);E!==void 0&&J(at.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),q!==void 0&&bt(P)}function ee(P){let E=P.texture,q=n.get(P),at=n.get(E);P.addEventListener("dispose",U),I(P);let rt=P.textures,xt=P.isWebGLCubeRenderTarget===!0,vt=rt.length>1;if(vt||(at.__webglTexture===void 0&&(at.__webglTexture=i.createTexture()),at.__version=E.version,o.memory.textures++),xt){q.__webglFramebuffer=[];for(let it=0;it<6;it++)if(E.mipmaps.length>0){q.__webglFramebuffer[it]=[];for(let st=0;st<E.mipmaps.length;st++)q.__webglFramebuffer[it][st]=i.createFramebuffer()}else q.__webglFramebuffer[it]=i.createFramebuffer()}else{if(E.mipmaps.length>0){q.__webglFramebuffer=[];for(let it=0;it<E.mipmaps.length;it++)q.__webglFramebuffer[it]=i.createFramebuffer()}else q.__webglFramebuffer=i.createFramebuffer();if(vt)for(let it=0,st=rt.length;it<st;it++){let _t=n.get(rt[it]);_t.__webglTexture===void 0&&(_t.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&gt(P)===!1){q.__webglMultisampledFramebuffer=i.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let it=0;it<rt.length;it++){let st=rt[it];q.__webglColorRenderbuffer[it]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,q.__webglColorRenderbuffer[it]);let _t=r.convert(st.format,st.colorSpace),Nt=r.convert(st.type),D=b(st.internalFormat,_t,Nt,st.normalized,st.colorSpace,P.isXRRenderTarget===!0),nt=xe(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,D,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+it,i.RENDERBUFFER,q.__webglColorRenderbuffer[it])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(q.__webglDepthRenderbuffer=i.createRenderbuffer(),ft(q.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(xt){e.bindTexture(i.TEXTURE_CUBE_MAP,at.__webglTexture),C(i.TEXTURE_CUBE_MAP,E);for(let it=0;it<6;it++)if(E.mipmaps.length>0)for(let st=0;st<E.mipmaps.length;st++)J(q.__webglFramebuffer[it][st],P,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,st);else J(q.__webglFramebuffer[it],P,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,0);y(E)?M(i.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}else if(vt){for(let it=0,st=rt.length;it<st;it++){let _t=rt[it],Nt=n.get(_t),D=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(D=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(D,Nt.__webglTexture),C(D,_t),J(q.__webglFramebuffer,P,_t,i.COLOR_ATTACHMENT0+it,D,0),y(_t)&&M(D)}e.unbindTexture()}else{let it=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(it=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(it,at.__webglTexture),C(it,E),E.mipmaps.length>0)for(let st=0;st<E.mipmaps.length;st++)J(q.__webglFramebuffer[st],P,E,i.COLOR_ATTACHMENT0,it,st);else J(q.__webglFramebuffer,P,E,i.COLOR_ATTACHMENT0,it,0);y(E)?M(it):E.mipmaps.length>0&&i.texParameteri(it,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&bt(P)}function N(P){let E=P.textures;for(let q=0,at=E.length;q<at;q++){let rt=E[q];if(y(rt)&&rt.mipmapsAutoUpdate===!0){let xt=w(P),vt=n.get(rt).__webglTexture;e.bindTexture(xt,vt),M(xt),e.unbindTexture()}}}let Se=[];function de(P){if(P.samples>0){if(gt(P)===!1){let E=P.textures,q=P.width,at=P.height,rt=i.COLOR_BUFFER_BIT,xt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,vt=n.get(P),it=E.length>1;if(it)for(let _t=0;_t<E.length;_t++)e.bindFramebuffer(i.FRAMEBUFFER,vt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,vt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,vt.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,vt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,vt.__webglFramebuffer);for(let _t=0;_t<E.length;_t++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(rt|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(rt|=i.STENCIL_BUFFER_BIT)),it){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,vt.__webglColorRenderbuffer[_t]);let Nt=n.get(E[_t]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Nt,0)}i.blitFramebuffer(0,0,q,at,0,0,q,at,rt,i.NEAREST),l===!0&&(Se.length=0,Se.push(i.COLOR_ATTACHMENT0+_t),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&Se.push(xt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Se))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),it)for(let _t=0;_t<E.length;_t++){e.bindFramebuffer(i.FRAMEBUFFER,vt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,vt.__webglColorRenderbuffer[_t]);let Nt=n.get(E[_t]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,vt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,Nt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,vt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let E=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function xe(P){return Math.min(s.maxSamples,P.samples)}function gt(P){let E=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Oe(P){let E=o.render.frame;h.get(P)!==E&&(h.set(P,E),P.update())}function Vt(P,E){let q=P.colorSpace,at=P.format,rt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||q!==Wr&&q!==Wi&&(ce.getTransfer(q)===_e?(at!==fi||rt!==zn)&&Zt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Jt("WebGLTextures: Unsupported texture color space:",q)),E}function Yt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=qt,this.resetTextureUnits=et,this.getTextureUnits=ht,this.setTextureUnits=wt,this.setTexture2D=ut,this.setTexture2DArray=zt,this.setTexture3D=Dt,this.setTextureCube=mt,this.rebindTextures=Ht,this.setupRenderTarget=ee,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=de,this.setupDepthRenderbuffer=bt,this.setupFrameBufferTexture=J,this.useMultisampledRTT=gt,this.dispose=B}function ry(i,t){function e(n,s=Wi){let r,o=ce.getTransfer(s);if(n===zn)return i.UNSIGNED_BYTE;if(n===Il)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Pl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===du)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===pu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===uu)return i.BYTE;if(n===fu)return i.SHORT;if(n===_r)return i.UNSIGNED_SHORT;if(n===Cl)return i.INT;if(n===ui)return i.UNSIGNED_INT;if(n===On)return i.FLOAT;if(n===We)return i.HALF_FLOAT;if(n===mu)return i.ALPHA;if(n===gu)return i.RGB;if(n===fi)return i.RGBA;if(n===yi)return i.DEPTH_COMPONENT;if(n===Ti)return i.DEPTH_STENCIL;if(n===zl)return i.RED;if(n===Ll)return i.RED_INTEGER;if(n===ls)return i.RG;if(n===Dl)return i.RG_INTEGER;if(n===Nl)return i.RGBA_INTEGER;if(n===Ro||n===Co||n===Io||n===Po)if(o===_e)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ro)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Co)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Io)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Po)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ro)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Co)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Io)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Po)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===kl||n===Ul||n===Fl||n===Ol)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===kl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ul)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Fl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ol)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Bl||n===Hl||n===Gl||n===Vl||n===Wl||n===zo||n===Xl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Bl||n===Hl)return o===_e?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Gl)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Vl)return r.COMPRESSED_R11_EAC;if(n===Wl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===zo)return r.COMPRESSED_RG11_EAC;if(n===Xl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ql||n===Yl||n===Zl||n===$l||n===Kl||n===Jl||n===jl||n===Ql||n===tc||n===ec||n===nc||n===ic||n===sc||n===rc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ql)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Yl)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Zl)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===$l)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Kl)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Jl)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===jl)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ql)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===tc)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ec)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===nc)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ic)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===sc)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===rc)return o===_e?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===oc||n===ac||n===lc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===oc)return o===_e?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ac)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===lc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===cc||n===hc||n===Lo||n===uc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===cc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===hc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Lo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===uc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ls?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var oy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ay=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ku=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new ro(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ie({vertexShader:oy,fragmentShader:ay,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new $t(new Hi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Uu=class extends Mi{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,p=null,g=typeof XRWebGLBinding<"u",m=new ku,x={},v=e.getContextAttributes(),y=null,M=null,w=[],b=[],_=new Ot,S=null,I=null,A=new sn;A.viewport=new Ae;let L=new sn;L.viewport=new Ae;let U=[A,L],k=new El,H=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(tt){let ut=w[tt];return ut===void 0&&(ut=new cr,w[tt]=ut),ut.getTargetRaySpace()},this.getControllerGrip=function(tt){let ut=w[tt];return ut===void 0&&(ut=new cr,w[tt]=ut),ut.getGripSpace()},this.getHand=function(tt){let ut=w[tt];return ut===void 0&&(ut=new cr,w[tt]=ut),ut.getHandSpace()};function K(tt){let ut=b.indexOf(tt.inputSource);if(ut===-1)return;let zt=w[ut];zt!==void 0&&(zt.update(tt.inputSource,tt.frame,c||o),zt.dispatchEvent({type:tt.type,data:tt.inputSource}))}function X(){s.removeEventListener("select",K),s.removeEventListener("selectstart",K),s.removeEventListener("selectend",K),s.removeEventListener("squeeze",K),s.removeEventListener("squeezestart",K),s.removeEventListener("squeezeend",K),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",Q);for(let tt=0;tt<w.length;tt++){let ut=b[tt];ut!==null&&(b[tt]=null,w[tt].disconnect(ut))}H=null,B=null,m.reset();for(let tt in x)delete x[tt];if(t.setRenderTarget(y),d=null,u=null,f=null,s=null,M=null,qt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(_.width,_.height,!1),I!==null){let tt=I.camera;tt.fov=I.fov,tt.zoom=I.zoom,tt.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(tt){r=tt,n.isPresenting===!0&&Zt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(tt){a=tt,n.isPresenting===!0&&Zt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(tt){c=tt},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&g&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(tt){if(s=tt,s!==null){if(y=t.getRenderTarget(),s.addEventListener("select",K),s.addEventListener("selectstart",K),s.addEventListener("selectend",K),s.addEventListener("squeeze",K),s.addEventListener("squeezestart",K),s.addEventListener("squeezeend",K),s.addEventListener("end",X),s.addEventListener("inputsourceschange",Q),v.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(_),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let zt=null,Dt=null,mt=null;v.depth&&(mt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,zt=v.stencil?Ti:yi,Dt=v.stencil?Ls:ui);let Tt={colorFormat:e.RGBA8,depthFormat:mt,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Tt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new Fe(u.textureWidth,u.textureHeight,{format:fi,type:zn,depthTexture:new Oi(u.textureWidth,u.textureHeight,Dt,void 0,void 0,void 0,void 0,void 0,void 0,zt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let zt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,zt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new Fe(d.framebufferWidth,d.framebufferHeight,{format:fi,type:zn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),qt.setContext(s),qt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q(tt){for(let ut=0;ut<tt.removed.length;ut++){let zt=tt.removed[ut],Dt=b.indexOf(zt);Dt>=0&&(b[Dt]=null,w[Dt].disconnect(zt))}for(let ut=0;ut<tt.added.length;ut++){let zt=tt.added[ut],Dt=b.indexOf(zt);if(Dt===-1){for(let Tt=0;Tt<w.length;Tt++)if(Tt>=b.length){b.push(zt),Dt=Tt;break}else if(b[Tt]===null){b[Tt]=zt,Dt=Tt;break}if(Dt===-1)break}let mt=w[Dt];mt&&mt.connect(zt)}}function Z(tt,ut){ut===null?tt.matrixWorld.copy(tt.matrix):tt.matrixWorld.multiplyMatrices(ut.matrixWorld,tt.matrix),tt.matrixWorldInverse.copy(tt.matrixWorld).invert()}this.updateCamera=function(tt){if(s===null)return;let ut=tt.near,zt=tt.far;m.texture!==null&&(m.depthNear>0&&(ut=m.depthNear),m.depthFar>0&&(zt=m.depthFar)),k.near=L.near=A.near=ut,k.far=L.far=A.far=zt,(H!==k.near||B!==k.far)&&(s.updateRenderState({depthNear:k.near,depthFar:k.far}),H=k.near,B=k.far),k.layers.mask=tt.layers.mask|6,A.layers.mask=k.layers.mask&-5,L.layers.mask=k.layers.mask&-3;let Dt=tt.parent,mt=k.cameras;Z(k,Dt);for(let Tt=0;Tt<mt.length;Tt++)Z(mt[Tt],Dt);k.projectionMatrix.copy(A.projectionMatrix),k.projectionMatrixInverse.copy(A.projectionMatrixInverse),I===null&&tt.isPerspectiveCamera&&(I={camera:tt,fov:tt.fov,zoom:tt.zoom}),et(tt,k,Dt)};function et(tt,ut,zt){zt===null?tt.matrix.copy(ut.matrixWorld):(tt.matrix.copy(zt.matrixWorld),tt.matrix.invert(),tt.matrix.multiply(ut.matrixWorld)),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.updateMatrixWorld(!0),tt.projectionMatrix.copy(ut.projectionMatrix),tt.projectionMatrixInverse.copy(ut.projectionMatrixInverse),tt.isPerspectiveCamera&&(tt.fov=Yr*2*Math.atan(1/tt.projectionMatrix.elements[5]),tt.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(tt){l=tt,u!==null&&(u.fixedFoveation=tt),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=tt)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(k)},this.getCameraTexture=function(tt){return x[tt]};let ht=null;function wt(tt,ut){if(h=ut.getViewerPose(c||o),p=ut,h!==null){let zt=h.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let Dt=!1;zt.length!==k.cameras.length&&(k.cameras.length=0,Dt=!0);for(let Gt=0;Gt<zt.length;Gt++){let C=zt[Gt],R=null;if(d!==null)R=d.getViewport(C);else{let G=f.getViewSubImage(u,C);R=G.viewport,Gt===0&&(t.setRenderTargetTextures(M,G.colorTexture,G.depthStencilTexture),t.setRenderTarget(M))}let z=U[Gt];z===void 0&&(z=new sn,z.layers.enable(Gt),z.viewport=new Ae,U[Gt]=z),z.matrix.fromArray(C.transform.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale),z.projectionMatrix.fromArray(C.projectionMatrix),z.projectionMatrixInverse.copy(z.projectionMatrix).invert(),z.viewport.set(R.x,R.y,R.width,R.height),Gt===0&&(k.matrix.copy(z.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),Dt===!0&&k.cameras.push(z)}let mt=s.enabledFeatures;if(mt&&mt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&g){f=n.getBinding();let Gt=f.getDepthInformation(zt[0]);Gt&&Gt.isValid&&Gt.texture&&m.init(Gt,s.renderState)}if(mt&&mt.includes("camera-access")&&g){t.state.unbindTexture(),f=n.getBinding();for(let Gt=0;Gt<zt.length;Gt++){let C=zt[Gt].camera;if(C){let R=x[C];R||(R=new ro,x[C]=R);let z=f.getCameraImage(C);R.sourceTexture=z}}}}for(let zt=0;zt<w.length;zt++){let Dt=b[zt],mt=w[zt];Dt!==null&&mt!==void 0&&mt.update(Dt,ut,c||o)}ht&&ht(tt,ut),ut.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ut}),p=null}let qt=new Hp;qt.setAnimationLoop(wt),this.setAnimationLoop=function(tt){ht=tt},this.dispose=function(){}}},ly=new Qt,Jp=new te;Jp.set(-1,0,0,0,1,0,0,0,1);function cy(i,t){function e(m,x){m.matrixAutoUpdate===!0&&m.updateMatrix(),x.value.copy(m.matrix)}function n(m,x){x.color.getRGB(m.fogColor.value,Su(i)),x.isFog?(m.fogNear.value=x.near,m.fogFar.value=x.far):x.isFogExp2&&(m.fogDensity.value=x.density)}function s(m,x,v,y,M){x.isNodeMaterial?x.uniformsNeedUpdate=!1:x.isMeshBasicMaterial?r(m,x):x.isMeshLambertMaterial?(r(m,x),x.envMap&&(m.envMapIntensity.value=x.envMapIntensity)):x.isMeshToonMaterial?(r(m,x),f(m,x)):x.isMeshPhongMaterial?(r(m,x),h(m,x),x.envMap&&(m.envMapIntensity.value=x.envMapIntensity)):x.isMeshStandardMaterial?(r(m,x),u(m,x),x.isMeshPhysicalMaterial&&d(m,x,M)):x.isMeshMatcapMaterial?(r(m,x),p(m,x)):x.isMeshDepthMaterial?r(m,x):x.isMeshDistanceMaterial?(r(m,x),g(m,x)):x.isMeshNormalMaterial?r(m,x):x.isLineBasicMaterial?(o(m,x),x.isLineDashedMaterial&&a(m,x)):x.isPointsMaterial?l(m,x,v,y):x.isSpriteMaterial?c(m,x):x.isShadowMaterial?(m.color.value.copy(x.color),m.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function r(m,x){m.opacity.value=x.opacity,x.color&&m.diffuse.value.copy(x.color),x.emissive&&m.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(m.map.value=x.map,e(x.map,m.mapTransform)),x.alphaMap&&(m.alphaMap.value=x.alphaMap,e(x.alphaMap,m.alphaMapTransform)),x.bumpMap&&(m.bumpMap.value=x.bumpMap,e(x.bumpMap,m.bumpMapTransform),m.bumpScale.value=x.bumpScale,x.side===dn&&(m.bumpScale.value*=-1)),x.normalMap&&(m.normalMap.value=x.normalMap,e(x.normalMap,m.normalMapTransform),m.normalScale.value.copy(x.normalScale),x.side===dn&&m.normalScale.value.negate()),x.displacementMap&&(m.displacementMap.value=x.displacementMap,e(x.displacementMap,m.displacementMapTransform),m.displacementScale.value=x.displacementScale,m.displacementBias.value=x.displacementBias),x.emissiveMap&&(m.emissiveMap.value=x.emissiveMap,e(x.emissiveMap,m.emissiveMapTransform)),x.specularMap&&(m.specularMap.value=x.specularMap,e(x.specularMap,m.specularMapTransform)),x.alphaTest>0&&(m.alphaTest.value=x.alphaTest);let v=t.get(x),y=v.envMap,M=v.envMapRotation;y&&(m.envMap.value=y,m.envMapRotation.value.setFromMatrix4(ly.makeRotationFromEuler(M)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Jp),m.reflectivity.value=x.reflectivity,m.ior.value=x.ior,m.refractionRatio.value=x.refractionRatio),x.lightMap&&(m.lightMap.value=x.lightMap,m.lightMapIntensity.value=x.lightMapIntensity,e(x.lightMap,m.lightMapTransform)),x.aoMap&&(m.aoMap.value=x.aoMap,m.aoMapIntensity.value=x.aoMapIntensity,e(x.aoMap,m.aoMapTransform))}function o(m,x){m.diffuse.value.copy(x.color),m.opacity.value=x.opacity,x.map&&(m.map.value=x.map,e(x.map,m.mapTransform))}function a(m,x){m.dashSize.value=x.dashSize,m.totalSize.value=x.dashSize+x.gapSize,m.scale.value=x.scale}function l(m,x,v,y){m.diffuse.value.copy(x.color),m.opacity.value=x.opacity,m.size.value=x.size*v,m.scale.value=y*.5,x.map&&(m.map.value=x.map,e(x.map,m.uvTransform)),x.alphaMap&&(m.alphaMap.value=x.alphaMap,e(x.alphaMap,m.alphaMapTransform)),x.alphaTest>0&&(m.alphaTest.value=x.alphaTest)}function c(m,x){m.diffuse.value.copy(x.color),m.opacity.value=x.opacity,m.rotation.value=x.rotation,x.map&&(m.map.value=x.map,e(x.map,m.mapTransform)),x.alphaMap&&(m.alphaMap.value=x.alphaMap,e(x.alphaMap,m.alphaMapTransform)),x.alphaTest>0&&(m.alphaTest.value=x.alphaTest)}function h(m,x){m.specular.value.copy(x.specular),m.shininess.value=Math.max(x.shininess,1e-4)}function f(m,x){x.gradientMap&&(m.gradientMap.value=x.gradientMap)}function u(m,x){m.metalness.value=x.metalness,x.metalnessMap&&(m.metalnessMap.value=x.metalnessMap,e(x.metalnessMap,m.metalnessMapTransform)),m.roughness.value=x.roughness,x.roughnessMap&&(m.roughnessMap.value=x.roughnessMap,e(x.roughnessMap,m.roughnessMapTransform)),x.envMap&&(m.envMapIntensity.value=x.envMapIntensity)}function d(m,x,v){m.ior.value=x.ior,x.diffuseRoughness>0&&(m.diffuseRoughness.value=x.diffuseRoughness,x.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=x.diffuseRoughnessMap,e(x.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),x.sheen>0&&(m.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),m.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(m.sheenColorMap.value=x.sheenColorMap,e(x.sheenColorMap,m.sheenColorMapTransform)),x.sheenRoughnessMap&&(m.sheenRoughnessMap.value=x.sheenRoughnessMap,e(x.sheenRoughnessMap,m.sheenRoughnessMapTransform))),x.clearcoat>0&&(m.clearcoat.value=x.clearcoat,m.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(m.clearcoatMap.value=x.clearcoatMap,e(x.clearcoatMap,m.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,e(x.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(m.clearcoatNormalMap.value=x.clearcoatNormalMap,e(x.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===dn&&m.clearcoatNormalScale.value.negate())),x.dispersion>0&&(m.dispersion.value=x.dispersion),x.retroreflectivity>0&&(m.retroreflectivity.value=x.retroreflectivity),x.iridescence>0&&(m.iridescence.value=x.iridescence,m.iridescenceIOR.value=x.iridescenceIOR,m.iridescenceThicknessMinimum.value=x.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=x.iridescenceThicknessMaximum,x.iridescenceMap&&(m.iridescenceMap.value=x.iridescenceMap,e(x.iridescenceMap,m.iridescenceMapTransform)),x.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=x.iridescenceThicknessMap,e(x.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),x.transmission>0&&(m.transmission.value=x.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),x.transmissionMap&&(m.transmissionMap.value=x.transmissionMap,e(x.transmissionMap,m.transmissionMapTransform)),m.thickness.value=x.thickness,x.thicknessMap&&(m.thicknessMap.value=x.thicknessMap,e(x.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=x.attenuationDistance,m.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(m.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(m.anisotropyMap.value=x.anisotropyMap,e(x.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=x.specularIntensity,m.specularColor.value.copy(x.specularColor),x.specularColorMap&&(m.specularColorMap.value=x.specularColorMap,e(x.specularColorMap,m.specularColorMapTransform)),x.specularIntensityMap&&(m.specularIntensityMap.value=x.specularIntensityMap,e(x.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,x){x.matcap&&(m.matcap.value=x.matcap)}function g(m,x){let v=t.get(x).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function hy(i,t,e,n){let s={},r={};function o(v,y){let M=y.program;n.uniformBlockBinding(v,M,s[v.id])}function a(v,y){let M=s[v.id];M===void 0&&(p(v),M=l(v),s[v.id]=M,v.addEventListener("dispose",m));let w=y.program;n.updateUBOMapping(v,w);let b=t.render.frame;r[v.id]!==b&&(c(v),r[v.id]=b)}function l(v){let y=i.createBuffer(),M=v.__size,w=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,M,w),i.bindBuffer(i.UNIFORM_BUFFER,null),y}function c(v){let y=s[v.id],M=v.uniforms,w=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let b=0,_=M.length;b<_;b++){let S=M[b];if(Array.isArray(S))for(let I=0,A=S.length;I<A;I++)h(S[I],b,I,w);else h(S,b,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,y,M,w){if(u(v,y,M,w)===!0){let b=v.__offset,_=v.value;if(Array.isArray(_)){let S=0;for(let I=0;I<_.length;I++){let A=_[I],L=g(A,!0);f(A,v.__data,S),S+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else f(_,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,v.__data)}}function f(v,y,M){typeof v=="number"||typeof v=="boolean"?y[M]=v:v.isMatrix3?(y[M]=v.elements[0],y[M+1]=v.elements[1],y[M+2]=v.elements[2],y[M+3]=0,y[M+4]=v.elements[3],y[M+5]=v.elements[4],y[M+6]=v.elements[5],y[M+7]=0,y[M+8]=v.elements[6],y[M+9]=v.elements[7],y[M+10]=v.elements[8],y[M+11]=0):ArrayBuffer.isView(v)?y.set(v.subarray(0,y.length-M),M):v.toArray(y,M)}function u(v,y,M,w){let b=v.value,_=y+"_"+M;if(Array.isArray(b)){w[_]===void 0&&(w[_]=[]);let S=w[_],I=!1;for(let A=0;A<b.length;A++)d(b[A],S,A)===!0&&(I=!0);return I}return d(b,w,_)}function d(v,y,M){if(y[M]===void 0)return typeof v=="number"||typeof v=="boolean"?y[M]=v:ArrayBuffer.isView(v)?y[M]=v.slice():y[M]=v.clone(),!0;{let w=y[M];if(typeof v=="number"||typeof v=="boolean"){if(w!==v)return y[M]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(w.equals(v)===!1)return w.copy(v),!0}}return!1}function p(v){let y=v.uniforms,M=0,w=16;for(let _=0,S=y.length;_<S;_++){let I=Array.isArray(y[_])?y[_]:[y[_]];for(let A=0,L=I.length;A<L;A++){let U=I[A],k=Array.isArray(U.value)?U.value:[U.value],H=Array.isArray(y[_])||Array.isArray(U.value),B=M;for(let X=0,Q=k.length;X<Q;X++){let Z=k[X],et=g(Z,H),ht=M%w,wt=ht%et.boundary,qt=ht+wt;M+=wt,qt!==0&&w-qt<et.storage&&(M+=w-qt),X===0&&(B=M),M+=et.storage}let K=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new K((M-B)/Float32Array.BYTES_PER_ELEMENT),U.__offset=B}}let b=M%w;return b>0&&(M+=w-b),v.__size=M,v.__cache={},this}function g(v,y){let M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=16,M.storage=48):v.isMatrix4?(M.boundary=16,M.storage=64):v.isTexture?Zt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(M.boundary=16,M.storage=v.byteLength):Zt("WebGLRenderer: Unsupported uniform value type.",v),y===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(v){let y=v.target;y.removeEventListener("dispose",m),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function x(){for(let v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:x}}var uy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ai=null;function fy(){return Ai===null&&(Ai=new to(uy,16,16,ls,We),Ai.name="DFG_LUT",Ai.minFilter=Rn,Ai.magFilter=Rn,Ai.wrapS=_i,Ai.wrapT=_i,Ai.generateMipmaps=!1,Ai.needsUpdate=!0),Ai}var _c=class{constructor(t={}){let{canvas:e=dp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=zn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let g=d,m=new Set([Nl,Dl,Ll]),x=new Set([zn,ui,_r,Ls,Il,Pl]),v=new Uint32Array(4),y=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,b=null,_=[],S=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ei,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,L=!1,U=null,k=null,H=null,B=null;this._outputColorSpace=cn;let K=0,X=0,Q=null,Z=-1,et=null,ht=new Ae,wt=new Ae,qt=null,tt=new Lt(0),ut=0,zt=e.width,Dt=e.height,mt=1,Tt=null,be=null,Gt=new Ae(0,0,zt,Dt),C=new Ae(0,0,zt,Dt),R=!1,z=new es,G=new ol,V=!1,W=!1,J=new Qt,ft=new F,Et=new Ae,bt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ht=!1;function ee(){return Q===null?mt:1}let N=n;function Se(T,O){return e.getContext(T,O)}let de,xe,gt,Oe,Vt,Yt,P,E,q,at,rt,xt,vt,it,st,_t,Nt,D,nt,lt,pt,St,At;try{let T={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ie,!1),e.addEventListener("webglcontextrestored",Bt,!1),e.addEventListener("webglcontextcreationerror",Rt,!1),N===null){let O="webgl2";if(N=Se(O,T),N===null)throw Se(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Kt()}catch(T){throw e.removeEventListener("webglcontextlost",ie,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",Rt,!1),Jt("WebGLRenderer: "+T.message),T}function Kt(){de=new S_(N),de.init(),pt=new ry(N,de),xe=new f_(N,de,t,pt),gt=new iy(N,de),xe.reversedDepthBuffer&&u&&gt.buffers.depth.setReversed(!0),k=N.createFramebuffer(),H=N.createFramebuffer(),B=N.createFramebuffer(),Oe=new T_(N),Vt=new Vv,Yt=new sy(N,de,gt,Vt,xe,pt,Oe),P=new b_(A),E=new Eg(N),St=new h_(N,E),q=new w_(N,E,Oe,St),at=new R_(N,q,E,St,Oe),D=new A_(N,xe,Yt),st=new d_(Vt),rt=new Gv(A,P,de,xe,St,st),xt=new cy(A,Vt),vt=new Xv,it=new Jv(de),Nt=new c_(A,P,gt,at,p,l),_t=new ny(A,at,xe),At=new hy(N,Oe,xe,gt),nt=new u_(N,de,Oe),lt=new E_(N,de,Oe),Oe.programs=rt.programs,A.capabilities=xe,A.extensions=de,A.properties=Vt,A.renderLists=vt,A.shadowMap=_t,A.state=gt,A.info=Oe}g!==zn&&(I=new I_(g,e.width,e.height,a,s,r));let ct=new Uu(A,N);this.xr=ct,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let T=de.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=de.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return mt},this.setPixelRatio=function(T){T===void 0||T===mt||(mt=T,this.setSize(zt,Dt,!1))},this.getSize=function(T){return T.set(zt,Dt)},this.setSize=function(T,O,j=!0){if(ct.isPresenting){Zt("WebGLRenderer: Can't change size while VR device is presenting.");return}zt=T,Dt=O,e.width=Math.floor(T*mt),e.height=Math.floor(O*mt),j===!0&&(e.style.width=T+"px",e.style.height=O+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(zt*mt,Dt*mt).floor()},this.setDrawingBufferSize=function(T,O,j){zt=T,Dt=O,mt=j,e.width=Math.floor(T*j),e.height=Math.floor(O*j),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,T,O)},this.setEffects=function(T){if(g===zn){Jt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let O=0;O<T.length;O++)if(T[O].isOutputPass===!0){Zt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(ht)},this.getViewport=function(T){return T.copy(Gt)},this.setViewport=function(T,O,j,Y){T.isVector4?Gt.set(T.x,T.y,T.z,T.w):Gt.set(T,O,j,Y),gt.viewport(ht.copy(Gt).multiplyScalar(ee()).round())},this.getScissor=function(T){return T.copy(C)},this.setScissor=function(T,O,j,Y){T.isVector4?C.set(T.x,T.y,T.z,T.w):C.set(T,O,j,Y),gt.scissor(wt.copy(C).multiplyScalar(ee()).round())},this.getScissorTest=function(){return R},this.setScissorTest=function(T){gt.setScissorTest(R=T)},this.setOpaqueSort=function(T){Tt=T},this.setTransparentSort=function(T){be=T},this.getClearColor=function(T){return T.copy(Nt.getClearColor())},this.setClearColor=function(){Nt.setClearColor(...arguments)},this.getClearAlpha=function(){return Nt.getClearAlpha()},this.setClearAlpha=function(){Nt.setClearAlpha(...arguments)},this.clear=function(T=!0,O=!0,j=!0){let Y=0;if(T){let $=!1;if(Q!==null){let yt=Q.texture.format;$=m.has(yt)}if($){let yt=Q.texture.type,kt=x.has(yt),Mt=Nt.getClearColor(),Pt=Nt.getClearAlpha(),Wt=Mt.r,jt=Mt.g,he=Mt.b;kt?(v[0]=Wt,v[1]=jt,v[2]=he,v[3]=Pt,N.clearBufferuiv(N.COLOR,0,v)):(y[0]=Wt,y[1]=jt,y[2]=he,y[3]=Pt,N.clearBufferiv(N.COLOR,0,y))}else Y|=N.COLOR_BUFFER_BIT}O&&(Y|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),j&&(Y|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y!==0&&N.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),U=T},this.dispose=function(){e.removeEventListener("webglcontextlost",ie,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",Rt,!1),I!==null&&I.dispose(),Nt.dispose(),vt.dispose(),it.dispose(),Yt.dispose(),Vt.dispose(),P.dispose(),at.dispose(),q.dispose(),St.dispose(),At.dispose(),rt.dispose(),ct.dispose(),ct.removeEventListener("sessionstart",mf),ct.removeEventListener("sessionend",gf),ds.stop()};function ie(T){T.preventDefault(),Mu("WebGLRenderer: Context Lost."),L=!0}function Bt(){Mu("WebGLRenderer: Context Restored."),L=!1;let T=Oe.autoReset,O=_t.enabled,j=_t.autoUpdate,Y=_t.needsUpdate,$=_t.type;Kt(),Oe.autoReset=T,_t.enabled=O,_t.autoUpdate=j,_t.needsUpdate=Y,_t.type=$}function Rt(T){Jt("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function se(T){let O=T.target;O.removeEventListener("dispose",se),He(O)}function He(T){ei(T),Vt.remove(T)}function ei(T){let O=Vt.get(T).programs;O!==void 0&&(O.forEach(function(j){rt.releaseProgram(j)}),(T.isShaderMaterial||T.isNodeMaterial)&&rt.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,j,Y,$,yt){O===null&&(O=bt);let kt=$.isMesh&&$.matrixWorld.determinantAffine()<0,Mt=lm(T,O,j,Y,$);gt.setMaterial(Y,kt);let Pt=j.index,Wt=1;if(Y.wireframe===!0){if(Pt=q.getWireframeAttribute(j),Pt===void 0)return;Wt=2}let jt=j.drawRange,he=j.attributes.position,Ft=jt.start*Wt,le=(jt.start+jt.count)*Wt;yt!==null&&(Ft=Math.max(Ft,yt.start*Wt),le=Math.min(le,(yt.start+yt.count)*Wt)),Pt!==null?(Ft=Math.max(Ft,0),le=Math.min(le,Pt.count)):he!=null&&(Ft=Math.max(Ft,0),le=Math.min(le,he.count));let Ne=le-Ft;if(Ne<0||Ne===1/0)return;St.setup($,Y,Mt,j,Pt);let Te,we=nt;if(Pt!==null&&(Te=E.get(Pt),we=lt,we.setIndex(Te)),$.isMesh)Y.wireframe===!0?(gt.setLineWidth(Y.wireframeLinewidth*ee()),we.setMode(N.LINES)):we.setMode(N.TRIANGLES);else if($.isLine){let mn=Y.linewidth;mn===void 0&&(mn=1),gt.setLineWidth(mn*ee()),$.isLineSegments?we.setMode(N.LINES):$.isLineLoop?we.setMode(N.LINE_LOOP):we.setMode(N.LINE_STRIP)}else $.isPoints?we.setMode(N.POINTS):$.isSprite&&we.setMode(N.TRIANGLES);if($.isBatchedMesh)if(de.get("WEBGL_multi_draw"))we.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let mn=$._multiDrawStarts,Ut=$._multiDrawCounts,En=$._multiDrawCount,ye=Pt?E.get(Pt).bytesPerElement:1,ps=Vt.get(Y).currentProgram.getUniforms();for(let gn=0;gn<En;gn++)ps.setValue(N,"_gl_DrawID",gn),we.render(mn[gn]/ye,Ut[gn])}else if($.isInstancedMesh)we.renderInstances(Ft,Ne,$.count);else if(j.isInstancedBufferGeometry){let mn=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Ut=Math.min(j.instanceCount,mn);we.renderInstances(Ft,Ne,Ut)}else we.render(Ft,Ne)};function pf(T,O,j,Y){U!==null&&T.isNodeMaterial&&U.setObject(Y,T),V===!0&&st.setState(T,j,!1),T.transparent===!0&&T.side===pn&&T.forceSinglePass===!1?(T.side=dn,T.needsUpdate=!0,Pr(T,O,Y),T.side=rs,T.needsUpdate=!0,Pr(T,O,Y),T.side=pn):Pr(T,O,Y)}this.compile=function(T,O,j=null){j===null&&(j=T),U!==null&&U.renderStart(T,O,j),b=it.get(j),b.init(O),S.push(b),j.traverseVisible(function($){$.isLight&&$.layers.test(O.layers)&&(b.pushLight($),$.castShadow&&b.pushShadow($))}),T!==j&&T.traverseVisible(function($){$.isLight&&$.layers.test(O.layers)&&(b.pushLight($),$.castShadow&&b.pushShadow($))}),b.setupLights(),U!==null&&U.updateLights(b.state.lightsArray),W=this.localClippingEnabled,V=st.init(this.clippingPlanes,W),V===!0&&st.setGlobalState(this.clippingPlanes,O),U!==null&&_t.render(b.state.shadowsArray,j,O);let Y=new Set;return T.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let yt=$.material;if(yt)if(Array.isArray(yt))for(let kt=0;kt<yt.length;kt++){let Mt=yt[kt];pf(Mt,j,O,$),Y.add(Mt)}else pf(yt,j,O,$),Y.add(yt)}),b=S.pop(),U!==null&&U.renderEnd(),Y},this.compileAsync=function(T,O,j=null){let Y=this.compile(T,O,j);return new Promise($=>{function yt(){if(Y.forEach(function(kt){let Pt=Vt.get(kt).currentProgram;(Pt===void 0||Pt.isReady())&&Y.delete(kt)}),Y.size===0){$(T);return}setTimeout(yt,10)}de.get("KHR_parallel_shader_compile")!==null?yt():setTimeout(yt,10)})};let fh=null;function om(T){fh&&fh(T)}function mf(){ds.stop()}function gf(){ds.start()}let ds=new Hp;ds.setAnimationLoop(om),typeof self<"u"&&ds.setContext(self),this.setAnimationLoop=function(T){fh=T,ct.setAnimationLoop(T),T===null?ds.stop():ds.start()},ct.addEventListener("sessionstart",mf),ct.addEventListener("sessionend",gf),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){Jt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;U!==null&&U.renderStart(T,O);let j=ct.enabled===!0&&ct.isPresenting===!0,Y=I!==null&&(Q===null||j)&&I.begin(A,Q);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),ct.enabled===!0&&ct.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ct.cameraAutoUpdate===!0&&ct.updateCamera(O),O=ct.getCamera()),T.isScene===!0&&T.onBeforeRender(A,T,O,Q),b=it.get(T,S.length),b.init(O),b.state.textureUnits=Yt.getTextureUnits(),S.push(b),J.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?G.setFromArrayCamera(O):z.setFromProjectionMatrix(J,Kn,O.reversedDepth),W=this.localClippingEnabled,V=st.init(this.clippingPlanes,W),w=vt.get(T,_.length),w.init(),_.push(w),this.info.render.frame++,ct.enabled===!0&&ct.isPresenting===!0){let kt=A.xr.getDepthSensingMesh();kt!==null&&dh(kt,O,-1/0,A.sortObjects)}dh(T,O,0,A.sortObjects),w.finish(),U!==null&&U.updateLights(b.state.lightsArray),A.sortObjects===!0&&w.sort(Tt,be),Ht=ct.enabled===!1||ct.isPresenting===!1||ct.hasDepthSensing()===!1,Ht&&Nt.addToRenderList(w,T),this.info.autoReset===!0&&this.info.reset(),V===!0&&st.beginShadows();let $=b.state.shadowsArray;if(_t.render($,T,O),V===!0&&st.endShadows(),(Y&&I.hasRenderPass())===!1){let kt=w.opaque,Mt=w.transmissive;if(b.setupLights(),O.isArrayCamera){let Pt=O.cameras;if(Mt.length>0)for(let Wt=0,jt=Pt.length;Wt<jt;Wt++){let he=Pt[Wt];_f(kt,Mt,T,he)}Ht&&Nt.render(T);for(let Wt=0,jt=Pt.length;Wt<jt;Wt++){let he=Pt[Wt];xf(w,T,he,he.viewport)}}else Mt.length>0&&_f(kt,Mt,T,O),Ht&&Nt.render(T),xf(w,T,O)}Q!==null&&X===0&&(Yt.updateMultisampleRenderTarget(Q),Yt.updateRenderTargetMipmap(Q)),Y&&I.end(A),T.isScene===!0&&T.onAfterRender(A,T,O),St.resetDefaultState(),Z=-1,et=null,S.pop(),S.length>0?(b=S[S.length-1],Yt.setTextureUnits(b.state.textureUnits),V===!0&&st.setGlobalState(A.clippingPlanes,b.state.camera)):b=null,_.pop(),_.length>0?w=_[_.length-1]:w=null,U!==null&&U.renderEnd()};function dh(T,O,j,Y){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)j=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)b.pushLight(T),T.castShadow&&b.pushShadow(T);else if(T.isSprite){let kt=O.isArrayCamera?G:z;if(!T.frustumCulled||T.intersectsFrustum(kt)){Y&&Et.setFromMatrixPosition(T.matrixWorld).applyMatrix4(J);let Mt=at.update(T),Pt=T.material;Pt.visible&&w.push(T,Mt,Pt,j,Et.z,null,O)}}else if(T.isMesh||T.isLine||T.isPoints){let kt=O.isArrayCamera?G:z;if(!T.frustumCulled||T.intersectsFrustum(kt)){let Mt=at.update(T),Pt=T.material;if(Y&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Et.copy(T.boundingSphere.center)):(Mt.boundingSphere===null&&Mt.computeBoundingSphere(),Et.copy(Mt.boundingSphere.center)),Et.applyMatrix4(T.matrixWorld).applyMatrix4(J)),Array.isArray(Pt)){let Wt=Mt.groups;for(let jt=0,he=Wt.length;jt<he;jt++){let Ft=Wt[jt],le=Pt[Ft.materialIndex];le&&le.visible&&w.push(T,Mt,le,j,Et.z,Ft,O)}}else Pt.visible&&w.push(T,Mt,Pt,j,Et.z,null,O)}}}let yt=T.children;for(let kt=0,Mt=yt.length;kt<Mt;kt++)dh(yt[kt],O,j,Y)}function xf(T,O,j,Y){let{opaque:$,transmissive:yt,transparent:kt}=T;b.setupLightsView(j),V===!0&&st.setGlobalState(A.clippingPlanes,j),Y&&gt.viewport(ht.copy(Y)),$.length>0&&ia($,O,j),yt.length>0&&ia(yt,O,j),kt.length>0&&ia(kt,O,j),gt.buffers.depth.setTest(!0),gt.buffers.depth.setMask(!0),gt.buffers.color.setMask(!0),gt.setPolygonOffset(!1)}function _f(T,O,j,Y){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[Y.id]===void 0){let Ft=de.has("EXT_color_buffer_half_float")||de.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[Y.id]=new Fe(1,1,{generateMipmaps:!0,type:Ft?We:zn,minFilter:zs,samples:Math.max(4,xe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ce.workingColorSpace})}let yt=b.state.transmissionRenderTarget[Y.id],kt=Y.viewport||ht;yt.setSize(kt.z*A.transmissionResolutionScale,kt.w*A.transmissionResolutionScale);let Mt=A.getRenderTarget(),Pt=A.getActiveCubeFace(),Wt=A.getActiveMipmapLevel();A.setRenderTarget(yt),A.getClearColor(tt),ut=A.getClearAlpha(),ut<1&&A.setClearColor(16777215,.5),A.clear(),Ht&&Nt.render(j);let jt=A.toneMapping;A.toneMapping=Ei;let he=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),b.setupLightsView(Y),V===!0&&st.setGlobalState(A.clippingPlanes,Y),ia(T,j,Y),Yt.updateMultisampleRenderTarget(yt),Yt.updateRenderTargetMipmap(yt),de.has("WEBGL_multisampled_render_to_texture")===!1){let Ft=!1;for(let le=0,Ne=O.length;le<Ne;le++){let Te=O[le],{object:we,geometry:mn,material:Ut,group:En}=Te;if(Ut.side===pn&&we.layers.test(Y.layers)){let ye=Ut.side;Ut.side=dn,Ut.needsUpdate=!0,vf(we,j,Y,mn,Ut,En),Ut.side=ye,Ut.needsUpdate=!0,Ft=!0}}Ft===!0&&(Yt.updateMultisampleRenderTarget(yt),Yt.updateRenderTargetMipmap(yt))}A.setRenderTarget(Mt,Pt,Wt),A.setClearColor(tt,ut),he!==void 0&&(Y.viewport=he),A.toneMapping=jt}function ia(T,O,j){let Y=O.isScene===!0?O.overrideMaterial:null;for(let $=0,yt=T.length;$<yt;$++){let kt=T[$],{object:Mt,geometry:Pt,group:Wt}=kt,jt=kt.material;jt.allowOverride===!0&&Y!==null&&(jt=Y),Mt.layers.test(j.layers)&&vf(Mt,O,j,Pt,jt,Wt)}}function vf(T,O,j,Y,$,yt){U!==null&&$.isNodeMaterial&&U.setObject(T,$),T.onBeforeRender(A,O,j,Y,$,yt),T.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),$.onBeforeRender(A,O,j,Y,T,yt),$.transparent===!0&&$.side===pn&&$.forceSinglePass===!1?($.side=dn,$.needsUpdate=!0,A.renderBufferDirect(j,O,Y,$,T,yt),$.side=rs,$.needsUpdate=!0,A.renderBufferDirect(j,O,Y,$,T,yt),$.side=pn):A.renderBufferDirect(j,O,Y,$,T,yt),T.onAfterRender(A,O,j,Y,$,yt)}function yf(T){let O=0;for(let j of T)j.texture!==null&&O++;return O}function Pr(T,O,j){O.isScene!==!0&&(O=bt);let Y=Vt.get(T),$=b.state.lights,yt=b.state.shadowsArray,kt=$.state.version,Mt=rt.getParameters(T,$.state,yt,O,j,b.state.lightProbeGridArray),Pt=rt.getProgramCacheKey(Mt),Wt=Y.programs;Y.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?O.environment:null,Y.fog=O.fog;let jt=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;Y.envMap=P.get(T.envMap||Y.environment,jt),Y.envMapRotation=Y.environment!==null&&T.envMap===null?O.environmentRotation:T.envMapRotation,Wt===void 0&&(T.addEventListener("dispose",se),Wt=new Map,Y.programs=Wt,Y.programVariants=new Map);let he=Wt.get(Pt);if(he!==void 0){if(Y.currentProgram===he&&Y.lightsStateVersion===kt)return bf(T,Mt),he}else Mt.uniforms=rt.getUniforms(T),U!==null&&T.isNodeMaterial&&U.build(T,j,Mt),T.onBeforeCompile(Mt,A),he=rt.acquireProgram(Mt,Pt),Wt.set(Pt,he),Y.uniforms=Mt.uniforms;let Ft=Y.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ft.clippingPlanes=st.uniform),bf(T,Mt),Y.needsLights=hm(T),Y.lightsStateVersion=kt,Y.needsLights&&(Ft.ambientLightColor.value=$.state.ambient,Ft.sunLights.value=$.state.sun,Ft.sunLightShadows.value=$.state.sunShadow,Ft.directionalLights.value=$.state.directional,Ft.directionalLightShadows.value=$.state.directionalShadow,Ft.spotLights.value=$.state.spot,Ft.spotLightShadows.value=$.state.spotShadow,Ft.rectAreaLights.value=$.state.rectArea,Ft.ltc_1.value=$.state.rectAreaLTC1,Ft.ltc_2.value=$.state.rectAreaLTC2,Ft.pointLights.value=$.state.point,Ft.pointLightShadows.value=$.state.pointShadow,Ft.hemisphereLights.value=$.state.hemi,Ft.sunShadowMatrix.value=$.state.sunShadowMatrix,Ft.sunShadowCascade.value=$.state.sunShadowCascade,Ft.directionalShadowMatrix.value=$.state.directionalShadowMatrix,Ft.spotLightMatrix.value=$.state.spotLightMatrix,Ft.spotLightMap.value=$.state.spotLightMap,Ft.pointShadowMatrix.value=$.state.pointShadowMatrix),Y.numLightProbeGrids=yf(b.state.lightProbeGridArray),Y.currentProgram=he,Y.uniformsList=null,he}function am(T,O,j,Y,$){let yt=Vt.get(T),kt=yt.currentProgram.id+","+Y+","+$,Mt=yt.programVariants.get(kt);return Mt===void 0?(Mt=Pr(T,O,j),yt.programVariants.set(kt,Mt)):(yt.currentProgram=Mt,yt.uniformsList=null,yt.outputColorSpace=Y,yt.toneMapping=$),Mt}function Mf(T){if(T.uniformsList===null){let O=T.currentProgram.getUniforms();T.uniformsList=vr.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function bf(T,O){let j=Vt.get(T);j.outputColorSpace=O.outputColorSpace,j.batching=O.batching,j.batchingColor=O.batchingColor,j.instancing=O.instancing,j.instancingColor=O.instancingColor,j.instancingMorph=O.instancingMorph,j.skinning=O.skinning,j.morphTargets=O.morphTargets,j.morphNormals=O.morphNormals,j.morphColors=O.morphColors,j.morphTargetsCount=O.morphTargetsCount,j.numClippingPlanes=O.numClippingPlanes,j.numIntersection=O.numClipIntersection,j.vertexAlphas=O.vertexAlphas,j.vertexTangents=O.vertexTangents,j.toneMapping=O.toneMapping}function lm(T,O,j,Y,$){O.isScene!==!0&&(O=bt),Yt.resetTextureUnits();let yt=O.fog,kt=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial?O.environment:null,Mt=Q===null?A.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:ce.workingColorSpace,Pt=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial&&!Y.envMap||Y.isMeshPhongMaterial&&!Y.envMap,Wt=P.get(Y.envMap||kt,Pt),jt=Y.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,he=!!j.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Ft=!!j.morphAttributes.position,le=!!j.morphAttributes.normal,Ne=!!j.morphAttributes.color,Te=Ei;Y.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Te=A.toneMapping);let we=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,mn=we!==void 0?we.length:0,Ut=Vt.get(Y),En=b.state.lights;if(V===!0&&(W===!0||T!==et)){let Re=T===et&&Y.id===Z;st.setState(Y,T,Re)}let ye=!1,ps=!1;Y.version===Ut.__version?Ut.needsLights&&Ut.lightsStateVersion!==En.state.version||$.isBatchedMesh&&Ut.batching===!1||!$.isBatchedMesh&&Ut.batching===!0||$.isBatchedMesh&&Ut.batchingColor===!0&&$._colorsTexture===null||$.isBatchedMesh&&Ut.batchingColor===!1&&$._colorsTexture!==null||$.isInstancedMesh&&Ut.instancing===!1||!$.isInstancedMesh&&Ut.instancing===!0||$.isSkinnedMesh&&Ut.skinning===!1||!$.isSkinnedMesh&&Ut.skinning===!0||$.isInstancedMesh&&Ut.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Ut.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Ut.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Ut.instancingMorph===!1&&$.morphTexture!==null||Ut.envMap!==Wt||Y.fog===!0&&Ut.fog!==yt||Ut.numClippingPlanes!==void 0&&(Ut.numClippingPlanes!==st.numPlanes||Ut.numIntersection!==st.numIntersection)||Ut.vertexAlphas!==jt||Ut.vertexTangents!==he||Ut.morphTargets!==Ft||Ut.morphNormals!==le||Ut.morphColors!==Ne||Ut.morphTargetsCount!==mn||Ut.numLightProbeGrids!==yf(b.state.lightProbeGridArray)?ye=!0:(Ut.outputColorSpace!==Mt||Ut.toneMapping!==Te)&&(ps=!0):(ye=!0,Ut.__version=Y.version);let gn=Ut.currentProgram;(ye===!0||ps===!0)&&(gn=ps===!0?am(Y,O,$,Mt,Te):Pr(Y,O,$),U&&Y.isNodeMaterial&&U.onUpdateProgram(Y,gn,Ut));let sa=!1,qi=!1,ms=!1,ge=gn.getUniforms(),Qe=Ut.uniforms;if(gt.useProgram(gn.program)&&(sa=!0,qi=!0,ms=!0),Y.id!==Z&&(Z=Y.id,qi=!0),sa||et!==T){gt.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),ge.setValue(N,"projectionMatrix",T.projectionMatrix),ge.setValue(N,"viewMatrix",T.matrixWorldInverse);let Ye=ge.map.cameraPosition;Ye!==void 0&&Ye.setValue(N,ft.setFromMatrixPosition(T.matrixWorld)),xe.logarithmicDepthBuffer&&ge.setValue(N,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&ge.setValue(N,"isOrthographic",T.isOrthographicCamera===!0),et!==T&&(et=T,qi=!0,ms=!0)}if(Ut.needsLights&&(En.state.sunShadowMap.length>0&&ge.setValue(N,"sunShadowMap",En.state.sunShadowMap,Yt),En.state.directionalShadowMap.length>0&&ge.setValue(N,"directionalShadowMap",En.state.directionalShadowMap,Yt),En.state.spotShadowMap.length>0&&ge.setValue(N,"spotShadowMap",En.state.spotShadowMap,Yt),En.state.pointShadowMap.length>0&&ge.setValue(N,"pointShadowMap",En.state.pointShadowMap,Yt)),$.isSkinnedMesh){ge.setOptional(N,$,"bindMatrix"),ge.setOptional(N,$,"bindMatrixInverse");let Re=$.skeleton;Re&&(Re.boneTexture===null&&Re.computeBoneTexture(),ge.setValue(N,"boneTexture",Re.boneTexture,Yt))}$.isBatchedMesh&&(ge.setOptional(N,$,"batchingTexture"),ge.setValue(N,"batchingTexture",$._matricesTexture,Yt),ge.setOptional(N,$,"batchingIdTexture"),ge.setValue(N,"batchingIdTexture",$._indirectTexture,Yt),ge.setOptional(N,$,"batchingColorTexture"),$._colorsTexture!==null&&ge.setValue(N,"batchingColorTexture",$._colorsTexture,Yt));let ni=j.morphAttributes;if((ni.position!==void 0||ni.normal!==void 0||ni.color!==void 0)&&D.update($,j,gn),(qi||Ut.receiveShadow!==$.receiveShadow)&&(Ut.receiveShadow=$.receiveShadow,ge.setValue(N,"receiveShadow",$.receiveShadow)),(Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial)&&Y.envMap===null&&O.environment!==null&&(Qe.envMapIntensity.value=O.environmentIntensity),Qe.dfgLUT!==void 0&&(Qe.dfgLUT.value=fy()),qi){if(ge.setValue(N,"toneMappingExposure",A.toneMappingExposure),Ut.needsLights&&cm(Qe,ms),yt&&Y.fog===!0&&xt.refreshFogUniforms(Qe,yt),xt.refreshMaterialUniforms(Qe,Y,mt,Dt,b.state.transmissionRenderTarget[T.id]),Ut.needsLights&&Ut.numLightProbeGrids>0){let Re=M,Ye=0;for(let mi of b.state.lightProbeGridArray)mi.texture!==null&&(Re.textures[Ye]=mi.texture,Re.min[Ye]=mi.boundingBox.min,Re.max[Ye]=mi.boundingBox.max,Re.resolution[Ye]=mi.resolution,Re.intensity[Ye]=mi.intensity,Ye++);for(let mi in Re)Re[mi].length=Ye;Qe.probesSH.value=Re.textures,Qe.probesMin.value=Re.min,Qe.probesMax.value=Re.max,Qe.probesResolution.value=Re.resolution,Qe.probesIntensity.value=Re.intensity}vr.upload(N,Mf(Ut),Qe,Yt)}if(Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(vr.upload(N,Mf(Ut),Qe,Yt),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&ge.setValue(N,"center",$.center),ge.setValue(N,"modelViewMatrix",$.modelViewMatrix),ge.setValue(N,"normalMatrix",$.normalMatrix),ge.setValue(N,"modelMatrix",$.matrixWorld),Y.uniformsGroups!==void 0){let Re=Y.uniformsGroups;for(let Ye=0,mi=Re.length;Ye<mi;Ye++){let wf=Re[Ye];At.update(wf,gn),At.bind(wf,gn)}}return gn}function cm(T,O){T.ambientLightColor.needsUpdate=O,T.sunLights.needsUpdate=O,T.sunLightShadows.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function hm(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(T,O,j){let Y=Vt.get(T);Y.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),Vt.get(T.texture).__webglTexture=O,Vt.get(T.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:j,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,O){let j=Vt.get(T);j.__webglFramebuffer=O,j.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(T,O=0,j=0){Q=T,K=O,X=j;let Y=null,$=!1,yt=!1;if(T){let Mt=Vt.get(T);if(Mt.__useDefaultFramebuffer!==void 0){gt.bindFramebuffer(N.FRAMEBUFFER,Mt.__webglFramebuffer),ht.copy(T.viewport),wt.copy(T.scissor),qt=T.scissorTest,gt.viewport(ht),gt.scissor(wt),gt.setScissorTest(qt),Z=-1;return}else if(Mt.__webglFramebuffer===void 0)Yt.setupRenderTarget(T);else if(Mt.__hasExternalTextures)Yt.rebindTextures(T,Vt.get(T.texture).__webglTexture,Vt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let jt=T.depthTexture;if(Mt.__boundDepthTexture!==jt){if(jt!==null&&Vt.has(jt)&&(T.width!==jt.image.width||T.height!==jt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Yt.setupDepthRenderbuffer(T)}}let Pt=T.texture;(Pt.isData3DTexture||Pt.isDataArrayTexture||Pt.isCompressedArrayTexture)&&(yt=!0);let Wt=Vt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Wt[O])?Y=Wt[O][j]:Y=Wt[O],$=!0):T.samples>0&&Yt.useMultisampledRTT(T)===!1?Y=Vt.get(T).__webglMultisampledFramebuffer:Array.isArray(Wt)?Y=Wt[j]:Y=Wt,ht.copy(T.viewport),wt.copy(T.scissor),qt=T.scissorTest}else ht.copy(Gt).multiplyScalar(mt).round(),wt.copy(C).multiplyScalar(mt).round(),qt=R;if(j!==0&&(Y=k),gt.bindFramebuffer(N.FRAMEBUFFER,Y)&&gt.drawBuffers(T,Y),gt.viewport(ht),gt.scissor(wt),gt.setScissorTest(qt),$){let Mt=Vt.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+O,Mt.__webglTexture,j)}else if(yt){let Mt=O;for(let Pt=0;Pt<T.textures.length;Pt++){let Wt=Vt.get(T.textures[Pt]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+Pt,Wt.__webglTexture,j,Mt)}}else if(T!==null&&j!==0){let Mt=Vt.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Mt.__webglTexture,j)}Z=-1};function Sf(T){let O=Vt.get(T);return(O.__readFormat!==T.format||O.__readType!==T.type)&&(O.__readFormat=T.format,O.__readType=T.type,O.__formatReadable=xe.textureFormatReadable(T.format),O.__typeReadable=xe.textureTypeReadable(T.type)),O}this.readRenderTargetPixels=function(T,O,j,Y,$,yt,kt,Mt=0){if(!(T&&T.isWebGLRenderTarget)){Jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pt=Vt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&kt!==void 0&&(Pt=Pt[kt]),Array.isArray(Pt)&&(Pt=Pt[0]),Pt){let Wt=gt.getBoundFramebuffer(N.READ_FRAMEBUFFER);gt.bindFramebuffer(N.READ_FRAMEBUFFER,Pt);try{let jt=T.textures[Mt],he=jt.format,Ft=jt.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Mt);let le=Sf(jt);if(le.__formatReadable===!1){Jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(le.__typeReadable===!1){Jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-Y&&j>=0&&j<=T.height-$&&N.readPixels(O,j,Y,$,pt.convert(he),pt.convert(Ft),yt)}finally{gt.bindFramebuffer(N.READ_FRAMEBUFFER,Wt)}}},this.readRenderTargetPixelsAsync=async function(T,O,j,Y,$,yt,kt,Mt=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Pt=Vt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&kt!==void 0&&(Pt=Pt[kt]),Array.isArray(Pt)&&(Pt=Pt[0]),Pt)if(O>=0&&O<=T.width-Y&&j>=0&&j<=T.height-$){let Wt=gt.getBoundFramebuffer(N.READ_FRAMEBUFFER);gt.bindFramebuffer(N.READ_FRAMEBUFFER,Pt);let jt=T.textures[Mt],he=jt.format,Ft=jt.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+Mt);let le=Sf(jt);if(le.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(le.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ne=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Ne),N.bufferData(N.PIXEL_PACK_BUFFER,yt.byteLength,N.STREAM_READ),N.readPixels(O,j,Y,$,pt.convert(he),pt.convert(Ft),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),gt.bindFramebuffer(N.READ_FRAMEBUFFER,Wt);let Te=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await mp(N,Te,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,Ne),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,yt),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(Ne),N.deleteSync(Te),yt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,O=null,j=0){let Y=Math.pow(2,-j),$=Math.floor(T.image.width*Y),yt=Math.floor(T.image.height*Y),kt=O!==null?O.x:0,Mt=O!==null?O.y:0;Yt.setTexture2D(T,0),gt.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,j,0,0,kt,Mt,$,yt),gt.unbindTexture()},this.copyTextureToTexture=function(T,O,j=null,Y=null,$=0,yt=0){let kt,Mt,Pt,Wt,jt,he,Ft,le,Ne,Te=T.isCompressedTexture?T.mipmaps[yt]:T.image;if(j!==null)kt=j.max.x-j.min.x,Mt=j.max.y-j.min.y,Pt=j.isBox3?j.max.z-j.min.z:1,Wt=j.min.x,jt=j.min.y,he=j.isBox3?j.min.z:0;else{let ge=Math.pow(2,-$);kt=Math.floor(T.width*ge),Mt=Math.floor(T.height*ge),T.isDataArrayTexture?Pt=Te.depth:T.isData3DTexture?Pt=Math.floor(Te.depth*ge):Pt=1,Wt=0,jt=0,he=0}Y!==null?(Ft=Y.x,le=Y.y,Ne=Y.z):(Ft=0,le=0,Ne=0);let we=pt.convert(O.format),mn=pt.convert(O.type),Ut;O.isData3DTexture?(Yt.setTexture3D(O,0),Ut=N.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Yt.setTexture2DArray(O,0),Ut=N.TEXTURE_2D_ARRAY):(Yt.setTexture2D(O,0),Ut=N.TEXTURE_2D),gt.activeTexture(N.TEXTURE0),gt.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,O.flipY),gt.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),gt.pixelStorei(N.UNPACK_ALIGNMENT,O.unpackAlignment);let En=gt.getParameter(N.UNPACK_ROW_LENGTH),ye=gt.getParameter(N.UNPACK_IMAGE_HEIGHT),ps=gt.getParameter(N.UNPACK_SKIP_PIXELS),gn=gt.getParameter(N.UNPACK_SKIP_ROWS),sa=gt.getParameter(N.UNPACK_SKIP_IMAGES);gt.pixelStorei(N.UNPACK_ROW_LENGTH,Te.width),gt.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Te.height),gt.pixelStorei(N.UNPACK_SKIP_PIXELS,Wt),gt.pixelStorei(N.UNPACK_SKIP_ROWS,jt),gt.pixelStorei(N.UNPACK_SKIP_IMAGES,he);let qi=T.isDataArrayTexture||T.isData3DTexture,ms=O.isDataArrayTexture||O.isData3DTexture;if(T.isDepthTexture){let ge=Vt.get(T),Qe=Vt.get(O),ni=Vt.get(ge.__renderTarget),Re=Vt.get(Qe.__renderTarget);gt.bindFramebuffer(N.READ_FRAMEBUFFER,ni.__webglFramebuffer),gt.bindFramebuffer(N.DRAW_FRAMEBUFFER,Re.__webglFramebuffer);for(let Ye=0;Ye<Pt;Ye++)qi&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Vt.get(T).__webglTexture,$,he+Ye),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Vt.get(O).__webglTexture,yt,Ne+Ye)),N.blitFramebuffer(Wt,jt,Wt+kt,jt+Mt,Ft,le,Ft+kt,le+Mt,N.DEPTH_BUFFER_BIT,N.NEAREST);gt.bindFramebuffer(N.READ_FRAMEBUFFER,null),gt.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if($!==0||T.isRenderTargetTexture||Vt.has(T)){let ge=Vt.get(T),Qe=Vt.get(O);gt.bindFramebuffer(N.READ_FRAMEBUFFER,H),gt.bindFramebuffer(N.DRAW_FRAMEBUFFER,B);for(let ni=0;ni<Pt;ni++)qi?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,ge.__webglTexture,$,he+ni):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,ge.__webglTexture,$),ms?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Qe.__webglTexture,yt,Ne+ni):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,Qe.__webglTexture,yt),$!==0?N.blitFramebuffer(Wt,jt,Wt+kt,jt+Mt,Ft,le,Ft+kt,le+Mt,N.COLOR_BUFFER_BIT,N.NEAREST):ms?N.copyTexSubImage3D(Ut,yt,Ft,le,Ne+ni,Wt,jt,kt,Mt):N.copyTexSubImage2D(Ut,yt,Ft,le,Wt,jt,kt,Mt);gt.bindFramebuffer(N.READ_FRAMEBUFFER,null),gt.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else ms?T.isDataTexture||T.isData3DTexture?N.texSubImage3D(Ut,yt,Ft,le,Ne,kt,Mt,Pt,we,mn,Te.data):O.isCompressedArrayTexture?N.compressedTexSubImage3D(Ut,yt,Ft,le,Ne,Te.width,Te.height,Pt,we,Te.data):N.texSubImage3D(Ut,yt,Ft,le,Ne,kt,Mt,Pt,we,mn,Te):T.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,yt,Ft,le,kt,Mt,we,mn,Te.data):T.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,yt,Ft,le,Te.width,Te.height,we,Te.data):N.texSubImage2D(N.TEXTURE_2D,yt,Ft,le,kt,Mt,we,mn,Te);gt.pixelStorei(N.UNPACK_ROW_LENGTH,En),gt.pixelStorei(N.UNPACK_IMAGE_HEIGHT,ye),gt.pixelStorei(N.UNPACK_SKIP_PIXELS,ps),gt.pixelStorei(N.UNPACK_SKIP_ROWS,gn),gt.pixelStorei(N.UNPACK_SKIP_IMAGES,sa),yt===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&N.generateMipmap(Ut),gt.unbindTexture()},this.initRenderTarget=function(T){Vt.get(T).__webglFramebuffer===void 0&&Yt.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Yt.setTextureCube(T,0):T.isData3DTexture?Yt.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Yt.setTexture2DArray(T,0):Yt.setTexture2D(T,0),gt.unbindTexture()},this.resetState=function(){K=0,X=0,Q=null,gt.reset(),St.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ce._getDrawingBufferColorSpace(t),e.unpackColorSpace=ce._getUnpackColorSpace()}};var Sr={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Hn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},dy=new Rs(-1,1,1,-1,0,1),Fu=class extends Me{constructor(){super(),this.setAttribute("position",new Xt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Xt([0,2,0,0,2,0],2))}},py=new Fu,cs=class{constructor(t){this._mesh=new $t(py,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,dy)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var wr=class extends Hn{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof Ie?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Xi.clone(t.uniforms),this.material=new Ie({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new cs(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Fo=class extends Hn{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let s=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Mc=class extends Hn{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var bc=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new Ot);this._width=n.width,this._height=n.height,e=new Fe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:We}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new wr(Sr),this.copyPass.material.blending=Gi,this.timer=new _o}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Fo!==void 0&&(o instanceof Fo?n=!0:o instanceof Mc&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new Ot);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Sc=class extends Hn{constructor(t,e,n=null,s=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Lt}render(t,e,n){let s=t.autoClear;t.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),t.autoClear=s}};var jp={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Lt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Er=class i extends Hn{constructor(t,e=1,n,s){super(),this.strength=e,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new Ot(t.x,t.y):new Ot(256,256),this.clearColor=new Lt(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Fe(r,o,{type:We,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let f=new Fe(r,o,{type:We,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+h,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);let u=new Fe(r,o,{type:We,depthBuffer:!1});u.texture.name="UnrealBloomPass.v"+h,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),r=Math.round(r/2),o=Math.round(o/2)}let a=jp;this.highPassUniforms=Xi.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ie({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new Ot(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new F(1,1,1),new F(1,1,1),new F(1,1,1),new F(1,1,1),new F(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Xi.clone(Sr.uniforms),this.blendMaterial=new Ie({uniforms:this.copyUniforms,vertexShader:Sr.vertexShader,fragmentShader:Sr.fragmentShader,premultipliedAlpha:!0,blending:os,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Lt,this._oldClearAlpha=1,this._basic=new yn,this._fsQuad=new cs(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new Ot(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let o=0;o<t;o++)e.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let s=[],r=[];for(let o=1;o<t;o+=2){let a=e[o],l=o+1<t?e[o+1]:0,c=a+l;s.push((o*a+(o+1)*l)/c),r.push(c)}return new Ie({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new Ot(.5,.5)},direction:{value:new Ot(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new Ie({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Er.BlurDirectionX=new Ot(1,0);Er.BlurDirectionY=new Ot(0,1);var Oo={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var wc=class extends Hn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Xi.clone(Oo.uniforms),this.material=new dr({name:Oo.name,uniforms:this.uniforms,vertexShader:Oo.vertexShader,fragmentShader:Oo.fragmentShader}),this._fsQuad=new cs(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},ce.getTransfer(this._outputColorSpace)===_e&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===yo?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Mo?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===bo?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Ps?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===wo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Eo?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===So&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var ve={time:{value:0},night:{value:0},wet:{value:1},rain:{value:1},mirror:{value:null},mirrorMatrix:{value:new Qt},mirrorOn:{value:1},sky:{value:new Lt}},Ec=`
  float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;function Qp(){let i=new Be({vertexColors:!0,roughness:1,metalness:1});return i.onBeforeCompile=t=>{Object.assign(t.uniforms,{uNight:ve.night,uWet:ve.wet}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aFac; attribute vec4 aMisc; flat varying vec4 vFac; flat varying vec4 vMisc; varying vec2 vWall;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vFac = aFac; vMisc = aMisc; vWall = uv;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
flat varying vec4 vFac; flat varying vec4 vMisc; varying vec2 vWall; uniform float uNight; uniform float uWet;${Ec}
float gWin; vec3 gLit;`).replace("#include <color_fragment>",`#include <color_fragment>
        gWin = 0.; gLit = vec3(0.);
        if (vFac.x > 0.) {
          vec2 g = vWall / vFac.xy;
          vec2 id = floor(g), f = fract(g), w = max(fwidth(g), vec2(1e-4));
          vec2 lo = .5 - .5 * vFac.zw, hi = .5 + .5 * vFac.zw;
          vec2 e = clamp((f - lo) / w + .5, 0., 1.) * clamp((hi - f) / w + .5, 0., 1.);
          float blur = clamp(max(w.x, w.y) * 1.6 - .35, 0., 1.);
          gWin = mix(e.x * e.y, vFac.z * vFac.w, blur);
          float r = h12(id + vMisc.x * 7.13), r2 = h12(id * 1.7 + vMisc.x);
          bool shop = vMisc.x < 0.;
          float on = shop ? 1. : step(r, mix(.03, .46, uNight));
          on = mix(on, shop ? 1. : mix(.03, .42, uNight), blur);
          vec3 warm = mix(vec3(1., .62, .27), vec3(.75, .88, 1.), step(.78, r2));
          if (shop) {
            // Each shop has its own light, with shelves and customers in silhouette.
            float t = h12(vec2(vMisc.x, 3.));
            warm = t < .4 ? vec3(1., .7, .38) : t < .6 ? vec3(.72, .92, 1.) : t < .8 ? vec3(1., .5, .42) : vec3(.95, .9, .6);
            float shelf = step(.12, abs(fract(vWall.y * 1.9) - .5)) ;
            float stuff = step(.42, vnoise(vec2(vWall.x * 2.6 + vMisc.x * 9., floor(vWall.y * 1.9) * 5.)));
            float low = smoothstep(2.1, 1.7, vWall.y);
            warm *= mix(1., mix(.35, .75, stuff * shelf), low * (1. - blur)) * (.6 + .4 * smoothstep(.2, 3., vWall.y));
          }
          // A darker lower half reads as curtains or furniture.
          float depth = .55 + .45 * smoothstep(lo.y, hi.y, f.y);
          gLit = warm * on * gWin * depth * (shop ? mix(.35, 1.25, uNight) : mix(.25, 1.15, uNight) * (.45 + r2 * .7));
          // Frames and floor lines give the wall some relief.
          float ledge = (1. - smoothstep(.0, .05 + w.y, abs(f.y - .03))) * (1. - blur);
          diffuseColor.rgb *= 1. - ledge * .28;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .05, .065), gWin);
        }
        diffuseColor.rgb *= mix(1., .82, uWet * (1. - vMisc.w));`).replace("#include <roughnessmap_fragment>","float roughnessFactor = mix(vMisc.z, .12, gWin) * mix(1., .72, uWet * step(.3, vMisc.z));").replace("#include <metalnessmap_fragment>","float metalnessFactor = mix(vMisc.w, .55, gWin);").replace("#include <emissivemap_fragment>",`totalEmissiveRadiance += gLit;
        float gl = vMisc.y; // negative values only shine after dark
        totalEmissiveRadiance += vColor.rgb * (gl >= 0. ? gl : -gl * uNight);`)},i}function t0(){let i=new Be({vertexColors:!0,roughness:1,metalness:0});return i.onBeforeCompile=t=>{Object.assign(t.uniforms,{uTime:ve.time,uWet:ve.wet,uRain:ve.rain,uMirror:ve.mirror,uMM:ve.mirrorMatrix,uMirrorOn:ve.mirrorOn}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute float aKind; varying float vKind; varying vec3 vW; varying vec4 vMir; uniform mat4 uMM;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vKind = aKind; vW = (modelMatrix * vec4(position, 1.)).xyz; vMir = uMM * vec4(vW, 1.);`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying float vKind; varying vec3 vW; varying vec4 vMir; uniform float uTime, uWet, uRain, uMirrorOn; uniform sampler2D uMirror;${Ec}
        float gPud, gRough; vec2 gRip;
        float tiles(vec2 p, vec2 size, float shift, out float id) {
          vec2 g = p / size; g.x += shift * mod(floor(g.y), 2.);
          vec2 f = fract(g), w = fwidth(p / size); id = h12(floor(g));
          vec2 e = smoothstep(vec2(0.), w * 1.2 + .04, f) * smoothstep(vec2(0.), w * 1.2 + .04, 1. - f);
          return mix(e.x * e.y, 1., clamp(max(w.x, w.y) * 2. - .4, 0., 1.));
        }
        vec2 ripples(vec2 p) {
          vec2 sum = vec2(0.);
          for (int k = 0; k < 2; k++) {
            vec2 q = p * (1.3 + float(k) * .7) + float(k) * 17.;
            vec2 i = floor(q), f = fract(q) - .5;
            float r = h12(i), t = fract(uTime * (1.1 + r * .6) + r * 9.);
            vec2 o = (vec2(h12(i + 3.1), h12(i + 7.7)) - .5) * .5;
            vec2 d = f - o; float l = length(d);
            sum += d / max(l, .01) * sin((l - t * .42) * 48.) * smoothstep(.07, 0., abs(l - t * .42)) * (1. - t);
          }
          return sum;
        }`).replace("#include <color_fragment>",`#include <color_fragment>
        vec2 P = vW.xz; int kind = int(vKind + .5);
        float big = vnoise(P * .11) * .6 + vnoise(P * .37) * .4;
        float grain = vnoise(P * 9.);
        gRough = .92; float soak = 1.;
        if (kind == 0 || kind == 6) { diffuseColor.rgb *= .82 + .2 * grain + .16 * big; gRough = .8; }
        else if (kind == 1) { diffuseColor.rgb *= .85 + .2 * grain; gRough = .8; }
        else if (kind == 2) { float id; float t = tiles(P, vec2(.6), .5, id); diffuseColor.rgb *= mix(.68, .92 + .16 * id, t); gRough = .82; soak = .8; }
        else if (kind == 5) { float id; float t = tiles(P, vec2(.44, .2), .5, id); diffuseColor.rgb *= mix(.6, .8 + .35 * id, t); gRough = .85; soak = .7; }
        else if (kind == 3) { diffuseColor.rgb *= .62 + .5 * vnoise(P * 1.7) + .3 * grain * vnoise(P * .2); soak = .0; }
        else if (kind == 4) { float id; float t = tiles(P, vec2(5.), 0., id); diffuseColor.rgb *= mix(.7, .88 + .12 * id, t) * (.85 + .2 * grain); soak = .9; }
        gPud = smoothstep(.52, .7, big) * soak * uWet;
        diffuseColor.rgb *= mix(1., .58, uWet * soak * .8) * mix(1., .72, gPud);`).replace("#include <roughnessmap_fragment>","float roughnessFactor = mix(gRough, mix(.42, .06, gPud), uWet * soak);").replace("#include <metalnessmap_fragment>","float metalnessFactor = 0.;").replace("#include <normal_fragment_maps>",`
        float fade = 1. / (1. + length(vViewPosition) * .06);
        gRip = ripples(P) * uRain * gPud * fade;
        vec2 rough2 = vec2(grain - vnoise(P * 9. + 11.), vnoise(P * 9. + 23.) - vnoise(P * 9. + 31.)) * (1. - gPud) * .22 * fade;
        normal = normalize(normal + (viewMatrix * vec4(gRip.x * .35 + rough2.x, 0., gRip.y * .35 + rough2.y, 0.)).xyz);`).replace("#include <opaque_fragment>",`
        if (uMirrorOn > .5 && kind != 6 && kind != 3) {
          vec3 V = normalize(vViewPosition);
          float ndv = clamp(dot(normalize(vNormal), V), 0., 1.);
          float fres = .035 + .965 * pow(1. - ndv, 5.);
          vec2 uvm = vMir.xy / vMir.w;
          float d = 1. - gPud;
          vec2 wob = vec2(vnoise(P * 3.) - .5, vnoise(P * 3. + 9.) - .5) * mix(.006, .02, d) + gRip * .012;
          // Rough wet asphalt smears lights downwards, puddles stay sharp.
          vec3 r = vec3(0.); float sm = mix(.004, .055, d);
          for (int k = 0; k < 6; k++) { float o = (float(k) - 2.5) / 2.5; r += min(texture2D(uMirror, uvm + wob + vec2((h12(P * 23. + float(k)) - .5) * sm * .12, o * sm)).rgb, vec3(1.6)); }
          r /= 6.;
          float k2 = clamp(mix(fres * .75 + .05, fres * 1.1 + .16, gPud), 0., .9) * uWet * soak;
          outgoingLight = mix(outgoingLight, r, k2);
        }
        #include <opaque_fragment>`)},i}function e0(){let i=new Be({color:1189419,roughness:.16,metalness:0});return i.onBeforeCompile=t=>{Object.assign(t.uniforms,{uTime:ve.time,uRain:ve.rain,uMirror:ve.mirror,uMM:ve.mirrorMatrix,uMirrorOn:ve.mirrorOn}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vW; varying vec4 vMir; uniform mat4 uMM;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vW = (modelMatrix * vec4(position, 1.)).xyz; vMir = uMM * vec4(vW.x, 0., vW.z, 1.);`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vW; varying vec4 vMir; uniform float uTime, uRain, uMirrorOn; uniform sampler2D uMirror;${Ec}
        float wave(vec2 p){ return vnoise(p * .22 + vec2(uTime * .35, uTime * .1)) * 1.5 + vnoise(p * .7 - vec2(uTime * .5, -uTime * .3)) * .6 + vnoise(p * 2.3 + uTime * .9) * .22; }
        vec2 gW;`).replace("#include <normal_fragment_maps>",`
        vec2 P = vW.xz; float e = .35; float w0 = wave(P);
        gW = vec2(w0 - wave(P + vec2(e, 0.)), w0 - wave(P + vec2(0., e))) / e;
        gW *= 1. / (1. + length(vViewPosition) * .012);
        normal = normalize(normal + (viewMatrix * vec4(gW.x * .32, 0., gW.y * .32, 0.)).xyz);`).replace("#include <opaque_fragment>",`
        if (uMirrorOn > .5) {
          float ndv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
          float fres = .03 + .97 * pow(1. - ndv, 5.);
          vec2 uvm = vMir.xy / vMir.w;
          vec3 r = vec3(0.);
          for (int k = 0; k < 5; k++) r += min(texture2D(uMirror, uvm + gW * vec2(.03, .05) + vec2(0., (float(k) - 2.) * .012)).rgb, vec3(1.8));
          outgoingLight = mix(outgoingLight, r / 5., clamp(fres * .95 + .1, 0., .88));
        }
        #include <opaque_fragment>`)},i}function n0(){return new Ie({side:dn,depthWrite:!1,fog:!1,uniforms:{top:{value:new Lt},horizon:{value:new Lt},glow:{value:new Lt},sun:{value:new F(0,.2,1)},uTime:ve.time,cover:{value:.8}},vertexShader:"varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`varying vec3 d; uniform vec3 top, horizon, glow, sun; uniform float uTime, cover; ${Ec}
      float fbm(vec2 p){ return vnoise(p) * .5 + vnoise(p * 2.1 + 3.) * .27 + vnoise(p * 4.3 + 7.) * .15 + vnoise(p * 9. + 1.) * .08; }
      void main(){
        vec3 n = normalize(d); float h = max(n.y, 0.);
        vec3 c = mix(horizon, top, pow(h, .55));
        float s = max(dot(n, normalize(sun)), 0.);
        c += glow * (pow(s, 5.) * .55 + pow(s, 60.) * .9) * (1. - h * .7);
        vec2 p = n.xz / (n.y + .16) * 1.5 + uTime * .006;
        float cl = smoothstep(1. - cover, 1.15 - cover * .4, fbm(p) + .22);
        float under = fbm(p * 1.9 + 4.);
        vec3 cc = mix(horizon * .82, top * .7 + horizon * .25, under) + glow * .22 * under * (1. - h);
        c = mix(c, cc, cl * smoothstep(0., .14, n.y) * .85);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`})}var Tc=new Lt,Ac=new F,my=[0,0,0,0],Sn=class{constructor(){this.p=[],this.n=[],this.c=[],this.u=[],this.f=[],this.m=[],this.mat=null}tri(t,e,n,s,r=[0,0],o=[0,0],a=[0,0],l=null){let c=[t,e,n];this.mat&&(c=c.map(A=>(Ac.set(A[0],A[1],A[2]).applyMatrix4(this.mat),[Ac.x,Ac.y,Ac.z])));let[h,f,u]=c,d=f[0]-h[0],p=f[1]-h[1],g=f[2]-h[2],m=u[0]-h[0],x=u[1]-h[1],v=u[2]-h[2],y=p*v-g*x,M=g*m-d*v,w=d*x-p*m,b=Math.hypot(y,M,w)||1;y/=b,M/=b,w/=b,Tc.setHex(s.color??16777215);let _=s.shade??1,S=s.fac??my,I=[r,o,a];for(let A=0;A<3;A++)this.p.push(c[A][0],c[A][1],c[A][2]),l?this.n.push(...l[A]):this.n.push(y,M,w),this.c.push(Tc.r*_,Tc.g*_,Tc.b*_),this.u.push(I[A][0],I[A][1]),this.f.push(S[0],S[1],S[2],S[3]),this.m.push(s.seed??0,s.glow??0,s.rough??.85,s.metal??0)}quad(t,e,n,s,r,o){let[a,l,c,h]=o??[[0,0],[1,0],[1,1],[0,1]];this.tri(t,e,n,r,a,l,c),this.tri(t,n,s,r,a,c,h)}box(t,e,n,s,r,o,a={},l=0){let c=Math.sin(l),h=Math.cos(l),f=(x,v,y)=>[t+x*h+y*c,e+v,n-x*c+y*h],u=s/2,d=o/2,p=a.v0??0,g=(x,v,y)=>this.quad([...f(x[0],0,x[1])],[...f(v[0],0,v[1])],[...f(v[0],r,v[1])],[...f(x[0],r,x[1])],a,[[0,p],[y,p],[y,p+r],[0,p+r]]);g([-u,d],[u,d],s),g([u,-d],[-u,-d],s),g([u,d],[u,-d],o),g([-u,-d],[-u,d],o);let m={...a,fac:void 0,color:a.top??a.color};this.quad(f(-u,r,d),f(u,r,d),f(u,r,-d),f(-u,r,-d),m),a.under&&this.quad(f(-u,0,-d),f(u,0,-d),f(u,0,d),f(-u,0,d),m)}cyl(t,e,n,s,r,o,a,l={},c=!0){for(let h=0;h<a;h++){let f=h/a*Math.PI*2,u=(h+1)/a*Math.PI*2,d=[Math.sin(f),Math.cos(f)],p=[Math.sin(u),Math.cos(u)],g=[t+d[0]*s,e,n+d[1]*s],m=[t+p[0]*s,e,n+p[1]*s],x=[t+p[0]*r,e+o,n+p[1]*r],v=[t+d[0]*r,e+o,n+d[1]*r],y=s*Math.PI*2/a,M=[[h*y,0],[(h+1)*y,0],[(h+1)*y,o],[h*y,o]];if(c&&!this.mat){let b=[d[0],0,d[1]],_=[p[0],0,p[1]];this.tri(g,m,x,l,M[0],M[1],M[2],[b,_,_]),this.tri(g,x,v,l,M[0],M[2],M[3],[b,_,b])}else this.quad(g,m,x,v,l,M);let w={...l,fac:void 0,color:l.top??l.color};r>.01&&this.tri([t,e+o,n],v,x,w),l.under&&s>.01&&this.tri([t,e,n],m,g,w)}}beam(t,e,n,s={},r=n){let o=new F(...t),a=new F(...e),l=a.clone().sub(o).normalize(),c=Math.abs(l.y)>.95?new F(1,0,0):new F(0,1,0),h=new F().crossVectors(l,c).normalize().multiplyScalar(n/2),f=new F().crossVectors(h,l).normalize().multiplyScalar(r/2),u=(p,g,m)=>[p.x+h.x*g+f.x*m,p.y+h.y*g+f.y*m,p.z+h.z*g+f.z*m],d=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let p=0;p<4;p++){let[g,m]=d[p],[x,v]=d[(p+1)%4];this.quad(u(o,x,v),u(o,g,m),u(a,g,m),u(a,x,v),s)}this.quad(u(o,-1,-1),u(o,1,-1),u(o,1,1),u(o,-1,1),s),this.quad(u(a,-1,1),u(a,1,1),u(a,1,-1),u(a,-1,-1),s)}gable(t,e,n,s,r,o,a,l={},c=l){let h=s/2+(a==="x"?0:.35),f=r/2+(a==="x"?.35:0);if(a==="x"){let u=[t-h,e+o,n],d=[t+h,e+o,n];this.quad([t-h,e,n+f],[t+h,e,n+f],d,u,l),this.quad([t+h,e,n-f],[t-h,e,n-f],u,d,l),this.tri([t+h,e,n+f],[t+h,e,n-f],d,c),this.tri([t-h,e,n-f],[t-h,e,n+f],u,c)}else{let u=[t,e+o,n-f],d=[t,e+o,n+f];this.quad([t+h,e,n+f],[t+h,e,n-f],u,d,l),this.quad([t-h,e,n-f],[t-h,e,n+f],d,u,l),this.tri([t-h,e,n+f],[t+h,e,n+f],d,c),this.tri([t+h,e,n-f],[t-h,e,n-f],u,c)}}ball(t,e,n,s,r={},o=1,a=1){let c=new lo(s,a).attributes.position;for(let h=0;h<c.count;h+=3){let f=[0,1,2].map(u=>[t+c.getX(h+u),e+c.getY(h+u)*o,n+c.getZ(h+u)]);this.tri(f[0],f[1],f[2],r)}}loft(t,e,n=!0,s=null){for(let c=0;c<t.length-1;c++){let[h,f]=t[c],[u,d]=t[c+1];for(let p=0;p<f.length;p++){let g=(p+1)%f.length,m=s?.(c,p)??e;this.quad([f[p][0],f[p][1],h],[d[p][0],d[p][1],u],[d[g][0],d[g][1],u],[f[g][0],f[g][1],h],m)}}if(!n)return;let[r,o]=t[0],[a,l]=t[t.length-1];for(let c=1;c<o.length-1;c++)this.tri([...o[0],r],[...o[c],r],[...o[c+1],r],e),this.tri([...l[0],a],[...l[c+1],a],[...l[c],a],e)}get empty(){return this.p.length===0}build(){let t=new Me;return t.setAttribute("position",new Xt(this.p,3)),t.setAttribute("normal",new Xt(this.n,3)),t.setAttribute("color",new Xt(this.c,3)),t.setAttribute("uv",new Xt(this.u,2)),t.setAttribute("aFac",new Xt(this.f,4)),t.setAttribute("aMisc",new Xt(this.m,4)),t.computeBoundingSphere(),t}},Bo=class{constructor(t=150){this.size=t,this.map=new Map}at(t,e){let n=`${Math.floor(t/this.size)},${Math.floor(e/this.size)}`;return this.map.has(n)||this.map.set(n,new Sn),this.map.get(n)}meshes(t){return[...this.map.values()].filter(e=>!e.empty).map(e=>new $t(e.build(),t))}};var Ou={brick:[2.7,3.3,.44,.52],house:[3.2,3.2,.5,.46],glass:[1.6,3.6,.88,.76],concrete:[3.1,3.4,.6,.48],plinth:[4.2,4,.86,.66]},i0=[10242608,8010282,4867395,11556922,6045752];function s0(i,t,e){let n=Ou[t.style],s={color:t.color,fac:n,seed:t.shop&&t.style==="plinth"?-1-t.seed%50:t.seed%97+1,rough:t.style==="glass"?.35:.9,metal:t.style==="glass"?.35:0,top:5066834};if(t.style==="shed")return gy(i,t,s);let r=t.y,o=t.h;if(t.style==="plinth")i.box(t.x,r,t.z,t.w,Math.min(o,4.2),t.d,{...s,fac:[4.2,4.2,.86,.66]}),o>4.2&&i.box(t.x,r+4.2,t.z,t.w,o-4.2,t.d,{...s,fac:Ou.concrete,seed:Math.abs(s.seed)}),i.box(t.x,r+4,t.z,t.w+.5,.28,t.d+.5,{color:2895923,under:!0});else if(t.shop)i.box(t.x,r,t.z,t.w,4,t.d,{...s,color:3356474,fac:Ou.plinth,seed:-1-t.seed%50}),i.box(t.x,r+3.9,t.z,t.w+.7,.2,t.d+.7,{color:2369579,under:!0}),r+=4,o-=4,i.box(t.x,r,t.z,t.w,o,t.d,s);else if(i.box(t.x,r,t.z,t.w,o,t.d,s),t.style==="house"){let l=t.door==="n"?-1:1;i.box(t.x-2,r,t.z+l*(t.d/2+.04),1.05,2.3,.1,{color:[3104080,8003362,2110538,13214266][t.seed%4],rough:.4}),i.box(t.x-2,r+2.35,t.z+l*(t.d/2+.35),1.5,.12,.8,{color:14209732,under:!0})}let a=t.y+t.h;if(t.roof==="gable"){let l={color:i0[t.seed%i0.length],rough:.7},c=t.style==="house"?3.1:Math.min(t.w,t.d)*.34;if(i.gable(t.x,a,t.z,t.w,t.d,c,t.ridge,l,{color:t.color,rough:.9}),t.seed%3){let h=t.x+t.w*.28;i.box(h,a+c*.4,t.z+(t.ridge==="x"?0:t.d*.2),.8,c*.9,.8,{color:6111032})}}else if(t.y+t.h<140){let c={color:t.style==="glass"?2896696:6974054};i.box(t.x,a,t.z+t.d/2-.4/2,t.w,.8,.4,c),i.box(t.x,a,t.z-t.d/2+.4/2,t.w,.8,.4,c),i.box(t.x+t.w/2-.4/2,a,t.z,.4,.8,t.d,c),i.box(t.x-t.w/2+.4/2,a,t.z,.4,.8,t.d,c),t.w>9&&(i.box(t.x+e.range(-.2,.2)*t.w,a,t.z+e.range(-.2,.2)*t.d,3.4,2.4,2.8,{color:8159618}),i.cyl(t.x-t.w*.25,a,t.z+t.d*.2,.7,.7,1.3,8,{color:10132635,metal:.6,rough:.4})),a>55&&(i.beam([t.x,a,t.z],[t.x,a+9,t.z],.25,{color:9080723}),i.ball(t.x,a+9.2,t.z,.35,{color:16722458,glow:-4},1,0))}}function gy(i,t,e){e={...e,fac:void 0,rough:.6,metal:.25},i.box(t.x,t.y,t.z,t.w,t.h,t.d,e);for(let r=-t.w/2+1;r<t.w/2;r+=2)for(let o of[-1,1])i.box(t.x+r,.1,t.z+o*(t.d/2+.05),.18,t.h-.3,.12,{...e,shade:.8});for(let r=-t.d/2+1;r<t.d/2;r+=2)for(let o of[-1,1])i.box(t.x+o*(t.w/2+.05),.1,t.z+r,.12,t.h-.3,.18,{...e,shade:.8});for(let r of[-1,1])i.box(t.x,.12,t.z+r*(t.d/2+.12),Math.min(7,t.w*.4),Math.min(5,t.h*.65),.16,{color:12170408,rough:.5});let n=Math.max(2,Math.round(t.w/9)),s=t.w/n;for(let r=0;r<n;r++){let o=t.x-t.w/2+r*s,a=t.y+t.h,l=t.z-t.d/2,c=t.z+t.d/2;i.quad([o,a+2.4,c],[o+s,a,c],[o+s,a,l],[o,a+2.4,l],{color:5659485,rough:.5,metal:.3}),i.quad([o,a,l],[o,a,c],[o,a+2.4,c],[o,a+2.4,l],{color:16777215,fac:[2.4,2.4,.9,.7],seed:5+r},[[0,0],[t.d,0],[t.d,2.4],[0,2.4]]),i.tri([o,a,c],[o+s,a,c],[o,a+2.4,c],e),i.tri([o+s,a,l],[o,a,l],[o,a+2.4,l],e)}}var xy={[ot.ROAD]:[3882562,0],[ot.BIKE]:[9191992,1],[ot.WALK]:[9408394,2],[ot.PLAZA]:[9273202,5],[ot.GRASS]:[5005623,3],[ot.YARD]:[8224120,4],[ot.BUILDING]:[6974054,4],[ot.TRAM]:[5593178,0],[ot.PARKING]:[4474699,0]},r0=new Set([ot.WALK,ot.PLAZA,ot.GRASS,ot.YARD,ot.BUILDING,ot.PARKING]);function o0(i){let{W:t,H:e,raster:n}=i,s=new Uint8Array(t*e),r=[],o=[],a=[],l=[],c=[],h=new Lt,f=(g,m,x,v=[0,1,0])=>{let y=r.length/3;h.setHex(m);for(let M of g)r.push(...M),o.push(...v),a.push(h.r,h.g,h.b),l.push(x);c.push(y,y+1,y+2,y,y+2,y+3)},u=[];for(let g=0;g<e;g++)for(let m=0;m<t;m++){let x=g*t+m,v=n[x];if(s[x]||v===ot.WATER||v===ot.BRIDGE)continue;let y=1;for(;y<100&&m+y<t&&!s[x+y]&&n[x+y]===v;)y++;let M=1;t:for(;M<100&&g+M<e;){for(let U=0;U<y;U++){let k=x+M*t+U;if(s[k]||n[k]!==v)break t}M++}for(let U=0;U<M;U++)s.fill(1,x+U*t,x+U*t+y);let w=ue.minX+m,b=ue.minZ+g,_=w+y,S=b+M,I=r0.has(v)?ke:0,[A,L]=xy[v];if(f([[w,I,S],[_,I,S],[_,I,b],[w,I,b]],A,L),I){let U=(k,H,B,K)=>{let X=null,Q=B?M:y;for(let Z=0;Z<=Q;Z++){let et=B?m+(B>0?y:-1):m+Z,ht=B?g+Z:g+(K>0?M:-1),qt=Z<Q&&et>=0&&ht>=0&&et<t&&ht<e&&!r0.has(n[ht*t+et])&&n[ht*t+et]!==ot.WATER;if(qt&&X===null&&(X=Z),!qt&&X!==null){let tt=B?[B>0?_:w,b+X]:[w+X,K>0?S:b],ut=B?[tt[0],b+Z]:[w+Z,tt[1]],zt=B>0||K<0,[Dt,mt]=zt?[ut,tt]:[tt,ut];f([[Dt[0],0,Dt[1]],[mt[0],0,mt[1]],[mt[0],I,mt[1]],[Dt[0],I,Dt[1]]],11119010,4,[B,0,K]),X=null}}};U(0,0,1,0),U(0,0,-1,0),U(0,0,0,1),U(0,0,0,-1)}}for(let g of[-1,1]){let m=g<0?-1500:nn,x=g<0?-nn:1500;for(let M of[-1,1]){let w=M<0?-1500:ue.maxX,b=M<0?ue.minX:1500;f([[w,ke,x],[b,ke,x],[b,ke,m],[w,ke,m]],4610362,3)}let v=g<0?-1500:ue.maxZ,y=g<0?ue.minZ:1500;f([[ue.minX,ke,y],[ue.maxX,ke,y],[ue.maxX,ke,v],[ue.minX,ke,v]],4610362,3)}for(let g of i.landmarks){if(g.kind!=="cableBridge"&&g.kind!=="archBridge")continue;let m=g.kind==="cableBridge"?[[-9.6,-7.5,9191992],[-7.5,-3.4,3882562],[-3.4,3.4,5593178],[3.4,7.5,3882562],[7.5,9.6,9191992]]:[[-6.2,-4.1,9191992],[-4.1,4.1,3882562],[4.1,6.2,9191992]];for(let x=-74;x<74;x+=4){let v=x,y=x+4,M=ln(v)+.005,w=ln(y)+.005,b=new F(0,4,M-w).normalize();for(let[_,S,I]of m)f([[g.x+_,w,y],[g.x+S,w,y],[g.x+S,M,v],[g.x+_,M,v]],I,6,[b.x,b.y,b.z])}}let d=new Me;d.setAttribute("position",new Xt(r,3)),d.setAttribute("normal",new Xt(o,3)),d.setAttribute("color",new Xt(a,3)),d.setAttribute("aKind",new Xt(l,1)),d.setIndex(c);let p=new $t(d,t0());return p.receiveShadow=!0,p.layers.set(1),p.frustumCulled=!1,p}function a0(i,t){let e=new Sn,n={color:14276815,rough:.7},s={color:10133668,rough:.25,metal:.9},r=(h,f,u,d,p=n,g=.012)=>e.quad([h-u/2,g,f+d/2],[h+u/2,g,f+d/2],[h+u/2,g,f-d/2],[h-u/2,g,f-d/2],p),o=(h,f,u,d,p)=>{for(let g=f;g<u;g+=4){let m=Math.min(g+4,u);e.quad([h-d/2,ln(m)+.02,m],[h+d/2,ln(m)+.02,m],[h+d/2,ln(g)+.02,g],[h-d/2,ln(g)+.02,g],p)}};for(let h of i.edges){let f=h.axis==="z",u=f?h.a.z+h.a.hh:h.a.x+h.a.hv,d=f?h.b.z-h.b.hh:h.b.x-h.b.hv,p=f?h.a.x:h.a.z,g=(m,x,v,y,M,w)=>{for(let b=x;b+y<=v;b+=y+M)h.bridge?o(p+m,b,b+y,w,n):f?r(p+m,b+y/2,w,y):r(b+y/2,p+m,y,w)};h.tram||g(0,u+6,d-6,3,4.5,.14);for(let m of[-1,1])g(m*(h.half-2.1),u+6,d-6,1.2,1.2,.12);if(!h.bridge)for(let[m,x,v]of[[h.a,u,1],[h.b,d,-1]]){if(!m.signal)continue;let y=h.half-2.2;for(let _=-y+.4;_<y;_+=1.05)h.tram&&Math.abs(_)<3.4||(f?r(p+_,x+v*2.6,.5,2.8):r(x+v*2.6,p+_,2.8,.5));let M=f?-v:v,w=h.tram?3.5:.15,b=M*-1*((w+y)/2)*-1;f?r(p+b*(v>0,1),x+v*4.9,y-w,.35):r(x+v*4.9,p+b,.35,y-w)}}let a=i.tram;for(let h of[-1,1])for(let f of[-.72,.72])o(a.x+h*a.offset+f,a.z0-6,a.z1+6,.09,s);for(let h of a.stops)for(let f of[-1,1])r(a.x+f*3.2,h-f*14,.25,26,{color:15921902});for(let h of i.markings)r(h.x,h.z,h.w,h.d,n,ke+.012);let l=new Be({vertexColors:!0,roughness:.55,metalness:0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),c=new $t(e.build(),l);c.receiveShadow=!0,c.layers.set(1),t.add(c)}function l0(i,t){for(let e=ue.minX;e<ue.maxX;e+=10)for(let n of[-1,1]){let s=i.at(e,n*nn),r=n*nn,o=[[e,-5,r],[e+10,-5,r],[e+10,ke,r],[e,ke,r]],a={color:5591627,rough:.8};n<0?s.quad(o[0],o[1],o[2],o[3],a):s.quad(o[1],o[0],o[3],o[2],a),s.box(e+5,ke,r+n*.25,10,.1,.5,{color:9276032}),e%40===0&&s.box(e+2,-2.6,r-n*.2,.5,2.6,.4,{color:1776669})}}function Bu(i,t){let e=t.yaw,n={color:t.color,rough:.55,metal:.25};i.box(t.x,t.y+.06,t.z,2.44,2.5,12.1,{...n,top:t.color,under:!1},e);let s=Math.sin(e),r=Math.cos(e);for(let o=-5;o<=5;o+=1.25)for(let a of[-1,1])i.box(t.x+a*1.23*r+o*s,t.y+.2,t.z-a*1.23*s+o*r,.07,2.2,.5,{...n,shade:.78},e);for(let o of[-1,1])i.box(t.x+o*6.08*s,t.y+.25,t.z+o*6.08*r,.08,2.1,.06,{color:13684936,metal:.6,rough:.4},e)}function u0(i,t){let e=Math.hypot(t.x1-t.x0,t.z1-t.z0),n=Math.max(1,Math.round(e/3)),s={color:7305852,metal:.6,rough:.5};for(let r=0;r<=n;r++){let o=r/n;i.box(t.x0+(t.x1-t.x0)*o,0,t.z0+(t.z1-t.z0)*o,.09,2.6,.09,s)}for(let r of[.35,.9,1.45,2,2.5])i.beam([t.x0,r,t.z0],[t.x1,r,t.z1],.045,s)}function f0(i,t){i.mat=new Qt().makeRotationY(t.yaw).setPosition(t.x,0,t.z);let e=t.wid/2,n=t.len/2,s={color:12159566,rough:.8},r={color:5982774};i.quad([e,.02,-n],[-e,.02,-n],[-e,t.h,n],[e,t.h,n],s),i.quad([-e,0,n],[e,0,n],[e,t.h,n],[-e,t.h,n],r),i.tri([e,0,n],[e,0,-n],[e,t.h,n],r),i.tri([-e,0,-n],[-e,0,n],[-e,t.h,n],r);for(let o of[.25,.5,.75]){let a=-n+t.len*o,l=t.h*o+.03;i.quad([e*.7,l-.05,a-.3],[-e*.7,l-.05,a-.3],[-e*.7,l+.1,a+.3],[e*.7,l+.1,a+.3],{color:15921902})}i.mat=null}function d0(i){let t={color:5005623,rough:.95},e={color:9210496},n=(h,f,u,d,p,g)=>{let m=Math.hypot(u-h,d-f),x=Math.ceil(m/40),v=(u-h)/x,y=(d-f)/x;for(let M=0;M<x;M++){let w=[h+v*M,f+y*M],b=[w[0]+v,w[1]+y],_=i.at(w[0],w[1]),S=(I,A,L)=>[I[0]+p*A,L,I[1]+g*A];_.quad(S(w,0,0),S(b,0,0),S(b,13,5.5),S(w,13,5.5),{...t,shade:.9+M%3*.05}),_.quad(S(w,13,5.5),S(b,13,5.5),S(b,17,5.5),S(w,17,5.5),e)}},{minX:s,maxX:r,minZ:o,maxZ:a}=ue,l=7;n(s-17,o+l,r+17,o+l,0,-1),n(r+17,a-l,s-17,a-l,0,1);for(let h of[-1,1]){let f=h<0?o-11:nn,u=h<0?-nn:a+11;n(s+l,u,s+l,f,-1,0),n(r-l,f,r-l,u,1,0)}let c={color:14672866,rough:.5};[[-420,-640],[-180,-690],[120,-650],[380,-700],[-640,-300],[-660,330],[650,-240],[670,260],[-300,680],[60,700],[400,660]].forEach(([h,f],u)=>{let d=i.at(h,f);d.cyl(h,0,f,2,1,74,8,c);let p=Math.atan2(-h,-f),g=h+Math.sin(p)*3,m=f+Math.cos(p)*3;d.ball(g,74,m,1.6,c),d.ball(h,76.4,f,.5,{color:16722458,glow:-5},1,0);for(let x=0;x<3;x++){let v=u*.7+x*Math.PI*2/3,y=Math.cos(v)*34;d.beam([g,74,m],[g+Math.cos(p)*y,74+Math.sin(v)*34,m-Math.sin(p)*y],1.1,c,.3)}})}var c0=(i,t,e,n={color:15330278,rough:.4})=>i.beam(t,e,.14,n);function h0(i,t,e,n){for(let s=-74;s<74;s+=4){let r=i.at(t,s),o=ln(s),a=ln(s+4);for(let l of[-1,1])r.beam([t+l*(e+.3),o-.4,s],[t+l*(e+.3),a-.4,s+4],.6,{color:n},1.3),r.beam([t+l*(e+.35),o+1.1,s],[t+l*(e+.35),a+1.1,s+4],.09,{color:14014676,metal:.5,rough:.4}),r.beam([t+l*(e+.35),o,s],[t+l*(e+.35),o+1.1,s],.08,{color:14014676}),Math.abs(s+2)<60&&r.box(t+l*(e+.62),(o+a)/2-.25,s+2,.06,.12,2.6,{color:16757854,glow:-2.2});r.quad([t-e,o-1,s],[t+e,o-1,s],[t+e,a-1,s+4],[t-e,a-1,s+4],{color:3356474})}}var p0={cableBridge(i,t,e,n){let s=t.x,r=t.half,o=n.at(s,-36);h0(n,s,r,5923174);let a={color:14833482,rough:.45},l=-38,c=ln(l)-1,h=[0,40,l-13],f=[0,76,l+9];for(let u of[-1,1]){o.beam([s+u*(r+2.4),-4,l],[s+u*4.2,h[1],h[2]],2.3,a,3.2),o.beam([s+u*4.2,h[1],h[2]],[s+u*.9,f[1],f[2]],1.7,a,2.4),o.box(s+u*(r+2.4),-5,l,5,4.4,9,{color:7829626});for(let d=1;d<=9;d++){let p=d/9,g=l+12+p*94,m=.25+.75*p,x=h[1]+(f[1]-h[1])*m,v=h[2]+(f[2]-h[2])*m,y=4.2+(.9-4.2)*m;c0(o,[s+u*(r+.4),ln(g)+.2,g],[s+u*y,x,v])}for(let d=0;d<3;d++)c0(o,[s+u*(r+.4),.3,-70-d*3],[s+u*(1.4+d),72-d*9,f[2]-d*5])}o.beam([s-4.6,h[1],h[2]],[s+4.6,h[1],h[2]],1.5,a,2),o.beam([s-8,22,l-6.4],[s+8,22,l-6.4],1.2,a,1.6),o.ball(s,f[1]+1.2,f[2],.6,{color:16722458,glow:-5},1,0)},archBridge(i,t,e,n){h0(n,t.x,t.half,3104080);let s={color:3832424,rough:.5},r=o=>24*Math.max(0,1-(o/66)**2)-2;for(let o of[-1,1]){let a=t.x+o*(t.half+.9);for(let l=-66;l<66;l+=6){let c=n.at(t.x,l);c.beam([a,r(l),l],[a,r(l+6),l+6],1,s,1.5),r(l)>ln(l)+2&&c.beam([a,ln(l),l],[a,r(l),l],.22,s),r(l)>ln(l)+7&&o>0&&c.beam([a,r(l),l],[t.x-(t.half+.9),r(l),l],.5,s)}}},spriet(i,t){let{x:e,z:n}=t,s={color:13618370,rough:.7};i.cyl(e,0,n,6,4.2,88,16,s),i.cyl(e,84,n,4.2,12,5,20,{color:3951184,under:!0}),i.cyl(e,89,n,12,11,5,24,{color:3951184,fac:[1.8,5,.9,.7],seed:-3,rough:.4}),i.cyl(e,94,n,11.6,4,2.6,20,{color:14833482}),i.cyl(e,96,n,2.4,1.6,34,10,s),i.cyl(e,130,n,.7,.15,22,6,{color:14833482}),i.ball(e,152,n,.6,{color:16722458,glow:-6},1,0);for(let r=12;r<84;r+=12)i.cyl(e,r,n,6.1-r*.02,6.1-r*.02,.5,16,{color:16761466,glow:-1.2})},die(i,t){let{x:e,z:n}=t;i.cyl(e,0,n,1.9,1.5,8,6,{color:7170660});let s=new hn(.42+Math.sin(t.yaw)*.2,t.yaw,.38);i.mat=new Qt().makeRotationFromEuler(s).setPosition(e,13,n);let r=5;i.box(0,-r,0,r*2,r*2,r*2,{color:t.color,rough:.6,under:!0,top:t.color});let o=[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]].forEach(([l,c,h],f)=>{o[f].forEach(([u,d],p)=>{let g=(f*7+p*3+Math.floor(t.yaw*10))%3===0,m=(x,v,y)=>{let M=[0,1,2].map(b=>l[b]*(r+v)+c[b]*u*2.7+h[b]*d*2.7),w=b=>[0,1,2].map(_=>M[_]+(c[_]*Math.cos(b)+h[_]*Math.sin(b))*x);for(let b=0;b<12;b++)i.tri(M,w(b/12*6.2832),w((b+1)/12*6.2832),y)};m(1.12,.04,{color:2830129}),m(.92,.08,g?{color:16761466,glow:-1.4,rough:.2}:{color:1846067,rough:.12,metal:.5})})}),i.mat=null},markt(i,t){let{x:e,z:n,w:s,d:r,h:o}=t,a=18,l=7,c=(h,f)=>{let u=Math.PI*(h/a);return[e-Math.cos(u)*(s/2-f),Math.max(0,Math.sin(u))**.72*(o-f)]};for(let h=0;h<a;h++){let f=c(h,0),u=c(h+1,0),d=c(h,l),p=c(h+1,l),g={color:h%2?14209732:10463395,rough:.7},m=Math.hypot(u[0]-f[0],u[1]-f[1]);i.quad([f[0],f[1],n-r/2],[f[0],f[1],n+r/2],[u[0],u[1],n+r/2],[u[0],u[1],n-r/2],{...g,fac:[3,Math.max(2.5,m/2),.55,.5],seed:20+h},[[0,0],[r,0],[r,m],[0,m]]),i.quad([d[0],d[1],n+r/2],[d[0],d[1],n-r/2],[p[0],p[1],n-r/2],[p[0],p[1],n+r/2],{color:[14833482,15906354,4160884,14711456][h%4],glow:-.22,rough:.8});for(let x of[-1,1]){let v=n+x*r/2,y=[[f[0],f[1],v],[u[0],u[1],v],[p[0],p[1],v],[d[0],d[1],v]];x<0?i.quad(...y,{color:9211788}):i.quad(y[1],y[0],y[3],y[2],{color:9211788})}}for(let h=-2;h<=2;h++){i.beam([e-13,15,n+h*11],[e+13,15,n+h*11],.12,{color:3355443});for(let f=-3;f<=3;f++)i.ball(e+f*4,14.6,n+h*11,.3,{color:16765066,glow:2.4},1,0)}},station(i,t){let{x:e,z:n,w:s,d:r}=t,o=5,a=s/o;for(let l=0;l<o;l++){let c=e-s/2+l*a,h=14+(l%2?5:11),f=n+r/2+13,u=n-r/2,d={color:l%2?12830662:11449524,rough:.28,metal:.6},p=[c,10.8,f],g=[c+a,10.8,f],m=[c+a/2,h,f-3],x=[c,10.8,u],v=[c+a,10.8,u],y=[c+a/2,h*.8,u];i.quad(x,p,m,y,d),i.quad(g,v,y,m,d),i.tri(p,g,m,{color:16777215,fac:[2.2,2.2,.9,.9],seed:-9},[0,0],[a,0],[a/2,h-11]),i.quad(p,x,v,g,{color:9075302,glow:-.12}),i.beam([c+.4,0,f-.6],[c+.4,10.8,f-.6],.5,{color:14211798})}},teil(i,t){let{x:e,z:n,rx:s,rz:r}=t,o=44,a=(u,d,p)=>{let g=u/o*Math.PI*2;return[e+Math.cos(g)*(s+d),p,n+Math.sin(g)*(r+d)]},l={color:15330278,rough:.22,metal:.05},c=(u,d,p,g,m)=>{for(let x=0;x<o;x++){let v=typeof m=="function"?m(x):m;i.quad(a(x+1,u,d),a(x,u,d),a(x,p,g),a(x+1,p,g),v)}};c(3,0,7,6,l),c(7,6,9.5,20,l),c(9.5,20,11.5,23,l),c(11.5,23,11,25,l),c(11,25,7.5,25,l),c(9.6,12,9.75,13.2,{color:3989759,glow:-1.1}),c(7.5,25,6,23,{color:13225160});for(let u=0;u<7;u++)c(6-u*2.1,23-u*3.1,6-(u+1)*2.1,23-(u+1)*3.1,d=>({color:(d+u)%2?14243131:15328470,rough:.8}));let h={color:4160826};for(let u=0;u<o;u++)i.tri([e,.16,n],a(u+1,-8.5,.16),a(u,-8.5,.16),h);for(let[u,d]of[[.6,1],[2.5,1],[3.75,1],[5.7,1]]){let p=Math.cos(u),g=Math.sin(u);i.ball(e+p*(s+9),2.4*d,n+g*(r+9),3,{color:13214266,metal:.8,rough:.3},.9,1)}let f={color:14014676,metal:.9,rough:.2};i.beam([e+s+8,24,n],[e+s+8,40,n],3.2,f),i.beam([e+s+9.6,39,n],[e+s-12,39,n],2.6,f),i.beam([e+s-11,39,n],[e+s-11,33,n],2.4,f);for(let u of[-1,1])i.beam([e+s+8,24,n+u*9],[e+s+8,29,n+u*9],1.6,f),i.beam([e+s+5,29.5,n+u*9],[e+s+11,29.5,n+u*9],1.1,f),i.beam([e+s+8,29.5,n+u*9-3],[e+s+8,29.5,n+u*9+3],1.1,f)},floodlight(i,t){i.beam([t.x,0,t.z],[t.x,34,t.z],.9,{color:9080723,metal:.4}),i.box(t.x,33,t.z,6,4,1.4,{color:3817282},Math.atan2(313-t.x,377-t.z));for(let e=-1;e<=1;e++)for(let n of[34,35.8])i.ball(t.x+e*1.7,n,t.z,.75,{color:15791871,glow:-3},1,0)},quayCrane(i,t){let{x:e,z:n}=t,s=t.twelve?{color:15906354,rough:.5}:{color:4165522,rough:.5},r={color:3356474};for(let o of[-1,1]){for(let a of[-1,1])i.beam([e+o*9,0,n+a*9],[e+o*8,30,n+a*9],1.5,s),i.box(e+o*9,0,n+a*9,2.4,1.6,4,r);i.beam([e+o*8.6,11,n-9],[e+o*8.6,11,n+9],1.1,s),i.beam([e+o*8,30,n-10],[e+o*8,30,n+10],1.3,s),i.beam([e+o*8.6,11,n-9],[e+o*8,30,n+9],.6,s),i.beam([e+o*2.2,31,n+re.reach-2],[e+o*2.2,31,n+26],.8,s,1.7),i.beam([e+o*2.4,31,n-8],[e,52,n-4],.9,s),i.beam([e+o*2.2,32,n+re.reach+6],[e,52,n-4],.25,s),i.beam([e+o*2.2,32,n-28],[e,52,n-4],.25,s),i.beam([e+o*2.2,32,n+24],[e,52,n-4],.3,s)}for(let o of[-9,9])i.beam([e-8,30,n+o],[e+8,30,n+o],1.3,s);for(let o=re.reach;o<26;o+=6)i.beam([e-2.2,31.6,n+o],[e+2.2,31.6,n+o],.4,s);i.box(e,31.5,n+15,6,4.5,9,{color:t.twelve?15328470:2908002,fac:[2,4,.5,.4],seed:3});for(let o=.6;o<29;o+=.8)i.box(e+9,o,n+10,.9,.09,.09,{color:15328470});for(let o of[-1,1])for(let a of[re.reach,-20,10])i.ball(e+o*2.6,30,n+a,.4,{color:16769712,glow:-4},1,0);i.ball(e,52.8,n-4,.6,{color:16722458,glow:-5},1,0)},houseboat(i,t){let{x:e,z:n,color:s,side:r}=t,o=Ee-.4;i.box(e,o,n,17,1.7,5.4,{color:2369579,top:6967862}),i.box(e-9.4,o+.3,n,2.4,1.5,3.4,{color:2369579,top:6967862}),i.box(e+9.2,o+.2,n,2,1.5,4,{color:2369579,top:6967862}),i.box(e+.6,o+1.7,n,12,2.5,4.2,{color:s,fac:[2.4,2.5,.55,.44],seed:4+Math.abs(e),top:3820095}),i.box(e-5.2,o+1.7,n,2.6,3.5,3,{color:15328470,fac:[1.4,3.5,.7,.4],seed:6}),i.beam([e+3,o+4,n],[e+3,o+5.6,n],.35,{color:2830129});for(let a=-2;a<3;a++)i.box(e+a*2.3,o+4.2,n+r*1.2,1.1,.4,.5,{color:10111535,top:5995066});i.beam([e,o+1.75,n+r*2.4],[e,.14,r*(nn+.6)],1.4,{color:9071429},.12)},portal(i,t){let{x:e,z:n,side:s}=t;for(let r of[-1,1])i.box(e+r*6.6,0,n,1.2,8,16,{color:7829626});i.box(e,6.2,n,14.4,2,16,{color:9079688,top:5005623,under:!0}),i.box(e,0,n+s*7.8,13,7,.4,{color:329223}),i.box(e,6.6,n-s*8.1,9,1,.12,{color:15906354,glow:-.8})},gull(i,t){let{x:e,y:n,z:s}=t,r={color:16119280,rough:.6};i.ball(e,n+2,s,2,r,.86,2),i.ball(e,n+4.1,s-.9,1.15,r,1,2),i.cyl(e,n-.4,s,.25,.25,1,6,{color:15901242}),i.beam([e,n+4,s-1.8],[e,n+3.7,s-3.1],.55,{color:15901242},.35);for(let o of[-1,1])i.ball(e+o*.55,n+4.5,s-1.8,.2,{color:1118481,rough:.1},1,1),i.ball(e+o*1.75,n+2.2,s+.4,1.1,{color:10134440},1.1,1);for(let o=-2;o<3;o++)i.box(e+o*.22,n+3.1,s-3+Math.abs(o)*.1,.12,.75,.12,{color:16765786,glow:-.4})},brein(i,t){for(let[e,n]of[[0,3989759],[1,3989759]]){let s=e?1:-1;for(let r=0;r<24;r++){let o=r/24*6.283,a=(r+1)/24*6.283;i.beam([t.x+Math.cos(o)*6,t.y-8+Math.sin(o)*3.6,t.z-3+s*10.4],[t.x+Math.cos(a)*6,t.y-8+Math.sin(a)*3.6,t.z-3+s*10.4],.45,{color:n,glow:2})}i.ball(t.x,t.y-8,t.z-3+s*10.3,1.7,{color:16730682,glow:2.2},1,1)}}};function m0(i,t,e){let n=new Sn,s={color:8003362,rough:.6},r={color:1911347,rough:.6},o=(l,c,h,f)=>[l,[[-c*.7,h],[-c,h+3],[-c,f],[c,f],[c,h+3],[c*.7,h]]];n.loft([o(-52,7,-4,7),o(-46,9,-4,6),o(34,9,-4,6),o(48,4.5,-4,7),o(56,.4,-2,9)],r),n.box(0,5.9,-6,17.4,.2,80,{color:6967862}),n.box(0,6,-41,15,13,8,{color:15328470,fac:[2.2,3,.5,.4],seed:12}),n.box(0,19,-41,18,2.8,5,{color:15328470,fac:[1.4,2.8,.86,.5],seed:-4}),n.box(0,19,-47,3,6,4,s);for(let l=-28;l<34;l+=12.8)for(let c=-3;c<=3;c++){let h=e.int(1,4);for(let f=0;f<h;f++)Bu(n,{x:c*2.5,z:l,y:6.1+f*2.62,yaw:0,color:e.pick([11879470,2976394,13666860,5012042,9146259,8009040,14735037])})}let a=new $t(n.build(),i);return a.position.set(-370,Ee,50),a.rotation.y=Math.PI/2,a.castShadow=a.receiveShadow=!0,t.add(a),a}var g0=[5204788,7043637,11040044,9195304,4152376,11569716];function x0(i,t){let e=t.s,n=Math.floor(t.seed*997),s=g0[n%g0.length];i.cyl(t.x,0,t.z,.2*e+.06,.12*e,3*e,5,{color:4142123}),i.ball(t.x,4.3*e,t.z,1.75*e,{color:s},1.05,1),i.ball(t.x+Math.sin(n)*.9*e,5.5*e,t.z+Math.cos(n)*.9*e,1.15*e,{color:s,shade:1.16},1,0),i.ball(t.x-Math.sin(n)*1*e,3.9*e,t.z-Math.cos(n)*.8*e,1.05*e,{color:s,shade:.84},1,0)}function _0(i){let t=[...new Set(i.signs.map(g=>g.text))],e=2,n=1024,s=112,r=Math.ceil(t.length/e),o=document.createElement("canvas");o.width=n*e,o.height=s*r;let a=o.getContext("2d");a.fillStyle="#000",a.fillRect(0,0,o.width,o.height),a.textAlign="center",a.textBaseline="middle",a.fillStyle="#fff",t.forEach((g,m)=>{let x=m%e*n,v=Math.floor(m/e)*s;a.font='700 84px "Bahnschrift", "DIN Condensed", "Arial Narrow", Arial, sans-serif';let y=a.measureText(g).width;a.save(),a.translate(x+n/2,v+s/2+4),y>n-60&&a.scale((n-60)/y,1),a.fillText(g,0,0),a.restore(),t[m]={t:g,w:Math.min(y,n-60)+60}});let l=new Ts(o);l.anisotropy=8,l.colorSpace=cn;let c=[],h=[],f=[],u=new Lt;for(let g of i.signs){let m=t.findIndex(X=>X.t===g.text),x=t[m],v=g.h,y=Math.min(g.w,v*x.w/s*1.02),M=Math.cos(g.yaw),w=-Math.sin(g.yaw),b=[g.x-M*y/2,g.z-w*y/2],_=[g.x+M*y/2,g.z+w*y/2],S=g.y-v/2,I=g.y+v/2,A=(m%e*n+(n-x.w)/2)/o.width,L=A+x.w/o.width,U=1-Math.floor(m/e)*s/o.height,k=U-s/o.height,H=Math.sin(g.yaw)*.12,B=Math.cos(g.yaw)*.12,K=[[b[0]+H,S,b[1]+B,A,k],[_[0]+H,S,_[1]+B,L,k],[_[0]+H,I,_[1]+B,L,U],[b[0]+H,I,b[1]+B,A,U]];u.setHex(g.color);for(let X of[0,1,2,0,2,3])c.push(K[X][0],K[X][1],K[X][2]),h.push(K[X][3],K[X][4]),f.push(u.r,u.g,u.b)}let d=new Me;d.setAttribute("position",new Xt(c,3)),d.setAttribute("uv",new Xt(h,2)),d.setAttribute("color",new Xt(f,3));let p=new yn({map:l,vertexColors:!0,side:pn});return p.onBeforeCompile=g=>{g.uniforms.uNight=ve.night,g.fragmentShader=g.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNight;`).replace("#include <opaque_fragment>",`outgoingLight = outgoingLight * mix(.95, 2.1, uNight) + vec3(.012, .014, .016);
#include <opaque_fragment>`)},new $t(d,p)}function v0(i,t){let e=new rn,n=Nn(77),s=new Bo;e.add(o0(i)),a0(i,e);for(let c of i.buildings)s0(s.at(c.x,c.z),c,n);for(let c of i.trees)x0(s.at(c.x,c.z),c);for(let c of i.containers)Bu(s.at(c.x,c.z),c);for(let c of i.fences)u0(s.at((c.x0+c.x1)/2,(c.z0+c.z1)/2),c);for(let c of i.ramps)f0(s.at(c.x,c.z),c);let r=[];for(let c of i.landmarks)(p0[c.kind]??(()=>{}))(s.at(c.x,c.z??0),c,n,s,r);let o=new Bo;l0(o,i);for(let c of o.meshes(t))c.receiveShadow=!0,c.layers.set(1),e.add(c);d0(s);for(let c of s.meshes(t))c.castShadow=!0,c.receiveShadow=!0,e.add(c);let a=new $t(new Hi(2600,nn*2).rotateX(-Math.PI/2),e0());a.position.y=Ee,a.layers.set(1),e.add(a);let l=i.landmarks.filter(c=>c.kind==="pond");for(let c of l){let h=new $t(new ao(1,40).rotateX(-Math.PI/2),a.material);h.scale.set(c.rx,1,c.rz),h.position.set(c.x,ke+.03,c.z),h.layers.set(1),e.add(h)}return e.add(_0(i)),{root:e,water:a,ship:m0(t,e,n)}}var jn={color:1120285,rough:.08,metal:.6},Xe={color:1447962,rough:.8},Xu={color:16773840,glow:-3.2,rough:.1},qu={color:12850188,glow:-.9,rough:.2},y0={color:15909424,rough:.5},Ns={hatch:{hood:.92,belt:.95,roof:1.5,cab:[-.46,-.36,.06,.27]},sedan:{hood:.88,belt:.92,roof:1.42,cab:[-.33,-.17,.08,.26]},estate:{hood:.88,belt:.92,roof:1.46,cab:[-.47,-.4,.08,.26]},suv:{hood:1.1,belt:1.16,roof:1.84,cab:[-.47,-.41,.1,.24]},sport:{hood:.74,belt:.8,roof:1.18,cab:[-.36,-.12,.04,.27]},limo:{hood:.9,belt:.94,roof:1.44,cab:[-.38,-.27,.14,.27]}};Ns.taxi=Ns.sedan;Ns.wacht=Ns.estate;function wn(i,t,e,n,s=.93){return[i,[[-t*.9,e],[-t,e+.14],[-t,(e+n)*.56],[-t*s,n],[t*s,n],[t,(e+n)*.56],[t,e+.14],[t*.9,e]]]}function _y(i,t,e){let n=new Sn,s=t.w/2,r=t.l,o={color:e,rough:.28,metal:.35};if(t.bike)return vy(n,i,e).build();if(Ns[i]){let a=Ns[i],l=i==="suv"?.36:.24;n.loft([wn(-r*.5,s*.86,l+.12,a.belt-.12),wn(-r*.47,s*.96,l,a.belt-.02),wn(-r*.3,s,l,a.belt),wn(r*.24,s,l,a.belt-.01),wn(r*.42,s*.96,l,a.hood-.08),wn(r*.485,s*.9,l+.04,a.hood-.2),wn(r*.5,s*.82,l+.1,a.hood-.32)],o);let[c,h,f,u]=a.cab.map(M=>M*r),d=a.belt-.03,p=a.roof,g=s*.93,m=s*.74,x=[[-g,d,c],[g,d,c],[g,d,u],[-g,d,u]],v=[[-m,p,h],[m,p,h],[m,p,f],[-m,p,f]];n.quad(x[1],x[0],v[0],v[1],jn),n.quad(x[3],x[2],v[2],v[3],jn),n.quad(x[2],x[1],v[1],v[2],jn),n.quad(x[0],x[3],v[3],v[0],jn),n.quad([-m,p,f],[m,p,f],[m,p,h],[-m,p,h],o),n.quad([-m*.9,p+.05,f-.12],[m*.9,p+.05,f-.12],[m*.9,p+.05,h+.12],[-m*.9,p+.05,h+.12],o);for(let M of[0,1,2,3])n.beam(x[M],v[M],.09,o);let y=(c+u)/2-.05;for(let M of[-1,1])n.beam([M*g,d,y],[M*m,p,(h+f)/2],.09,o),n.beam([M*m,p,h],[M*m,p,f],.08,o),n.box(M*(s+.09),a.belt-.02,u-.35,.18,.15,.12,o);if(Hu(n,s,r,a.hood-.36,a.belt-.32),Gu(n,s,r,i==="suv"?.42:.37),i==="sport"){n.box(0,.98,-r*.45,s*1.8,.05,.32,Xe);for(let M of[-1,1])n.box(M*.6,.76,-r*.45,.06,.24,.2,Xe)}if(i==="taxi"&&n.box(0,p+.05,.1,.62,.18,.2,{color:3989759,glow:-2}),i==="hatch"&&e===15906354)for(let M of[-1,1])n.box(M*.32,a.hood-.02,r*.33,.16,.025,r*.26,{color:2369836});i==="wacht"&&(Vu(n,s,r,.5,.8),Wu(n,p+.05,-.1,s))}else if(i==="van"||i==="wachtbus"){let a=t.h;n.loft([wn(-r*.5,s*.97,.34,a-.05,.94),wn(r*.2,s,.34,a,.94)],o),n.loft([wn(r*.2,s,.34,1.25),wn(r*.44,s*.97,.34,1.12),wn(r*.5,s*.86,.42,.9)],o);let l=[r*.2,r*.37],c=s*.9;n.quad([-c,1.2,l[1]],[c,1.2,l[1]],[c,a-.1,l[0]],[-c,a-.1,l[0]],jn);for(let h of[-1,1]){let f=[[h*c,1.2,l[1]],[h*c,1.2,l[0]-.1],[h*c,a-.1,l[0]]];h>0?n.tri(f[0],f[1],f[2],jn):n.tri(f[1],f[0],f[2],jn),n.box(h*(s+.005),1.35,r*.08,.02,.6,.95,jn)}Hu(n,s,r,.72,1),Gu(n,s,r,.38),i==="wachtbus"&&(Vu(n,s,r,.75,1.15),Wu(n,a,r*.12,s))}else if(i==="truck"||i==="spuit"){let a=t.h,l=r*.5-2.1;n.box(0,.5,-.1,s*1.1,.25,r*.94,Xe),n.loft([wn(l,s*.98,.5,2.55),wn(r*.47,s*.98,.5,2.5),wn(r*.5,s*.93,.6,1.5)],i==="truck"?{...o}:{color:15922419,rough:.3}),n.quad([-s*.88,1.5,r*.503],[s*.88,1.5,r*.503],[s*.86,2.42,r*.476],[-s*.86,2.42,r*.476],jn);for(let c of[-1,1])n.box(c*(s*.985),1.5,r*.5-1.15,.03,.75,.9,jn);i==="truck"?n.box(0,.75,(l-.15-r/2)/2,s*2,a-.75,r/2+l-.15,{color:14210506,rough:.6}):(n.box(0,.75,(l-.2-r/2)/2,s*1.9,1.9,r/2+l-.2,{color:2060171,rough:.3,metal:.3}),Vu(n,s,r,1,1.5),n.cyl(0,2.6,l-1,.5,.4,.35,10,Xe),n.beam([0,3,l-1],[0,3.15,l+1],.26,Xe),Wu(n,2.56,r*.36,s)),Hu(n,s,r,.75,.75),Gu(n,s,r,.5)}return n.build()}function Hu(i,t,e,n,s){for(let r of[-1,1])i.box(r*t*.66,n,e*.488,t*.4,.16,.09,Xu),i.box(r*t*.72,s,-e*.492,t*.34,.16,.07,qu);i.box(0,.42,e*.5,.5,.11,.03,y0),i.box(0,.55,-e*.502,.5,.11,.03,y0),i.box(0,.27,e*.48,t*1.7,.13,.14,Xe),i.box(0,.27,-e*.49,t*1.75,.15,.1,Xe)}function Gu(i,t,e,n){for(let s of[-1,1])for(let r of[e*.31,-e*.3])for(let o=0;o<9;o++){let a=Math.PI*(o/9),l=Math.PI*((o+1)/9),c=n+.07,h=s*(t+.006),f=[[h,.18,r],[h,.3+Math.sin(a)*c,r+Math.cos(a)*c],[h,.3+Math.sin(l)*c,r+Math.cos(l)*c]];s>0?i.tri(f[0],f[2],f[1],Xe):i.tri(f[0],f[1],f[2],Xe)}}function Vu(i,t,e,n,s){let r=Math.round(e/.55),o=(s-n)/2;for(let a=1;a<r-1;a++)for(let l of[0,1])for(let c of[-1,1])i.box(c*(t+.004),n+l*o,-e/2+(a+.5)*(e/r),.02,o,e/r,{color:(a+l)%2?1210223:15130698,rough:.35,glow:-.12})}function Wu(i,t,e,n){i.box(0,t,e,n*1.3,.13,.28,{color:1845845,rough:.1})}function vy(i,t,e){let n={color:e,rough:.35,metal:.4},s={color:12172735,metal:.8,rough:.3},r=-.55,o=t==="bakfiets"?1:.55,a=t==="bakfiets"?.3:.4;return i.beam([0,.36,0],[0,.92,-.28],.045,n),i.beam([0,.36,0],[0,.34,r],.03,n),i.beam([0,.85,-.25],[0,.34,r],.03,n),i.beam([0,.36,0],[0,.82,a],.05,n),i.beam([0,1.04,a-.05],[0,.34,t==="bakfiets"?a+.12:o],.045,n),i.beam([-.27,1.06,a-.14],[0,1.06,a-.02],.035,s),i.beam([.27,1.06,a-.14],[0,1.06,a-.02],.035,s),i.box(0,.93,-.32,.16,.07,.26,Xe),i.box(0,.7,r-.02,.14,.03,.42,s),i.box(0,.62,o-.1,.06,.08,.05,Xu),i.box(0,.62,r-.3,.06,.06,.04,qu),t==="bakfiets"&&(i.box(0,.34,.72,.72,.5,.72,{color:10119996,rough:.8,top:3811868}),i.beam([0,.36,0],[0,.34,o],.05,n)),i}function M0(i,t,e){let n=new Sn;if(e){for(let s=0;s<16;s++){let r=s/16*6.283,o=(s+1)/16*6.283;n.beam([0,Math.cos(r)*i,Math.sin(r)*i],[0,Math.cos(o)*i,Math.sin(o)*i],.045,Xe),s%2&&n.beam([0,0,0],[0,Math.cos(r)*i,Math.sin(r)*i],.008,{color:11184810})}return n.build()}n.mat=new Qt().makeRotationZ(Math.PI/2).setPosition(t/2,0,0),n.cyl(0,0,0,i,i,t,14,{...Xe,under:!0},!1),n.mat=null;for(let s of[-1,1])for(let r=0;r<5;r++){let o=r/5*6.283;n.beam([s*(t/2+.006),0,0],[s*(t/2+.006),Math.cos(o)*i*.66,Math.sin(o)*i*.66],.1,{color:11843770,metal:.8,rough:.3},.03)}return n.build()}var b0=new Qt,S0=new Qt,w0=new Qt,yy=new vn,E0=new hn,T0=new F,My=new F(1,1,1),Rc=class{constructor(t,e){this.scene=t,this.solid=e,this.cache=new Map,this.map=new Map,this.brake=new yn({color:new Lt(5,.25,.12)}),this.blue=[new yn({color:new Lt(.4,1.4,9)}),new yn({color:660016})],this.wheels=this.inst(M0(.33,.22),420),this.rims=this.inst(M0(.33,.04,!0),260),this.trams=[]}inst(t,e){let n=new Jn(t,this.solid,e);return n.frustumCulled=!1,n.count=0,n.castShadow=!0,this.scene.add(n),n}geometry(t){let e=`${t.type}:${t.color}`;return this.cache.has(e)||this.cache.set(e,_y(t.type,t.spec,t.color)),this.cache.get(e)}make(t){let e=new rn;e.rotation.order="YXZ";let n=new $t(this.geometry(t),this.solid);n.castShadow=!0,n.receiveShadow=!0,e.add(n);let s={v:t,g:e,body:n,color:t.color,dents:0,lift:0};if(!t.spec.bike){let r=new Sn,o=t.spec.w/2,a=t.type==="truck"||t.type==="spuit"?.74:t.type==="van"||t.type==="wachtbus"?.99:(Ns[t.type]?.belt??1)-.33;for(let l of[-1,1])r.box(l*o*.72,a,-t.spec.l*.497,o*.36,.18,.07,{});s.stop=new $t(r.build(),this.brake),s.stop.visible=!1,e.add(s.stop)}if(t.spec.police){let r=t.type==="wacht"?1.51:t.type==="wachtbus"?t.spec.h:2.56,o=t.type==="wacht"?-.1:t.type==="wachtbus"?t.spec.l*.12:t.spec.l*.36;s.bars=[-1,1].map(a=>{let l=new $t(new un(.42,.15,.26),this.blue[1]);return l.position.set(a*t.spec.w*.22,r+.08,o),e.add(l),l})}return this.scene.add(e),s}dent(t){t.own||(t.body.geometry=t.body.geometry.clone(),t.own=!0);let e=t.body.geometry.attributes.position;for(;t.dents<t.v.dents.length;t.dents++){let n=t.v.dents[t.dents],s=-n.x,r=Math.hypot(s,n.z)||1;for(let o=0;o<e.count;o++){let a=e.getX(o),l=e.getY(o),c=e.getZ(o),h=Math.hypot(a-s,(l-.7)*.7,c-n.z);if(h>1.15)continue;let f=(1-h/1.15)*n.p,u=Math.sin(a*31+l*17+c*23)*.3+.8;e.setXYZ(o,a-s/r*f*u,l-f*.12*u,c-n.z/r*f*u)}}e.needsUpdate=!0,t.body.geometry.computeVertexNormals()}update(t,e,n){for(let[o,a]of this.map)(o.gone||!t.vehicles.includes(o))&&(this.scene.remove(a.g),a.own&&a.body.geometry.dispose(),this.map.delete(o));let s=0,r=0;for(let o of t.vehicles){let a=this.map.get(o);a||(a=this.make(o),this.map.set(o,a)),a.color!==o.color&&(a.color=o.color,a.own&&a.body.geometry.dispose(),a.own=!1,a.dents=o.dents.length,a.body.geometry=this.geometry(o)),o.dents.length>a.dents&&this.dent(a);let c=o.y<.02&&o.grounded&&!o.sunk?t.city.footHeight(o.x,o.z):0;a.lift+=(c-a.lift)*Math.min(1,16*e);let h=o.driver&&!o.spec.bike?Math.sin(n*40+o.id)*.003:0;a.g.position.set(o.x,o.y+a.lift+h,o.z);let f=o.driver||!(o.wreck||o.asleep)?o.lean:o.wreck?1.3:.16;if(a.g.rotation.set(o.pitch,o.yaw,o.spec.bike?f:0),a.g.updateMatrix(),w0.copy(a.g.matrix),o.spec.bike||(a.g.position.y+=o.heave,a.g.rotation.set(o.pitch+o.dive,o.yaw,o.roll)),a.stop&&(a.stop.visible=!!o.driver&&(o.brake>.05||o.hand&&o.driver!==null)&&!o.wreck),a.bars){let m=Math.floor(n*7)%2;a.bars[0].material=this.blue[o.siren&&m?0:1],a.bars[1].material=this.blue[o.siren&&!m?0:1]}a.g.updateMatrix();let u=o.spec,d=u.h>3?1.5:u.h>1.8?1.15:1,p=.33*d,g=u.bike?o.type==="bakfiets"?[[0,1,1,.75],[0,-.55,0,1]]:[[0,.55,1,1],[0,-.55,0,1]]:[[-1,.31,1,d],[1,.31,1,d],[-1,-.3,0,d],[1,-.3,0,d]];for(let[m,x,v,y]of g){let M=u.bike?this.rims:this.wheels;if((u.bike?r:s)>=M.instanceMatrix.count)break;E0.set(o.wheelSpin/(u.bike?1:d),v?-o.steerAngle:0,0,"YXZ"),T0.set(m*(u.w/2-.1),p*(u.bike?y:1),u.bike?x:x*u.l),b0.compose(T0,yy.setFromEuler(E0),My.clone().multiplyScalar(y)),S0.multiplyMatrices(w0,b0),M.setMatrixAt(u.bike?r++:s++,S0)}}this.wheels.count=s,this.rims.count=r,this.wheels.instanceMatrix.needsUpdate=!0,this.rims.instanceMatrix.needsUpdate=!0,this.updateTrams(t)}updateTrams(t){t.trams.forEach((e,n)=>{this.trams[n]??=e.cars.map((s,r)=>{let o=new $t(by(r),this.solid);return o.castShadow=!0,o.rotation.order="YXZ",this.scene.add(o),o}),e.cars.forEach((s,r)=>{let o=this.trams[n][r];o.visible=!s.hidden,o.position.set(s.x,s.y,s.z),o.rotation.set(s.pitch,s.yaw,0)})})}};function by(i){let t=new Sn,e={color:15328470,rough:.35,metal:.1},n={color:2060139,rough:.35,metal:.2},s=(o,a,l)=>wn(o,a,.3,l,.92),r=[[-5,1.22,3.2],[5,1.22,3.2]];i===0&&(r[1]=[3.6,1.22,3.2],r.push([4.7,1.1,2.9],[5.1,.95,1.7])),i===2&&(r[0]=[-3.6,1.22,3.2],r.unshift([-5.1,.95,1.7],[-4.7,1.1,2.9])),t.loft(r.map(o=>s(...o)),e);for(let o of[-1,1])t.box(o*1.225,.45,0,.03,.75,7,n),t.box(o*1.23,1.35,0,.03,1.2,7.2,{color:16769192,fac:[1.2,1.2,.9,.86],seed:-30,rough:.1}),t.box(o*1.235,2.7,0,.03,.14,7.4,{color:15906354});if(t.box(0,3.2,0,1.5,.3,5,{color:9080723}),i===0){t.quad([-.9,1.75,5.12],[.9,1.75,5.12],[1,2.85,4.76],[-1,2.85,4.76],jn);for(let o of[-1,1])t.box(o*.7,.9,5.06,.26,.18,.1,Xu)}if(i===2)for(let o of[-1,1])t.box(o*.7,.9,-5.08,.26,.2,.08,qu);return i===1&&(t.beam([0,3.5,-.8],[0,4.6,.3],.08,Xe),t.beam([0,4.6,.3],[0,5.4,-.5],.08,Xe),t.box(0,5.4,-.5,1.4,.06,.1,Xe)),t.build()}function A0(i){let t=new Sn,e={color:15922419,rough:.35};t.ball(0,0,.6,1.5,e,.85,2),t.ball(0,.15,1.35,1.1,jn,.8,2),t.beam([0,.3,-.6],[0,.6,-6],.55,e,.6),t.beam([0,.4,-5.8],[0,1.9,-6.6],.2,{color:1210223},.9),t.box(0,1.2,0,.5,.5,.9,Xe);for(let o of[-1,1]){t.beam([o*1,-1.6,-1.6],[o*1,-1.6,2.2],.1,Xe);for(let a of[-.7,1.2])t.beam([o*.6,-.9,a],[o*1,-1.6,a],.08,Xe);t.box(o*1.32,-.3,0,.04,.4,1.6,{color:15130698})}let n=new $t(t.build(),i);n.castShadow=!0;let s=new Sn;s.box(0,0,0,.28,.05,10.5,Xe),s.box(0,0,0,10.5,.05,.28,Xe);let r=new $t(s.build(),i);return r.position.y=1.8,n.add(r),n.userData.rotor=r,n}var Yu=new Qt,Ho=new vn,Ci=new hn,Cc=new F,Zu=new F(1,1,1),R0=new Lt,ks=96,Go=(i,t)=>new oo(i,t,3,8).translate(0,-t/2,0),Ic=class{constructor(t){this.scene=t;let e=new Be({roughness:.75}),n=new Be({roughness:.35,side:pn}),s=(a,l=e,c=ks)=>{let h=new Jn(a,l,c);return h.frustumCulled=!1,h.castShadow=!0,h.count=0,h.setColorAt(0,R0.setHex(16777215)),t.add(h),h},r=new Mn(.2,.17,.5,10).scale(1,1,.68).translate(0,.27,0),o=new Bi(.72,.3,8,1,!0).translate(0,.15,0);this.p={torso:s(r),chest:s(new fn(.205,10,6).scale(1,.55,.7).translate(0,.5,0)),skirt:s(new Mn(.19,.29,.42,10,1,!0).scale(1,1,.78).translate(0,-.14,0),n),head:s(new fn(.125,12,9).scale(.92,1.1,1).translate(0,.09,0)),nose:s(new fn(.026,6,5).translate(0,.08,.125)),hair:s(new fn(.138,10,7,0,6.3,0,1.75).scale(.95,1.12,1.02).translate(0,.1,-.02)),braid:s(Go(.045,.34).translate(0,.06,-.13)),hood:s(new fn(.17,10,8,0,6.3,0,1.9).scale(1,1.12,1.08).rotateX(-.42).translate(0,.08,-.03),n),beanie:s(new fn(.146,10,6,0,6.3,0,1.35).scale(.95,1.2,1).translate(0,.1,-.01)),brim:s(new un(.2,.02,.15).translate(0,.16,.16)),upper:s(Go(.058,.24),e,ks*2),fore:s(Go(.048,.22),e,ks*2),hand:s(new fn(.052,7,6).translate(0,-.27,0),e,ks*2),thigh:s(Go(.082,.34),e,ks*2),shin:s(Go(.064,.34),e,ks*2),shoe:s(new un(.11,.08,.27).translate(0,-.42,.06),e,ks*2),vest:s(new Mn(.21,.185,.36,10,1,!0).scale(1,1,.72).translate(0,.32,0),n),brolly:s(o,n),stick:s(new Mn(.012,.012,.95,5).translate(0,-.2,0)),rolled:s(new Bi(.05,.85,6).translate(0,.42,0)),pipe:s(new Mn(.055,.055,1.15,8,1,!0).rotateX(Math.PI/2).translate(0,0,.2),n)}}put(t,e,n){let s=this.p[t];s.count>=s.instanceMatrix.count||(s.setMatrixAt(s.count,e),s.setColorAt(s.count,R0.setHex(n)),s.count++)}begin(){for(let t in this.p)this.p[t].count=0}end(){for(let t in this.p){let e=this.p[t];e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)}}joint(t,e,n,s,r,o,a){return Ci.set(r,o,a,"YXZ"),new Qt().multiplyMatrices(t,Yu.compose(Cc.set(e,n,s),Ho.setFromEuler(Ci),Zu))}draw(t,e,n={}){let s=t.look,r=s.scale??1,o=.88,a=0,l=0,c=0,h=0,f=0,u=.06,d=.06,p=.2,g=.2,m=.07,x=.07,v=0,y=0,M=Math.min(1,Math.max(0,(t.gait-2)/3)),w=Math.min(1,t.gait/1.3)*(.5+M*.45),b=t.phase,_=t.act>0?t.actKind:null;if(n.sit==="bike"){o=.98,a=.32;let B=t.phase*.9;l=-1-Math.sin(B)*.42,c=-1+Math.sin(B)*.42,h=1.25+Math.cos(B)*.42,f=1.25-Math.cos(B)*.42,u=d=-1.05,p=g=.12,y=-.25}else if(t.down>0&&!t.swim)o=.2,l=.35,c=-.45,h=.5,f=.9,u=-2.4,d=-1.2,m=.7,x=.9;else if(t.swim)a=1.15,o=1.1,l=Math.sin(e*5)*.4,c=-l,u=-2.4+Math.sin(e*3)*.8,d=-2.4-Math.sin(e*3)*.8,y=-.9;else if(t.airborne&&t.y>.6)l=-.7,c=.25,h=1,f=.7,u=d=-.6,m=x=.7;else if(l=-Math.sin(b)*w,c=Math.sin(b)*w,h=Math.max(0,Math.sin(b-1.35+Math.PI))*w*1.5,f=Math.max(0,Math.sin(b-1.35))*w*1.5,u=Math.sin(b)*w*.9,d=-Math.sin(b)*w*.9,p=.25+M*1.1,g=p,a=.03+M*.17,o=.88-w*.035+Math.abs(Math.cos(b))*w*.045,v=Math.sin(b)*w*.05,w<.1){let B=Math.sin(e*1.8+(t.id??0))*.02;u+=B,d-=B,y=B*2}if(n.talk&&(d=-.7+Math.sin(e*6)*.25,g=1.2,y=Math.sin(e*5)*.06),_==="punch"){let B=Math.sin(Math.min(1,t.act/.36)*Math.PI);d=-1.5*B,g=1.5-1.4*B,u=-.7,p=1.7,a+=.12*B}if(_==="swing"&&(d=-2.7+(1-t.act/.5)*2.6,g=.2,a+=.1),_==="throw"){let B=t.act/.5;d=-2.9+(1-B)*2.4,g=.5*B}let S=n.item==="pijl"&&!n.sit;S&&(t.aiming||_==="shoot")?(d=-1.45,g=.5,u=-1.3,p=.6,m=-.35):_==="shoot"&&(d=u=-1.5,g=p=.05,m=x=-.15);let I=new Qt;t.down>0&&!t.swim?(Ci.set(t.airborne?-1.1-Math.sin(e*9)*.3:-Math.PI/2,t.fallYaw+Math.PI,0,"YXZ"),I.compose(Cc.set(t.x,t.y+.12,t.z),Ho.setFromEuler(Ci),new F(r,r,r)),I.multiply(Yu.makeTranslation(0,-.7,0)),o=.88):(Ci.set(n.pitch??0,t.yaw,n.lean??0,"YXZ"),I.compose(Cc.set(t.x,t.y+(n.sit,0),t.z),Ho.setFromEuler(Ci),new F(r,r,r)),n.sit==="bike"&&I.multiply(Yu.makeTranslation(0,.02,-.3)));let A=this.joint(I,0,o,0,0,0,v),L=this.joint(A,0,0,0,a,0,-v);this.put("torso",L,s.coat),this.put("chest",L,s.coat),s.braid&&this.put("skirt",A,s.coat),s.vest&&this.put("vest",L,s.vest);let U=this.joint(L,0,.62,.02,y-a*.6,0,0);this.put("head",U,s.skin),this.put("nose",U,s.skin),this.put("hair",U,s.hair),s.braid&&this.put("braid",U,s.hair),s.hat==="hood"&&n.rain&&!t.brolly?this.put("hood",U,s.hatColor):(s.hat==="beanie"||s.hat==="cap"||s.hat==="helmet")&&(this.put("beanie",U,s.hatColor),s.hat!=="beanie"&&this.put("brim",U,s.hatColor));let H=n.umbrella;H&&(d=-.95,g=1.35,x=.05);for(let[B,K,X,Q]of[[1,u,p,m],[-1,d,g,x]]){let Z=this.joint(L,B*.212,.48,0,K-a,0,B*Q);this.put("upper",Z,s.coat);let et=this.joint(Z,0,-.26,0,-X,0,0);if(this.put("fore",et,s.coat),this.put("hand",et,s.skin),B<0){if(H){Ci.set(0,t.yaw,0,"YXZ");let ht=new F(0,-.27,0).applyMatrix4(et),wt=new Qt().compose(Cc.set(ht.x,ht.y+.62,ht.z),Ho.setFromEuler(Ci),Zu);this.put("brolly",wt,H),this.put("stick",wt,3355443)}else if(n.item==="brolly")this.put("rolled",this.joint(et,0,-.27,0,_==="swing"?2.2:2.6,0,0),s.brolly);else if(S){Ci.set(t.aiming?-Math.asin(Math.max(-.9,Math.min(.9,t.aim.y))):.6,t.yaw,0,"YXZ");let ht=new F(0,-.27,0).applyMatrix4(et);this.put("pipe",new Qt().compose(ht,Ho.setFromEuler(Ci),Zu),12172735)}}}for(let[B,K,X]of[[1,l,h],[-1,c,f]]){let Q=this.joint(A,B*.095,0,0,K,0,0);this.put("thigh",Q,s.pants);let Z=this.joint(Q,0,-.42,0,X,0,0);this.put("shin",Z,s.pants),this.put("shoe",Z,1776670)}}update(t,e,n){this.begin();for(let o of t.peds)this.draw(o,e,{rain:n,umbrella:o.look.brolly&&n>.25&&o.down<=0&&o.state!=="flee"&&!o.swim&&o.role==="ped"&&!o.name?o.look.brolly:null,talk:o.name&&t.story.line?.who===o.name});for(let o of t.vehicles)!o.spec.bike||!o.driver||o.driver===t.player||this.draw({x:o.x,y:o.y,z:o.z,yaw:o.yaw,look:o.driver.look,phase:o.wheelSpin*.35,gait:0,act:0,down:0},e,{sit:"bike",lean:o.lean,pitch:o.pitch,rain:n});let s=t.player,r=s.vehicle;s.state==="crane"||(!r||r.spec.bike)&&this.draw(s,e,{rain:n,item:r?null:Ki[s.item].id,umbrella:s.brolly?s.look.brolly:null,sit:r?"bike":null,lean:r?.lean,pitch:r?.pitch,talk:t.story.line?.who==="Sjaan"&&t.cutscene}),this.end()}};var Pc={color:1447962,rough:.8},C0=new Qt,I0=new vn,zc=new hn,P0=new F,z0=new F(1,1,1),Sy={bin(i){i.cyl(0,0,0,.26,.3,.95,10,{color:3104080,top:1118481})},bollard(i){i.cyl(0,0,0,.13,.1,.8,8,{color:2369836}),i.cyl(0,.6,0,.125,.12,.09,8,{color:15328470})},bench(i){for(let t=0;t<3;t++)i.box(0,.45,-.18+t*.17,1.9,.05,.14,{color:9067060});for(let t=0;t<2;t++)i.box(0,.62+t*.2,-.3,1.9,.14,.05,{color:9067060});for(let t of[-1,1])i.box(t*.75,0,0,.08,.45,.5,{color:2369836})},rack(i){for(let t=-2;t<=2;t++)i.beam([t*.6,0,0],[t*.6,.7,0],.05,{color:12172735,metal:.8,rough:.3}),i.beam([t*.6,.7,0],[t*.6,.7,.5],.05,{color:12172735,metal:.8,rough:.3}),i.beam([t*.6,.7,.5],[t*.6,0,.5],.05,{color:12172735,metal:.8,rough:.3})},table(i){i.cyl(0,.72,0,.45,.45,.05,10,{color:15328470,under:!0}),i.cyl(0,0,0,.05,.05,.72,6,Pc);for(let t of[-1,1])i.box(t*.8,.4,0,.42,.05,.42,{color:14243131}),i.box(t*1,.45,0,.05,.45,.42,{color:14243131}),i.box(t*.8,0,0,.3,.4,.3,Pc);i.cyl(0,.77,0,.03,.03,1.5,5,Pc),i.cyl(0,2.1,0,1.3,.05,.45,8,{color:15906354,under:!0})},stall(i){i.box(0,0,0,2.8,.95,1.5,{color:8017462,top:14267242});for(let t of[-1,1])for(let e of[-1,1])i.box(t*1.3,0,e*.7,.07,2.2,.07,Pc);for(let t=0;t<6;t++)i.quad([-1.6+t*.533,2.1,1.3],[-1.6+(t+1)*.533,2.1,1.3],[-1.6+(t+1)*.533,2.6,-.9],[-1.6+t*.533,2.6,-.9],{color:t%2?15328470:14243131});for(let t=0;t<10;t++)i.ball(-1.2+t*.27,1.05,Math.sin(t*5)*.4,.14,{color:[14243131,15901242,5999162,15913546][t%4]},1,0)},lamp(i){i.cyl(0,0,0,.12,.07,6.6,6,{color:2830645,metal:.4}),i.beam([0,6.5,0],[0,6.9,1.5],.09,{color:2830645}),i.box(0,6.78,1.7,.34,.12,.7,{color:2830645}),i.box(0,6.74,1.7,.26,.05,.56,{color:16760440,glow:-6,under:!0})}},Lc=class{constructor(t,e,n){this.sets={},this.grid=new Map,this.flying=[];let s={};for(let r of e.props)(s[r.kind]??=[]).push({x:r.x,z:r.z,y:ke,yaw:r.yaw,kind:r.kind,loose:r.kind!=="stall"});s.lamp=e.lamps.map(r=>({x:r.x,z:r.z,y:r.fixed?r.y:ke,yaw:r.yaw,kind:"lamp",loose:!r.fixed,tall:!0}));for(let r in s){let o=new Sn;Sy[r](o);let a=new Jn(o.build(),n,s[r].length);a.castShadow=!0,a.receiveShadow=!0,a.frustumCulled=!1,s[r].forEach((l,c)=>{if(l.i=c,l.m=a,zc.set(0,l.yaw,0,"YXZ"),a.setMatrixAt(c,C0.compose(P0.set(l.x,l.y,l.z),I0.setFromEuler(zc),z0)),l.loose){let h=`${Math.floor(l.x/8)},${Math.floor(l.z/8)}`;this.grid.has(h)||this.grid.set(h,[]),this.grid.get(h).push(l)}}),t.add(a),this.sets[r]=a}this.lamps=s.lamp}update(t,e,n){for(let s of t.vehicles)if(!(s.speed<3||s.y>1||s.sunk||s.spec.bike))for(let r=-1;r<=1;r++)for(let o=-1;o<=1;o++)for(let a of this.grid.get(`${Math.floor(s.x/8)+r},${Math.floor(s.z/8)+o}`)??[]){if(a.hit)continue;let l=a.x-s.x,c=a.z-s.z,h=Math.abs(l*s.cos-c*s.sin),f=Math.abs(l*s.sin+c*s.cos);if(h>s.hx+.2||f>s.hz+.2)continue;a.hit=!0,a.p=[a.x,a.y,a.z],a.v=[s.vx*.75,a.tall?1.5:3+s.speed*.12,s.vz*.75],a.r=[0,0,0],a.w=[s.vz*.16,(Math.random()-.5)*5,-s.vx*.16],a.t=5,this.flying.push(a),n.sound(a.tall?"clunk":"dent",a.x,a.z,.6),n.burst("spark",a.x,.7,a.z,.4);let u=a.tall?.94:.985;s.vx*=u,s.vz*=u,s===t.player.vehicle&&n.shake(.12)}for(let s of this.flying){s.t-=e,s.v[1]-=16*e;for(let r=0;r<3;r++)s.p[r]+=s.v[r]*e,s.r[r]+=s.w[r]*e;if(s.p[1]<.15){s.p[1]=.15,s.v[1]*=-.3,s.v[0]*=.8,s.v[2]*=.8;for(let r=0;r<3;r++)s.w[r]*=.72;s.tall&&(s.r[0]+=(Math.sign(s.r[0]||1)*1.57-s.r[0])*.2)}zc.set(s.r[0],s.yaw+s.r[1],s.r[2],"YXZ"),s.m.setMatrixAt(s.i,C0.compose(P0.set(...s.p),I0.setFromEuler(zc),z0)),s.m.instanceMatrix.needsUpdate=!0}this.flying=this.flying.filter(s=>s.t>0)}};function $u(i,t=128){let e=document.createElement("canvas");e.width=e.height=t;let n=e.getContext("2d"),s=n.createRadialGradient(t/2,t/2,0,t/2,t/2,t/2);for(let[o,a]of i)s.addColorStop(o,a);n.fillStyle=s,n.fillRect(0,0,t,t);let r=new Ts(e);return r.colorSpace=cn,r}var Dc=class{constructor(t,e=5200){let n=new Float32Array(e*6),s=new Float32Array(e*2);for(let o=0;o<e;o++){let a=Math.random(),l=Math.random(),c=Math.random();n.set([a,l,c,a,l,c],o*6),s.set([0,1],o*2)}let r=new Me;r.setAttribute("position",new Ue(n,3)),r.setAttribute("end",new Ue(s,1)),this.m=new Ie({transparent:!0,depthWrite:!1,uniforms:{uTime:ve.time,cam:{value:new F},wind:{value:new Ot(1.6,.7)},amount:{value:1},tint:{value:new Lt(.6,.7,.75)}},vertexShader:`attribute float end; uniform float uTime; uniform vec3 cam; uniform vec2 wind; varying float a;
        void main(){ vec3 box = vec3(34., 20., 34.); vec3 fall = vec3(wind.x, -17., wind.y); vec3 p = position * box + fall * uTime * (.85 + .3 * position.x);
          vec3 q = mod(p - cam + box * .5, box) - box * .5 + cam; q -= fall * .028 * end; vec4 v = viewMatrix * vec4(q, 1.);
          float d = length(v.xyz); a = (1. - end * .9) * smoothstep(17., 6., d) * smoothstep(.6, 2.5, d); gl_Position = projectionMatrix * v; }`,fragmentShader:"uniform float amount; uniform vec3 tint; varying float a; void main(){ gl_FragColor = vec4(tint, a * .34 * amount); }"}),this.o=new no(r,this.m),this.o.frustumCulled=!1,this.o.layers.set(1),t.add(this.o)}update(t,e){this.m.uniforms.cam.value.copy(t),this.m.uniforms.amount.value=e,this.o.visible=e>.02}},Tr=2600,Nc=class{constructor(t){this.p=new Float32Array(Tr*3),this.c=new Float32Array(Tr*4),this.s=new Float32Array(Tr),this.d=Array.from({length:Tr},()=>({t:0})),this.i=0;let e=new Me;e.setAttribute("position",new Ue(this.p,3)),e.setAttribute("col",new Ue(this.c,4)),e.setAttribute("size",new Ue(this.s,1));let n=new Ie({transparent:!0,depthWrite:!1,blending:Tl,blendSrc:Al,blendDst:vo,uniforms:{h:{value:900}},vertexShader:"attribute vec4 col; attribute float size; varying vec4 c; uniform float h; void main(){ c = col; vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(size * h / -v.z, 420.); }",fragmentShader:"varying vec4 c; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float f = 1. - r * r; float a = abs(c.a) * f; gl_FragColor = c.a < 0. ? vec4(c.rgb * a, 0.) : vec4(c.rgb * a, a); }"});this.m=n,this.o=new fr(e,n),this.o.frustumCulled=!1,t.add(this.o)}add(t,e,n,s,r,o,a,l,c,h,f,u=0,d=.5,p=!1){let g=this.d[this.i];Object.assign(g,{x:t,y:e,z:n,vx:s,vy:r,vz:o,t:a,life:a,s0:l,s1:c,rgb:h,alpha:f,grav:u,drag:d,glow:p}),this.i=(this.i+1)%Tr}burst(t,e,n,s,r=1){let o=a=>(Math.random()-.5)*2*a;if(t==="spark")for(let a=0;a<14*r;a++)this.add(e,n,s,o(6),Math.random()*5,o(6),.25+Math.random()*.4,.07,.02,[9,4.5,1.2],1,14,.5,!0);else if(t==="splash")for(let a=0;a<40*r;a++)this.add(e+o(1.4),n,s+o(1.4),o(3),3+Math.random()*6*Math.min(1.6,r),o(3),.6+Math.random()*.7,.16,.5,[.55,.66,.7],.4,12);else if(t==="grease")for(let a=0;a<16;a++)this.add(e+o(1),n,s+o(1),o(3),2+Math.random()*3,o(3),.9,.14,.2,[.75,.5,.08],.9,12);else if(t==="stars")for(let a=0;a<7;a++)this.add(e,n,s,o(2.4),1.5+Math.random()*2,o(2.4),.55,.13,.05,[5,4,1],1,4,1,!0);else if(t==="explosion"){for(let a=0;a<46*r;a++)this.add(e+o(1),n+Math.random(),s+o(1),o(6),2+Math.random()*7,o(6),.35+Math.random()*.4,1.2,3.2,[7,2.4,.5],.55,-2,2,!0);for(let a=0;a<40*r;a++)this.add(e+o(1.4),n+Math.random()*2,s+o(1.4),o(3),2+Math.random()*3,o(3),1.6+Math.random()*1.6,1.4,5,[.05,.05,.055],.5,-1.2,1.2)}else if(t==="firework"){let a=[[9,1.2,1],[1,6,2],[1.4,3,9],[9,6,1.4],[8,1.6,7]],l=a[Math.floor(Math.random()*a.length)],c=a[Math.floor(Math.random()*a.length)];for(let h=0;h<170*r;h++){let f=Math.random()*6.283,u=Math.acos(1-2*Math.random()),d=8+Math.random()*5;this.add(e,n+.4,s,Math.sin(u)*Math.cos(f)*d,Math.cos(u)*d+2.5,Math.sin(u)*Math.sin(f)*d,.8+Math.random()*.8,.22,.05,h%2?l:c,1,5,1.5,!0)}for(let h=0;h<14;h++)this.add(e+o(1),n+.5,s+o(1),o(2),1+Math.random()*2,o(2),1.8,1,3.6,[.2,.2,.22],.3,-.8,1)}}update(t,e){this.m.uniforms.h.value=e*1.1;for(let n=0;n<Tr;n++){let s=this.d[n];if(s.t<=0){this.s[n]=0;continue}s.t-=t;let r=1-s.t/s.life,o=Math.exp(-s.drag*t);s.vx*=o,s.vz*=o,s.vy=s.vy*o-s.grav*t,s.x+=s.vx*t,s.y+=s.vy*t,s.z+=s.vz*t,s.y<.03&&s.vy<0&&s.y>-1&&(s.y=.03,s.vy*=-.3),this.p.set([s.x,s.y,s.z],n*3),this.s[n]=s.s0+(s.s1-s.s0)*r;let a=s.alpha*(1-r)*Math.min(1,r*12+(s.glow?1:0));this.c.set([s.rgb[0],s.rgb[1],s.rgb[2],s.glow?-a:a],n*4)}for(let n of["position","col","size"])this.o.geometry.attributes[n].needsUpdate=!0}},kc=class{constructor(t,e){this.tex=$u([[0,"rgba(255,255,255,1)"],[.18,"rgba(255,255,255,.42)"],[.5,"rgba(255,255,255,.1)"],[1,"rgba(255,255,255,0)"]]);let n=new yn({map:$u([[0,"rgba(255,255,255,.95)"],[.45,"rgba(255,255,255,.4)"],[1,"rgba(255,255,255,0)"]]),transparent:!0,blending:os,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,fog:!0}),s=new Hi(1,1).rotateX(-Math.PI/2);this.street=new Jn(s,n,e.lamps.length),this.street.layers.set(1),this.street.frustumCulled=!1;let r=new Ve;e.lamps.forEach((a,l)=>{r.position.set(a.x+Math.sin(a.yaw)*1.7,a.fixed?a.y+.06:.14,a.z+Math.cos(a.yaw)*1.7),r.scale.set(17,1,17),r.updateMatrix(),this.street.setMatrixAt(l,r.matrix)}),t.add(this.street),this.pool=n,this.beams=new Jn(s,n.clone(),140),this.beams.layers.set(1),this.beams.frustumCulled=!1,this.beams.count=0,this.beams.setColorAt(0,new Lt(1,1,1)),t.add(this.beams),this.max=1500,this.gp=new Float32Array(this.max*3),this.gc=new Float32Array(this.max*3),this.gs=new Float32Array(this.max);let o=new Me;o.setAttribute("position",new Ue(this.gp,3)),o.setAttribute("col",new Ue(this.gc,3)),o.setAttribute("size",new Ue(this.gs,1)),this.gm=new Ie({transparent:!0,depthWrite:!1,blending:os,uniforms:{map:{value:this.tex},h:{value:900},fog:{value:.004}},vertexShader:"attribute vec3 col; attribute float size; varying vec3 c; uniform float h, fog; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); float d = -v.z; c = col * exp(-d * fog); gl_Position = projectionMatrix * v; gl_PointSize = clamp(size * h / d, 1.5, 300.); }",fragmentShader:"uniform sampler2D map; varying vec3 c; void main(){ gl_FragColor = vec4(c * texture2D(map, gl_PointCoord).a, 1.); }"}),this.glow=new fr(o,this.gm),this.glow.frustumCulled=!1,t.add(this.glow),this.lamps=e.lamps,this.nodes=e.nodes.filter(a=>a.signal),this.o=r,this.city=e}add(t,e,n,s,r,o,a){let l=this.n;l>=this.max||(this.gp[l*3]=t,this.gp[l*3+1]=e,this.gp[l*3+2]=n,this.gc[l*3]=s,this.gc[l*3+1]=r,this.gc[l*3+2]=o,this.gs[l]=a,this.n++)}update(t,e,n,s,r,o){this.n=0;let a=Math.max(0,n-.15)/.85;this.gm.uniforms.h.value=o,this.pool.color.setRGB(.6*a,.33*a,.14*a),a>.01&&e.lamps.forEach(u=>{if(u.hit)return;Math.abs(u.x-s.x)+Math.abs(u.z-s.z)<420&&this.add(u.x+Math.sin(u.yaw)*1.7,u.y+6.7,u.z+Math.cos(u.yaw)*1.7,1.5*a,.8*a,.36*a,2.6)});for(let u of this.nodes)if(!(Math.abs(u.x-s.x)>170||Math.abs(u.z-s.z)>170))for(let[d,p,g,m]of[["n",-1,-1,"z"],["s",1,1,"z"],["w",-1,1,"x"],["e",1,-1,"x"]]){if(!u.legs[d])continue;let x=this.city.light(u,m,t.time),v=u.x+p*(u.hv+.8),y=u.z+g*(u.hh+.8);this.add(v,x==="r"?3.3:x==="y"?3:2.7,y,x==="g"?.1:2.4,x==="r"?.12:x==="y"?1.4:2.2,x==="g"?1.1:.05,.75)}let l=0,c=this.c??=new Lt,h=(u,d,p,g,m,x,v,y,M)=>{l>=140||(this.o.position.set(u,d,p),this.o.rotation.set(0,g,0),this.o.scale.set(m,1,x),this.o.updateMatrix(),this.beams.setMatrixAt(l,this.o.matrix),this.beams.setColorAt(l,c.setRGB(v,y,M)),l++)};for(let u of t.vehicles){if(!(u.driver&&u.alive)&&!u.siren||Math.abs(u.x-s.x)>230||Math.abs(u.z-s.z)>230)continue;let p=u.spec.l/2,g=u.spec.bike?0:u.spec.w*.33,m=a*(u.spec.bike?.4:1);if(m>.02){for(let x of u.spec.bike?[0]:[-1,1])this.add(u.x+u.sin*p+u.cos*x*g,u.y+.68,u.z+u.cos*p-u.sin*x*g,1.5*m,1.35*m,1.05*m,1.1),this.add(u.x-u.sin*p+u.cos*x*g,u.y+.72,u.z-u.cos*p-u.sin*x*g,1.1*m,.06*m,.03*m,u.brake>.05?1.3:.75);u.y<.4&&h(u.x+u.sin*(p+6.5),.15,u.z+u.cos*(p+6.5),u.yaw,u.spec.bike?2.4:6.5,15,.42*m,.38*m,.28*m)}if(u.siren){let x=Math.floor(r*7)%2?1:-1,v=u.y+u.spec.h+.2;this.add(u.x+u.cos*x*.4,v,u.z-u.sin*x*.4,.25,.7,4.5,3.4),u.y<.4&&h(u.x+u.cos*x*2,.16,u.z-u.sin*x*2,0,13,13,.02,.1,.75*(.35+a))}}let f=t.police.heli;if(f){let u=t.player;h(u.x+Math.sin(r)*.8,Math.max(0,u.y)+.17,u.z,0,13,13,.3,.35,.42),this.add(f.x,f.y-1.4,f.z,3,3.4,4,5)}for(let u of t.shots)u.kind==="pijl"?this.add(u.x,u.y,u.z,5,2.4,.7,2):u.kind==="pellet"?this.add(u.x,u.y,u.z,1,1.6,2.4,.4):Math.sin(r*40)>0&&this.add(u.x,u.y+.1,u.z,4,1.5,.3,.7);for(let u of this.city.umbrellas)!t.found.has(u.id)&&Math.abs(u.x-s.x)<150&&Math.abs(u.z-s.z)<150&&this.add(u.x,1.3,u.z,.9,.25,.5,1.9+Math.sin(r*3)*.3);this.beams.count=l,this.beams.instanceMatrix.needsUpdate=!0,this.beams.instanceColor&&(this.beams.instanceColor.needsUpdate=!0),this.glow.geometry.setDrawRange(0,this.n);for(let u of["position","col","size"])this.glow.geometry.attributes[u].needsUpdate=!0}},Ku=900,Uc=class{constructor(t){let e=new Me;this.p=new Float32Array(Ku*18),this.a=new Float32Array(Ku*6),e.setAttribute("position",new Ue(this.p,3)),e.setAttribute("al",new Ue(this.a,1)),this.o=new $t(e,new Ie({transparent:!0,depthWrite:!1,side:pn,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:"attribute float al; varying float a; void main(){ a = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:"varying float a; void main(){ gl_FragColor = vec4(.01, .01, .012, a); }"})),this.o.layers.set(1),this.o.frustumCulled=!1,t.add(this.o),this.i=0,this.last=new Map}update(t){let e=!1;for(let n of t.vehicles){if(!(n.slip>1.4&&n.grounded&&!n.spec.bike&&!n.sunk&&n.speed>3)){this.last.delete(n);continue}let r=n.y+(n.y<.02?t.city.footHeight(n.x,n.z):0)+.025,o=[-1,1].map(l=>[n.x-n.sin*n.spec.l*.3+n.cos*l*n.hx*.82,r,n.z-n.cos*n.spec.l*.3-n.sin*l*n.hx*.82]),a=this.last.get(n);if(!(a&&Math.hypot(o[0][0]-a[0][0],o[0][2]-a[0][2])<.25)){if(a)for(let l=0;l<2;l++){let c=a[l],h=o[l],f=h[0]-c[0],u=h[2]-c[2],d=Math.hypot(f,u)||1;if(d>4)continue;let p=-u/d*.1,g=f/d*.1,m=[[c[0]-p,c[1],c[2]-g],[c[0]+p,c[1],c[2]+g],[h[0]+p,h[1],h[2]+g],[h[0]-p,h[1],h[2]-g]];[0,1,2,0,2,3].forEach((x,v)=>this.p.set(m[x],this.i*18+v*3)),this.a.fill(Math.min(.5,n.slip*.09),this.i*6,this.i*6+6),this.i=(this.i+1)%Ku,e=!0}this.last.set(n,o)}}e&&(this.o.geometry.attributes.position.needsUpdate=!0,this.o.geometry.attributes.al.needsUpdate=!0)}},Fc=class{constructor(t,e){this.scene=t,this.pool=[],this.city=e;let n=new ho(.42,.11,8,18,4.4);n.rotateZ(-2.3);let s=new Mn(.09,.09,.9,8).translate(0,.85,0),r=new un(.62,.5,.34).translate(0,1.4,0);this.geo={hook:n,stem:s,block:r,ring:new co(.86,1,48).rotateX(-Math.PI/2),arrow:new Bi(.42,.8,4).rotateX(Math.PI)},this.mat=o=>new yn({color:new Lt(o).multiplyScalar(1.5),transparent:!0,opacity:.92,depthWrite:!1}),this.colors={story:15906354,job:3989759,goal:15906354,car:8257418,foe:16734780,plumb:16777215},this.umb=e.umbrellas.map(o=>{let a=new rn,l=new $t(new Bi(.6,.28,8,1,!0),new Be({color:[15029037,3989759,15906354,14711456][o.id%4],side:pn,emissive:15029037,emissiveIntensity:.25})),c=new $t(new Mn(.02,.02,.8,5),new Be({color:3355443}));return c.position.y=-.3,a.add(l,c),a.position.set(o.x,1.1,o.z),t.add(a),a}),this.masts=[],this.cash=[]}get(t){if(!this.pool[t]){let e=new rn,n=this.mat(16777215),s=new rn;for(let a of["hook","stem","block"])s.add(new $t(this.geo[a],n));let r=new $t(this.geo.arrow,n),o=[0,1,2].map(()=>{let a=new $t(this.geo.ring,this.mat(16777215));return a.layers.set(1),e.add(a),a});e.add(s,r),this.scene.add(e),this.pool[t]={g:e,m:n,top:s,arrow:r,rings:o}}return this.pool[t]}update(t,e){let n=t.crane,s=t.cutscene?[]:t.player.state==="crane"?[...t.markers,{x:n.x+n.sx,z:n.z+n.sz,kind:"plumb",r:1.5}]:t.markers;for(let r=0;r<Math.max(s.length,this.pool.length);r++){let o=this.get(r),a=s[r];if(o.g.visible=!!a,!a)continue;let l=t.player.vehicle;if(l&&a.kind==="car"&&l.x===a.x){o.g.visible=!1;continue}let c=this.colors[a.kind]??16777215;o.m.color.setHex(c).multiplyScalar(1.05);let h=t.city.isWater(a.x,a.z)?Ee:t.city.groundHeight(a.x,a.z)+ke+.04;o.g.position.set(a.x,h,a.z);let f=a.kind==="story"||a.kind==="job";o.top.visible=f,o.arrow.visible=!f&&a.kind!=="plumb",o.top.position.y=2.3+Math.sin(e*2)*.12,o.top.rotation.y=e*1.2,o.arrow.position.y=(a.high?a.high+1.6:3)+Math.sin(e*4)*.2,o.arrow.rotation.y=e*2;let u=Math.min(a.r&&a.r<20?a.r:1.6,7);o.rings.forEach((d,p)=>{let g=a.kind==="plumb"?.35+p*.3:(e*.45+p/3)%1;d.visible=a.kind!=="foe",d.scale.setScalar(u*(.25+g*.75)),d.material.color.setHex(c).multiplyScalar(1.3),d.material.opacity=(1-g)*.9})}for(t.city.umbrellas.forEach((r,o)=>{let a=this.umb[o];a.visible=!t.found.has(r.id),a.rotation.y=e*1.5,a.position.y=1.25+Math.sin(e*2+o)*.12});this.masts.length<t.targets.length;){let r=new rn,o=new $t(new Mn(.16,.24,9,8).translate(0,4.5,0),new Be({color:2304302,roughness:.4})),a=new $t(new fn(.62,14,10).translate(0,9.2,0),new Be({color:3989759,emissive:3989759,emissiveIntensity:2.4})),l=new $t(new fn(.26,10,8).translate(0,9.2,.5),new yn({color:16724e3}));r.add(o,a,l),o.castShadow=!0,r.userData.eye=a,this.scene.add(r),this.masts.push(r)}for(this.masts.forEach((r,o)=>{let a=t.targets[o];r.visible=!!a,a&&(r.position.set(a.x,.1,a.z),a.hp<=0?(a.fall=Math.min(1.5,(a.fall??0)+.03),r.rotation.x=a.fall,r.userData.eye.material.emissiveIntensity=Math.random()<.2&&a.fall<1.4?2:0):(r.rotation.x=0,r.rotation.y=Math.atan2(t.player.x-a.x,t.player.z-a.z),r.userData.eye.material.emissiveIntensity=2.4))});this.cash.length<t.cash.length;){let r=new $t(new un(.34,.03,.17),new Be({color:5218426,emissive:2914896,emissiveIntensity:.8}));this.scene.add(r),this.cash.push(r)}this.cash.forEach((r,o)=>{let a=t.cash[o];r.visible=!!a,a&&(r.position.set(a.x,.4+Math.sin(e*3+o)*.06,a.z),r.rotation.y=e*2+o)})}};var L0=16/9;function Ju(i,t){if(t<=L0+.01)return i;let e=Math.min(Math.tan(i*Math.PI/360)*(L0/t)**.42,1.85/t);return Math.atan(e)*360/Math.PI}var Oc=class{constructor(){this.spin=0,this.grip=0,this.push=0,this.goal=null}update(t,e,n,s,r){let o=e.spec,a=r>1&&e.speed>2.5;a||(this.spin=0,this.grip=0,this.goal=null);let l=Math.max(1,Math.ceil(t*120)),c=t/l;if(a){let h=e.vf<-2,f=h?e.yaw:Math.atan2(e.vx,e.vz),u=f+Ze(e.yaw-f)*.3+dt((h?e.ay:-e.ay)/Math.max(e.speed,6),-.9,.9)*.2,d=this.goal??u,p=Ze(u-d);this.goal=u;for(let g=0;g<l;g++){this.grip=Math.min(1,this.grip+c/.7);let m=(3+Math.min(3.2,e.speed*.15))*en(0,1,this.grip),x=Ze(n-d-p*((g+.5)/l)),v=(this.spin+m*x)*c,y=Math.exp(-m*c);this.spin=(this.spin-m*v)*y,n+=(x+v)*y-x}s=ae(s,.17-Math.min(.04,e.speed*.001),1.6,t)}return this.push=ae(this.push,dt(e.ax*.06,-.55,.75),3.5,t),{yaw:Ze(n),pitch:s,dist:o.bike?4.6:4.6+o.l*.55+e.speed*.03+this.push,high:o.bike?1.5:o.h*.72+.55-Math.min(.2,e.speed*.005),fov:62+Math.min(16,e.speed*.4)}}};var Bc=[[0,661542,2372159,10469600,.6,5930658,3814964,1.75,1,0,1517108],[5.4,859438,2767432,10469600,.6,5930658,3814964,1.75,1,0,1780538],[7,3493994,12160896,16759956,1.2,8427956,4867394,1.35,.55,9062952,7372942],[9,6257294,11583172,16773340,2.2,11847378,6973024,1.5,.02,3812380,10202035],[13,6587290,12437964,16774888,2.7,12636378,7367780,1.6,0,3155992,10925499],[15.8,5599882,12366756,16769722,2.4,11057867,6708820,1.5,.08,5913634,9740970],[17.4,2835806,12158068,16756344,1.45,7836594,4604484,1.4,.55,10111526,5926272],[18.6,1321020,6051942,12097704,.8,6061734,3880757,1.6,.93,3808280,2833486],[20,661542,2372159,10469600,.6,5930658,3814964,1.75,1,0,1517108],[24,661542,2372159,10469600,.6,5930658,3814964,1.75,1,0,1517108]],D0={high:{ratio:1.5,samples:4,shadow:2048,mirror:.5,bloom:!0,rain:5200,lamps:3},medium:{ratio:1,samples:4,shadow:1536,mirror:.36,bloom:!0,rain:3200,lamps:2},low:{ratio:.8,samples:0,shadow:1024,mirror:0,bloom:!1,rain:1600,lamps:0}},Hc=class{constructor(t,e,n){this.game=e,this.q=D0[n]??D0.high;let s=this.r=new _c({canvas:t,antialias:!this.q.bloom,powerPreference:"high-performance"});s.shadowMap.enabled=!0,s.shadowMap.type=Cs,s.toneMapping=Ps,s.toneMappingExposure=1.12,s.setPixelRatio(Math.min(window.devicePixelRatio||1,this.q.ratio)),s.info.autoReset=!1;let r=this.scene=new hr;r.fog=new Kr(8952224,.0042),this.cam=new sn(62,1,.12,2200),this.cam.layers.enable(1),this.mirrorCam=new sn,this.mirrorCam.layers.set(0),this.solid=Qp(),this.city=v0(e.city,this.solid),r.add(this.city.root),this.sky=new $t(new fn(1500,32,20),n0()),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,r.add(this.sky),this.envScene=new hr,this.envSky=new $t(new fn(50,24,16),this.sky.material),this.envScene.add(this.envSky),this.pmrem=new yr(s),this.envAt=-9,this.hemi=new fo(16777215,4473924,1),r.add(this.hemi);let o=this.sun=new xo(16777215,2);o.castShadow=!0,o.shadow.mapSize.set(this.q.shadow,this.q.shadow),Object.assign(o.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:420}),o.shadow.bias=-6e-4,o.shadow.normalBias=.06,r.add(o,o.target),this.lampLights=Array.from({length:this.q.lamps},()=>{let a=new go(16756832,0,20,1.6);return r.add(a),a}),this.head=new mo(16773328,0,55,.62,.7,1.3),r.add(this.head,this.head.target),this.vehicles=new Rc(r,this.solid),this.people=new Ic(r),this.props=new Lc(r,e.city,this.solid),this.rain=new Dc(r,this.q.rain),this.particles=new Nc(r),this.lights=new kc(r,e.city),this.skids=new Uc(r),this.markers=new Fc(r,e.city),this.heli=A0(this.solid),this.heli.visible=!1,r.add(this.heli),this.cable=this.makeCrane(),this.q.mirror&&(this.mirror=new Fe(8,8,{type:We,generateMipmaps:!1}),ve.mirror.value=this.mirror.texture),ve.mirrorOn.value=this.q.mirror?1:0,this.yaw=Math.PI*.75,this.pitch=.16,this.idle=9,this.dist=5,this.shake=0,this.fov=62,this.t=0,this.mode="title",this.chase=new Oc,this.pos=new F,this.look=new F,this.rainNow=.8,this.hurt=0,this.compose(),this.resize()}compose(){if(!this.q.bloom)return;let t=new Fe(8,8,{type:We,samples:this.q.samples}),e=this.composer=new bc(this.r,t);e.addPass(new Sc(this.scene,this.cam)),this.bloom=new Er(new Ot(256,256),.42,.7,1),e.addPass(this.bloom),e.addPass(new wc),this.grade=new wr({uniforms:{tDiffuse:{value:null},time:ve.time,hurt:{value:0},grey:{value:0}},vertexShader:"varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`varying vec2 u; uniform sampler2D tDiffuse; uniform float time, hurt, grey;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
        void main(){ vec2 q = u - .5; vec3 c = texture2D(tDiffuse, u).rgb; float l = dot(c, vec3(.3, .59, .11));
          c = mix(vec3(l), c, 1.1); c = mix(c, c * vec3(.93, 1.0, 1.06), smoothstep(.5, .0, l) * .7); c = mix(c, c * vec3(1.05, 1.0, .94), smoothstep(.4, .9, l));
          c *= 1. - dot(q, q) * .62; c += (h(u * 900. + fract(time)) - .5) * .022;
          c = mix(c, vec3(.55, .08, .05), hurt * smoothstep(.18, .75, length(q)) * .7); c = mix(c, vec3(l) * vec3(.8, .92, 1.), grey);
          gl_FragColor = vec4(c, 1.); }`}),e.addPass(this.grade)}makeCrane(){let t=new Be({color:2369836,roughness:.5}),e=new Be({color:15906354,roughness:.5}),n=new rn,s=new $t(new un(5,.8,3),e),r=new $t(new un(2.6,.3,1.8),e),o=[0,1,2,3].map(()=>new $t(new Mn(.04,.04,1,5),t));n.add(s,r,...o);for(let a of n.children)a.castShadow=!0;return this.scene.add(n),{g:n,trolley:s,spreader:r,ropes:o}}resize(){let t=window.innerWidth,e=window.innerHeight;this.r.setSize(t,e,!1),this.cam.aspect=t/e,this.cam.updateProjectionMatrix();let n=this.r.getPixelRatio();this.composer?.setPixelRatio(n),this.composer?.setSize(t,e),this.mirror?.setSize(Math.max(2,Math.floor(t*n*this.q.mirror)),Math.max(2,Math.floor(e*n*this.q.mirror))),this.pxH=e*n}turn(t,e){!t&&!e||(this.yaw=Ze(this.yaw-t),this.pitch=dt(this.pitch+e,-.75,1.2),this.idle=0)}daylight(t){let e=this.game.clock,n=0;for(;n<Bc.length-2&&Bc[n+1][0]<e;)n++;let s=Bc[n],r=Bc[n+1],o=dt((e-s[0])/(r[0]-s[0]),0,1),a=(m,x)=>x.setHex(s[m]).lerp(this._c.setHex(r[m]),o);this._c??=new Lt;let l=m=>tn(s[m],r[m],o),c=this.sky.material.uniforms,h=Math.sin(this.game.time*.021+1.1)*.5+Math.sin(this.game.time*.0073)*.5,f=en(-.65,.35,h);this.rainNow=ae(this.rainNow,f,.2,t),ve.rain.value=this.rainNow,ve.wet.value=ae(ve.wet.value,.55+.45*en(.05,.5,this.rainNow),.05,t),a(1,c.top.value),a(2,c.horizon.value),a(9,c.glow.value),c.cover.value=.62+this.rainNow*.3;let u=ve.night.value=l(8);this.night=u,a(3,this.sun.color),this.sun.intensity=l(4)*(1-this.rainNow*.35),a(5,this.hemi.color),a(6,this.hemi.groundColor),this.hemi.intensity=l(7),a(10,this.scene.fog.color),this.scene.fog.density=.0022+this.rainNow*.0016+u*6e-4;let d=dt((e-6)/12,.03,.97)*Math.PI,p=en(.6,.95,u);if((this.dir??=new F).set(tn(Math.cos(d),-.45,p),tn(Math.sin(d)*.8+.16,.8,p),tn(.55,.42,p)).normalize(),c.sun.value.set(Math.cos(d),Math.sin(d)*.55+.03,.5).normalize(),Math.abs(e-this.envAt)>.3){this.envAt=e;let m=this.env;this.env=this.pmrem.fromScene(this.envScene,.02),this.scene.environment=this.env.texture,m?.dispose()}this.scene.environmentIntensity=.75}follow(t,e){let n=this.game,s=n.player,r=s.vehicle,o=this.cam;this.idle+=t,this.t+=t;let a=62,l=this._at??=new F,c=this._p??=new F;if(this.mode==="title"){let d=this.t*.035+.4;c.set(40+Math.sin(d)*118,15+Math.sin(d*1.7)*7,Math.cos(d)*86+6),l.set(34,21,-16),a=52,this.cut=!0}else if(n.cutscene){let d=n.cutscene;d.t+=t,c.set(d.x+d.dx*d.t*.35,d.y+d.dy*d.t*.35,d.z+d.dz*d.t*.35),l.set(d.tx,d.ty,d.tz),a=46,this.cut=!0,this.lastScene!==d&&(this.lastScene=d,this.pos.copy(c),this.look.copy(l))}else if(s.state==="crane"){let d=n.crane,p=d.x+d.sx,g=d.z+d.sz;(this.cut||this.was!=="crane")&&(this.yaw=Math.PI,this.pitch=.3,this.seat=null);let m=dt(Ze(this.yaw-Math.PI),-.7,.7);this.yaw=Math.PI+m,this.pitch=dt(this.pitch,-.1,.8);let x=[d.x+4.6-m*7,27-(.8-this.pitch)*7,d.z+14];this.seat??=x,this.seat=this.seat.map((v,y)=>ae(v,x[y],4,t)),c.set(...this.seat),l.set(tn(d.x,p,.6),Math.max(-1,d.hook-2.5),g),a=58,this.cut=!1}else{this.cut&&(this.yaw=s.yaw,this.pitch=.16,this.snap=!0),this.cut=!1;let d=s.aiming&&!r,p=4.3,g=1.62,m=.35;if(r){let L=this.chase.update(t,r,this.yaw,this.pitch,this.idle);this.yaw=L.yaw,this.pitch=L.pitch,g=L.high,a=L.fov,m=0,p=L.dist*(Math.tan(a*Math.PI/360)/Math.tan(Ju(a,o.aspect)*Math.PI/360))**.4}d&&(p=1.75,m=.62,g=1.66,a=50),s.out&&(p=5+s.out.t,this.pitch=ae(this.pitch,.9,1,t),this.yaw+=t*.25);let x=e.behind?Math.PI:0,v=this.yaw+x,y=Math.cos(this.pitch),M=Math.sin(this.pitch),w=Math.sin(v),b=Math.cos(v),_=s.y+(r&&r.y<.02?.05:0);this.eyeY=this.snap?_:ae(this.eyeY??_,_,r?10:14,t),this.side=ae(this.side??m,m,10,t),this.reach=this.snap?p:ae(this.reach??p,p,d?12:5,t),this.high=ae(this.high??g,g,9,t),l.set(s.x-b*this.side,this.eyeY+this.high,s.z+w*this.side);let S=this.reach,I=this._n??=[];for(let L=.4;L<=this.reach+.3;L+=.35){let U=l.x-w*y*L,k=l.z-b*y*L,H=l.y+M*L;if(n.world.query(U,k,.4,I),I.some(B=>B.top>H-.3&&B.kind!=="rail"&&B.kind!=="fence"&&B.kind!=="tree"&&B.kind!=="ramp"&&Tn(U,k,.28,B))){S=Math.max(.5,L-.5);break}}this.pull=S<(this.pull??S)||this.snap?S:ae(this.pull,S,4,t),c.set(l.x-w*y*this.pull,l.y+M*this.pull,l.z-b*y*this.pull);let A=n.city.isWater(c.x,c.z)?Ee+.4:n.city.groundHeight(c.x,c.z)+.35;s.y>-1||!n.city.isWater(s.x,s.z)?c.y=Math.max(c.y,A):c.y=Math.max(c.y,Ee+.4),l.set(l.x+w*y*10,l.y-M*10,l.z+b*y*10),this.snap=!1}this.was=s.state,this.shake=Math.max(0,this.shake-t*1.8);let h=this.shake*this.shake*.5,f=this.t*33;r?.grounded&&this.mode!=="title"&&!n.cutscene&&(h+=(r.surf===ot.GRASS?.022:r.surf===ot.ROAD||r.surf===ot.BIKE||r.surf===ot.BRIDGE||r.surf===ot.TRAM?0:.008)*Math.min(1,r.speed/14)+en(26,48,r.speed)*.01),o.position.set(c.x+Math.sin(f*1.1)*h,c.y+Math.sin(f*1.7)*h,c.z+Math.cos(f*1.3)*h),o.up.set(0,1,0),o.lookAt(l),this.facing=Math.atan2(l.x-c.x,l.z-c.z),this.fov=this.cut?a:ae(this.fov,a,6,t);let u=this.mode==="title"||n.cutscene?this.fov:Ju(this.fov,o.aspect);Math.abs(o.fov-u)>.01&&(o.fov=u,o.updateProjectionMatrix()),o.updateMatrixWorld()}aimFor(){let t=this.game,e=t.player,n=this.cam,s=n.getWorldDirection(this._d??=new F),r=2.4,o=this._n??=[];for(;r<90;r+=.6){let f=n.position.x+s.x*r,u=n.position.y+s.y*r,d=n.position.z+s.z*r;if(u<t.city.groundHeight(f,d)||(t.world.query(f,d,.3,o),o.some(p=>p.top>u&&p.kind!=="edge"&&Tn(f,d,.1,p)))||t.targets.some(p=>p.hp>0&&Math.hypot(p.x-f,p.z-d)<.9&&u<p.h+1.2)||t.vehicles.some(p=>Math.abs(p.x-f)<4&&Math.abs(p.z-d)<4&&u<p.y+p.spec.h&&Tn(f,d,.1,{...p,r:void 0})))break}let a=n.position.x+s.x*r-e.x,l=n.position.y+s.y*r-e.y-1.45,c=n.position.z+s.z*r-e.z,h=Math.hypot(a,l,c)||1;return{x:a/h,y:l/h,z:c/h}}emit(t){let e=this.game,n=this.particles,s=this.cam.position,r=()=>Math.random()-.5;for(let o of e.vehicles){if(Math.abs(o.x-s.x)>120||Math.abs(o.z-s.z)>120)continue;let a=o.x-o.sin*o.spec.l*.42,l=o.z-o.cos*o.spec.l*.42;if(ve.wet.value>.6&&o.speed>9&&o.grounded&&!o.spec.bike&&Math.random()<.55)for(let h of[-1,1])n.add(a+o.cos*h*o.hx*.8,o.y+.25,l-o.sin*h*o.hx*.8,o.vx*.35+r(),.8+o.speed*.035,o.vz*.35+r(),.5,.3,1.3+o.speed*.03,[.5,.57,.6],.1,3);o.slip>2&&!o.spec.bike&&o.grounded&&n.add(a+r(),o.y+.2,l+r(),r(),.7,r(),.9,.5,2.2,[.5,.52,.54],.16,-.3);let c=o.hp/o.spec.hp;if(!o.sunk&&!o.spec.bike&&(c<.4||o.wreck)&&Math.random()<(o.wreck?.35:.5-c)){let h=o.spec.l*.36,f=o.x+o.sin*h,u=o.z+o.cos*h,d=o.wreck||c<.18?.05:.3;if(n.add(f,o.y+1,u,o.vx*.5+r(),1.6,o.vz*.5+r(),1.5,.4,2.3,[d,d,d],.35,-1),c<.18&&!o.wreck)for(let p=0;p<2;p++)n.add(f+r(),o.y+.9,u+r(),o.vx*.8,2,o.vz*.8,.4,.6,.15,[6,2,.4],.7,-2,1,!0)}if(o.sunk&&o.sunk<5&&Math.random()<.4&&n.add(o.x+r()*3,Ee,o.z+r()*3,0,.8,0,.7,.15,.5,[.6,.7,.72],.4,1),o.jet)for(let f=0;f<5;f++){let u=.42+Math.random()*.06,d=3.1;n.add(o.x+o.sin*2.6,o.y+d,o.z+o.cos*2.6,(o.jet.x-o.x-o.sin*2.6)/u*.9+r()*2,(o.jet.y-o.y-d)/u+5*u+r(),(o.jet.z-o.z-o.cos*2.6)/u*.9+r()*2,u,.2,.7,[.62,.74,.8],.55,10,.1)}}for(let o of e.shots)if(o.kind==="pijl"){for(let a=0;a<2;a++)n.add(o.x,o.y,o.z,r(),r(),r(),.7,.2,.8,[.3,.3,.32],.3,-.4);n.add(o.x,o.y,o.z,r()*2,r()*2,r()*2,.3,.14,.03,[9,4,1],1,3,1,!0)}}update(t,e){let n=this.game;ve.time.value+=t;let s=ve.time.value;this.daylight(t),this.follow(t,e);let r=this.cam,o=n.player,a=this.mode==="title"?{x:40,y:0,z:-40}:n.cutscene?{x:n.cutscene.tx,z:n.cutscene.tz}:o,l=150/this.q.shadow,c=Math.round((a.x+(this.mode==="title"?0:Math.sin(this.yaw)*28))/l)*l,h=Math.round((a.z+(this.mode==="title"?0:Math.cos(this.yaw)*28))/l)*l;if(this.sun.target.position.set(c,0,h),this.sun.position.set(c+this.dir.x*200,this.dir.y*200,h+this.dir.z*200),this.sky.position.copy(r.position),this.vehicles.update(n,t,s),this.people.update(n,s,this.rainNow>.2?this.rainNow:0),this.props.update(n,t,n.fx),this.emit(t),this.particles.update(t,this.pxH),this.lights.update(n,this.props,this.night,r.position,s,this.pxH),this.skids.update(n),this.markers.update(n,s),this.rain.update(r.position,this.rainNow),this.lampLights.length){let m=this.props.lamps.filter(x=>!x.hit&&Math.abs(x.x-a.x)<34&&Math.abs(x.z-a.z)<34).sort((x,v)=>Math.hypot(x.x-a.x,x.z-a.z)-Math.hypot(v.x-a.x,v.z-a.z));this.lampLights.forEach((x,v)=>{let y=m[v];x.intensity=y?46*Math.max(0,this.night-.2):0,y&&x.position.set(y.x+Math.sin(y.yaw)*1.7,y.y+6.4,y.z+Math.cos(y.yaw)*1.7)})}let f=o.vehicle;this.head.intensity=f?.alive?(f.spec.bike?25:130)*Math.max(0,this.night-.15):0,f&&(this.head.position.set(f.x+f.sin*f.spec.l*.4,f.y+.9,f.z+f.cos*f.spec.l*.4),this.head.target.position.set(f.x+f.sin*20,f.y-.3,f.z+f.cos*20));let u=n.police.heli;this.heli.visible=!!u,u&&(this.heli.position.set(u.x,u.y,u.z),this.heli.rotation.set(.12,u.yaw,0,"YXZ"),this.heli.userData.rotor.rotation.y=s*34);let d=this.cable,p=n.crane,g=30.4-p.hook;d.trolley.position.set(p.x,30.6,p.z),d.spreader.position.set(p.x+p.sx,p.hook+.15,p.z+p.sz),d.ropes.forEach((m,x)=>{let v=x%2?1:-1,y=x<2?.7:-.7;m.position.set(p.x+v+p.sx/2,p.hook+g/2+.2,p.z+y+p.sz/2),m.scale.y=g,m.rotation.set(-Math.atan2(p.sz,g),0,Math.atan2(p.sx,g))}),this.city.ship.position.y=Ee+Math.sin(s*.5)*.12,this.hurt=Math.max(0,this.hurt-t*1.4),this.grade&&(this.grade.uniforms.hurt.value=this.hurt,this.grade.uniforms.grey.value=ae(this.grade.uniforms.grey.value,o.out?.85:0,3,t),this.bloom.strength=.3+this.night*.3)}reflect(){let t=this.cam,e=this.mirrorCam,n=.06,s=t.getWorldDirection(this._d??=new F);e.position.set(t.position.x,2*n-t.position.y,t.position.z);let r=this._u??=new F;r.set(0,1,0).applyQuaternion(t.quaternion),r.y*=-1,e.up.copy(r),e.lookAt(e.position.x+s.x,e.position.y-s.y,e.position.z+s.z),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.near=t.near,e.far=t.far,e.updateMatrixWorld(),ve.mirrorMatrix.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(e.projectionMatrix).multiply(e.matrixWorldInverse);let o=this.r,a=o.shadowMap.autoUpdate;o.shadowMap.autoUpdate=!1,ve.mirrorOn.value=0,o.setRenderTarget(this.mirror),o.clear(),o.render(this.scene,e),o.setRenderTarget(null),ve.mirrorOn.value=1,o.shadowMap.autoUpdate=a}render(){this.r.info.reset(),this.mirror&&this.cam.position.y>-1&&this.reflect(),this.composer?this.composer.render():this.r.render(this.scene,this.cam)}};var Vo=i=>440*2**((i-69)/12);function Wo(i,t){let e=new Float32Array(i);for(let n=0;n<i;n++)e[n]=t()*2-1;return e}function qe(i,t,e,n,s=.71,r=!1,o=0){let a=2*Math.PI*Math.min(n,t*.47)/t,l=Math.cos(a),c=Math.sin(a)/(2*s),h=10**(o/40),f,u,d,p=1+c,g=1-c;e==="low"?(f=d=(1-l)/2,u=1-l):e==="high"?(f=d=(1+l)/2,u=-1-l):e==="band"?(f=c,u=0,d=-c):(f=1+c*h,u=-2*l,d=1-c*h,p=1+c/h,g=1-c/h),f/=p,u/=p,d/=p,g/=p;let m=-2*l/p,x=0,v=0;for(let y=r?0:1;y<2;y++)for(let M=0;M<i.length;M++){let w=i[M],b=f*w+x;x=u*w-m*b+v,v=d*w-g*b,y&&(i[M]=b)}return i}function hs(i,t,e,n,s,r=!1){let o=Math.max(1,e*t),a=Math.floor(o),l=o-a,c=new Float32Array(a+2),h=1-Math.exp(-2*Math.PI*s/t),f=0,u=0;for(let d=r?0:1;d<2;d++)for(let p=0;p<i.length;p++){let g=f-a<0?f+2:f-a,m=g?g-1:a+1;u+=h*(c[g]*(1-l)+c[m]*l-u);let x=c[f]=i[p]+n*u;++f===a+2&&(f=0),d&&(i[p]=x)}return i}function Gc(i,t,e=1,n=0){let s=Math.min(t.length,i.length-n);for(let r=0;r<s;r++)i[n+r]+=t[r]*e;return i}function Vc(i,t,e,n=!1){let s=t/(2*Math.PI*e),r=n?i[i.length-1]:0;for(let o=0;o<i.length;o++){let a=i[o];i[o]=a+(a-r)*s,r=a}return i}function wy(i,t){let e=1-Math.exp(-2*Math.PI*190/t),n=0,s=0;for(let r of i)n+=e*(r-n),s+=(r-n)**2;return Math.sqrt(s/i.length)}function Us(i,t,e,n=.95){let s=0;for(let a of i)s+=a;s/=i.length;for(let a=0;a<i.length;a++)i[a]-=s;let r=e/(wy(i,t)||1),o=n*.6;for(let a=0;a<i.length;a++){let l=i[a]*r,c=Math.abs(l);i[a]=c<o?l:Math.sign(l)*(o+(n-o)*Math.tanh((c-o)/(n-o)))}return i}var Xc=Math.PI*2,Wc=2048,ju=new WeakMap,qc=i=>{if(ju.has(i))return ju.get(i);let t=new Float32Array(Wc+1);return ju.set(i,t),i.forEach((e,n)=>{if(e)for(let s=0;s<=Wc;s++)t[s]+=e*Math.sin(Xc*(n+1)*s/Wc)}),t},Yc=(i,t)=>{let e=(t-Math.floor(t))*Wc,n=e|0;return i[n]+(i[n+1]-i[n])*(e-n)},us=class{constructor(t,e,n,s=!1){this.rate=t,this.rng=e,this.loop=s,this.x=new Float32Array(Math.round(n*t)),this.n=this.x.length}r(t,e){return this.rng.range(t,e)}ring(t,e,n=1){let{x:s,n:r,rate:o}=this,a=Math.round(t*o);for(let[l,c,h]of e){if(l>o*.46)continue;let f=Math.round(c*o),u=Math.exp(-6.9/f),d=Xc*l/o,p=2*u*Math.cos(d),g=0,m=h*n*u*Math.sin(d);for(let x=1;x<f;x++){let v=a+x;if(v<r)s[v]+=m;else if(this.loop)s[v%r]+=m;else break;let y=p*m-u*u*g;g=m,m=y}}}thump(t,e,n,s,r=1){let{x:o,n:a,rate:l}=this,c=Math.round(t*l),h=Math.round(s*l),f=0;for(let u=0;u<h;u++){let d=u/h;f+=Xc*(n+(e-n)*Math.exp(-d*7))/l;let p=Math.sin(f)*Math.exp(-5*d)*Math.min(1,(h-u)/200)*r,g=c+u;if(g<a)o[g]+=p;else if(this.loop)o[g%a]+=p;else break}}puff(t,e,n,s,r=s,o=1,a="band",l=.0015){let{x:c,n:h,rate:f,rng:u}=this,d=Math.round(t*f),p=Math.round(e*f),g=Math.max(1,l*f),m=0,x=0,v,y,M,w,b=1/o;for(let _=0;_<p;_++){_%24===0&&(v=Math.tan(Math.PI*Math.min(f*.45,s*(r/s)**(_/p))/f),y=1/(1+v*(v+b)),M=v*y,w=v*M);let S=u.next()*2-1,I=S-x,A=y*m+M*I,L=x+M*m+w*I;m=2*A-m,x=2*L-x;let U=(a==="low"?L:a==="high"?S-b*A-L:A*b)*n*(_<g?_/g:Math.exp(-6*(_-g)/p)),k=d+_;if(k<h)c[k]+=U;else if(this.loop)c[k%h]+=U;else break}}note(t,e,n,s,r){let{x:o,n:a,rate:l}=this,c=Math.round(t*l),h=Math.round(e*l),f=qc(n),u=0,d=r(0),p=0,g=0;for(let m=0;m<h&&c+m<a;m++)m%32===0&&(g=s(m/l)/l,p=(r(Math.min(m+32,h)/l)-d)/32),u+=g,d+=p,o[c+m]+=Yc(f,u)*d}scatter(t,e,n=0,s=this.n/this.rate){let r=Math.round(t*(s-n));for(let o=0;o<r;o++){let a=-Math.log(1-this.r(0,.98))/3.9;e(this.r(n,s),a)}}};function Xo(i,t,e){qe(i,t,"high",26,.7);let n=Math.round(t*.04),s=1e-9,r=1-Math.exp(-Xc*170/t),o=0,a=0;for(let u=0;u<i.length;u++)o+=r*(i[u]-o),a+=(i[u]-o)**2,(u%n===n-1||u===i.length-1)&&(s=Math.max(s,a/n),a=0);let l=e/Math.sqrt(s),c=Math.round(t*6e-4),h=Math.round(t*.02);for(let u=0;u<i.length;u++){let d=i[u]*l,p=Math.abs(d);i[u]=(p<.6?d:Math.sign(d)*(.6+.36*Math.tanh((p-.6)/.36)))*Math.min(1,u/c)*Math.min(1,(i.length-1-u)/h)}let f=0;for(let u of i)f+=u;f/=i.length;for(let u=0;u<i.length;u++)i[u]-=f*Math.min(1,u/c)*Math.min(1,(i.length-1-u)/h);return i}var Ii=Math.PI*2,Ey=i=>i.reduce((t,e)=>t+e,0),Qu=[[170,.2,1],[265,.16,.85],[410,.14,.7],[655,.11,.6],[980,.09,.45],[1490,.07,.35],[2300,.05,.25]],Zc=(i,t,e=.12)=>{let n=1+i.r(-e,e);return t.map(([s,r,o])=>[s*n*(1+i.r(-.05,.05)),r,o*i.r(.6,1.2)])},tf=(i,t,e,n=1,s=1)=>{let r=Vo(e);i.ring(t,[[r,.55*s,1],[r*2,.3*s,.12],[r*3.98,.14,.3],[r*9.1,.04,.12]],n)},qo=(i,t,e,n,s,r={})=>{let o=Vo(e),a=Math.min(16,Math.floor(6500/o));for(let l of[-5,6])for(let[c,h,f]of[[1,5,.012],[6,a,.05]])i.note(t,n,Array.from({length:h},(u,d)=>d+1>=c?(d+1)**-.85*(1+.8*Math.exp(-((((d+1)*o-1100)/500)**2))):0),u=>o*2**((l+(r.bend?.(u)??0)-45*Math.exp(-u/.025))/1200),u=>s*.16*Math.min(1,u/f)*Math.min(1,(n-u)/.06)*(c>1?r.open?.(u)??.75:1))},me=(i,t,e,n,s)=>({n:e,vol:t,make(r,o){let a=new us(r,o,i);n(a);let l=s?s(a.x,r):a.x;return Xo(l,r,t)}}),N0=i=>t=>{let e=1e-9;for(let n of t)e=Math.max(e,Math.abs(n));for(let n=0;n<t.length;n++)t[n]=Math.tanh(t[n]/e*i);return t},Yo={thud:me(.45,.17,3,i=>{i.thump(0,i.r(110,135),48,.2),i.puff(0,.09,1,700,300,.7,"low");let t=i.r(.12,.17);i.thump(t,95,46,.12,.4),i.puff(t,.07,.45,900,400,.7,"low")}),hit:me(.22,.24,3,i=>{i.puff(0,.055,1.6,i.r(1300,1900),850,.9),i.puff(0,.014,1,4400,3e3,.7),i.thump(.002,i.r(190,230),74,.15)}),whoosh:me(.32,.11,2,i=>i.puff(0,.32,1,520,i.r(2e3,2600),1.5,"band",.1)),dent:me(.35,.2,4,i=>{i.puff(0,.02,1,2300,1200,.7),i.ring(0,Zc(i,Qu,.2),.8),i.thump(0,150,80,.09,.5)}),crash:me(1.5,.42,3,i=>{i.thump(0,105,34,.35,1.5),i.puff(0,.3,1.6,1500,300,.6,"low");for(let t=0;t<24;t++){let e=i.r(500,2700);i.puff(i.r(0,1)**1.6*.32,i.r(.012,.055),i.r(.3,1),e,e*.7,1.5)}for(let t of[0,.05,.12])i.ring(t+i.r(0,.02),Zc(i,Qu,.25),.7);if(i.scatter(60,(t,e)=>{let n=(t/1.1)**1.7*1.1;i.ring(.03+n,[[i.r(3e3,9e3),i.r(.02,.08),1],[i.r(4500,12e3),i.r(.01,.04),.6]],(.05+e*.5)*(1.1-n))},0,1.1),i.rng.chance(.4))for(let t=.45,e=.13,n=.5;e>.018;t+=e,e*=.84,n*=.88)i.ring(t,[[740,.09,1],[1130,.07,.7],[1910,.05,.5]],n)}),kerb:me(.28,.18,4,i=>{i.thump(0,i.r(108,165),i.r(52,70),i.r(.1,.15),1.2),i.puff(0,i.r(.035,.07),1,i.r(700,1300),400,.7,"low"),i.ring(.008,[[i.r(470,640),.07,.6],[i.r(900,1350),.05,.35]],.35)}),land:me(.6,.32,2,i=>{i.thump(0,98,35,.32,1.5),i.puff(0,.13,1,550,200,.7,"low"),i.ring(0,Zc(i,Qu),.4);for(let t=0;t<8;t++)i.ring(i.r(.03,.3),[[i.r(700,2500),.05,1]],i.r(.08,.25))}),door:me(.38,.17,2,i=>{i.ring(0,[[1900,.025,1],[2950,.018,.7]],.4),i.thump(.02,138,62,.14,1.1),i.puff(.02,.05,.8,700,350,.7,"low"),i.ring(.022,[[242,.11,.7],[391,.08,.45]],.4)}),start:me(.7,.16,2,i=>{let t=i.r(78,90),e=s=>.5+.5*Math.sin(Ii*8.6*s),n=s=>Math.min(1,s/.02)*Math.min(1,(.62-s)/.03);i.note(0,.62,[1,.7,.6,.45,.4,.3,.2,.2],s=>t*(1.22-.3*e(s)),s=>n(s)*(.3+.35*e(s))),i.note(0,.62,[1,0,.3],s=>t*12.6*(1.22-.3*e(s)),s=>n(s)*.16);for(let s=0;s<6;s++)i.puff(s/8.6+.02,.06,.5,1300,500,.8);i.ring(0,[[1500,.03,1]],.4)}),backfire:me(.3,.22,4,i=>{let t=(e,n)=>{i.thump(e,i.r(170,220),68,.08,n),i.puff(e,.04,2.2*n,i.r(1500,2400),600,.6,"low",4e-4)};t(0,1),i.rng.chance(.6)&&t(i.r(.05,.11),i.r(.4,.8))},(i,t)=>hs(N0(2.4)(i),t,.0072,-.45,1500)),wiper:me(.7,.05,2,i=>{i.puff(0,.62,1,620,1150,1.3,"band",.1);let t=i.r(640,760);i.note(.06,.42,[1,.5,.2],e=>t*(1-e*.25+.02*Math.sin(e*190)),e=>.12*Math.sin(Math.PI*e/.42)**2),i.thump(.5,170,85,.07,.8),i.puff(.5,.03,.5,900,500,.8)}),bell:me(.95,.13,2,i=>{for(let t of[0,.23])for(let e=0;e<5;e++)i.ring(t+e*.027,[[2390,.55,1],[2417,.5,.6],[4180,.3,.45],[6690,.16,.3],[8900,.08,.15]],i.r(.18,.3))}),tram:me(1.3,.24,2,i=>{for(let t of[0,1,2])i.ring(t*.2,[[1046,.95,1],[1053,.85,.5],[2104,.6,.5],[2830,.5,.6],[4210,.3,.35],[5610,.2,.2]],.5),i.puff(t*.2,.008,.6,4e3,2500,.7)}),clunk:me(.8,.26,2,i=>{i.thump(0,180,70,.17,.9),i.ring(0,Zc(i,[[212,.6,1],[337,.5,.8],[541,.55,.7],[883,.45,.5],[1397,.35,.35],[2210,.22,.2]],.05),.8),i.puff(0,.015,1,3e3,1500,.7)}),boom:me(2.6,.55,2,i=>{i.puff(0,.035,2,6e3,2500,.5,"low",4e-4),i.puff(0,1.2,3.2,2300,85,.6,"low",.004),i.thump(0,125,27,.95,1.7),i.puff(.12,2.3,1.5,420,55,.7,"low",.2),i.scatter(22,(t,e)=>i.puff(t,i.r(.01,.05),.08+e*.5,i.r(1200,5200),900,2),.25,1.7)},N0(2.6)),rocket:me(1,.26,2,i=>{i.puff(0,.95,1.6,700,3600,1.1,"band",.03),i.note(.02,.8,[1,.3],t=>1100+2100*t+60*Math.sin(t*150),t=>.16*Math.min(1,t/.05)*Math.exp(-t*3)),i.thump(0,200,70,.1,.8)}),fuse:me(1.3,.05,1,i=>{i.puff(0,1.3,.6,6500,5200,.8,"band",.02),i.scatter(70,(t,e)=>i.puff(t,.006,e*2.2,i.r(3e3,9e3),5e3,1))}),pop:me(.2,.15,3,i=>{i.thump(0,i.r(560,680),130,.08),i.puff(0,.05,1.3,1500,700,.9),i.puff(.02,.13,.3,3200,1500,.7)}),splash:me(1.7,.3,2,i=>{i.puff(0,.55,2,2700,420,.6,"low",.01),i.thump(0,92,40,.26,.8),i.puff(.08,1.3,.7,5200,2500,.6,"band",.08),i.scatter(34,(t,e)=>{let n=i.r(340,1100),s=i.r(.02,.06);i.note(t,s,[1],r=>n*(1+.9*r/s),r=>(.02+e*.13)*Math.sin(Math.PI*r/s))},.12,1.5)}),step:me(.13,.055,6,i=>{i.puff(0,.035,1,i.r(1900,2700),1300,.8),i.puff(i.r(.028,.045),.05,.6,i.r(3200,4400),2300,.7),i.thump(0,150,88,.045,.45)}),grass:me(.16,.04,4,i=>{for(let t=0;t<6;t++)i.puff(i.r(0,.08),i.r(.02,.05),i.r(.3,1),i.r(900,3200),800,.9);i.thump(0,110,70,.05,.4)}),gravel:me(.17,.05,4,i=>{for(let t=0;t<12;t++)i.puff(i.r(0,.1),i.r(.005,.018),i.r(.3,1.2),i.r(1900,6500),2500,1.4)}),deck:me(.24,.06,4,i=>{i.puff(0,.03,.9,1900,1100,.8),i.ring(0,[[i.r(170,195),.13,1],[i.r(300,345),.1,.7],[610,.06,.3]],.5)}),brolly:me(.26,.13,2,i=>{i.puff(0,.16,1,340,1700,.9,"band",.06),i.puff(.12,.05,1.7,1200,480,.8),i.ring(.12,[[620,.05,1],[1900,.03,.5]],.3)}),eat:me(.75,.13,1,i=>{for(let t=0;t<4;t++){i.thump(t*.17,130,80,.05,.4);for(let e=0;e<8;e++)i.puff(t*.17+i.r(0,.055),i.r(.004,.014),i.r(.3,1)*(1-t*.17),i.r(1500,4500),1500,1.5)}}),ui:me(.09,.05,1,i=>i.ring(0,[[784,.08,1],[1568,.04,.35]])),coin:me(.5,.08,1,i=>{i.ring(0,[[2093,.25,1],[4186,.12,.3],[5650,.08,.35]],.6),i.ring(.075,[[2637,.42,1],[5274,.2,.3],[7100,.1,.3]],.8)}),collect:me(1.1,.13,1,i=>[72,76,79,84,88].forEach((t,e)=>{tf(i,e*.075,t,.8,1.5),tf(i,e*.075+.22,t,.18,1.5)})),clear:me(1.2,.1,1,i=>[79,76,72].forEach((t,e)=>tf(i,e*.16,t,.8,1.8))),heat:me(.55,.12,1,i=>{i.puff(0,.07,1,2300,2300,1.1);for(let[t,e]of[[.08,988],[.2,1319]])i.note(t,.095,[1,0,.3,0,.12],()=>e,n=>.5*Math.min(1,n/.004,(.095-n)/.01));i.puff(.32,.12,1,2100,1500,1.1)}),win:me(2.2,.2,1,i=>{for(let[t,e,n]of[[0,.11,[65,69,72]],[.14,.11,[65,69,72]],[.28,.11,[67,70,74]],[.42,1.3,[65,69,72,77]]])n.forEach(s=>qo(i,t,s,e,.75,{open:r=>.55+.45*Math.exp(-r*2)}));i.thump(.42,130,62,.5,.9),i.puff(.42,1.6,.35,7500,6e3,.7,"high")}),lose:me(2.7,.17,1,i=>{[58,57,56].forEach((t,e)=>qo(i,e*.36,t,.3,.9,{open:n=>.15+.7*Math.sin(Math.min(1,n/.3)*Math.PI)})),qo(i,1.08,55,1.5,1,{bend:t=>38*Math.sin(Ii*5.2*t)*Math.min(1,t*2)-70*Math.max(0,t-.8)**2,open:t=>.4+.4*Math.sin(Ii*5.2*t)})}),gull:me(1.9,.05,3,i=>{let t=i.rng.int(3,6);for(let e=0,n=0;e<t;e++){let s=i.r(.17,.3),r=i.r(880,1050)*(1-e*.02);i.note(n,s,[.5,1,.9,.5,.3,.15],o=>r*(.72+.62*Math.sin(Math.PI*Math.min(1,o/s*1.15)**.6)),o=>(1-e*.12)*Math.max(0,Math.sin(Math.PI*o/s))**.7*(.75+.25*Math.sin(Ii*71*o))),n+=s+i.r(.04,.1)}}),ship:me(5,.12,1,i=>{for(let t of[87.3,110.3])i.note(0,3.6,Array.from({length:14},(e,n)=>(n+1)**-1.1),()=>t,e=>.3*Math.min(1,e/.35)*Math.min(1,(3.6-e)/.25))},(i,t)=>hs(qe(i,t,"low",700,.6),t,.41,.42,420))},an=(i,t,e)=>({vol:t,make(n,s){let r=new us(n,s,i,!0),o=e(r,n)??r.x;return Us(qe(o,n,"high",28,.7,!0),n,t)}}),$c=(i,t,e)=>({vol:t,make:(n,s)=>[0,1].map(()=>an(i,t,e).make(n,s))}),on=(i,t,...e)=>{let n=Wo(i.n,i.rng.next);for(let[s,r,o=.71,a]of e)qe(n,t,s,r,o,!0,a);return n},In=(i,t,e=1)=>{for(let n=0;n<i.length;n++)i[n]+=t[n]*e;return i},fs=(i,t,e,n)=>{let s=n.map(r=>[Ii*r/i.length,t.range(0,Ii)]);for(let r=0;r<i.length;r++)i[r]*=1+e*(Ey(s.map(([o,a])=>Math.sin(o*r+a)))/n.length);return i},Gn=(i,t,e,n,s=[])=>{let{x:r,n:o}=i,a=s.map(([c,h])=>[Ii*c/o,h/Ii,i.r(0,Ii)]),l=qc(e);for(let c=0;c<o;c++){let h=t*c/o;for(let[f,u,d]of a)h+=u*Math.sin(f*c+d);r[c]+=Yc(l,h)*n}},Kc=(i,t=14,e=2100)=>Array.from({length:t},(n,s)=>(s+1)**-.75*(.45+1.3*Math.exp(-((((s+1)*i-e)/1e3)**2)))),ef={rain:$c(5,.1,(i,t)=>{i.scatter(230,(e,n)=>i.puff(e,i.r(.004,.012),.15+n*1.4,i.r(1400,6500),1500,1)),i.scatter(22,(e,n)=>i.ring(e,[[i.r(900,2600),.02,1]],n*.55)),i.scatter(5,(e,n)=>{let s=i.r(1100,2700);i.note(Math.min(e,4.9),.03,[1],r=>s*(1+9*r),r=>n*.5*Math.sin(Math.PI*r/.03))}),In(i.x,on(i,t,["high",900],["low",5200,.6],["low",8200]),.16)}),roof:an(3,.1,(i,t)=>{i.scatter(80,(e,n)=>{i.ring(e,[[i.r(380,900),.045,1],[i.r(1100,2600),.02,.5]],.1+n),i.puff(e,.004,.2+n*.6,3e3,2e3,1)}),In(i.x,on(i,t,["band",700,.6]),.06)}),canopy:an(3,.09,i=>{i.scatter(48,(t,e)=>{i.ring(t,[[i.r(230,420),.06,1],[i.r(500,900),.035,.4]],.12+e),i.puff(t,.007,.25+e*.7,i.r(1400,2600),1200,1)})}),wind:$c(5,.1,(i,t)=>fs(In(on(i,t,["low",420],["low",900]),on(i,t,["band",310,2.5]),.7),i.rng,.5,[2,3,5])),city:$c(6,.05,(i,t)=>fs(In(on(i,t,["low",170,.6]),on(i,t,["band",420,.8]),.35),i.rng,.45,[1,2,3])),quay:$c(5,.06,(i,t)=>{In(i.x,fs(on(i,t,["band",520,.7],["low",1800]),i.rng,.9,[5,7]),.8),i.scatter(9,(e,n)=>{let s=i.r(320,900);i.note(Math.min(e,4.9),.05,[1],r=>s*(1+11*r),r=>n*.5*Math.sin(Math.PI*r/.05))})}),spray:an(2.4,.1,(i,t)=>fs(on(i,t,["high",750],["low",5200,.6],["peak",1500,.8,5],["low",7500]),i.rng,.25,[3,7,11])),road:an(2.4,.1,(i,t)=>fs(In(on(i,t,["low",210]),on(i,t,["band",480,1.2]),.8),i.rng,.2,[3,5])),skid:an(2,.13,(i,t)=>{Gn(i,1580,[1,.45,.35,.16,.08],.3,[[3,9],[7,5],[17,1.6],[43,.5]]),Gn(i,2090,[.6,.3,.14],.2,[[2,11],[9,5],[23,1.4]]),fs(i.x,i.rng,.45,[5,13,21,34]),In(i.x,on(i,t,["band",1900,.8],["low",5200]),.55)}),dirt:an(2,.11,(i,t)=>{i.scatter(150,(e,n)=>i.puff(e,i.r(.006,.025),.2+n*1.3,i.r(500,2600),500,1)),In(i.x,on(i,t,["band",620,.6],["low",2600]),.5)}),scrape:an(1.6,.14,(i,t)=>{let e=on(i,t,["high",500]),n=new Float32Array(i.n);i.scatter(48,(s,r)=>{let o=Math.round(s*t);for(let a=0;a<t*.03;a++)n[(o+a)%i.n]+=(.3+r)*Math.exp(-a/(t*.007))});for(let s=0;s<i.n;s++)e[s]*=.12+n[s];for(let[s,r]of[[870,1],[1650,.9],[2720,.8],[4300,.5]])In(i.x,qe(e.slice(),t,"band",s,9,!0),r*2);In(i.x,e,.25)}),siren:an(1.24,.17,(i,t)=>{let e=i.n/2;for(let[n,s]of[[0,440],[1,577]]){let r=Math.round(s*e/t),o=qc(Kc(s,12,1700));for(let a=0;a<e;a++)i.x[n*e+a]+=Yc(o,r*a/e)*Math.min(1,a/t/.012,(e-a)/t/.018)}}),horn:an(1,.17,i=>{Gn(i,415,Kc(415),.3,[[31,.05]]),Gn(i,523,Kc(523,11),.28,[[37,.05]])}),hornlow:an(1,.19,i=>{for(let t of[185,233,277])Gn(i,t,Kc(t,22,1200),.25,[[29,.06]])}),rotor:an(1,.15,(i,t)=>{for(let n=0;n<14;n++){let s=n%2?.8:1;i.thump(n/14,118,58,.06,s*1.6),i.puff(n/14,.05,s*1.8,850,300,.7,"low",.006)}let e=on(i,t,["band",1500,.6]);for(let n=0;n<i.n;n++)e[n]*=.5+.5*Math.cos(Ii*14*n/i.n);In(i.x,e,.3),Gn(i,870,[1,.3],.04),Gn(i,2480,[1,.4],.035,[[3,.6]])}),jet:an(2,.13,(i,t)=>{In(i.x,fs(on(i,t,["high",700],["low",4800,.6]),i.rng,.4,[23,37,41]),1),i.scatter(110,(e,n)=>i.puff(e,i.r(.005,.02),n*1.8,i.r(900,3600),900,1))}),tram:an(2,.12,(i,t)=>{Gn(i,262,[1,.6,.3,.25,.1,.12],.16,[[5,.5]]),Gn(i,2090,[1,.2],.05,[[3,1.5]]),In(i.x,on(i,t,["band",460,.7],["low",1500]),.8);for(let e of[.2,.33,1.2,1.33])i.thump(e,150,78,.07,.7),i.ring(e,[[620,.05,1],[1450,.03,.5]],.18)}),winch:an(2,.07,(i,t)=>{Gn(i,194,[1,.5,.4,.3,.15,.2,.1],.4,[[6,.3]]),Gn(i,1466,[.6,.2],.12,[[10,.4]]),In(i.x,on(i,t,["band",420,.6]),.5);for(let e=0;e<14;e++)i.ring(e/7,[[i.r(900,1500),.03,1],[2300,.015,.5]],.1)}),ticks:an(1,.05,i=>{for(let t=0;t<22;t++)i.ring(t/22,[[i.r(3300,3900),.014,1],[5700,.009,.6],[1500,.012,.4]],i.r(.6,1))}),gears:an(1,.05,i=>{Gn(i,640,[1,.35,.3,.1],.5,[[8,.35],[16,.2]]),Gn(i,1010,[.5,.2],.4,[[8,.3]])}),fire:an(2.5,.13,(i,t)=>{In(i.x,fs(on(i,t,["low",380],["low",700]),i.rng,.6,[7,11,17]),1),i.scatter(34,(e,n)=>i.puff(e,i.r(.003,.018),n*2.6,i.r(1200,5200),1500,1.2))})};var Ar={S:{pitch:205,tract:1.07,range:.9,speed:1,breath:.14,rough:.05},R:{pitch:112,tract:.94,range:1.1,speed:1,breath:.1,rough:.04},F:{pitch:238,tract:1.15,range:1.4,speed:1.1,breath:.12,rough:.01},K:{pitch:165,tract:1,range:0,speed:.98,breath:.02,rough:0,robot:!0},W:{pitch:96,tract:.9,range:.7,speed:.94,breath:.08,rough:.02}};function k0(i){let t=Nn(i*7919+13),e=t.chance(.5);return{pitch:e?t.range(175,255):t.range(88,140),tract:e?t.range(1.04,1.18):t.range(.88,1),range:t.range(.8,1.6),speed:t.range(.95,1.2),breath:t.range(.06,.2),rough:t.range(0,.05)}}var nf={a:[740,1250,2550],e:[540,1830,2500],i:[390,2050,2650],o:[560,900,2450],u:[610,1180,2420],I:[290,2260,2950],U:[330,900,2280],O:[450,780,2450]},Ty={ee:"I",ea:"I",ie:"I",ei:"aI",oo:"U",ou:"aU",ow:"aU",ai:"eI",ay:"eI",oa:"O",oi:"oI",oy:"oI",au:"O",aw:"O",ue:"U",ew:"IU",ey:"I"},Zo={m:[260,1e3,2200,.4],n:[270,1450,2350,.4],l:[360,1150,2650,.6],r:[340,1150,1600,.6],w:[310,680,2250,.55],y:[290,2150,2850,.55],v:[280,1150,2350,.35],z:[280,1500,2500,.3],j:[290,1900,2600,.3]},$o={s:[5600,.5,.085],z:[5400,.25,.06],f:[4300,.2,.075],v:[4e3,.08,.05],x:[5400,.4,.08],h:[1500,.16,.05],S:[2700,.5,.085],T:[5200,.14,.06],j:[2700,.3,.05]},sf={p:[900,.35],b:[700,.2],t:[4300,.45],d:[3600,.25],k:[1900,.45],c:[1900,.45],q:[1700,.4],g:[1600,.25],C:[2800,.5]};function Ay(i,t,e){let n=[],s=nf.u,r=(a,l,c,h,f,u=0)=>{n.push([a/t.speed,l,c,h,f,u])},o=i.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[0-9]/g," ten ").split(/\s+/).filter(Boolean);return o.forEach((a,l)=>{let c=a.replace(/[^a-z]/g,"").replace(/([^aeiou])e$/,(d,p)=>a.length>3?p:d).replace(/sh/g,"S").replace(/tch|ch/g,"C").replace(/th/g,"T").replace(/ck/g,"k").replace(/ph/g,"f").replace(/wh/g,"w").replace(/kn/g,"n").replace(/igh/g,"ai").replace(/(.)\1(?<![eo])/g,"$1"),h=l===o.length-1,f=/[.!?]["')]*$/.exec(a)?.[0][0],u=c.length>3||f;for(let d=0;d<c.length;d++){let p=Ty[c.slice(d,d+2)],g=c[d];if(p||nf[g]&&g!=="y"){p&&d++;let m=f&&!/[aeiou]/.test(c.slice(d+1)),x=(u?.16:0)+(e.next()-.5)*.12+(m?f==="?"?.42:f==="!"?.1:-.2:0),v=(u?.1:.072)*(m?1.45:1),y=p??g;for(let M of y)s=nf[M],r(v*(p?1.25:1)/y.length,u?1:.8,0,0,s,x);u=!1}else if(sf[g]){let m="bdg".includes(g);r(.034,m?.14:0,0,0,[220,s[1],s[2]]),r(g==="C"?.05:.016,m?.3:0,sf[g][1],sf[g][0],s)}else Zo[g]&&!$o[g]?r(.056,Zo[g][3],0,0,s=Zo[g]):$o[g]&&r($o[g][2],Zo[g]?.[3]??0,$o[g][1],$o[g][0],Zo[g]??s)}h||f?r(f&&!h?.24:.05,0,0,0,s):/[,:;]$/.test(a)?r(.15,0,0,0,s):r(.012,.1,0,0,s)}),n}function*rf(i,t,e){let n=typeof t=="string"?Ar[t]??Ar.S:t,s=7;for(let Q of i)s=s*31+Q.codePointAt(0)>>>0;let r=Nn(s),o=Ay(i,n,r),a=o.reduce((Q,Z)=>Q+Z[0],0)+.04,l=new Float32Array(Math.ceil(a*e)),c=[500,1500,2500,3550*n.tract],h=[80,100,150,280],f=[0,0,0,0],u=[0,0,0,0],d=[0,0,0,0],p=[0,0,0,0],g=[0,0,0,0],m=1-Math.exp(-1/(.005*e)),x=1-Math.exp(-16/(.017*e)),v=1-Math.exp(-16/(.035*e)),y=0,M=0,w=0,b=0,_=1,S=0,I=0,A=0,L=0,U=0,k=0,H=0,B=n.pitch,K=i.length>1?l.length:1;for(let[Q,Z,et,ht,wt,qt]of o){if(ht){let tt=2*Math.PI*Math.min(ht*n.tract,e*.42)/e,ut=Math.exp(-tt/5);U=2*ut*Math.cos(tt),k=-ut*ut,L=(1-ut)*1.6}for(let tt=Math.round(Q*e);tt>0&&H<l.length;tt--,H++){if(H%16===0){w+=(qt-w)*v,B=n.robot?n.pitch*(1+.06*Math.sign(Math.round(qt*6))):n.pitch*(1+n.range*(w+.09-.2*H/K+.012*Math.sin(H/e*33)));for(let Tt=0;Tt<4;Tt++){Tt<3&&(c[Tt]+=(wt[Tt]*n.tract-c[Tt])*x);let be=Math.exp(-Math.PI*h[Tt]/e);d[Tt]=-be*be,u[Tt]=2*be*Math.cos(2*Math.PI*Math.min(c[Tt],e*.45)/e),f[Tt]=1-u[Tt]-d[Tt]}}y+=(Z-y)*m,M+=(et-M)*m,b+=B*_/e,b>=1&&(b-=1,_=1+(r.next()-.5)*(n.rough+.012));let ut=b<.42?.5-.5*Math.cos(Math.PI*b/.42):b<.58?Math.cos(Math.PI*(b-.42)/.32):0,zt=r.next()*2-1,Dt=(ut-S)*9*y+zt*(n.breath*.35*ut*y+(ht<2e3?M*.5:0));S=ut;for(let Tt=0;Tt<4;Tt++)Dt=f[Tt]*Dt+u[Tt]*p[Tt]+d[Tt]*g[Tt],g[Tt]=p[Tt],p[Tt]=Dt;let mt=L*zt*M+U*I+k*A;A=I,I=mt,l[H]=Dt+mt*.55}yield H}n.robot&&(hs(l,e,1/n.pitch,.6,5e3),yield H),Vc(l,e,1300),yield H,Us(l,e,.13),yield H;let X=Math.round(e*.008);for(let Q=0;Q<X&&Q<l.length;Q++)l[Q]*=Q/X,l[l.length-1-Q]*=Q/X;return l}function Jc(i,t,e){let n=rf(i,t,e),s;do s=n.next();while(!s.done);return s.value}var Ry=Math.PI*2,Qn=(i,t,e,n,s={})=>({notes:i,...s,make(r,o,a){let l=new us(r,o,t);return n(l,Vo(a),a),Xo(l.x,r,e)}}),Vn=(i,t,e,n=s=>s)=>({make(s,r){let o=new us(s,r,i);return e(o),Xo(n(o.x,s),s,t)}}),Ko=(i,t,e=1)=>Array.from({length:Math.max(1,Math.floor(t/i))},(n,s)=>(s+1)**-e),Rr=(i,t,e,n,s,r,o,a=()=>0)=>{for(let l of n)i.note(0,s,e,c=>t*2**((l+a(c))/1200),c=>Math.min(1,c/r)*Math.min(1,Math.max(0,s-c)/o))},Jo={rhodes:Qn([48,55,62,69,76],2.6,.1,(i,t)=>i.ring(0,[[t,2.6,1],[t*1.0025,2.2,.4],[t*2,1.3,.2],[t*3,.8,.08],[t*7.02,.16,.1],[t*13.9,.07,.06]])),upright:Qn([33,40,47],1.4,.075,(i,t)=>{i.ring(0,[[t,1.4,1],[t*2,.9,.55],[t*3,.55,.35],[t*4,.4,.2],[t*5,.3,.12],[t*6,.2,.08]]),i.puff(0,.025,.5,1100,500,.7,"low")}),vibes:Qn([64,71,78],2.4,.1,(i,t)=>i.ring(0,[[t,2.4,1],[t*1.0015,2.2,.35],[t*4,.6,.2],[t*9.9,.1,.06]])),accordion:Qn([55,62,69,76,83],1.3,.09,(i,t)=>Rr(i,t,[1,.85,.9,.6,.55,.5,.3,.3,.25,.2,.15,.12].slice(0,Math.floor(9e3/t)),[-9,0,8],1.3,.03,.05)),whistle:Qn([67,74,81],1.3,.09,(i,t)=>{i.note(0,1.3,[1,.07,.03],e=>t*(1-.05*Math.exp(-e/.025))*(1+.009*Math.sin(Ry*5.6*e)*Math.min(1,Math.max(0,e-.15)*5)),e=>Math.min(1,e/.03)*Math.min(1,Math.max(0,1.3-e)/.08)),i.puff(0,1.2,.1,t,t,7,"band",.03)}),glock:Qn([72,79,84],1.1,.08,(i,t)=>i.ring(0,[[t,1.1,1],[t*2.76,.4,.4],[t*5.4,.15,.2]])),lead:Qn([64,70,76,82],.9,.1,(i,t)=>Rr(i,t,Ko(t,8500),[-16,-7,0,6,15],.9,.004,.05)),hoover:Qn([40,47,54,60],.5,.11,(i,t)=>{Rr(i,t,Ko(t,6500,.9),[-22,0,19],.5,.005,.05,e=>-700*Math.exp(-e/.022)),Rr(i,t/2,Ko(t/2,2500),[4],.5,.005,.05,e=>-700*Math.exp(-e/.022))},{loose:!0}),drive:Qn([28,35,42],.45,.085,(i,t)=>{Rr(i,t,Ko(t,900),[-6,5],.45,.004,.08),i.puff(0,.02,.6,900,400,.7,"low")}),pizz:Qn([50,57,64,71],.45,.1,(i,t)=>{i.ring(0,[[t,.42,1],[t*2,.26,.5],[t*3,.18,.3],[t*4,.12,.18],[t*5,.09,.1]]),i.puff(0,.012,.5,2500,1200,.8)}),strings:Qn([57,64,71,78],1.6,.08,(i,t)=>Rr(i,t,Ko(t,5200,1.1),[-11,0,9],1.6,.035,.12)),stab:Qn([60,65,70,75],.5,.11,(i,t,e)=>qo(i,0,e,.47,.8,{open:n=>.35+.65*Math.exp(-n*7)})),kick:Vn(.3,.1,i=>{i.thump(0,135,46,.28,1.2),i.puff(0,.008,1,3500,2e3,.7)}),gabber:Vn(.34,.2,i=>{i.thump(0,290,41,.33,1),i.puff(0,.01,.5,5e3,2500,.7)},(i,t)=>{let e=0;for(let n of i)e=Math.max(e,Math.abs(n));for(let n=0;n<i.length;n++)i[n]=Math.tanh(i[n]/e*8+.15)*Math.min(1,(i.length-n)/900);return qe(i,t,"low",4200,.7)}),snare:Vn(.22,.13,i=>{i.ring(0,[[188,.14,1],[331,.1,.6]],.6),i.puff(0,.18,1.6,2400,1700,.6),i.puff(0,.1,.5,6500,6e3,.7,"high")}),brush:Vn(.2,.08,i=>i.puff(0,.18,1,3200,2500,.5,"band",.012)),rim:Vn(.08,.08,i=>i.ring(0,[[1700,.03,1],[820,.045,.7],[2900,.02,.4]])),clap:Vn(.26,.12,i=>{for(let t of[0,.011,.023])i.puff(t,.012,1,1500,1200,1);i.puff(.033,.2,1,1500,1100,.9)}),hat:Vn(.07,.07,i=>i.puff(0,.05,1,8500,8500,.8,"high")),open:Vn(.3,.07,i=>i.puff(0,.28,1,7800,7600,.8,"high")),shaker:Vn(.1,.06,i=>i.puff(0,.07,1,6800,6400,1.2,"band",.022)),tick:Vn(.05,.05,i=>i.ring(0,[[3200,.025,1],[5100,.014,.6]])),cymbal:Vn(1.8,.09,i=>{i.puff(0,1.75,1,5600,5200,.6,"high");for(let t=0;t<9;t++)i.ring(0,[[i.r(2400,9e3),i.r(.4,1.4),.1]])}),taiko:Vn(.7,.16,i=>{i.thump(0,104,50,.62,1.3),i.puff(0,.05,1.4,500,250,.7,"low"),i.ring(0,[[156,.25,.4],[231,.16,.25]])}),dust:Vn(.6,.03,i=>i.scatter(26,(t,e)=>i.puff(Math.min(t,.55),.003,e,i.r(1500,6e3),2500,1),0,.55)),shout:{make:i=>Jc("Harder!",{...Ar.R,pitch:150,range:2.2},i)}};function U0(i,t){let{notes:e}=Jo[i];if(!e)return{key:i,shift:0};let n=e[0];for(let s of e)Math.abs(s-t)<Math.abs(n-t)&&(n=s);return{key:`${i} ${n}`,shift:t-n}}var jc={three:{cylinders:3,idle:880,red:6200,pipe:2.3,rough:.2,bank:0,sharp:.9,open:1900,boom:105,air:.5,knock:0,tick:.5,whine:0},four:{cylinders:4,idle:800,red:6100,pipe:2.9,rough:.14,bank:.05,sharp:.85,open:1700,boom:92,air:.45,knock:0,tick:.35,whine:0},five:{cylinders:5,idle:820,red:6900,pipe:2.6,rough:.3,bank:0,sharp:1.1,open:2500,boom:98,air:.6,knock:0,tick:.3,whine:.5},six:{cylinders:6,idle:700,red:6e3,pipe:3.3,rough:.1,bank:.12,sharp:.8,open:1500,boom:80,air:.5,knock:0,tick:.2,whine:0},sport:{cylinders:8,idle:1e3,red:8400,pipe:1.7,rough:.12,bank:.3,sharp:1.2,open:2300,boom:125,air:.8,knock:0,tick:.3,whine:.25},diesel:{cylinders:4,idle:820,red:4300,pipe:3.1,rough:.2,bank:.06,sharp:.75,open:1500,boom:85,air:.4,knock:1,tick:.3,whine:.6},truck:{cylinders:6,idle:580,red:2500,pipe:4.2,rough:.16,bank:.1,sharp:.9,open:1300,boom:62,air:.5,knock:1.2,tick:.25,whine:1}},Wn=[Xn,.3,.5,.74,1],Cy=[16,24,32,40,48],Qc=(i,t)=>{let e=jc[i];return e.idle+(t-Xn)/(1-Xn)*(e.red-e.idle)},F0=i=>{for(let t=2;t*t<=i;t++)if(i%t===0)return F0(i+1);return i},of=(i,t,e)=>F0(Math.round(120*e/Qc(i,Wn[t]))),O0=(i,t)=>[23,19,17,13].find(e=>e*of(i,0,t)<=96e3),B0=(i,t,e)=>O0(i,e)*of(i,t,e),H0=(i,t)=>1/120/O0(i,t);function G0(i,t,e,n){let s=jc[i],r=Wn[t],o=Cy[t],a=of(i,t,n),l=o*a,c=Nn(s.cylinders*977+s.red),h=Array.from({length:s.cylinders},(M,w)=>1+(c.next()*2-1)*s.rough+(w%2?-s.bank:s.bank)),f=h.map(()=>(c.next()*2-1)*s.rough*.12),u=Nn(s.red+t*31+e),d=(e?.1:.2)*(1-r*.75),p=new Float32Array(l),g=new Float32Array(l),m=new Float32Array(l),x=Wo(l,u.next),v=((e?22e-5:5e-4)+(e?.0085:.013)*(a/n))*n/s.sharp;for(let M=0;M<o;M++)for(let w=0;w<s.cylinders;w++){let b=(M+(w+f[w])/s.cylinders)*a+a,_=Math.ceil(b),S=h[w]*(1+(u.next()*2-1)*d),I=(_-b)/v,A=1/v,L=Math.exp(1-I),U=Math.exp(-A),k=S,H=Math.exp(-A*.32);for(let B=_;I<12;B++,I+=A){let K=B%l;p[K]+=S*I*L,g[K]+=k*x[K],L*=U,k*=H}for(let[B,K,X]of[[0,s.knock*1.5,.0022],[.45,s.tick*.28,8e-4],[.8,s.tick*.2,8e-4]]){if(!K)continue;let Q=K*(.7+u.next()*.6),Z=Math.round(b+B*a/s.cylinders),et=Math.exp(-1/(X*n));for(let ht=Z;Q>.004;ht++)m[ht%l]+=Q*x[ht*7%l],Q*=et}}if(qe(g,n,"band",e?900:600,.6,!0),Gc(p,g,(e?.5:.22)*(.6+r*.6)),hs(p,n,2*s.pipe/490,-.5,e?1400:800,!0),hs(p,n,.55*s.pipe/490,-.3,2600,!0),qe(p,n,"low",s.open*(e?1+r*.5:.42),.8,!0),Vc(p,n,210,!0),qe(p,n,"peak",s.boom,1.1,!0,5),qe(p,n,"high",38,.7,!0),Us(p,n,.24,2),e)for(let M=0;M<l;M++)p[M]=Math.tanh(p[M]*(1.6+s.sharp+r))*.5+p[M]*.4;qe(p,n,"low",3600+s.open,.6,!0);let y=Wo(l,u.next);for(let M=0;M<l;M++)y[M]*=(.35+.65*Math.max(0,Math.sin(2*Math.PI*s.cylinders*M/a)))**1.5;if(qe(y,n,"band",260+r*520,.9,!0),Gc(p,y,s.air*(e?.9:.1)*(.3+r)),qe(m,n,"band",s.knock?1900:3400,.8,!0),Gc(p,m,e?1:.55),s.whine){let M=Math.round(s.cylinders*17+8);for(let w=0;w<l;w++){let b=2*Math.PI*M*w/a;p[w]+=Math.sin(b+.6*Math.sin(b/M))*s.whine*.022*r*(e?1:.35)}}return Us(p,n,e?.075+r*.075:.036+r*.03)}function V0(i){let t=dt(i,Wn[0],1),e=Math.max(0,Wn.findIndex(s=>t<=s)-1),n=(t-Wn[e])/(Wn[e+1]-Wn[e]);return Wn.map((s,r)=>r===e?(1-n)**.72:r===e+1?n**.72:0)}var Pi=[{name:"Regen FM",line:"Slow songs for wet windows",bpm:74,swing:.14,vol:1.86},{name:"Havenbonk 170",line:"Harder. No, harder than that",bpm:170,vol:.82},{name:"Polderpop",line:"Cheerful, below sea level",bpm:114,vol:1.36},{name:"Radio off",line:"Just the wipers"}],Iy={bpm:138,vol:.88},W0=i=>{let t=Math.sin(i*127.1)*43758.5453;return t-Math.floor(t)},nh=i=>{let t=[];return{out:t,beat:(e,n,s)=>{n.includes(i)&&t.push({play:e,n:null,len:1,v:s,part:"beat"})},line:(e,n,s,r,o=0)=>{for(let[a,l,c,h=1]of n)a===i&&t.push({play:e,n:l+o,len:c,v:s*h,part:r})},chord:(e,n,s,r=0)=>{for(let[o,a,l,c=1]of n)if(o===i)for(let h of a)t.push({play:e,n:h+r,len:l,v:s*c,part:"chord"})}}},th=[0,2,4,6,8,10,12,14],jo=Array.from({length:16},(i,t)=>t),Py={Dm:[38,[53,57,60,64]],G:[43,[53,57,59,64]],C:[36,[52,55,59,62]],F:[41,[57,60,64,67]],Bb:[34,[50,53,57,60]],Em:[40,[50,55,58,64],6],A:[33,[49,55,58,65]],Gm:[43,[53,58,62,69]],C7:[36,[52,58,62,69]]},zy=[["Dm"],["G"],["C"],["F"],["Bb"],["Em","A"],["Dm"],["Dm","A"]],Ly=[[[4,69,3],[7,72,1],[8,76,6]],[[0,74,3],[4,71,3],[8,69,2],[10,67,5]],[[2,71,2],[4,74,2],[8,67,6]],[[0,69,8],[10,72,2],[12,76,4]],[[0,77,3],[4,74,2],[6,72,6]],[[0,74,3],[4,70,3],[8,73,3],[12,70,2]],[[0,69,10]],[[2,65,2],[4,69,3],[8,67,3],[12,64,4]]],Dy=[["Gm"],["C7"],["F"],["Dm"],["Gm"],["C7"],["F"],["A"]],Ny=[[[0,77,4],[5,74,2],[8,70,6]],[[0,72,3],[4,76,3],[8,74,6]],[[2,72,2],[4,76,2],[8,79,7]],[[0,77,3],[4,76,3],[8,72,6]],[[0,70,3],[4,74,3],[8,77,6]],[[0,76,3],[4,74,3],[8,69,6]],[[2,69,2],[4,72,2],[8,76,7]],[[0,73,4],[6,76,2],[8,70,3],[12,67,3]]];function ky(i){let t=i%16,e=Math.floor(i/16),n=Math.floor(e/8)%4,s=e%8,r=nh(t),o=n===2,a=(o?Dy:zy)[s];return a.forEach((l,c)=>{let h=c*8,[f,u,d=7]=Py[l],p=a.length===1;r.line("upright",p?[[0,f,6],[7,f+d,2,.7],[10,f,5,.9]]:[[h,f,5],[h+6,f+d,2,.7]],.9,"bass"),r.chord("rhodes",p?[[0,u,9],[10,u,5,.6]]:[[h,u,7]],.34),(o||n===3)&&r.chord("strings",[[h,u.slice(1),p?15:7]],.11),n===1&&t>=h+2&&t<h+(p?16:8)&&t%2===0&&W0(e*16+t)<.4&&r.line("rhodes",[[t,u[Math.floor(W0(i+7)*u.length)]+12,3]],.42,"tune")}),n!==1&&r.line("vibes",(o?Ny:Ly)[s],n===3?.55:.72,"tune"),r.beat("kick",[0,10],.75),r.beat("kick",[7],.35),r.beat("brush",[4,12],.8),r.beat("hat",th,t%4===0?.3:.2),r.beat("dust",[0,9],.7),s%2&&r.beat("rim",[15],.25),s===7&&r.beat("brush",[13,14,15],.45),r.out}var Uy=[[40,[64,67,71]],[36,[60,64,67]],[43,[62,67,71]],[38,[62,66,69]]],X0=[[[0,76,3],[3,76,3],[6,76,2],[8,79,2],[10,78,2],[12,76,2],[14,71,2]],[[0,72,3],[3,76,3],[6,79,2],[8,76,2],[10,74,2],[12,72,2],[14,71,2]],[[0,74,3],[3,74,3],[6,71,2],[8,79,2],[10,78,2],[12,74,2],[14,71,2]],[[0,69,3],[3,74,3],[6,78,2],[8,81,2],[10,78,2],[12,76,2],[14,74,2]]],Fy=[[[0,52,2],[3,52,2],[6,55,1],[8,52,2],[10,57,1],[12,55,2],[14,50,1]],[[0,52,2],[2,55,1],[4,57,2],[6,59,2],[8,57,2],[10,55,1],[12,50,2],[14,50,1]]];function Oy(i){let t=i%16,e=Math.floor(i/16),n=Math.floor(e/8)%4,s=e%8,r=nh(t),[o,a]=Uy[e%4],l=n===2;return l||(r.beat("gabber",[0,4,8,12],1),r.beat("open",[2,6,10,14],.6),r.beat("hat",jo,.18),r.line("drive",[2,6,10,14].map(c=>[c,(n===3?o:40)-12,1.6]),.8,"bass"),n&&r.beat("clap",[4,12],.5),s===7&&r.beat("snare",[8,10,12,13,14,15],.5)),(n===1||n===0&&s>3)&&r.line("hoover",Fy[s%4===3?1:0],.55,"riff"),l&&(r.chord("strings",[[0,a,16]],.24),r.line("lead",X0[e%4],.4,"tune"),s>5&&r.beat("snare",s===6?th:jo,.2+((s-6)*16+t)*.014),s===7&&r.beat("shout",[8],1.1)),n===3&&(r.line("lead",X0[e%4],.5,"tune"),r.chord("strings",[[0,a,8],[8,a,8]],.14)),s===0&&r.beat("cymbal",[0],.7),r.out}var By={C:[48,[60,64,67]],G:[43,[59,62,67]],Am:[45,[60,64,69]],F:[41,[60,65,69]]},Hy=[["C"],["G"],["Am"],["F"],["C"],["G"],["F"],["G","C"]],Gy=[[[0,67,2],[2,72,2],[4,76,3],[8,74,2],[10,72,2],[12,74,3]],[[0,74,2],[2,71,2],[4,67,4],[8,71,2],[10,74,2],[12,79,4]],[[0,76,3],[4,72,2],[6,69,2],[8,72,2],[10,76,2],[12,81,4]],[[0,77,3],[4,76,2],[6,72,2],[8,69,6]],[[0,67,2],[2,72,2],[4,76,3],[8,79,4],[12,76,3]],[[0,74,3],[4,79,3],[8,83,4],[12,79,3]],[[0,81,3],[4,77,3],[8,84,2],[10,81,2],[12,79,2],[14,77,2]],[[0,74,2],[2,76,2],[4,77,2],[6,74,2],[8,72,7]]],Vy=[["F"],["G"],["C"],["Am"],["F"],["G"],["C"],["C"]],Wy=[[[0,81,3],[3,79,1],[4,77,3],[8,81,3],[12,84,4]],[[0,83,3],[4,79,3],[8,74,3],[12,79,4]],[[0,79,3],[4,76,2],[6,79,2],[8,84,6]],[[0,84,2],[4,81,3],[8,76,3],[12,72,3]],[[0,77,2],[2,79,2],[4,81,3],[8,84,3],[12,81,3]],[[0,83,3],[4,86,3],[8,83,3],[12,79,3]],[[0,84,4],[4,79,3],[8,76,3],[12,79,3]],[[0,84,8]]];function Xy(i){let t=i%16,e=Math.floor(i/16),n=Math.floor(e/8)%4,s=e%8,r=nh(t),o=n>1,a=n===3?2:0,l=(o?Vy:Hy)[s];l.forEach((h,f)=>{let[u,d]=By[h],p=g=>l.length===1||Math.floor(g/8)===f;r.line("upright",[[0,u,3],[4,u-5,3,.8],[8,u,3],[12,u-5,3,.8]].filter(([g])=>p(g)),.95,"bass",a),r.chord("accordion",[2,6,10,14].filter(p).map(g=>[g,d,1.3]),.2,a)});let c=(o?Wy:Gy)[s];return o?(r.line("accordion",c,.5,"tune",a),r.line("glock",c,.35,"tune",a)):r.line(n?"accordion":"whistle",c,n?.42:.6,"tune",a),r.beat("kick",[0,8],.9),r.beat("kick",[4,12],.5),r.beat("clap",o?[4,12]:[12],.6),r.beat("hat",[2,6,10,14],.5),r.beat("shaker",jo,t%4===2?.4:.22),s===7&&r.beat("snare",[12,13,14,15],.4),s===0&&o&&r.beat("cymbal",[0],.6),r.out}function qy(i,t){return[ky,Oy,Xy][i]?.(t)??[]}var Yy=[[38,[62,65,69]],[38,[62,65,69]],[43,[62,67,70]],[38,[62,65,69]],[34,[62,65,70]],[43,[62,67,70]],[33,[61,64,69]],[33,[61,64,69]]],Zy=[[[0,62,1],[3,65,1],[6,64,1],[8,57,1],[11,62,1],[14,69,1]],[[0,65,1],[3,64,1],[6,62,1],[10,57,1],[12,60,1]],[[0,62,1],[3,67,1],[6,65,1],[8,58,1],[11,62,1],[14,70,1]],[[0,69,1],[3,65,1],[6,62,1],[10,57,1]],[[0,62,1],[3,65,1],[6,70,1],[8,65,1],[11,62,1]],[[0,67,1],[3,70,1],[6,67,1],[8,62,1],[11,58,1]],[[0,61,1],[3,64,1],[6,69,1],[8,67,1],[11,64,1],[14,61,1]],[[0,57,1],[4,61,1],[8,64,1],[12,69,1]]];function $y(i,t,e){if(i<=0)return[];let n=e%16,s=Math.floor(e/16)%8,r=nh(n),[o,a]=Yy[s],l=t?i:1;return r.line("pizz",Zy[s],l>3?.4:.7,"tune"),r.line("upright",[[0,o,3],[8,o+(s%2?0:7),3,.8]],.85,"bass"),r.beat("tick",[4,12],.8),l<2||(r.beat("kick",[0,8],.75),r.beat("rim",[4,12],.7),r.beat("shaker",th,.45),r.line("upright",[[4,o,3,.7],[12,o,3,.7]],.85,"bass"),l<3)||(r.beat("snare",[4,12],.65),r.beat("kick",[6,11],.55),r.line("drive",th.map(c=>[c,o+(c===14?12:0),1.6]),.55,"bass"),r.chord("strings",jo.filter(c=>c%3===0&&c<15).map(c=>[c,[a[c/3%3]],1.4]),.45),l<4)||(r.chord("stab",s%2?[[0,a,2],[3,a,1.5],[6,a,3],[12,a,2]]:[[0,a,3],[10,a,1.5]],.36),r.beat("hat",jo,n%4===2?.6:.35),s===7&&r.beat("snare",[8,10,13,14,15],.5),l<5)||(r.beat("taiko",s%2?[0,3,6,10,12,14]:[0,6,8],.8),r.chord("strings",[[0,a.map(c=>c+12),15]],.3),s%4===0&&r.beat("cymbal",[0],.8)),r.out}var Ky={rhodes:-.3,vibes:.3,hat:.25,shaker:-.35,glock:.35,strings:-.2,pizz:.25,rim:-.2,open:.2,clap:.1,dust:-.1,accordion:-.12},eh=class{constructor(t,e,n){this.c=t,this.out=e,this.get=n,this.key=null,this.bus=null,this.on=[],this.step=0,this.next=0}update(t,e){let n=this.c,s=n.currentTime,r=t!==null&&typeof t=="object",o=r?"chase":t,{bpm:a,swing:l=0,vol:c=1}=r?Iy:Pi[o??3],h=15/(a??60);if(o!==this.key){this.bus?.gain.setTargetAtTime(0,s,.05);for(let[f]of this.on)f.stop(s+.35);this.key=o,this.bus=null,this.on=[],this.lanes={},o!==null&&(this.bus=n.createGain(),this.bus.gain.value=0,this.bus.connect(this.out),this.next=s+.06,this.step=r?0:16*Math.floor(s/(h*16)))}if(o!==null){for(this.bus.gain.setTargetAtTime(e*c,s,.12),this.next<s-.25&&(this.next=s+.05);this.next<s+.2;this.next+=h*(1+(this.step%2?-l:l)),this.step++)for(let f of r?$y(t.level,t.seen,this.step):qy(o,this.step))this.sound(f,this.next,h);this.on=this.on.filter(([,f])=>f>s)}}sound(t,e,n){let s=this.c,{key:r,shift:o}=t.n===null?{key:t.play,shift:0}:U0(t.play,t.n),a=this.get(r);if(!a)return;let l=s.createBufferSource(),c=s.createGain();l.buffer=a;let h=2**(o/12);l.playbackRate.value=h;let f=t.v*(.93+Math.random()*.14);c.gain.setValueAtTime(f,e);let u=e+a.duration/h;t.n!==null&&e+t.len*n<u&&(c.gain.setTargetAtTime(0,e+t.len*n,.05),u=Math.min(u,e+t.len*n+.4)),l.connect(c).connect(this.lane(Ky[t.play]??0)),l.start(e),l.stop(u),this.on.push([l,u])}lane(t){if(!t)return this.bus;if(!this.lanes[t]){let e=this.lanes[t]=this.c.createStereoPanner();e.pan.value=t,e.connect(this.bus)}return this.lanes[t]}};var q0=340;function Cr(i,t){let e=t.x-i.x,n=(t.y??1)-i.y,s=t.z-i.z,r=Math.hypot(e,n,s),o=t.near??14,a=t.far??120,l=t.hidden??0,c=Math.sin(i.yaw),h=Math.cos(i.yaw),f=s*c-e*h,u=Math.max(0,-(e*c+s*h))/(r+4),d=e/(r+1),p=s/(r+1),g=(q0+i.vx*d+i.vz*p)/(q0+(t.vx??0)*d+(t.vz??0)*p);return{gain:(1-en(a*.65,a,r))*(1-.55*l)*(1-.2*u)/(1+(r/o)**1.5),pan:.88*f/Math.hypot(r,4),cut:17e3*(1-.82*l)*(1-.35*u)/(1+r/30),rate:dt(g,.7,1.4)}}var af=Array.from({length:12},(i,t)=>[Math.sin(t*Math.PI/6),Math.cos(t*Math.PI/6)]);function Y0(i,t,e){let n=0;for(let[s,r]of af)for(let o=3;o<36;o+=3)if(i.surface(t+s*o,e+r*o)===ot.BUILDING){n+=Math.min(1,1.35-o/36);break}return Math.min(1,n/8)}function Z0(i,t,e){let n=0;for(let[s,r]of af)for(let o of[9,18,27])i.isWater(t+s*o,e+r*o)&&n++;return n/(af.length*3)}var Os=32e3,lf=24e3,Jy={Sjaan:"S",Rinus:"R",Fenna:"F",Kees:"K","Van Weelde":"W"},$0=new Set(["ui","coin","collect","clear","heat","win","lose"]),jy={boom:[45,500],crash:[20,200],tram:[20,160],splash:[16,140],rocket:[22,220],pop:[18,130],gull:[30,300],ship:[260,2500],bell:[14,90],kerb:[9,60],step:[5,24],grass:[5,20],gravel:[5,24],deck:[5,24],clunk:[60,300]},cf=17e3,Qy=2400,Qo={pan:0,cut:cf},tM={siren:1.1},Fs={rain:.25,roof:.29,canopy:.41,city:.2,quay:.25,wind:.5,own:.95,spray:.44,road:.41,skid:.59,dirt:.49,scrape:.6,gears:.66,ticks:.38,winch:.6,engine:1.15,tyres:.94,siren:.56,horn:.8,tram:.75,heli:.8,jet:.75,fire:.77,line:.85,call:.62,step:.62,grass:.62,gravel:.62,deck:.62,ui:1.2,coin:.77,collect:.65,clear:.76,heat:.79,win:.79,lose:.79,start:.53,wiper:.78,door:.9,hit:1.3,dent:1.3,kerb:1.2,crash:1.55,boom:2.4,rocket:1.3,splash:.9,bell:.79,gull:3,ship:.8},K0={threshold:-9,knee:8,ratio:3,attack:.015,release:.25},eM=1.277,j0=4,nM=Float32Array.from({length:4097},(i,t)=>{let e=(t/2048-1)*j0,n=Math.abs(e);return Math.sign(e)*(n<.6?n:.6+.37*Math.tanh((n-.6)/.37))}),J0=["city","wind","quay","skid","rain"];function iM(){let i=new Map,t=[],e=d=>{let p=5;for(let g of d)p=p*33+g.charCodeAt(0)>>>0;return Nn(p)},n=(d,p)=>t.push([d,()=>p(e(d))]),s=d=>{for(let p=0;p<Yo[d].n;p++)n(`${d} ${p}`,g=>Yo[d].make(Os,g))},r=d=>{for(let p of[0,1])Wn.forEach((g,m)=>n(`engine ${d} ${p} ${m}`,()=>G0(d,m,p,Os)))},o=d=>{for(let p of Jo[d].notes??[null])n(p===null?d:`${d} ${p}`,g=>Jo[d].make(Os,g,p))},a=(d,p)=>[...p,...d.filter(g=>!p.includes(g))],[l,...c]=[["rhodes","upright","vibes","kick","brush","hat","dust","rim"],...a(Object.keys(Jo),[])],[h,...f]=a(Object.keys(jc),["three"]),u=d=>n(d,p=>ef[d].make(Os,p));return J0.forEach(u),s("ui"),l.forEach(o),r(h),a(Object.keys(Yo),["ui","step","door","start"]).slice(1).forEach(s),Object.keys(ef).filter(d=>!J0.includes(d)).forEach(u),n("voices",()=>Object.keys(Ar).forEach(d=>Jc("Good morning.",d,lf))),f.forEach(r),c.filter(d=>!l.includes(d)).forEach(o),{raw:i,todo:t}}var Ln=class{constructor(t,e){this.c=t,this.p=e,this.v=e.value}to(t,e=.05){Math.abs(t-this.v)<=.004*Math.abs(this.v)+1e-5||(this.v=t,this.p.setTargetAtTime(t,this.c.currentTime,e))}},ta=class{constructor(t,e){let n=this.in=t.createBiquadFilter();n.type="lowpass",n.frequency.value=17e3,n.Q.value=.4;let s=t.createStereoPanner();n.connect(s).connect(e),this.f=new Ln(t,n.frequency),this.p=new Ln(t,s.pan)}aim(t,e){this.f.to(t.cut,e),this.p.to(t.pan,e)}},ih=class{constructor(t,e,n){let{c:s}=t,r=this.s=s.createBufferSource();r.buffer=t.buf(e),r.loop=!0,r.name=e,r.voice=this;let o=s.createGain();o.gain.value=0,this.c=s,this.gain=new Ln(s,o.gain),this.rate=new Ln(s,r.playbackRate),r.buffer.numberOfChannels>1?r.connect(o).connect(n):(this.place=new ta(s,n),r.connect(o).connect(this.place.in)),r.start(s.currentTime,Math.random()*r.buffer.duration)}set(t,e=Qo,n=1,s=.05){this.gain.to(t,s),this.rate.to(n,s),this.place?.aim(e,s)}stop(){this.gain.to(0,.05),this.s.stop(this.c.currentTime+.35)}},sh=class{constructor(t,e,n){let{c:s}=t,r=s.currentTime+.01;this.c=s,this.kind=e,this.per=H0(e,Os),this.place=new ta(s,n),this.revs=s.createConstantSource(),this.revs.offset.value=Qc(e,Xn)*this.per,this.revs.start(),this.speed=new Ln(s,this.revs.offset),this.parts=[0,1].flatMap(o=>Wn.map((a,l)=>{let c=s.createBufferSource();c.buffer=t.buf(`engine ${e} ${o} ${l}`,B0(e,l,Os)),c.loop=!0,c.name=`engine ${e}`,c.voice=this,c.playbackRate.value=0,this.revs.connect(c.playbackRate);let h=s.createGain();return h.gain.value=0,c.connect(h).connect(this.place.in),c.start(r),{s:c,load:o,i:l,gain:new Ln(s,h.gain)}}))}set(t,e,n,s){let r=V0(t),o=[(1-e)**.8,e**.8].map(a=>a*(.5+.5*t));this.speed.to(Qc(this.kind,t)*this.per*(s.rate??1),.03);for(let a of this.parts)a.gain.to(r[a.i]*o[a.load]*n,.03);this.place.aim(s)}stop(){let t=this.c.currentTime+.4;for(let e of this.parts)e.gain.to(0,.06),e.s.stop(t);this.revs.stop(t)}},hf=class{constructor(t,e,n,s,r,o){Object.assign(this,{a:t,gain:s,h:r,out:o,work:rf(e,n,lf),b:null,s:null,said:0,from:0})}think(t){let e;do e=this.work.next();while(!e.done&&performance.now()<t);e.done&&(this.work=null,this.b=this.a.c.createBuffer(1,e.value.length,lf),this.b.copyToChannel(e.value,0))}get time(){return this.said+(this.s?Math.max(0,this.a.c.currentTime-this.from):0)}get over(){return!!this.b&&this.time>=this.b.duration}talk(){if(this.s||!this.b||this.over)return;let t=this.from=this.a.c.currentTime+.02,e=this.s=this.a.once(this.b,this.gain,this.h,this.out,t,1,this.said);e.name="speech",this.said&&(e.gain.gain.setValueAtTime(0,t),e.gain.gain.setTargetAtTime(this.gain,t,.01))}hush(){let{s:t,a:{c:e}}=this;t&&(this.said=this.time,this.s=null,t.gain.gain.setTargetAtTime(0,e.currentTime,.015),t.stop(e.currentTime+.08))}},rh=class{constructor(t=iM()){this.kit=t,this.Context=globalThis.AudioContext??globalThis.webkitAudioContext,this.c=null,this.station=0,this.vol={master:.8,music:.6},this.ear={x:0,y:1.6,z:0,yaw:0,vx:0,vz:0},this.last={},this.bufs=new Map,this.beds={},this.pools={},this.walls=new WeakMap,this.feet=new WeakMap,this.wait={},this.line=null,this.own=null,this.crank=0,this.soot=0,this.around=0,this.water=0,this.voices=[]}prepare(t){let{raw:e,todo:n}=this.kit,s=performance.now()+t;for(;n.length&&performance.now()<s;){let[r,o]=n.shift();e.set(r,o())}return n.length>0}ready(t){return this.kit.raw.has(t)}start(t){if(!this.c)try{this.c=t??new this.Context,this.wire()}catch{this.c=null;return}this.c.state==="suspended"&&this.c.resume?.()?.catch?.(()=>{})}sleep(){if(!this.c)return;let t=this.c.currentTime;for(let e of[this.knobs.world,this.knobs.talk])e.p.cancelScheduledValues(t),e.p.setValueAtTime(0,t),e.v=0;this.c.suspend?.()?.catch?.(()=>{})}wake(){this.c&&this.start()}get live(){return!!this.c&&(this.c.state==="running"||!!this.c.startRendering)}wire(){let{c:t}=this,e=(o,a)=>{let l=t.createGain();return l.gain.value=o,l.connect(a),l};this.master=e(this.vol.master,t.destination);let n=t.createWaveShaper();n.curve=nM,n.oversample="2x",n.connect(this.master);let s=t.createDynamicsCompressor();for(let o of Object.keys(K0))s[o].value=K0[o];s.connect(e(1/eM/j0,n)),this.mix=e(1,s),this.world=e(0,this.mix),this.pane=t.createBiquadFilter(),this.pane.type="lowpass",this.pane.frequency.value=cf,this.pane.Q.value=.3,this.pane.connect(this.mix),this.air=e(1,this.pane),this.front=e(1,this.mix),this.talk=e(1,this.mix),this.music=e(1,this.mix);let r=t.createConvolver();r.buffer=this.street(),this.send=t.createGain(),this.send.gain.value=0,this.world.connect(this.send).connect(r).connect(this.mix),this.knobs={master:new Ln(t,this.master.gain),world:new Ln(t,this.world.gain),air:new Ln(t,this.air.gain),pane:new Ln(t,this.pane.frequency),send:new Ln(t,this.send.gain),talk:new Ln(t,this.talk.gain)},this.radio=new eh(t,this.music,o=>this.buf(o))}street(){let{c:t}=this,e=t.sampleRate,n=Math.round(e*1.2),s=t.createBuffer(2,n,e);for(let r of[0,1]){let o=Nn(71+r),a=new Float32Array(n);for(let l=0;l<n;l++)a[l]=(o.next()*2-1)*.15*Math.exp(-l/(e*.19))*Math.min(1,l/(e*.04));for(let l=0;l<12;l++){let c=Math.round(e*(.02+o.next()**1.5*.15)),h=(.75-l*.05)*(o.chance(.5)?1:-1);for(let f=0;f<60;f++)a[c+f]+=h*(o.next()*.6+.4)*Math.exp(-f/14)}qe(a,e,"low",3400,.6),qe(a,e,"high",130,.7),s.copyToChannel(a,r)}return s}buf(t,e=Os){let n=this.bufs.get(t);if(n)return n;let s=this.kit.raw.get(t);if(!s)return null;let r=Array.isArray(s)?s:[s];return n=this.c.createBuffer(r.length,r[0].length,e),r.forEach((o,a)=>n.copyToChannel(o,a)),this.bufs.set(t,n),n}setVolume(t,e){this.vol={master:t,music:e},this.c&&this.knobs.master.to(t)}play(t,e=null,n=1,s=1){let r=Yo[t];if(!r||!this.live)return;let o=this.c.currentTime;if(o-(this.last[t]??-1)<.045)return;let a=this.buf(`${t} ${Math.floor(Math.random()*r.n)}`);if(!a)return;let[l,c]=jy[t]??[13,110],h=e?Cr(this.ear,{y:this.ear.y,...e,near:l,far:c,hidden:this.shut(e.x,e.z)?1:0}):{...Qo,gain:1,rate:1},f=n*h.gain*(Fs[t]??1);if(f<.008)return;this.last[t]=o,t==="start"&&(this.crank=o+.55);let u=e?Math.hypot(e.x-this.ear.x,e.z-this.ear.z):0;this.once(a,f,h,$0.has(t)?this.front:this.world,o+(u>25?Math.min(1.5,u/340):0),s*h.rate*($0.has(t)?1:.95+Math.random()*.1)).name=t}once(t,e,n,s,r,o=1,a=0){let{c:l}=this,c=l.createBufferSource();c.buffer=t,c.playbackRate.value=o;let h=l.createGain();if(h.gain.value=e,c.connect(h),c.gain=h,n.pan||n.cut<15e3){let f=new ta(l,s);f.in.frequency.value=n.cut,f.p.p.value=n.pan,h.connect(f.in)}else h.connect(s);return c.start(r,a),c}shut(t,e){let{ear:n,game:s}=this;return!!s&&Math.hypot(t-n.x,e-n.z)>8&&!s.city.lineOfSight(n.x,n.z,t,e)}mumble(t,e){if(!this.live)return;let n=t.role==="officer"||t.role==="guard",s=Cr(this.ear,{x:t.x,y:t.y+1.6,z:t.z,near:n?12:8,far:45,hidden:this.shut(t.x,t.z)?1:0});s.gain<.03||this.voices.filter(r=>r!==this.voice).length>1||this.say(e,k0(t.id),Fs.call*s.gain,s,this.world)}say(t,e,n,s,r){let o=new hf(this,t,e,n,s,r);return this.voices.push(o),o}moved(){for(let t of this.voices)t!==this.voice&&t.hush();this.voices=this.voices.filter(t=>t===this.voice)}talking(t){let e=performance.now()+2;for(let n of this.voices)n.work&&performance.now()<e&&n.think(e),t?n.talk():n.hush();this.voices=this.voices.filter(n=>!n.over)}read(t){let{c:e}=this;if(this.voice&&(this.voice.hush(),this.voices=this.voices.filter(l=>l!==this.voice),this.voice=null),this.line=t,!t)return;let n=Jy[t.who];if(!n)return;let s=this.game.player,r=n==="S"?s:this.game.peds.find(l=>l.name===t.who&&Math.hypot(l.x-s.x,l.z-s.z)<25),o=r?{...Qo,pan:Cr(this.ear,{...r,y:1.6}).pan*.5}:Qo,a=this.talk;if(!r&&n!=="K"){a=e.createBiquadFilter(),a.type="highpass",a.frequency.value=480;let l=e.createBiquadFilter();l.type="lowpass",l.frequency.value=2900,a.connect(l).connect(this.talk)}this.voice=this.say(t.text,n,Fs.line,o,a)}bed(t,e,n=1,s=this.world){let r=this.beds[t];if(!r){if(e<.01||!this.buf(t))return;r=this.beds[t]=new ih(this,t,s)}r.set(e*Fs[t],Qo,n)}pool(t,e,n,s=o=>this.buf(o.loop)?new ih(this,o.loop,this.world):null,r=(o,a,l)=>o.set(a.amount*a.h.gain*Fs[t]*l,a.h,(a.rate??1)*a.h.rate)){let o=this.pools[t]??=new Map;for(let c of n)c.at.hidden=this.wall(c.who,c.at),c.h=Cr(this.ear,c.at),c.loud=c.amount*c.h.gain*(o.has(c.who)?1.3:1);let a=n.filter(c=>c.loud>.006).sort((c,h)=>h.loud-c.loud).slice(0,e);for(let[c,h]of o)a.some(f=>f.who===c)||(h.stop(),o.delete(c));let l=Math.min(1,(tM[t]??1.4)/Math.hypot(...a.map(c=>c.amount*c.h.gain),.001));for(let c of a){let h=o.get(c.who);if(!h){if(h=s(c),!h)continue;o.set(c.who,h)}r(h,c,l)}}wall(t,e){let n=this.walls.get(t);return n||this.walls.set(t,n={v:this.shut(e.x,e.z)?1:0,to:0,t:0}),n.t-=this.dt,n.t<0&&(n.t=.15+Math.random()*.1,n.to=this.shut(e.x,e.z)?1:0),n.v=ae(n.v,n.to,7,this.dt),n.v}every(t,e,n){let s=this.wait;return s[t]=(s[t]??e*Math.random())-this.dt,s[t]>0?!1:(s[t]=e+(n-e)*Math.random(),!0)}update(t,e,n,s){if(this.kit.todo.length&&this.prepare(n?3:7),this.game=t,this.dt=s,!this.live)return;let{ear:r,knobs:o}=this,a=t.player,l=a.vehicle,c=e.cam.position,h=e.rainNow,f=l&&!l.spec.bike&&l.alive?l:null,u=t.cutscene?1:.25;r.x=a.x+(c.x-a.x)*u,r.z=a.z+(c.z-a.z)*u,r.y=a.y+1.6,r.yaw=e.facing??e.yaw;let d=l??a;r.vx=t.cutscene?0:d.vx,r.vz=t.cutscene?0:d.vz,this.every("place",.25,.3)&&(this.around=Y0(t.city,r.x,r.z),this.water=Z0(t.city,r.x,r.z));let p=n?t.story?.line??null:this.line;p!==this.line&&this.read(p),this.talking(n),o.world.to(n?p?.75:1:0,.05),o.talk.to(n?1:0,.03),o.air.to(n?1:.7,.2),o.pane.to(f&&n?Qy:cf,.09),o.send.to(.04+this.around*.3,.3),this.weather(t,a,f,h,n),n&&(this.driving(t,l,f,h),this.crane(t.crane,a.state==="crane"),this.others(t,a,l,h),this.walking(t,a));let g=e.mode==="title",m=g?0:this.station,{level:x,seen:v,unseen:y}=t.heat,M=(g||f)&&Pi[m].bpm?m:n&&x>0&&!a.out?{level:x,seen:v||y<1.5}:null;this.radio.update(M,this.vol.music*(p?.4:1)*(g?1.4:n?1:.35))}weather(t,e,n,s,r){let o=e.brolly&&!n&&r,a=en(5,8,t.clock)*(1-en(20,23.5,t.clock));if(this.bed("rain",s*(n&&r?.45:o?.7:1),1,this.air),this.bed("roof",n&&r?s:0),this.bed("canopy",o?s:0),this.bed("city",(.45+.55*a)*(1-this.water*.6),1,this.air),this.bed("quay",this.water,1,this.air),this.bed("wind",.12+this.water*.2+(r&&e.vehicle?dt(e.vehicle.speed/45,0,1)**2*1.1:0),1,this.air),a>.3&&this.every("gull",9,26)&&Math.abs(e.z)<230){let l=Math.random()*6.3,c=14+Math.random()*40;this.play("gull",{x:this.ear.x+Math.sin(l)*c,z:this.ear.z+Math.cos(l)*c,y:20})}this.every("ship",60,150)&&this.play("ship",{x:this.ear.x+(Math.random()<.5?-1:1)*260,z:0},1,.9+Math.random()*.25)}driving(t,e,n,s){let r=this.c.currentTime,o=e?.speed??0,a=.55+s*.45,l=e?.grounded&&e.alive?e.surf:null,c=l===ot.GRASS||l===ot.YARD;if(this.own&&this.own.car!==n&&(this.own.stop(),this.own=null),n){let p=n.spec.engine;!this.own&&this.ready(`engine ${p} 1 ${Wn.length-1}`)&&(this.own=new sh(this,p,this.world),this.own.car=n);let g=Cr(this.ear,{x:n.x-n.sin*n.hz,z:n.z-n.cos*n.hz}),m=r-this.crank;this.own?.set(Math.min(1.02,n.rpm+(m>0?.3*Math.exp(-m*3.5):0)),n.load,m>0?Fs.own:0,{pan:g.pan*.6,cut:g.cut});let x={sport:1,five:.7,three:.3}[p]??0;this.soot=dt(this.soot+(n.load>.7&&n.rpm>.6?.8:-.5)*this.dt,0,1),x&&n.load<.35&&n.rpm>.42&&Math.random()<this.soot*x*this.dt*12&&(this.play("backfire",null,.25+this.soot*.5,.85+Math.random()*.35),this.soot-=.2),!Pi[this.station].bpm&&s>.12&&this.every("wiper",1.05,1.1)&&this.play("wiper",null,1,(this.swipe=!this.swipe)?1:.88)}let h=l===null?0:e.slip,f=l===null?0:o,u=dt(h*.16,0,1),d=e?.spec.bike?.4:1;this.bed("spray",c?0:a*dt(f/26,0,1.3)*d,.75+o/70),this.bed("road",dt(f/30,0,1.2)*d,.7+o/60),this.bed("skid",c?0:u,.82+Math.min(.3,o/110)),this.bed("dirt",c?Math.max(u,dt(f/16,0,1)*.6):0,.8+o/70),this.bed("scrape",e?.alive?e.scrape:0,.8+o/60),this.bed("gears",n&&n.gear<0?dt(o/6,0,1):0,.4+o/7),this.bed("ticks",e?.spec.bike&&e.throttle<.1&&o>1?1:0,.3+o/6)}crane(t,e){let n=dt((t.moving-.15)/5,0,1),s=dt(Math.abs(t.hook-(this.hook??t.hook))/Math.max(this.dt,.001)/5,0,1);this.hook=t.hook,this.bed("winch",e?Math.max(n,s*.8):0,.75+n*.4)}others(t,e,n,s){let r=[],o=[],a=[],l=[],c=[],h=[],f=[],u=.55+s*.45,{ear:d}=this;for(let g of t.vehicles){let m=Math.abs(g.x-d.x),x=Math.abs(g.z-d.z);if(m>340||x>340)continue;let v=(w,b)=>({x:g.x,y:g.y+.6,z:g.z,vx:g.vx,vz:g.vz,near:w,far:b}),y=g.spec.mass>2500,M=.9+g.id*37%23/100;g.horn>0&&!g.spec.bike&&l.push({who:g,at:v(24,180),amount:1,loop:y?"hornlow":"horn",rate:M}),g.burn>0&&!g.sunk&&f.push({who:g,at:v(9,70),amount:g.wreck?Math.min(1,g.burn/12):1,loop:"fire"}),g.siren&&g.alive&&a.push({who:g,at:v(32,340),amount:g===n?.45:1,loop:"siren",rate:.985+g.id*13%7*.005}),g.jet&&h.push({who:g,at:v(12,90),amount:1,loop:"jet"}),!(g===n||m>80||x>80||!g.alive)&&(g.speed>1&&g.grounded&&o.push({who:g,at:v(10,78),amount:u*dt(g.speed/18,0,1.4)**1.3*(g.spec.bike?.28:y?1.4:1),loop:"spray",rate:.75+g.speed/60}),g.slip>1&&!g.spec.bike&&c.push({who:g,at:v(14,78),amount:dt(g.slip*.16,0,1),loop:"skid",rate:.85}),(g.driver||g.running)&&g.spec.engine&&r.push({who:g,at:v(9,78),amount:y?1.4:1}))}this.pool("engine",n?4:5,r,g=>this.ready(`engine ${g.who.spec.engine} 1 ${Wn.length-1}`)?new sh(this,g.who.spec.engine,this.world):null,(g,m,x)=>g.set(m.who.rpm,m.who.load,m.amount*m.h.gain*Fs.engine*x,m.h)),this.pool("tyres",5,o),this.pool("siren",4,a),this.pool("horn",3,l),this.pool("skid",2,c),this.pool("jet",1,h),this.pool("fire",2,f),this.pool("tram",2,t.trams.map(g=>{let[m,x]=[g.z,g.z-g.dir*31];return{who:g,at:{x:g.cars[0].x,y:1,z:dt(d.z,Math.min(m,x),Math.max(m,x)),vx:0,vz:g.v*g.dir,near:13,far:130},amount:.12+.9*dt(g.v/11,0,1),loop:"tram",rate:.5+g.v/20}}));let p=t.police.heli;this.pool("heli",1,p?[{who:p,at:{x:p.x,y:p.y,z:p.z,vx:p.vx,vz:p.vz,near:50,far:380},amount:1,loop:"rotor"}]:[])}walking(t,e){let n=0,s=(r,o)=>{if(r.airborne||r.swim||r.down>0||r.gait<1)return;let a=(this.feet.get(r)??0)-r.gait*this.dt;if(a>0){this.feet.set(r,a);return}this.feet.set(r,.72+r.gait*.13);let l=t.city.surface(r.x,r.z);this.play(l===ot.GRASS?"grass":l===ot.YARD?"gravel":l===ot.BRIDGE?"deck":"step",r===e?null:{x:r.x,z:r.z},o*(.6+r.gait*.09))};!e.vehicle&&!e.out&&s(e,1);for(let r of t.peds)n<4&&Math.abs(r.x-this.ear.x)<14&&Math.abs(r.z-this.ear.z)<14&&(n++,s(r,r.role==="ped"?.7:1.1))}};var Pe=i=>document.getElementById(i),sM={[ot.WATER]:[38,74,88],[ot.ROAD]:[214,209,196],[ot.BIKE]:[196,128,112],[ot.WALK]:[92,104,108],[ot.PLAZA]:[84,95,98],[ot.GRASS]:[52,78,62],[ot.YARD]:[74,82,84],[ot.BUILDING]:[42,52,57],[ot.BRIDGE]:[232,226,212],[ot.TRAM]:[242,200,100],[ot.PARKING]:[104,112,114]},oh=class{constructor(t){this.game=t,this.shown={},this.route=[],this.routeT=0;let e=this.base=document.createElement("canvas"),{W:n,H:s,raster:r}=t.city;e.width=n,e.height=s;let o=e.getContext("2d"),a=o.createImageData(n,s);for(let l=0;l<n*s;l++){let c=sM[r[l]];a.data.set([c[0],c[1],c[2],255],l*4)}o.putImageData(a,0,0),this.mini=Pe("mini").getContext("2d"),this.big=Pe("map").getContext("2d"),this.bub=[0,1,2,3].map(()=>{let l=document.createElement("div");return l.hidden=!0,Pe("bubbles").append(l),{b:l,t:0}}),this.v=new F}text(t,e){this.shown[t]!==e&&(this.shown[t]=e,Pe(t).textContent=e)}show(t,e){let n=Pe(t);n.hidden===e&&(n.hidden=!e)}section(t){for(let e of document.querySelectorAll("#menu section"))e.hidden=e.id!==t;Pe("menu").hidden=!t,t&&document.querySelector(`#${t} button:not([hidden])`)?.focus({preventScroll:!0})}toast(t,e){let n=Pe("toasts"),s=document.createElement("div");for(s.textContent=t,n.append(s);n.children.length>4;)n.firstChild.remove();let r=e==="long"?11e3:3400;setTimeout(()=>s.classList.add("bye"),r),setTimeout(()=>s.remove(),r+600)}say(t,e){let n=this.bub.find(s=>s.t<=0)??this.bub[0];n.p=t,n.t=2.4+e.length*.03,n.b.textContent=e}chapter(t,e){let n=Pe("chapter");n.hidden=!0,n.offsetWidth,n.querySelector("small").textContent=e,n.querySelector("h2").textContent=t,n.hidden=!1,clearTimeout(this.ct),this.ct=setTimeout(()=>{n.hidden=!0},4600)}banner(t,e,n){let s=Pe("big");s.className=n?"good":"bad",s.querySelector("h2").textContent=t,s.querySelector("p").textContent=e,s.hidden=!0,s.offsetWidth,s.hidden=!1,clearTimeout(this.bt),this.bt=setTimeout(()=>{s.hidden=!0},3700)}update(t,e,n,s){let r=this.game,o=r.player,a=o.vehicle,l=!!r.cutscene;this.show("hud",s&&!l),Pe("bars").classList.toggle("on",s&&l);let c=r.story.line;if(this.show("sub",s&&!!c),c&&this.shown.sub!==c&&(this.shown.sub=c,Pe("sub").querySelector("b").textContent=c.who,Pe("sub").querySelector("span").textContent=c.text),!s)return;this.text("taskText",r.objective??""),this.text("money",`\u20AC${Math.round(o.money).toLocaleString("nl-NL")}`);let h=(y,M,w,b)=>{if(this.show(y,!!M),!M)return;let _=Pe(y);_.children[0].textContent=M.label,_.children[1].textContent=b,_.style.setProperty("--v",`${Math.max(0,w*100).toFixed(1)}%`),_.classList.toggle("low",w<.25)};h("clockbar",r.timer,r.timer&&r.timer.t/r.timer.total,r.timer&&`${Math.max(0,Math.ceil(r.timer.t))} s`),h("meter",r.meter,r.meter?.v,r.meter&&`${Math.round(r.meter.v*100)}%`);let f=r.heat,u=Pe("lamps");this.shown.heat!==f.level&&(this.shown.heat=f.level,[...u.children].forEach((y,M)=>y.classList.toggle("lit",M<f.level)),u.classList.toggle("on",f.level>0));let d=f.level>0&&f.unseen>1.5;u.classList.toggle("search",d),this.show("search",d),d&&this.text("search",`Out of sight: ${Math.max(0,Math.ceil(f.need-f.unseen))} s`);let p=Ki[o.item],g=p.id in o.ammo?r.story.endless?"\u221E":o.ammo[p.id]:"",m=p.name+g;if(this.shown.item!==m){this.shown.item=m,Pe("item").innerHTML="",Pe("item").append(p.name+" ");let y=document.createElement("b");y.textContent=g,Pe("item").append(y)}let x=Math.max(0,o.hp);Pe("health").firstChild.style.width=`${x}%`,Pe("health").classList.toggle("low",x<30),this.show("dash",!!a),a&&(Pe("speed").firstChild.textContent=Math.round(a.speed*3.6),this.text("radio",a.spec.bike?a.spec.name:`${Pi[n.station].name} (R)`)),this.show("cross",o.aiming&&!a),this.show("arrest",o.arrest>.03&&!o.out),Pe("arrest").lastElementChild.style.setProperty("--v",`${o.arrest*100}%`);let v=r.prompt;this.show("prompt",!!v&&!o.out),v&&(Pe("prompt").firstChild.textContent=v.key,Pe("prompt").lastChild.textContent=v.text);for(let y of this.bub){y.t-=t;let M=y.p;if(y.t<=0||!M||M.gone){y.b.hidden=!0,y.t=Math.min(y.t,0);continue}this.v.set(M.x,M.y+(M.down>0?.8:2.05),M.z);let w=this.v.distanceTo(e.cam.position);this.v.project(e.cam);let b=this.v.z>1||w>32;y.b.hidden=b,b||(y.b.style.transform=`translate(${((this.v.x*.5+.5)*innerWidth).toFixed(1)}px, ${((-this.v.y*.5+.5)*innerHeight).toFixed(1)}px) translate(-12px, -100%)`)}if(this.routeT-=t,this.routeT<0){this.routeT=.6;let y=r.waypoint;this.route=y?[{x:o.x,z:o.z},...r.city.routePoints(o.x,o.z,y.x,y.z)]:[]}this.drawMini(e)}marks(t,e,n){let s=this.game,r={story:"#f2b632",job:"#3ce0ff",goal:"#f2b632",car:"#7dff8a",foe:"#ff5a3c"};this.route.length>1&&(t.beginPath(),this.route.forEach((l,c)=>c?t.lineTo(l.x,l.z):t.moveTo(l.x,l.z)),t.lineJoin=t.lineCap="round",t.lineWidth=7*e,t.strokeStyle="#10181d",t.stroke(),t.lineWidth=4.4*e,t.strokeStyle="#e2574a",t.stroke());let o=s.heat;o.level&&o.unseen>1.5&&(t.beginPath(),t.arc(o.last.x,o.last.z,70,0,7),t.fillStyle="#3b8cff44",t.fill());let a=(l,c,h,f)=>{t.beginPath(),t.arc(l,c,h*e,0,7),t.fillStyle=f,t.fill(),t.lineWidth=1.6*e,t.strokeStyle="#10181d",t.stroke()};if(o.level)for(let l of s.vehicles)l.spec.police&&l.driver&&l!==s.player.vehicle&&a(l.x,l.z,5,Math.floor(s.time*4+l.id)%2?"#3b8cff":"#e8f2ff");if(o.level||s.guardsActive)for(let l of s.peds)(l.role==="officer"||l.role==="guard")&&a(l.x,l.z,3,l.role==="guard"?"#ff5a3c":"#3b8cff");for(let l of s.markers)a(l.x,l.z,7,r[l.kind]??"#fff")}me(t,e){let n=this.game.player;t.save(),t.translate(n.x,n.z),t.rotate(Math.PI-n.yaw),t.beginPath(),t.moveTo(0,-11*e),t.lineTo(7.5*e,8*e),t.lineTo(0,4*e),t.lineTo(-7.5*e,8*e),t.closePath(),t.fillStyle="#fff",t.fill(),t.lineWidth=2*e,t.strokeStyle="#10181d",t.stroke(),t.restore()}drawMini(t){let e=this.mini,n=this.game.player,s=n.vehicle,r=this.zoom=(this.zoom??2)+((s?1.5-Math.min(.5,s.speed/80):2.2)-(this.zoom??2))*.05,o=440;e.setTransform(1,0,0,1,0,0),e.fillStyle="#344e3e",e.fillRect(0,0,o,o),e.translate(o/2,o*.6),e.rotate(t.yaw-Math.PI),e.scale(r,r),e.translate(-n.x,-n.z),e.imageSmoothingEnabled=!0,e.drawImage(this.base,ue.minX,ue.minZ),this.marks(e,2/r),this.me(e,2/r);let a=this.game.waypoint;if(a){let l=Math.atan2(a.x-n.x,a.z-n.z)-t.yaw;Math.hypot(a.x-n.x,a.z-n.z)*r>190&&(e.setTransform(1,0,0,1,o/2-Math.sin(l)*192,Math.min(o-24,o*.6-Math.cos(l)*230)),e.beginPath(),e.arc(0,0,13,0,7),e.fillStyle="#f2b632",e.fill(),e.lineWidth=4,e.strokeStyle="#10181d",e.stroke())}}drawMap(){let t=this.big,e=this.game;t.setTransform(1,0,0,1,0,0),t.drawImage(this.base,0,0),t.setTransform(1,0,0,1,-ue.minX,-ue.minZ),this.marks(t,1.5),this.me(t,1.7),t.font='600 21px Bahnschrift, "Arial Narrow", sans-serif',t.textAlign="center",t.lineWidth=5,t.strokeStyle="#10181d",t.fillStyle="#f4efe2";for(let[s,r,o]of[["De Vette Meeuw",100,238],["Fenna's workshop",-120,-128],["Terminal",-290,100],["HavenBrein",92,142],["Centraal",-22,-425],["De Teil",312,384],["Fireworks depot",360,130],["Houseboat",-100,52],["De Spriet",-255,-158],["The Dice",208,-132],["Sint-Druppel",208,-312],["Stadswacht",-142,-212]])t.strokeText(s,r,o),t.fillText(s,r,o);for(let s of e.city.umbrellas)e.found.has(s.id)&&(t.beginPath(),t.arc(s.x,s.z,5,Math.PI,0),t.fillStyle="#e07aa0",t.fill());let n=e.story;Pe("stats").textContent=`Chapters finished: ${n.chapter} of ${$i.length}
Lost umbrellas: ${e.found.size} of ${e.city.umbrellas.length}
Distance driven: ${(e.stats.distance/1e3).toFixed(1)} km
Longest jump: ${e.stats.jump} m`,Pe("bRetry").hidden=!n.failed&&!n.active}};var rM=i=>Math.sign(i)*dt((Math.abs(i)-.16)/.8,0,1)||0,ah=class{constructor(t,e){this.canvas=t,this.opts=e,this.keys=new Set,this.hits=new Set,this.dx=0,this.dy=0,this.buttons=0,this.wheel=0,this.pad={},this.active=!1,addEventListener("keydown",n=>{this.active&&(["Space","Tab","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(n.code)&&n.preventDefault(),n.repeat||this.hits.add(n.code),this.keys.add(n.code))}),addEventListener("keyup",n=>this.keys.delete(n.code)),addEventListener("blur",()=>{this.keys.clear(),this.buttons=0}),addEventListener("mousemove",n=>{this.locked&&(this.dx+=dt(n.movementX,-200,200),this.dy+=dt(n.movementY,-200,200))}),t.addEventListener("mousedown",n=>{if(this.active){if(!this.locked){this.lock();return}this.buttons|=1<<n.button,this.hits.add("m"+n.button)}}),addEventListener("mouseup",n=>{this.buttons&=~(1<<n.button)}),t.addEventListener("contextmenu",n=>n.preventDefault()),addEventListener("wheel",n=>{this.active&&(this.wheel+=Math.sign(n.deltaY))},{passive:!0})}get locked(){return document.pointerLockElement===this.canvas}lock(){try{this.canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}read(t){let e=l=>this.keys.has(l),n=l=>this.hits.has(l),s=this.opts,r=.0023*s.sens,o={mx:(e("KeyD")||e("ArrowRight")?1:0)-(e("KeyA")||e("ArrowLeft")?1:0),my:(e("KeyW")||e("ArrowUp")?1:0)-(e("KeyS")||e("ArrowDown")?1:0),run:e("ShiftLeft")||e("ShiftRight"),jump:n("Space"),hand:e("Space"),enter:n("KeyF")||n("Enter"),use:n("KeyE"),attack:n("m0"),aim:!!(this.buttons&4),brolly:n("KeyU"),horn:e("KeyH"),radio:n("KeyR"),pause:n("KeyP")||n("Escape")||n("KeyM"),behind:e("KeyQ"),skip:n("Space")||n("KeyE")||n("Enter")||n("m0"),item:null,lx:this.dx*r,ly:this.dy*r*(s.invert?-1:1)};["Digit1","Digit2","Digit3","Digit4"].forEach((l,c)=>{n(l)&&(o.item=c)}),this.wheel&&(o.item=this.wheel>0?"next":"prev");let a=navigator.getGamepads?.()[0];if(a){let l=p=>!!a.buttons[p]?.pressed,c=p=>l(p)&&!this.pad[p],h=p=>rM(a.axes[p]??0),f=this.driving,u=a.buttons[7]?.value??0,d=a.buttons[6]?.value??0;h(0)&&(o.mx=h(0)),f?(u>.05||d>.05)&&(o.my=u-d):(h(1)&&(o.my=-h(1)),o.attack||=u>.5&&!this.pad.rt,o.aim||=d>.4,this.pad.rt=u>.5),o.lx+=h(2)*t*2.9*s.sens,o.ly+=h(3)*t*1.9*s.sens*(s.invert?-1:1),o.run||=f?l(1):l(10)||l(1),o.jump||=c(0),o.hand||=l(0)||l(5),o.enter||=c(3),o.use||=c(2),o.brolly||=c(13),o.horn||=l(11),o.radio||=c(15),o.pause||=c(9),o.skip||=c(0)||c(2),c(4)&&(o.item="prev"),!f&&c(5)&&(o.item="next"),a.buttons.forEach((p,g)=>{this.pad[g]=p.pressed})}return this.hits.clear(),this.dx=this.dy=this.wheel=0,o}};var oM=["x","z","y","yaw","sin","cos","pitch","roll","dive","heave","lean","steerAngle","wheelSpin"],Q0=["x","z","y","yaw","phase"],aM=["x","z","y","pitch"],lM=["x","z","y"],cM=["x","z","y","yaw"],hM=["x","z","hook","sx","sz"],tm=3;function em(i,t){for(let e of i.vehicles)t(e,oM);for(let e of i.peds)t(e,Q0);t(i.player,Q0);for(let e of i.trams)for(let n of e.cars)t(n,aM);for(let e of i.shots)t(e,lM);i.police.heli&&t(i.police.heli,cM),t(i.crane,hM)}var lh=class{constructor(){this.seen=new WeakMap,this.moved=[],this.step=0}capture(t){this.step++,em(t,(e,n)=>{let s=this.seen.get(e);s||this.seen.set(e,s={o:e,keys:n,step:0,was:new Float64Array(n.length),now:new Float64Array(n.length)}),s.step=this.step;for(let r=0;r<n.length;r++)s.was[r]=e[n[r]]})}apply(t,e){em(t,(n,s)=>{let r=this.seen.get(n);if(!(!r||r.step!==this.step||Math.abs(n.x-r.was[0])>tm||Math.abs(n.z-r.was[1])>tm)){for(let o=0;o<s.length;o++){let a=s[o],l=r.now[o]=n[a];n[a]=r.was[o]+(a==="yaw"?Ze(l-r.was[o]):l-r.was[o])*e}this.moved.push(r)}})}restore(){for(let t of this.moved)for(let e=0;e<t.keys.length;e++)t.o[t.keys[e]]=t.now[e];this.moved.length=0}};var di=i=>document.getElementById(i),Hs={get(i,t){try{return JSON.parse(localStorage.getItem(i))??t}catch{return t}},set(i,t){try{localStorage.setItem(i,JSON.stringify(t))}catch{}}},ti={vol:.8,music:.6,sens:1,invert:!1,quality:"high",...Hs.get("nattestad.opts",{})},hh=new URLSearchParams(location.search);hh.has("q")&&(ti.quality=hh.get("q"));var De=new rh;De.vol={master:ti.vol,music:ti.music};var ne,ze,je,pi,Dn="title",nm="title",ff=0,Ir=0,uh={sound:(i,t,e,n)=>De.play(i,t===void 0?null:{x:t,z:e},n),burst:(...i)=>ze?.particles.burst(...i),shake:i=>{ze&&(ze.shake=Math.min(1,ze.shake+i))},hurt:i=>{ze&&(ze.hurt=Math.min(1,ze.hurt+i/30)),i>.5&&De.play("hit")},say:(i,t)=>{je?.say(i,t),De.mumble(i,t)},toast:(i,t)=>je?.toast(i,t),title:(i,t)=>je?.chapter(i,t),moved:()=>{De.moved(),ze&&(ze.cut=!0)},done:(i,t)=>{je.banner("Job done",`${i} \xB7 \u20AC${t}`,!0),De.play("win")},failed:i=>{ne.player.out||je.banner("Botched",i),De.play("lose"),setTimeout(()=>{Dn==="play"&&ne.story.failed&&je.toast("Pause (P) to retry the chapter","long")},3e3)},out:i=>{je.banner(i==="ko"?"Soaked":"Nicked",i==="ko"?"Sjaan is taking a short lie-down":"You will need to fill in form 27b")},save:()=>Hs.set("nattestad.save",ne.save()),credits:()=>setTimeout(()=>{je.section("credits"),Dn="pause",pi.active=!1,document.exitPointerLock?.()},3500)};function uM(){for(ne=new Nr({fx:uh,save:Hs.get("nattestad.save",null)}),ne.story.intro=!1;De.prepare(50)&&!De.ready("rain"););ze=new Hc(di("view"),ne,ti.quality),je=new oh(ne),pi=new ah(di("view"),ti),di("bContinue").hidden=!Hs.get("nattestad.save",null),di("bContinue").hidden||(di("bNew").textContent="New game"),addEventListener("resize",()=>ze.resize()),je.section("title"),di("load").classList.add("gone"),requestAnimationFrame(Bs),hh.has("debug")&&(window.NS={game:ne,view:ze,ui:je,input:pi,audio:De,opts:ti,act:rm,get state(){return Dn}})}function im(i){let t=new Nr({fx:uh,save:i}),e=ne.city,n=ne.world;for(let s of Object.keys(ne))delete ne[s];Object.assign(ne,t);for(let s of[ne.population,ne.police,ne.story])s.game=ne;ne.onHit=t.onHit,uh.moved(),ze.props.flying.length=0,ze.lights.city=ze.markers.city=ne.city}function na(){Dn="play",ze.mode="play",ze.cut=!0,pi.active=!0,pi.hits.clear(),je.section(null),De.start(),pi.lock(),ff=performance.now()}function df(i="pause"){Dn="pause",pi.active=!1,pi.keys.clear(),pi.buttons=0,je.drawMap(),je.section(i),document.exitPointerLock?.(),De.play("ui")}function rm(i){if(De.start(),De.play("ui"),i==="new")Hs.set("nattestad.save",null),im(null),na();else if(i==="continue")im(Hs.get("nattestad.save",null)),na();else if(i==="resume")na();else if(i==="retry"){let t=ne.story.failed?.ch??ne.story.active;if(t){ne.story.abort("Taking it from the top."),di("big").hidden=!0,ne.heat.clear(),ne.police.heli=null;let e=ne.player;e.out=null,e.down=0,e.hp=100;let n=ne.city.poi[t.at??"snackbar"];ne.teleport(n.x+.5,n.z,n.yaw),t===$i[0]&&ne.ownCar(),ne.story.start(t)}na()}else i==="quit"?(uh.save(),location.reload()):i==="controls"||i==="settings"?(nm=document.querySelector("#menu section:not([hidden])")?.id??"title",je.section(i)):i==="back"&&je.section(nm)}document.addEventListener("click",i=>{let t=i.target.closest("[data-do]");t&&rm(t.dataset.do)});document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&Dn==="play"&&!hh.has("debug")&&df()});document.addEventListener("visibilitychange",()=>{document.hidden&&Dn==="play"&&df(),document.hidden?De.sleep():De.wake()});addEventListener("keydown",i=>{if(Dn==="pause"&&(i.code==="KeyP"||i.code==="KeyM")&&!di("pause").hidden)i.stopPropagation(),na();else if(Dn!=="play"&&(i.code==="ArrowDown"||i.code==="ArrowUp")){let t=[...document.querySelectorAll("#menu section:not([hidden]) button:not([hidden])")],e=t.indexOf(document.activeElement);t[(e+(i.code==="ArrowDown"?1:t.length-1))%t.length]?.focus()}});function fM(){let i=(t,e,n="value",s=!0)=>{let r=di(t);r[n]=ti[e],r.addEventListener("input",()=>{ti[e]=s?Number(r.value):r[n],Hs.set("nattestad.opts",ti),De.setVolume(ti.vol,ti.music),e==="quality"&&(di("sNote").hidden=!1)})};i("sVol","vol"),i("sMus","music"),i("sSens","sens"),i("sInv","invert","checked",!1),i("sQ","quality","value",!1)}var ea=1/60,uf=new lh,ch=0,sm=!1;function Bs(i){requestAnimationFrame(Bs);let t=Ef(i,ff);if(ff=i,Dn==="play"){pi.driving=!!ne.player.vehicle;let e=pi.read(t);if(e.pause){df();return}e.radio&&ne.player.vehicle&&!ne.player.vehicle.spec.bike&&(De.station=(De.station+1)%Pi.length,je.toast(`${Pi[De.station].name}: ${Pi[De.station].line}`)),ne.cutscene||ze.turn(e.lx*(ne.player.aiming?.55:1),e.ly*(ne.player.aiming?.55:1)),e.yaw=ze.yaw,(e.aim||e.attack)&&(e.aimDir=ze.aimFor()),Ir=Math.min(Ir+t,.1);let n=!0;if(Ir<ea){for(let s of["jump","enter","use","attack","brolly","skip"])e[s]&&((Bs.held??={})[s]=!0);e.item!==null&&((Bs.held??={}).item=e.item)}else Bs.held&&(Object.assign(e,Bs.held),Bs.held=null);for(;Ir>=ea;)uf.capture(ne),ne.step(ea,n?e:{...e,jump:!1,enter:!1,use:!1,attack:!1,brolly:!1,skip:!1,item:null}),n=!1,Ir-=ea;uf.apply(ne,Ir/ea),ze.update(t,e),ch=t>.034?ch+t:Math.max(0,ch-t*2),ch>6&&!sm&&ti.quality!=="low"&&(sm=!0,je.toast("Running slowly? Settings has a lighter picture option.","long"))}else if(Dn==="title"){ne.time+=t;for(let e of ne.trams)e.update(t,ne);ze.update(t,{})}De.update(ne,ze,Dn==="play",t),je.update(t,ze,De,Dn==="play"),uf.restore(),Dn!=="pause"&&ze.render()}fM();setTimeout(()=>{try{uM()}catch(i){console.error(i),di("load").textContent="This browser could not start the 3D view. Try a recent Chrome, Edge or Firefox with hardware acceleration on."}},30);})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
