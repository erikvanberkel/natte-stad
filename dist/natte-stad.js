(()=>{var ep=Math.PI*2,zt=(i,t,e)=>i<t?t:i>e?e:i,bn=(i,t,e)=>i+(t-i)*e,Ao=(i,t,e)=>{let n=zt((e-i)/(t-i),0,1);return n*n*(3-2*n)},ve=(i,t,e,n)=>bn(i,t,1-Math.exp(-e*n)),wt=(i,t,e,n)=>Math.hypot(i-e,t-n),Ln=i=>(i=(i+Math.PI)%ep,i<0?i+Math.PI:i-Math.PI),xi=(i,t,e,n)=>i+Ln(t-i)*(1-Math.exp(-e*n));function Ro(i){let t=i>>>0,e=()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296};return{next:e,range:(n,s)=>n+(s-n)*e(),int:(n,s)=>Math.floor(n+(s-n+1)*e()),pick:n=>n[Math.floor(e()*n.length)],chance:n=>e()<n}}var ue={minX:-500,maxX:500,minZ:-530,maxZ:530},an=70,Ee=-2.2,Co=4,ke=.12,np=8,fr=74,ct={WATER:0,ROAD:1,BIKE:2,WALK:3,PLAZA:4,GRASS:5,YARD:6,BUILDING:7,BRIDGE:8,TRAM:9,PARKING:10},cu=[-430,-310,-200,-85,40,150,265,400],hu=[-90,-185,-280,-370,-460],uu=[-430,-290,-150,40,170,300,420],fu=[90,190,290,385,465],Wn=40,du=[Wn,-430],es=6.2,pu=9.6,mu=i=>i===Wn,Io=i=>mu(i)?pu:es,ip={N:[["oud","spriet","oud","centrum","centrum","dobbel","oud"],["oud","oud","centrum","centrum","markt","centrum","oud"],["park","park","centrum","centrum","centrum","oud","oud"],["oud","oud","oud","station","centrum","oud","haven"]],S:[["terminal","terminal","kop","kop","kop","haven"],["terminal","terminal","zuid","zuid","zuid","haven"],["haven","haven","zuid","zuid","teil","teil"],["haven","zuid","zuid","zuid","teil","teil"]]},sp=[["N",0,1,2,2,"park"],["S",0,1,0,1,"terminal"],["S",4,5,2,3,"teil"]],fe={home:{x:-100,z:77,yaw:0,name:"Sjaan's houseboat"},snackbar:{x:66,z:204,yaw:Math.PI,name:"De Vette Meeuw"},workshop:{x:-108,z:-105,yaw:0,name:"Fenna's workshop"},tower:{x:80,z:104,yaw:Math.PI,name:"HavenBrein HQ"},depot:{x:360,z:140,yaw:Math.PI,name:"Fireworks depot"},depotGate:{x:360,z:104,yaw:Math.PI,name:"Depot gate"},terminalGate:{x:-290,z:275,yaw:0,name:"Terminal gate"},crane:{x:-262,z:97,yaw:0,name:"Crane 12"},hospital:{x:208,z:-282.5-6.2,yaw:0,name:"Sint-Druppel hospital"},police:{x:-142,z:-191.2-3,yaw:0,name:"Stadswacht station"},dropEast:{x:332,z:-98.4,yaw:0,name:"Old East"},station:{x:-22,z:-378,yaw:0,name:"Natte Stad Centraal"}},ie={x:-270,z:83,legs:9,reach:-52,back:104};function gu(i=1207){let t=Ro(i),e=ue.maxX-ue.minX,n=ue.maxZ-ue.minZ,s=new Uint8Array(e*n).fill(ct.GRASS),r={W:e,H:n,raster:s,nodes:[],edges:[],blocks:[],buildings:[],houses:[],colliders:[],ramps:[],lamps:[],trees:[],props:[],signs:[],parking:[],bikeRacks:[],containers:[],fences:[],umbrellas:[],landmarks:[],markings:[],poi:fe,crane:ie},o=(C,R,z,G,V)=>{let W=zt(Math.round(C-ue.minX),0,e),J=zt(Math.round(z-ue.minX),0,e),ut=zt(Math.round(R-ue.minZ),0,n),Tt=zt(Math.round(G-ue.minZ),0,n);for(let Pt=ut;Pt<Tt;Pt++)s.fill(V,Pt*e+W,Pt*e+J)};r.surface=(C,R)=>{let z=Math.floor(C-ue.minX),G=Math.floor(R-ue.minZ);return z<0||G<0||z>=e||G>=n?ct.GRASS:s[G*e+z]};let a=(C,R,z,G,V=50,W)=>{let J={x:C,z:R,hx:z/2,hz:G/2,top:V,...W};return r.colliders.push(J),J},l=(C,R,z,G=6,V)=>{let W={x:C,z:R,r:z,top:G,...V};return r.colliders.push(W),W};o(ue.minX,-an,ue.maxX,an,ct.WATER);let c=new Set,h=(C,R,z)=>C+R+","+z,f=new Map;for(let[C,R,z,G,V,W]of sp){let J={bank:C,i0:R,i1:z,j0:G,j1:V,kind:W};for(let ut=R;ut<=z;ut++)for(let Tt=G;Tt<=V;Tt++)f.set(h(C,ut,Tt),J);for(let ut=R+1;ut<=z;ut++)for(let Tt=G;Tt<=V;Tt++)c.add(`${C}v${ut},${Tt}`);for(let ut=G+1;ut<=V;ut++)for(let Tt=R;Tt<=z;Tt++)c.add(`${C}h${Tt},${ut}`);if(W==="terminal")for(let ut=R;ut<=z;ut++)c.add(`${C}h${ut},0`)}let u=new Map,d=(C,R)=>{let z=C+","+R;if(!u.has(z)){let G={id:r.nodes.length,x:C,z:R,legs:{},hv:Io(C),hh:es};u.set(z,G),r.nodes.push(G)}return u.get(z)},p=(C,R,z,G=!1)=>{let V=z==="z"&&mu(C.x),W={id:r.edges.length,a:C,b:R,axis:z,tram:V,bridge:G,half:V?pu:es,lane:V?5.45:2.1,bike:V?8.55:5.15,len:z==="z"?R.z-C.z:R.x-C.x};return r.edges.push(W),z==="z"?(C.legs.s=W,R.legs.n=W):(C.legs.e=W,R.legs.w=W),W},x=(C,R,z)=>{let G=C==="N";for(let V=0;V<z.length;V++)for(let W=0;W<R.length-1;W++)c.has(`${C}h${W},${V}`)||p(d(R[W],z[V]),d(R[W+1],z[V]),"x");for(let V=0;V<R.length;V++)for(let W=0;W<z.length-1;W++){if(c.has(`${C}v${V},${W}`))continue;let J=d(R[V],z[W]),ut=d(R[V],z[W+1]);G?p(ut,J,"z"):p(J,ut,"z")}};x("N",cu,hu),x("S",uu,fu);for(let C of du)p(d(C,-90),d(C,90),"z",!0);for(let C of r.edges)if(C.axis==="z"){let R=C.a.z+C.a.hh,z=C.b.z-C.b.hh;o(C.a.x-C.half,R,C.a.x+C.half,z,ct.BIKE);let G=C.half-2.1;o(C.a.x-G,R,C.a.x+G,z,ct.ROAD),C.tram&&o(C.a.x-3.4,R,C.a.x+3.4,z,ct.TRAM)}else{let R=C.a.x+C.a.hv,z=C.b.x-C.b.hv;o(R,C.a.z-C.half,z,C.a.z+C.half,ct.BIKE),o(R,C.a.z-C.half+2.1,z,C.a.z+C.half-2.1,ct.ROAD)}for(let C of r.nodes)C.count=Object.keys(C.legs).length,o(C.x-C.hv,C.z-C.hh,C.x+C.hv,C.z+C.hh,ct.ROAD),C.signal=C.count>=3,C.offset=((C.x*7+C.z*13)%16+16)%16;for(let C of[-1,1]){let R=C<0?-90+es:an,z=C<0?-an:90-es,G=C<0?[[-423.8,30.4],[49.6,480]]:[[-156.2,30.4],[49.6,480]];for(let[V,W]of G)o(V,R,W,z,ct.PLAZA)}for(let C of du){let R=Io(C);o(C-R,-fr,C+R,fr,ct.BRIDGE);for(let z of[-1,1])a(C+z*(R+.35),0,.7,fr*2+4,40,{kind:"rail",bridge:!0});r.landmarks.push({kind:C===Wn?"cableBridge":"archBridge",x:C,half:R})}let m=[{x0:53,z0:200,x1:80,z1:224},{x0:-124,z0:-127,x1:-95,z1:-100},{x0:53,z0:100,x1:102,z1:150},{x0:326,z0:100,x1:394,z1:168},{x0:190,z0:-320,x1:226,z1:-290},{x0:-160,z0:-224,x1:-124,z1:-195}],g=C=>m.some(R=>C.x0<R.x1&&C.x1>R.x0&&C.z0<R.z1&&C.z1>R.z0),v=(C,R,z,G,V,W={})=>{let J={x:C,z:R,w:z,d:G,h:V,y:0,style:"brick",color:9067076,seed:Math.floor(t.next()*1e4),roof:"flat",shop:!1,solid:!0,...W};return r.buildings.push(J),J.solid&&(o(C-z/2,R-G/2,C+z/2,R+G/2,ct.BUILDING),a(C,R,z,G,J.y+V,{kind:"building"})),J},y=["Bakkerij Kruimel","Lek & Plak Fietsen","Caf\xE9 Laatste Tram","Nachtwinkel Nooit Dicht","Paraplu Paleis","Kapper Knip","Haring Harrie","Bami & Zonen","Wasserette Droog","Kaas en Zo","Boekhandel Ezelsoor","Tosti Totaal","Plantenasiel","Bloemen Bep","Drogist Hatsjoe","IJzerwaren Bout","Caf\xE9 De Regenpijp","Pannenkoek 10","Tweede Kansje","Koffie Verkeerd","Slagerij Worst","Platenzaak Kras","Snoep & Zo","Schoenen Sjokker"],M=0,E=(C,R,z,G=3.7,V=null)=>{let W={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[z],J=W[0]?C.d:C.w;r.signs.push({text:R,y:G,x:C.x+W[0]*(C.w/2+.36),z:C.z+W[1]*(C.d/2+.36),yaw:Math.atan2(W[0],W[1]),w:Math.min(J*.8,9),h:1.1,color:V??t.pick([16734780,16761404,3989759,16732064,8257418,16777215])})},b=(C,R)=>{let z=(R.x0+R.x1)/2,G=(R.z0+R.z1)/2,V=(C.x-z)/(R.x1-R.x0),W=(C.z-G)/(R.z1-R.z0);return Math.abs(V)>Math.abs(W)?V>0?"e":"w":W>0?"s":"n"},_=(C,R,z)=>{t.chance(z)&&(C.shop=!0,E(C,y[M++%y.length],b(C,R)))},S=(C,R,z=1)=>{r.trees.push({x:C,z:R,s:z,seed:t.next()}),l(C,R,.28,8,{kind:"tree"})},P=(C,R,z=1)=>{for(let[G,V]of[[0,0],[z,0],[-z,0],[0,z],[0,-z]]){let W=r.surface(C+G,R+V);if(W===ct.BUILDING||W===ct.WATER||W===ct.ROAD||W===ct.BIKE||W===ct.TRAM)return!1}return!0},A=(C,R,z,G=0,V)=>r.props.push({kind:C,x:R,z,yaw:G,...V}),F=C=>{o(C.x0,C.z0,C.x1,C.z1,ct.PARKING);let R=C.x1-C.x0,z=R>C.z1-C.z0,G=z?R:C.z1-C.z0,V=Math.floor((G-3)/3.1);for(let W=0;W<V;W++){let J=1.5+3.1*(W+.5);for(let ut of[0,1]){let Tt=ut?-3.2:3.2,Pt=z?C.x0+J:(ut?C.x1:C.x0)+Tt,Ht=z?(ut?C.z1:C.z0)+Tt:C.z0+J,se=z?ut?Math.PI:0:ut?-Math.PI/2:Math.PI/2;!z&&C.x1-C.x0<15&&ut||z&&C.z1-C.z0<15&&ut||(r.parking.push({x:Pt,z:Ht,yaw:se,used:t.chance(.55)}),r.markings.push(z?{x:Pt-1.55,z:Ht,w:.12,d:5}:{x:Pt,z:Ht-1.55,w:5,d:.12}))}}},D=(C,R,z)=>{let G=C.x1-C.x0,V=C.z1-C.z0;if(G<=R&&V<=R)return z.push(C),z;let W=t.range(.42,.58);return G>V?(D({...C,x1:C.x0+G*W},R,z),D({...C,x0:C.x0+G*W},R,z)):(D({...C,z1:C.z0+V*W},R,z),D({...C,z0:C.z0+V*W},R,z)),z},U=[8013366,9395009,7031356,10185548,6111032,10910811,7622726],B=[14209732,12170408,13219738,10463395],H=[4808811,5993600,4018012,7307912,8162442,3753807],j=(C,R,z)=>{let G=C.x1-C.x0,V=C.z1-C.z0,W=(C.x0+C.x1)/2,J=(C.z0+C.z1)/2,ut=t.range(R,z),Tt=t.chance(.62),Pt=Tt?t.pick(H):t.pick(B),Ht=Tt?"glass":"concrete",se=v(W,J,G,V,8,{style:"plinth",color:4869970,shop:!0}),N=t.int(0,3);if(N===0){let Se=8,de=0;for(;Se<ut;){let _e=Math.min(ut-Se,t.range(14,26)),dt=(de%2?1:-1)*Math.min(2.2,G*.07);v(W+dt,J-dt*.6,G*.8,V*.8,_e,{y:Se,style:Ht,color:Pt,solid:!1,cap:!0}),Se+=_e,de++}}else N===1?(v(W-G*.2,J,G*.46,V*.84,ut-8,{y:8,style:Ht,color:Pt,solid:!1}),v(W+G*.24,J,G*.42,V*.7,(ut-8)*.68,{y:8,style:Ht,color:t.pick(B),solid:!1})):N===2?(v(W,J,G*.88,V*.88,(ut-8)*.55,{y:8,style:Ht,color:Pt,solid:!1}),v(W,J,G*.62,V*.62,(ut-8)*.45,{y:8+(ut-8)*.55,style:Ht,color:Pt,solid:!1})):v(W,J,G*.82,V*.82,ut-8,{y:8,style:Ht,color:Pt,solid:!1});return se.top=ut,se},X={centrum(C,R){for(let z of D(R,44,[])){if(g(z))continue;let G=t.next(),V={x0:z.x0+2.5,z0:z.z0+2.5,x1:z.x1-2.5,z1:z.z1-2.5};if(G<.14)F({x0:z.x0+1,z0:z.z0+1,x1:z.x1-1,z1:z.z1-1});else if(G<.26){for(let W=0;W<7;W++)S(t.range(V.x0,V.x1),t.range(V.z0,V.z1),t.range(.8,1.2));A("bench",(V.x0+V.x1)/2,(V.z0+V.z1)/2,t.range(0,6))}else if(G<.62)_(j(V,34,105),C,.8);else{let W=v((V.x0+V.x1)/2,(V.z0+V.z1)/2,V.x1-V.x0,V.z1-V.z0,t.range(14,28),{style:t.chance(.5)?"concrete":"brick",color:t.pick(t.chance(.5)?B:U)});_(W,C,.95)}}},kop(C,R){for(let z of D(R,56,[])){if(g(z))continue;let G={x0:z.x0+4,z0:z.z0+4,x1:z.x1-4,z1:z.z1-4};t.chance(.18)?F({x0:z.x0+1,z0:z.z0+1,x1:z.x1-1,z1:z.z1-1}):_(j(G,48,128),C,.7)}},oud(C,R){let G=(V,W,J,ut)=>{let Tt=J-V>ut-W,Pt=Tt?V:W,Ht=Tt?J:ut;for(;Ht-Pt>9;){let se=t.range(11,20);Ht-Pt-se<9&&(se=Ht-Pt);let N=Tt?{x0:Pt,x1:Pt+se,z0:W,z1:ut}:{x0:V,x1:J,z0:Pt,z1:Pt+se};if(Pt+=se,g(N)||t.chance(.1))continue;let Se=v((N.x0+N.x1)/2,(N.z0+N.z1)/2,N.x1-N.x0,N.z1-N.z0,t.int(3,5)*3.3+1.2,{color:t.pick(U),roof:t.chance(.45)?"gable":"flat",ridge:Tt?"x":"z"});_(Se,C,.4)}};o(R.x0+13,R.z0+13,R.x1-13,R.z1-13,ct.GRASS),G(R.x0,R.z0,R.x1,R.z0+13),G(R.x0,R.z1-13,R.x1,R.z1),G(R.x0,R.z0+13,R.x0+13,R.z1-13),G(R.x1-13,R.z0+13,R.x1,R.z1-13);for(let V=0;V<8;V++){let W=t.range(R.x0+13+3,R.x1-13-3),J=t.range(R.z0+13+3,R.z1-13-3);P(W,J,2)&&!g({x0:W,x1:W,z0:J,z1:J})&&S(W,J,t.range(.7,1.3))}},zuid(C,R){o(R.x0,R.z0,R.x1,R.z1,ct.GRASS);let z=(R.z0+R.z1)/2;o(R.x0,z-4,R.x1,z+4,ct.PLAZA),[R.z0+5.5,z-10,z+10,R.z1-5.5].forEach((V,W)=>{let J=R.x0;for(;R.x1-J>14;){let ut=Math.min(t.int(4,7),Math.floor((R.x1-J)/6.4));if(ut<2)break;let Tt={x0:J,x1:J+ut*6.4,z0:V-5.5,z1:V+5.5};if(J=Tt.x1+4.2,o(Tt.x1,R.z0,Tt.x1+4.2,R.z1,ct.PLAZA),g(Tt))continue;if(t.chance(.13)){F(Tt);continue}let Pt=t.pick(U);o(Tt.x0,Tt.z0,Tt.x1,Tt.z1,ct.BUILDING),a((Tt.x0+Tt.x1)/2,V,Tt.x1-Tt.x0,11,9,{kind:"building"});for(let Ht=0;Ht<ut;Ht++)v(Tt.x0+6.4*(Ht+.5),V,6.4,11,t.chance(.2)?9.3:6.4,{solid:!1,color:t.chance(.25)?t.pick(B):Pt,roof:"gable",ridge:"x",style:"house",door:W===0||W===2?"n":"s"})}});for(let V=0;V<14;V++){let W=t.range(R.x0+2,R.x1-2),J=z+(t.chance(.5)?20:-20)+t.range(-3,3);P(W,J,1.5)&&!g({x0:W,x1:W,z0:J,z1:J})&&S(W,J,t.range(.5,.8))}},haven(C,R){o(R.x0,R.z0,R.x1,R.z1,ct.YARD);for(let z of D(R,62,[])){if(g(z))continue;let G={x0:z.x0+4,z0:z.z0+4,x1:z.x1-4,z1:z.z1-4};if(t.chance(.24))for(let V=0;V<3;V++)K(G.x0+5+V*10,(G.z0+G.z1)/2,1,t.int(1,3),Math.PI/2);else v((G.x0+G.x1)/2,(G.z0+G.z1)/2,G.x1-G.x0,G.z1-G.z0,t.range(8,13),{style:"shed",color:t.pick([6255223,9080716,8082760,4151910,10721926]),roof:"saw"})}},park(C,R){o(R.x0,R.z0,R.x1,R.z1,ct.GRASS);let z=(R.x0+R.x1)/2,G=(R.z0+R.z1)/2;o(R.x0,G-2,R.x1,G+2,ct.PLAZA),o(z-2,R.z0,z+2,R.z1,ct.PLAZA),r.landmarks.push({kind:"pond",x:z-55,z:G+19,rx:26,rz:11});for(let V=0;V<62;V++){let W=t.range(R.x0+4,R.x1-4),J=t.range(R.z0+4,R.z1-4);Math.abs(W-z)<5||Math.abs(J-G)<5||((W-z+55)/30)**2+((J-G-19)/15)**2<1||S(W,J,t.range(.9,1.7))}for(let V=-4;V<=4;V++)V&&A("bench",z+V*22,G+3.2,Math.PI)},spriet(C,R){o(R.x0,R.z0,R.x1,R.z1,ct.GRASS);let z=(R.x0+R.x1)/2,G=R.z0+46;o(z-3,G,z+3,R.z1,ct.PLAZA),o(z-13,G-13,z+13,G+13,ct.PLAZA),l(z,G,6,150,{kind:"building"}),r.landmarks.push({kind:"spriet",x:z,z:G});for(let V=0;V<20;V++){let W=t.range(R.x0+3,R.x1-3),J=t.range(R.z0+3,R.z1-3);wt(W,J,z,G)>20&&Math.abs(W-z)>6&&S(W,J,t.range(.9,1.5))}},dobbel(C,R){for(let V=0;V<5;V++)for(let W=0;W<3;W++){let J=R.x0+(R.x1-R.x0)*(V+.5)/5,ut=R.z0+(R.z1-R.z0)*(W+.5)/3+(V%2?4:-4);l(J,ut,1.7,30,{kind:"building"}),r.landmarks.push({kind:"die",x:J,z:ut,yaw:t.range(0,6.28),color:t.pick([15906354,15913546,15262416,14243131])})}},markt(C,R){let z=(R.x0+R.x1)/2,G=(R.z0+R.z1)/2,V=56,W=58;for(let J of[-1,1])o(z+J*20-8,G-W/2,z+J*20+8,G+W/2,ct.BUILDING),a(z+J*20,G,16,W,40,{kind:"building"});r.landmarks.push({kind:"markt",x:z,z:G,w:V,d:W,h:34});for(let J=-2;J<=2;J++)for(let ut of[-1,1])A("stall",z+ut*6.5,G+J*10,ut>0?-Math.PI/2:Math.PI/2,{solid:!0});for(let J of[-1,1])F(J<0?{x0:R.x0+1,z0:R.z0+1,x1:R.x1-1,z1:R.z0+15}:{x0:R.x0+1,z0:R.z1-15,x1:R.x1-1,z1:R.z1-1})},station(C,R){let z=(R.x0+R.x1)/2,G=R.x1-R.x0-8,V=R.z0+20;v(z,V,G,32,11,{style:"plinth",color:10134438,shop:!0,flatCap:!1}),r.landmarks.push({kind:"station",x:z,z:V,w:G,d:32}),E({x:z,z:V,w:G,d:32},"NATTE STAD CENTRAAL","s",8.2,16777215);for(let W=-3;W<=3;W++)W&&S(z+W*14,R.z1-10,.9)},teil(C,R){o(R.x0,R.z0,R.x1,R.z1,ct.PARKING);let z=(R.x0+R.x1)/2+18,G=(R.z0+R.z1)/2,V=28;for(let W=0;W<V;W++){let J=W/V*Math.PI*2,ut=z+Math.cos(J)*62,Tt=G+Math.sin(J)*48,Pt=-Math.sin(J)*62,Ht=Math.cos(J)*48;a(ut,Tt,20,15.5,26,{kind:"building",yaw:Math.atan2(Pt,Ht)});for(let se=-7;se<=7;se+=1)for(let N=-7;N<=7;N+=1){let Se=Math.hypot(Pt,Ht),de=ut+Pt/Se*se+Math.cos(J)*N,_e=Tt+Ht/Se*se+Math.sin(J)*N;o(de-.5,_e-.5,de+.5,_e+.5,ct.BUILDING)}}r.landmarks.push({kind:"teil",x:z,z:G,rx:62,rz:48});for(let W=0;W<4;W++){let J=R.z0+8+W*38;F({x0:R.x0+4,z0:J,x1:R.x0+62,z1:J+20})}for(let W of[[R.x0+72,R.z0+12],[R.x0+72,R.z1-12],[R.x1-10,R.z0+12],[R.x1-10,R.z1-12]])r.landmarks.push({kind:"floodlight",x:W[0],z:W[1]}),l(W[0],W[1],.8,40);ht(R.x1-34,R.z1-9,-Math.PI/2,12,5,2.4)},terminal(C,R){o(R.x0-4,an,R.x1+4,R.z1+4,ct.YARD);for(let W of[-390,-330,-270,-210]){r.landmarks.push({kind:"quayCrane",x:W,z:ie.z,twelve:W===ie.x});for(let J of[-1,1])for(let ut of[-1,1])a(W+J*9,ie.z+ut*9,1.6,1.6,40,{kind:"leg"})}for(let W=0;W<5;W++)for(let J=0;J<7;J++){let ut=-400+J*36,Tt=128+W*28;Math.abs(ut+290)<12||t.chance(.12)||K(ut,Tt,2,t.int(1,4),Math.PI/2,4)}let z=R.x0-2,G=R.x1+2,V=R.z1+2;tt(z,an+1,z,V),tt(z,V,-300,V),tt(-280,V,G,V),tt(G,V,G,151),tt(G,133,G,an+1),v(-304,R.z1-5,5,5,3.4,{style:"plinth",color:13219738}),ht(-365,107,Math.PI/2,13,5,2.8),ht(-190,262,-Math.PI/2,12,5,2.4)}},st=[11879470,2976394,13666860,5012042,9146259,8009040,14735037];function K(C,R,z,G,V,W=2){let J=z*W,ut=J*2.6,Tt=Math.abs(Math.cos(V))<.5;for(let se=0;se<J;se++){let N=Math.max(1,G-(t.chance(.3)?1:0));for(let Se=0;Se<N;Se++){let de=(se-(J-1)/2)*2.6;r.containers.push({x:Tt?C:C+de,z:Tt?R+de:R,y:Se*2.62,yaw:V,color:t.pick(st)})}}let Pt=Tt?12.2:ut,Ht=Tt?ut:12.2;a(C,R,Pt,Ht,G*2.62,{kind:"container"}),o(C-Pt/2,R-Ht/2,C+Pt/2,R+Ht/2,ct.BUILDING)}function tt(C,R,z,G){r.fences.push({x0:C,z0:R,x1:z,z1:G}),a((C+z)/2,(R+G)/2,Math.abs(z-C)+.3,Math.abs(G-R)+.3,2.6,{kind:"fence"})}function ht(C,R,z,G,V,W){let J={x:C,z:R,yaw:z,len:G,wid:V,h:W,s:Math.sin(z),c:Math.cos(z)};r.ramps.push(J),a(C+J.s*(G/2+.2),R+J.c*(G/2+.2),V,.3,W,{yaw:z,kind:"ramp"});for(let ut of[-1,1])a(C+J.s*G*.2-J.c*ut*(V/2+.1),R+J.c*G*.2+J.s*ut*(V/2+.1),.2,G*.55,W*.55,{yaw:z,kind:"ramp"})}let Et=new Set,jt=(C,R,z)=>{let G=ip[C];for(let V=0;V<z.length-1;V++)for(let W=0;W<R.length-1;W++){if(Et.has(h(C,W,V)))continue;let J=f.get(h(C,W,V))??{i0:W,i1:W,j0:V,j1:V};for(let se=J.i0;se<=J.i1;se++)for(let N=J.j0;N<=J.j1;N++)Et.add(h(C,se,N));let ut=z[J.j0],Tt=z[J.j1+1],Pt={id:r.blocks.length,kind:G[V][W],x0:R[J.i0]+Io(R[J.i0]),x1:R[J.i1+1]-Io(R[J.i1+1]),z0:Math.min(ut,Tt)+es,z1:Math.max(ut,Tt)-es};r.blocks.push(Pt),o(Pt.x0,Pt.z0,Pt.x1,Pt.z1,ct.WALK);let Ht={x0:Pt.x0+Co,z0:Pt.z0+Co,x1:Pt.x1-Co,z1:Pt.z1-Co};o(Ht.x0,Ht.z0,Ht.x1,Ht.z1,ct.PLAZA),X[Pt.kind](Pt,Ht)}};jt("N",cu,hu),jt("S",uu,fu),o(53.6,200.2,80,224,ct.PLAZA);let Q=v(66,215,14,9,4.6,{style:"plinth",color:15254074,shop:!0});E(Q,"DE VETTE MEEUW","n",4,16734780);for(let C of[-1,0,1])A("table",66+C*4.4,208.4);r.landmarks.push({kind:"gull",x:66,z:211.5,y:4.6}),o(-124,-127,-95,-100,ct.PLAZA);let mt=v(-108,-117,14,12,6.2,{style:"shed",color:4160884,shop:!0});E(mt,"FENNA FIXT FIETSEN","s",4.4,8257418),o(53.6,100.2,102,150,ct.PLAZA),v(80,125,30,30,9,{style:"plinth",color:2304302,shop:!0}),v(80,125,24,24,60,{y:9,style:"glass",color:2042675,solid:!1}),v(83,122,20,20,54,{y:69,style:"glass",color:2042675,solid:!1}),r.landmarks.push({kind:"brein",x:80,z:125,y:123}),E({x:80,z:125,w:30,d:30},"HAVENBREIN","n",7,3989759),o(326,104,394,168,ct.YARD),tt(328,110,352,110),tt(368,110,392,110),tt(328,110,328,166),tt(392,110,392,166),tt(328,166,392,166),v(360,157,40,14,7,{style:"shed",color:7227962,roof:"saw"}),K(338,134,1,2,0),K(383,132,1,1,0);let It=v(208,-305,32,24,19,{style:"concrete",color:14209732,shop:!0});E(It,"SINT-DRUPPEL","s",5,8257418);let Ot=v(-142,-209,32,24,13,{style:"concrete",color:10463395,shop:!0});E(Ot,"STADSWACHT","s",5,3989759);let xt=[[-100,63,15906354],[-60,63,4160884],[-20,63,9387834],[230,-63,2976394],[270,-63,11879470],[-260,-63,5012042],[-220,-63,14209732]];for(let[C,R,z]of xt)r.landmarks.push({kind:"houseboat",x:C,z:R,color:z,side:Math.sign(R)});r.tram={x:Wn,z0:-486,z1:492,offset:1.75,stops:[-415,-232,-112,114,240,425]};for(let C of[-1,1]){let R=C<0?-492:498;o(Wn-6,Math.min(R,C*466),Wn+6,Math.max(R,C*466),ct.TRAM),r.landmarks.push({kind:"portal",x:Wn,z:R,side:C});for(let z of[-1,1])a(Wn+z*6.6,R,1.2,16,8);a(Wn,R+C*8,14,1,8)}for(let C of r.edges){if(C.bridge){for(let W=-3;W<=3;W++)for(let J of[-1,1])r.lamps.push({x:C.a.x+J*(C.half-.25),z:W*20,y:tn(W*20),yaw:J>0?-Math.PI/2:Math.PI/2,fixed:!0});continue}let R=C.axis==="z",z=(R?C.a.z+C.a.hh:C.a.x+C.a.hv)+9,G=(R?C.b.z-C.b.hh:C.b.x-C.b.hv)-9,V=t.chance(.6);for(let W of[-1,1]){let J=W*(C.half+.7),ut=0;for(let Tt=z+(W>0?7:0);Tt<=G;Tt+=7,ut++){let Pt=R?C.a.x+J:Tt,Ht=R?Tt:C.a.z+J,se=r.surface(Pt,Ht);if(se!==ct.WALK&&se!==ct.PLAZA&&se!==ct.YARD)continue;let N=R?W>0?-Math.PI/2:Math.PI/2:W>0?Math.PI:0;ut%4===0?r.lamps.push({x:Pt,z:Ht,y:0,yaw:N}):ut%4===2&&V?S(Pt,Ht,.8):t.chance(.13)?A("bin",Pt,Ht,N):t.chance(.12)?A("bollard",Pt,Ht):t.chance(.1)&&(A("rack",Pt,Ht,N),r.bikeRacks.push({x:Pt,z:Ht,yaw:R?0:Math.PI/2}))}}}for(let C=-410;C<470;C+=9)for(let R of[-1,1])r.surface(C,R*72)===ct.PLAZA&&Math.abs(C+100)>6&&A("bollard",C,R*71.4);for(let C=-400;C<460;C+=34)for(let R of[-1,1])r.surface(C,R*76)===ct.PLAZA&&Math.abs(C+100)>14&&A("bench",C,R*76,R>0?Math.PI:0);ht(-250,-77,Math.PI/2,11,4.6,2.1),ht(300,77,-Math.PI/2,11,4.6,2.1);let Zt=6;a(0,ue.minZ+Zt,e,2,40,{kind:"edge"}),a(0,ue.maxZ-Zt,e,2,40,{kind:"edge"}),a(ue.minX+Zt,0,2,n,40,{kind:"edge"}),a(ue.maxX-Zt,0,2,n,40,{kind:"edge"});for(let C=0;C<150;C++){let R=t.int(0,3),z=R<2?t.range(-480,480):R===2?t.range(-486,-446):t.range(432,486),G=R===0?t.range(-515,-476):R===1?t.range(482,515):t.range(-510,510);P(z,G,3)&&r.surface(z,G)===ct.GRASS&&Math.abs(z-Wn)>14&&S(z,G,t.range(1,1.8))}for(let C of r.props)C.solid&&a(C.x,C.z,3,3,2.6,{kind:"stall"});let De=[[-100,76],[80,-76],[-255,-140],[-315,-325],[-22,-386],[95,-232],[207,-138],[330,-225],[440,-480],[-470,-480],[-290,270],[-398,77],[60,240],[365,122],[240,440],[440,300],[-60,238],[-220,338],[120,340],[460,77]];for(let[C,R]of De){let z=C,G=R;for(let V=0;V<400&&!Vt(z,G);V++){let W=V*2.4;z=C+Math.cos(W)*V*.15,G=R+Math.sin(W)*V*.15}r.umbrellas.push({x:z,z:G,id:r.umbrellas.length})}function Vt(C,R){return P(C,R,1.4)?!r.colliders.some(z=>z.r?wt(C,R,z.x,z.z)<z.r+1:Math.abs(C-z.x)<z.hx+1&&Math.abs(R-z.z)<z.hz+1):!1}return r.walkable=Vt,r.groundHeight=(C,R)=>{let z=r.surface(C,R);if(z===ct.BRIDGE)return tn(R);if(z===ct.WATER)return Ee-3;for(let G of r.ramps){let V=C-G.x,W=R-G.z,J=V*G.s+W*G.c,ut=-V*G.c+W*G.s;if(Math.abs(J)<=G.len/2&&Math.abs(ut)<=G.wid/2)return(J+G.len/2)/G.len*G.h}return 0},r.footHeight=(C,R)=>{let z=r.groundHeight(C,R);if(z!==0)return z;let G=r.surface(C,R);return G===ct.ROAD||G===ct.BIKE||G===ct.TRAM?0:ke},r.isWater=(C,R)=>r.surface(C,R)===ct.WATER,r.lineOfSight=(C,R,z,G)=>{let V=wt(C,R,z,G),W=Math.ceil(V/2);for(let J=1;J<W;J++){let ut=J/W;if(r.surface(C+(z-C)*ut,R+(G-R)*ut)===ct.BUILDING)return!1}return!0},lp(r),r}function tn(i){return Math.abs(i)>=fr?0:np*(.5+.5*Math.cos(Math.PI*i/fr))}var rp={n:{x:0,z:-1},s:{x:0,z:1},e:{x:1,z:0},w:{x:-1,z:0}},op={n:"s",s:"n",e:"w",w:"e"},ap={n:"e",e:"s",s:"w",w:"n"};function lp(i){i.other=(l,c)=>l.a===c?l.b:l.a,i.lane=(l,c,h)=>{let f=l.a===c,u=f?l.b:l.a;if(l.axis==="z"){let x=f?1:-1,m=c.x-x*h;return{x0:m,z0:c.z+x*c.hh,x1:m,z1:u.z-x*u.hh,dx:0,dz:x,to:u}}let d=f?1:-1,p=c.z+d*h;return{x0:c.x+d*c.hv,z0:p,x1:u.x-d*u.hv,z1:p,dx:d,dz:0,to:u}},i.exits=(l,c)=>{let h=[];l.legs[c]&&h.push({dir:c,e:l.legs[c],w:3});let f=ap[c];l.legs[f]&&h.push({dir:f,e:l.legs[f],w:1.4});let u=op[f];return l.legs[u]&&!l.legs[c]&&h.push({dir:u,e:l.legs[u],w:1.4}),!h.length&&l.legs[u]&&h.push({dir:u,e:l.legs[u],w:1}),h},i.heading=(l,c)=>l.axis==="z"?l.a===c?"s":"n":l.a===c?"e":"w",i.dirVec=rp,i.nearestNode=(l,c)=>{let h=null,f=1/0;for(let u of i.nodes){let d=wt(l,c,u.x,u.z);d<f&&(Math.sign(u.z)===Math.sign(c)||Math.abs(c)<74)&&(f=d,h=u)}return h},i.nearestEdge=(l,c)=>{let h=null,f=1/0;for(let u of i.edges){let d=u.axis==="x"?zt(l,u.a.x,u.b.x):u.a.x,p=u.axis==="z"?zt(c,u.a.z,u.b.z):u.a.z,x=wt(l,c,d,p);x<f&&(f=x,h={e:u,x:d,z:p,d:x})}return h},i.route=(l,c)=>{let h=new Float64Array(i.nodes.length).fill(1/0),f=new Array(i.nodes.length).fill(null),u=new Set([l]);for(h[l.id]=0;u.size;){let p=null;for(let x of u)(!p||h[x.id]<h[p.id])&&(p=x);if(p===c)break;u.delete(p);for(let x in p.legs){let m=p.legs[x],g=i.other(m,p),v=h[p.id]+m.len;v<h[g.id]&&(h[g.id]=v,f[g.id]=p,u.add(g))}}if(h[c.id]===1/0)return[];let d=[];for(let p=c;p;p=f[p.id])d.unshift(p);return d};let t=[{x0:328,z0:110,x1:392,z1:166,gates:[[[360,102],[360,116]]]},{x0:-426,z0:71,x1:-158,z1:281.8,gates:[[[-290,288],[-291,272]],[[-153,142],[-166,142]]]}],e=(l,c)=>t.find(h=>l>h.x0&&l<h.x1&&c>h.z0&&c<h.z1);i.routePoints=(l,c,h,f)=>{let u=e(l,c),d=e(h,f);if(u===d)return u?o(u,l,c,h,f):a(l,c,h,f);let p=(y,M,E)=>y.gates.reduce((b,_)=>wt(_[0][0],_[0][1],M,E)<wt(b[0][0],b[0][1],M,E)?_:b).map(([b,_])=>({x:b,z:_})),x=[];if(u){let y=p(u,l,c);x=[...o(u,l,c,y[1].x,y[1].z),y[0]]}let m=[];if(d){let y=p(d,l,c);m=[y[0],y[1],...o(d,y[1].x,y[1].z,h,f)]}let g=x.length?x[x.length-1]:{x:l,z:c},v=m[0]??{x:h,z:f};return[...x,...a(g.x,g.z,v.x,v.z),...m.slice(1)]};let n=3,s=(l,c)=>[[0,0],[1.6,1.6],[-1.6,1.6],[1.6,-1.6],[-1.6,-1.6]].every(([h,f])=>i.surface(l+h,c+f)!==ct.BUILDING),r=(l,c)=>{let h=wt(l.x,l.z,c.x,c.z);for(let f=0;f<=h;f+=1.5)if(!s(l.x+(c.x-l.x)*f/(h||1),l.z+(c.z-l.z)*f/(h||1)))return!1;return!0},o=(l,c,h,f,u)=>{let d={x:f,z:u};if(r({x:c,z:h},d))return[d];let p=Math.floor((l.x1-l.x0)/n),x=Math.floor((l.z1-l.z0)/n),m=(P,A)=>zt(Math.floor((A-l.z0)/n),0,x-1)*p+zt(Math.floor((P-l.x0)/n),0,p-1),g=P=>({x:l.x0+(P%p+.5)*n,z:l.z0+(Math.floor(P/p)+.5)*n}),v=m(c,h),y=m(f,u),M=new Int32Array(p*x).fill(-1);M[v]=v;let E=[v];for(let P=0;P<E.length&&M[y]<0;P++){let A=E[P],F=A%p;for(let D of[F>0?A-1:-1,F<p-1?A+1:-1,A-p,A+p]){if(D<0||D>=M.length||M[D]>=0)continue;let U=g(D);D!==y&&!s(U.x,U.z)||(M[D]=A,E.push(D))}}if(M[y]<0)return[d];let b=[d];for(let P=M[y];P!==v;P=M[P])b.unshift(g(P));let _=[],S={x:c,z:h};for(let P=0;P<b.length;P++){let A=b.length-1;for(;A>P&&!r(S,b[A]);)A--;_.push(b[A]),S=b[A],P=A}return _};i.keepRight=l=>Math.abs(l-Wn)<11?5.45:2.1;let a=(l,c,h,f)=>{let u=i.nearestEdge(l,c),d=i.nearestEdge(h,f);if(u.e===d.e)return wt(l,c,h,f)<30?[{x:h,z:f}]:[{x:d.x,z:d.z},{x:h,z:f}];let p=null,x=1/0;for(let m of[u.e.a,u.e.b])for(let g of[d.e.a,d.e.b]){let v=i.route(m,g);if(!v.length)continue;let y=wt(u.x,u.z,m.x,m.z)+wt(d.x,d.z,g.x,g.z);for(let M=1;M<v.length;M++)y+=wt(v[M].x,v[M].z,v[M-1].x,v[M-1].z);y<x&&(x=y,p=v)}return[...(p??[]).map(m=>({x:m.x,z:m.z})),{x:d.x,z:d.z},{x:h,z:f}]};i.light=(l,c,h)=>{if(!l.signal)return"g";let f=(h+l.offset)%18,u=c==="z"?f:(f+9)%18;return u<6.2?"g":u<7.8?"y":"r"}}var Li=16,xu=(i,t)=>(i+512)*1024+(t+512),Po=class{constructor(t){this.cells=new Map,this.stamp=0;for(let e of t)this.add(e)}add(t){t.mark=0,t.r===void 0&&(t.sin=Math.sin(t.yaw??0),t.cos=Math.cos(t.yaw??0));let e=t.r??Math.abs(t.hx*t.cos)+Math.abs(t.hz*t.sin),n=t.r??Math.abs(t.hx*t.sin)+Math.abs(t.hz*t.cos);for(let s=Math.floor((t.x-e)/Li);s<=Math.floor((t.x+e)/Li);s++)for(let r=Math.floor((t.z-n)/Li);r<=Math.floor((t.z+n)/Li);r++){let o=xu(s,r);this.cells.has(o)||this.cells.set(o,[]),this.cells.get(o).push(t)}}query(t,e,n,s){s.length=0,this.stamp++;for(let r=Math.floor((t-n)/Li);r<=Math.floor((t+n)/Li);r++)for(let o=Math.floor((e-n)/Li);o<=Math.floor((e+n)/Li);o++){let a=this.cells.get(xu(r,o));if(a)for(let l of a)l.mark!==this.stamp&&(l.mark=this.stamp,s.push(l))}return s}};function _n(i,t,e,n){if(n.r!==void 0){let p=i-n.x,x=t-n.z,m=Math.hypot(p,x);return m>=e+n.r?null:m>1e-5?{nx:p/m,nz:x/m,depth:e+n.r-m}:{nx:1,nz:0,depth:e+n.r}}let s=i-n.x,r=t-n.z,o=s*n.cos-r*n.sin,a=s*n.sin+r*n.cos,l=zt(o,-n.hx,n.hx),c=zt(a,-n.hz,n.hz),h=o-l,f=a-c,u,d=Math.hypot(h,f);if(d>1e-5){if(d>=e)return null;h/=d,f/=d,u=e-d}else{let p=n.hx-Math.abs(o),x=n.hz-Math.abs(a);p<x?(h=Math.sign(o)||1,f=0,u=p+e):(h=0,f=Math.sign(a)||1,u=x+e)}return{nx:h*n.cos+f*n.sin,nz:-h*n.sin+f*n.cos,depth:u}}function mc(i,t){let e=i.x-t.x,n=i.z-t.z,s=1/0,r=0,o=0,a=[[i.cos,-i.sin],[i.sin,i.cos],[t.cos,-t.sin],[t.sin,t.cos]];for(let[u,d]of a){let p=i.hx*Math.abs(i.cos*u-i.sin*d)+i.hz*Math.abs(i.sin*u+i.cos*d),x=t.hx*Math.abs(t.cos*u-t.sin*d)+t.hz*Math.abs(t.sin*u+t.cos*d),m=e*u+n*d,g=p+x-Math.abs(m);if(g<=0)return null;if(g<s){s=g;let v=m<0?-1:1;r=u*v,o=d*v}}let l=0,c=0,h=0,f=(u,d)=>{for(let p of[-1,1])for(let x of[-1,1]){let m=u.x+p*u.hx*u.cos+x*u.hz*u.sin,g=u.z-p*u.hx*u.sin+x*u.hz*u.cos,v=m-d.x,y=g-d.z;Math.abs(v*d.cos-y*d.sin)<=d.hx+.02&&Math.abs(v*d.sin+y*d.cos)<=d.hz+.02&&(l+=m,c+=g,h++)}};return f(i,t),f(t,i),h?(l/=h,c/=h):(l=(i.x+t.x)/2,c=(i.z+t.z)/2),{nx:r,nz:o,depth:s,px:l,pz:c}}function _u(i,t){let e=_n(t.x,t.z,t.r,{...i,r:void 0});return e?{nx:-e.nx,nz:-e.nz,depth:e.depth,px:t.x-e.nx*t.r,pz:t.z-e.nz*t.r}:null}var vu=9.8,gc={hatch:{name:"Tuffer Kleintje",w:1.72,l:3.7,h:1.5,mass:950,acc:7,top:36,grip:1.35,hp:100},sedan:{name:"Baron 300",w:1.84,l:4.6,h:1.45,mass:1350,acc:7.8,top:42,grip:1.4,hp:120},estate:{name:"Baron Combi",w:1.84,l:4.8,h:1.5,mass:1450,acc:7.2,top:40,grip:1.36,hp:125},suv:{name:"Dijkgraaf",w:1.98,l:4.7,h:1.85,mass:1900,acc:7.2,top:39,grip:1.3,hp:150},sport:{name:"Zoef R",w:1.92,l:4.3,h:1.2,mass:1200,acc:12,top:56,grip:1.75,hp:100},taxi:{name:"Baron Taxi",w:1.84,l:4.6,h:1.45,mass:1400,acc:8,top:43,grip:1.42,hp:120},van:{name:"Sjouwer",w:2,l:5.4,h:2.35,mass:2200,acc:6.2,top:35,grip:1.22,hp:160},truck:{name:"Sjouwer XXL",w:2.4,l:7.6,h:3.1,mass:5200,acc:5,top:30,grip:1.15,hp:260},limo:{name:"Baron Directie",w:1.9,l:5.6,h:1.45,mass:1900,acc:7.6,top:42,grip:1.36,hp:160},wacht:{name:"Stadswacht",w:1.86,l:4.7,h:1.5,mass:1550,acc:9.6,top:48,grip:1.6,hp:150,police:!0},wachtbus:{name:"Stadswacht bus",w:2.1,l:5.6,h:2.5,mass:2900,acc:8,top:42,grip:1.4,hp:260,police:!0},spuit:{name:"Waterkanon",w:2.5,l:7.8,h:3.2,mass:7500,acc:6,top:32,grip:1.25,hp:420,police:!0},fiets:{name:"Fiets",w:.5,l:1.8,h:1.1,mass:95,acc:5.5,top:11.5,grip:1.7,hp:40,bike:!0},bakfiets:{name:"Bakfiets",w:.85,l:2.4,h:1.1,mass:140,acc:4.6,top:10,grip:1.6,hp:60,bike:!0}},cp=1,zo=class{constructor(t,e,n,s=0,r=8947848){let o=gc[t];this.id=cp++,this.type=t,this.spec=o,this.color=r,this.x=e,this.z=n,this.y=0,this.vx=0,this.vz=0,this.vy=0,this.yaw=s,this.w=0,this.sin=Math.sin(s),this.cos=Math.cos(s),this.hx=o.w/2,this.hz=o.l/2,this.mass=o.mass,this.inertia=o.mass*(o.w*o.w+o.l*o.l)/12*1.25,this.throttle=0,this.brake=0,this.steer=0,this.hand=!1,this.steerAngle=0,this.wheelSpin=0,this.pitch=0,this.roll=0,this.lean=0,this.hp=o.hp,this.grounded=!0,this.slip=0,this.speed=0,this.vf=0,this.driver=null,this.ai=null,this.burn=0,this.wreck=!1,this.sunk=0,this.siren=!1,this.horn=0,this.dents=[],this.asleep=!1,this.locked=!1,this.gone=!1}get alive(){return!this.wreck&&!this.sunk}};function Mu(i,t,e){let n=i.spec;if(i.sunk){i.sunk+=t,i.vx*=1-1.5*t,i.vz*=1-1.5*t,i.x+=i.vx*t,i.z+=i.vz*t,i.y-=(i.sunk<2.5?.35:.9)*t,i.pitch=bn(i.pitch,.35,t),i.throttle=0;return}i.sin=Math.sin(i.yaw),i.cos=Math.cos(i.yaw);let s=i.sin,r=i.cos,o=-i.cos,a=i.sin,l=i.vx*s+i.vz*r,c=i.vx*o+i.vz*a,h=Math.hypot(l,c);if(i.grounded){let g=i.driver&&!i.wreck,v=g?i.throttle:0,y=n.grip*vu;v>0&&(l+=v*n.acc*Math.max(0,1-(Math.max(l,0)/n.top)**1.7)*t),v<0&&(l+=v*n.acc*.7*Math.max(0,1-(Math.max(-l,0)/(n.top*.28))**2)*t);let M=g?i.brake*y*.95:0,E=.25+.004*l*l*.4+M+(i.hand?y*.42:0)+(g?0:i.wreck?6:1.6)+(v===0&&!M?1.1:0);l=Math.abs(l)<=E*t?0:l-Math.sign(l)*E*t;let b=n.l*.6,_=n.bike?.7:.62,S=Math.min(_,Math.atan(b*y*1.05/Math.max(h*h,1))+(i.hand?.24:.09)),P=h>5&&l>0?Math.atan2(c,l):0,A=zt((g?i.steer:0)*S+P*.55,-_,_);i.steerAngle+=zt(A-i.steerAngle,-4.2*t,4.2*t);let F=-i.w,D=l*Math.tan(i.steerAngle)/b,U=zt((h-3)/5,0,1),B=b/2,H=l>=0?1:-1,j=Math.max(Math.abs(l),2),X=Math.atan2(c+F*B,j)-i.steerAngle*H,st=Math.atan2(c-F*B,j),K=58*(n.grip/1.4),tt=i.hand?y*.4:y*(1.06-.1*Math.max(v,0)),ht=zt(-X*K,-y,y)*.5,Et=zt(-st*K*(i.hand?.55:1.05),-tt,tt)*.5,jt=(n.w*n.w+n.l*n.l)/12*1.35,Q=F+(B*ht-B*Et)/jt*t;Q*=1-1.6*t;let mt=c+(ht+Et)*t;Q=bn(D,Q,U),mt=bn(c*Math.max(0,1-14*t),mt,U),i.w=-Q,c=mt,i.slip=U*Math.max(Math.abs(st)-.1,0)*h,M>5&&h>9&&!n.bike&&(i.slip=Math.max(i.slip,1.6)),i.roll=bn(i.roll,zt((ht+Et)*.006,-.09,.09),8*t),i.lean=bn(i.lean,zt(l*F*.055,-.55,.55),7*t),i.vx=s*l+o*c,i.vz=r*l+a*c}else i.slip=0,i.w*=1-.4*t;i.vf=l,i.speed=h,i.wheelSpin+=l/.33*t,i.x+=i.vx*t,i.z+=i.vz*t,i.yaw+=i.w*t,i.sin=Math.sin(i.yaw),i.cos=Math.cos(i.yaw);let f=e.groundHeight(i.x,i.z);i.vy-=vu*1.5*t;let u=i.y+i.vy*t;if(i.grounded&&f>i.y+1.2)i.y=u<0?0:u;else if(u<=f+.02){let g=(f-i.y)/t;!i.grounded&&i.vy<-7&&(i.landed=-i.vy),i.y=f,i.vy=zt(g,-6,9),i.grounded=!0}else i.y=u,i.grounded=u-f<.12;i.y<Ee+.3&&e.isWater(i.x,i.z)&&(i.sunk=.01,i.splash=!0,i.siren=!1);let d=n.l*.32,p=e.groundHeight(i.x+i.sin*d,i.z+i.cos*d),x=e.groundHeight(i.x-i.sin*d,i.z-i.cos*d),m=i.grounded&&Math.abs(p-x)<2?-Math.atan2(p-x,d*2):i.pitch+(i.grounded?0:.35*t);i.pitch=bn(i.pitch,m,i.grounded?Math.min(1,14*t):1)}function bu(i,t,e,n,s){let r=e.px-i.x,o=e.pz-i.z,a=t?e.px-t.x:0,l=t?e.pz-t.z:0,c=()=>[i.vx+i.w*o-(t?t.vx+t.w*l:0),i.vz-i.w*r-(t?t.vz-t.w*a:0)],h=(y,M,E)=>{i.vx+=y*E/i.mass,i.vz+=M*E/i.mass,i.w+=(o*y-r*M)*E/i.inertia,t&&(t.vx-=y*E/t.mass,t.vz-=M*E/t.mass,t.w-=(l*y-a*M)*E/t.inertia,t.asleep=!1)},f=(y,M)=>{let E=o*y-r*M,b=1/i.mass+E*E/i.inertia;if(t){let _=l*y-a*M;b+=1/t.mass+_*_/t.inertia}return 1/b},[u,d]=c(),p=u*e.nx+d*e.nz;if(p>=0)return 0;let x=-(1+n)*p*f(e.nx,e.nz);h(e.nx,e.nz,x),[u,d]=c();let m=-e.nz,g=e.nx,v=u*m+d*g;return h(m,g,zt(-v*f(m,g),-x*s,x*s)),i.w=zt(i.w,-5,5),t&&(t.w=zt(t.w,-5,5)),-p}var yu=[];function Su(i,t,e){t.query(i.x,i.z,i.hz+1,yu);for(let n of yu){if(i.y>n.top-.35||n.kind==="rail"&&i.y<-.5)continue;let s=n.r!==void 0?_u(i,n):mc(i,n);if(!s)continue;i.x+=s.nx*s.depth,i.z+=s.nz*s.depth;let r=bu(i,null,s,.18,.25);r>.5&&e(i,null,r,s,n)}}function xc(i,t,e){let n=i.x-t.x,s=i.z-t.z,r=i.hz+t.hz+.5;if(n*n+s*s>r*r||Math.abs(i.y-t.y)>1.6)return;let o=mc(i,t);if(!o)return;let a=1/i.mass+1/t.mass,l=t.fixed?1:i.fixed?0:1/i.mass/a;i.x+=o.nx*o.depth*l,i.z+=o.nz*o.depth*l,t.x-=o.nx*o.depth*(1-l),t.z-=o.nz*o.depth*(1-l);let c=bu(i,t,o,.2,.3);c>.5&&e(i,t,c,o,null)}var wu=[10134440,2830131,15000282,8003362,2047324,5991770,11897402,3753807,12896457,4600394,13787180],_c=["hatch","hatch","sedan","sedan","estate","suv","taxi","van","van","truck","sport"],dr=(i,t=Math.random)=>({taxi:2369836,wacht:15922419,wachtbus:15922419,spuit:15922419})[i]??wu[Math.floor(t()*wu.length)],_i=class{constructor(t,e,n,s,r=0){this.city=t,this.v=e,this.bike=!!e.spec.bike,this.pts=[],this.i=0,this.cruise=this.bike?4.6+Math.random()*1.6:10+Math.random()*3.5,this.stuck=0,this.wait=0,this.blocked=null,this.think=Math.random()*.1,this.limit=this.cruise,this.panic=0,this.enter(n,s,r)}enter(t,e,n=0){let s=this.city.lane(t,e,this.bike?t.bike:t.lane);this.edge=t,this.from=e,this.lane=s,this.to=s.to;let r=Math.hypot(s.x1-s.x0,s.z1-s.z0),o=Math.max(2,Math.ceil(r/6));for(let u=0;u<=o;u++){let d=u/o;d*r<n||this.pts.push({x:s.x0+(s.x1-s.x0)*d,z:s.z0+(s.z1-s.z0)*d,turn:!1})}this.pts[this.pts.length-1].stop=s.to;let a=this.city.heading(t,e),l=this.city.exits(s.to,a),c=0;for(let u of l)c+=u.w;let h=Math.random()*c;this.next=l[l.length-1];for(let u of l)if(h-=u.w,h<=0){this.next=u;break}let f=this.city.lane(this.next.e,s.to,this.bike?this.next.e.bike:this.next.e.lane);if(this.next.dir!==a){let u=s.dx?f.x0:s.x1,d=s.dx?s.z1:f.z0;for(let p=1;p<7;p++){let x=p/7,m=1-x;this.pts.push({x:m*m*s.x1+2*m*x*u+x*x*f.x0,z:m*m*s.z1+2*m*x*d+x*x*f.z0,turn:!0})}}this.axis=t.axis}update(t,e){let n=this.v;for(;this.i<this.pts.length-2;){let f=this.pts[this.i],u=this.pts[this.i+1];if((n.x-f.x)*(u.x-f.x)+(n.z-f.z)*(u.z-f.z)<0&&wt(n.x,n.z,f.x,f.z)>1.5||wt(n.x,n.z,f.x,f.z)>14&&(n.x-f.x)*(u.x-f.x)+(n.z-f.z)*(u.z-f.z)<0)break;this.i++}this.pts.length-this.i<9&&this.enter(this.next.e,this.to),this.i>40&&(this.pts.splice(0,30),this.i-=30);let s=this.bike?2.2+n.speed*.3:3.2+n.speed*.42,r=this.i,o=wt(n.x,n.z,this.pts[r].x,this.pts[r].z);for(;r<this.pts.length-1&&o<s;)o+=wt(this.pts[r].x,this.pts[r].z,this.pts[r+1].x,this.pts[r+1].z),r++;let a=this.pts[r],l=Ln(Math.atan2(a.x-n.x,a.z-n.z)-n.yaw);n.steer=zt(-l*2.4,-1,1),this.think-=t,this.think<=0&&(this.think=.1,this.limit=this.assess(e));let c=this.panic>0?this.limit*1.7:this.limit;Math.abs(l)>.5&&(c=Math.min(c,5)),this.panic=Math.max(0,this.panic-t);let h=c-n.vf;n.throttle=h>.3?zt(h*.35,.12,this.bike?1:.75):0,n.brake=h<-.6?zt(-h*.22,.1,1):c<.2?.6:0,n.hand=!1,n.speed<.5&&!this.atLight?this.stuck+=t:this.stuck=Math.max(0,this.stuck-t*3),this.stuck>6&&(this.back=1.1,this.stuck=2.5),this.back>0&&(this.back-=t,n.brake=0,n.throttle=-.6,n.steer=-n.steer)}assess(t){let e=this.v,n=this.cruise;this.atLight=!1;let s=5+e.vf*e.vf/9,r=wt(e.x,e.z,this.pts[this.i].x,this.pts[this.i].z),o=this.pts[this.i],a=[];for(let h=this.i;h<this.pts.length&&r<s+16;h++){let f=this.pts[h];if(h>this.i&&(r+=wt(f.x,f.z,o.x,o.z)),o=f,f.turn&&(n=Math.min(n,(this.bike?3.6:5.6)+r*.35)),f.stop){let u=this.city.light(f.stop,this.axis,t.time),d=r-e.hz-5.2;!(this.bike&&this.next.dir==="x")&&d>-1.5&&(u==="r"||u==="y"&&d>e.vf*e.vf/11)&&this.panic<=0&&(n=Math.min(n,d<.6?0:Math.sqrt(2*3.2*d)),d<3&&(this.atLight=!0))}r<s+12&&a.push(f,r)}this.blocked=null;let l=(h,f,u)=>{let d=h.x-e.x,p=h.z-e.z,x=d*e.sin+p*e.cos;if(x<.2||x>s+14)return;let m=Math.abs(-d*e.cos+p*e.sin);if(x>7)for(let M=0;M<a.length;M+=2)m=Math.min(m,Math.max(0,wt(h.x,h.z,a[M].x,a[M].z)-3));if(m>e.hx+f+.25)return;let g=x-e.hz-f-(this.bike?.6:1.7),v=Math.max(0,u),y=g<.3?Math.min(v,0):Math.sqrt(v*v+2*3.4*g);y<n&&(n=y,this.blocked=h)};for(let h of t.vehicles){if(h===e||Math.abs(h.x-e.x)>45||Math.abs(h.z-e.z)>45)continue;let f=Math.abs(h.sin*e.sin+h.cos*e.cos),u=f*h.hz+(1-f)*h.hx,d=f*h.hx+(1-f)*h.hz,p=h.x-e.x,x=h.z-e.z,m=p*e.sin+x*e.cos;if(m<.2||m>s+14||Math.abs(-p*e.cos+x*e.sin)>e.hx+d+.3)continue;let v=h.vx*e.sin+h.vz*e.cos,y=m-e.hz-u-(this.bike?.7:1.8),M=y<.3?0:Math.sqrt(Math.max(0,v)**2+2*3.4*y);M<n&&(n=M,this.blocked=h)}for(let h of t.peds)!h.inVehicle&&Math.abs(h.x-e.x)<26&&Math.abs(h.z-e.z)<26&&l(h,.5,0);let c=t.player;return!c.vehicle&&Math.abs(c.x-e.x)<30&&Math.abs(c.z-e.z)<30&&l(c,.6,0),this.panic>0&&(n=Math.max(n,7)),this.blocked&&e.speed<1&&!this.bike&&Math.random()<.012&&!this.atLight&&(e.horn=.5),n}},ws=class{constructor(t,e,n){this.city=t,this.line=t.tram,this.dir=n,this.z=e,this.v=8,this.dwell=0,this.lastStop=null,this.bell=0,this.cars=[0,1,2].map(()=>({tram:this,x:0,z:0,y:0,hx:1.25,hz:5,sin:0,cos:1,yaw:0,pitch:0,vx:0,vz:0,w:0,mass:6e4,inertia:1e9,fixed:!0,spec:{l:10,w:2.5},speed:0})),this.place()}place(){this.cars.forEach((t,e)=>{t.x=this.line.x-this.dir*this.line.offset,t.z=this.z-this.dir*(5+e*10.3),t.y=this.city.groundHeight(t.x,t.z),t.cos=this.dir,t.sin=0,t.yaw=this.dir>0?0:Math.PI;let n=this.city.groundHeight(t.x,t.z+this.dir*4),s=this.city.groundHeight(t.x,t.z-this.dir*4);t.pitch=-Math.atan2(n-s,8),t.vz=this.v*this.dir,t.speed=this.v,t.vx=0,t.w=0,t.hidden=t.z<this.line.z0||t.z>this.line.z1})}update(t,e){let{stops:n,z0:s,z1:r}=this.line,o=12,a=f=>(f-this.z)*this.dir;for(let f of n){let u=a(f);u>-1&&u<40&&this.lastStop!==f&&(o=Math.min(o,Math.sqrt(Math.max(0,2*1.6*u))),u<.6&&(this.lastStop=f,this.dwell=5))}this.dwell>0&&(this.dwell-=t,o=0);for(let f of this.city.nodes){if(f.x!==this.line.x)continue;let u=a(f.z)-f.hh-4;u>-1&&u<45&&this.city.light(f,"z",e.time)!=="g"&&(o=Math.min(o,Math.sqrt(Math.max(0,2*1.8*u))))}let l=this.cars[0].x,c=(f,u)=>{let d=a(f.z);d>0&&d<26&&Math.abs(f.x-l)<1.4+u&&(o=Math.min(o,Math.sqrt(Math.max(0,2*2.4*(d-4.5)))),this.bell<=0&&(this.bell=1.6,e.fx.sound("tram",l,this.z)))};for(let f of e.vehicles)c(f,f.hx+.2);e.player.vehicle||c(e.player,.5),this.bell-=t,this.v+=zt(o-this.v,-2.6*t,1.3*t),this.z+=this.v*this.dir*t;let h=32;(this.dir>0&&this.z>r+h||this.dir<0&&this.z<s-h)&&(this.dir*=-1,this.lastStop=null,this.v=4,this.z=this.dir>0?s:r),this.place()}},Lo=class{constructor(t){this.game=t,this.timer=0,this.parked=new Map,this.cars=26,this.bikes=12}hidden(t,e,n){let s=this.game,r=s.player,o=wt(t,e,r.x,r.z);return o<n?!1:o>165||!s.city.lineOfSight(r.x,r.z,t,e)?!0:o>60&&(t-r.x)*s.view.x+(e-r.z)*s.view.z<-.2*o}clear(t,e,n){return!this.game.vehicles.some(s=>wt(s.x,s.z,t,e)<n+s.hz)}spawnOnLane(t,e,n){let s=this.game,r=s.player;for(let o=0;o<14;o++){let a=s.city.edges[Math.floor(Math.random()*s.city.edges.length)],l=Math.random()<.5?a.a:a.b,c=s.city.lane(a,l,gc[t].bike?a.bike:a.lane),h=Math.hypot(c.x1-c.x0,c.z1-c.z0),f=6+Math.random()*Math.max(1,h-24),u=c.x0+c.dx*f,d=c.z0+c.dz*f;if(wt(u,d,r.x,r.z)>n||!this.hidden(u,d,e)||!this.clear(u,d,7))continue;let x=s.addVehicle(t,u,d,Math.atan2(c.dx,c.dz),dr(t));return x.y=s.city.groundHeight(u,d),x.driver=s.makeDriver(x),x.ai=new _i(s.city,x,a,l,f+2),x.vx=c.dx*6,x.vz=c.dz*6,x.spec.bike&&(x.vx*=.6,x.vz*=.6),x}return null}update(t){if(this.timer-=t,this.timer>0)return;this.timer=.25;let e=this.game,n=e.player,s=0,r=0;for(let a of e.vehicles){if(a.keep||a===n.vehicle||a===n.lastVehicle)continue;let l=wt(a.x,a.z,n.x,n.z),c=a.wreck||a.sunk>6||!a.driver;if(l>215||l>120&&(c||a.ai?.stuck>5)&&this.hidden(a.x,a.z,90)||a.sunk>9){a.gone=!0;continue}a.ai instanceof _i&&(a.spec.bike?r++:s++)}let o=e.heat.level;s<this.cars-o*2&&this.spawnOnLane(_c[Math.floor(Math.random()*_c.length)],70,200),r<this.bikes&&this.spawnOnLane(Math.random()<.12?"bakfiets":"fiets",45,140);for(let[a,l]of[[e.city.parking,!1],[e.city.bikeRacks,!0]])for(let c of a){if(!l&&!c.used)continue;let h=Math.max(Math.abs(c.x-n.x),Math.abs(c.z-n.z)),f=l?80:130,u=this.parked.get(c);if(!u&&h<f&&!c.taken&&(h>45||this.fresh)){if(!this.clear(c.x,c.z,1.2))continue;let d=l?"fiets":_c[Math.floor(((c.x*13+c.z*7)%11+11)%11)],p=e.addVehicle(d==="truck"?"van":d,c.x,c.z,c.yaw,dr(d));p.asleep=!0,p.parkedAt=c,this.parked.set(c,p)}else u&&(h>f+45||u.gone)&&(wt(u.x,u.z,c.x,c.z)>6&&!u.gone?u.parkedAt=null:u.gone=!0,this.parked.delete(c))}this.fresh=!1}};var Eu=[3095366,7024435,3757119,11569724,8160136,2237994,11033146,3956608,5849195,14209732,2054742],hp=[2238510,3096405,4866616,1776928,5791072],vc=[15780004,14263418,11959376,9067064,6241576,16111805],yc=[2759956,7031338,12884562,1314830,9211020,10834218,14866109],up=[13121325,2060171,15906354,2238510,4160846,14711456,15394522,5914490],Xn=i=>i[Math.floor(Math.random()*i.length)],fp={bump:["Oi. Pavement is shared.","Do I look like a door?","Sorry. No, wait. You are sorry.","Personal space. Two metres. Tradition.","Lovely. Wet AND shoved."],hit:["I have a dentist for this!","My sandwich!","That is going in the neighbourhood app!","I only came out for milk!","Unbelievable. Truly average violence."],flee:["Not in this weather!","I am going home!","Somebody call somebody!","I knew I should have stayed in Gouda!","Run! But carefully, it is slippery!"],jack:["That is a lease!","My child seat is in there!","The clutch sticks, just so you know!","Take it. The MOT is due.","Not again!"],bike:["Hey! That one was already stolen!","My bike! Well. A bike.","It has no brakes! Enjoy!"],idle:["Nice weather for ducks.","It is not rain, it is atmosphere.","Just act normal.","Eight euros for a coffee.","The tram is late. Again.","You call this summer?","Dry spell at four, they said.","They are building another tower."],officer:["Come along, please!","Stop! In a calm manner!","That is a fine. That is also a fine!","I have a form for this!","Halt! I am wearing the wrong shoes!"],guard:["Restricted area!","You got a visitor badge?","Kees said no humans!"]},dp=1,vn=class{constructor(t,e,n="ped"){this.id=dp++,this.role=n,this.x=t,this.z=e,this.y=0,this.vx=0,this.vz=0,this.vy=0,this.yaw=Math.random()*6.28,this.r=.32,this.hp=n==="ped"?45:70,this.maxHp=this.hp,this.state="walk",this.pose="walk",this.phase=Math.random()*6,this.gait=0,this.down=0,this.act=0,this.actKind=null,this.pace=1.15+Math.random()*.6,this.look=n==="officer"?{coat:1850194,pants:1450540,skin:Xn(vc),hair:Xn(yc),hat:"cap",hatColor:1850194,vest:14149962}:n==="guard"?{coat:2304302,pants:2304302,skin:Xn(vc),hair:Xn(yc),hat:"helmet",hatColor:3989759}:{coat:Xn(Eu),pants:Xn(hp),skin:Xn(vc),hair:Xn(yc),hat:Math.random()<.25?"beanie":null,hatColor:Xn(Eu),brolly:Math.random()<.55?Xn(up):null,scale:.92+Math.random()*.16},this.sayCool=0,this.stuck=0}get up(){return this.down<=0}},Tu=[];function Di(i,t,e,n,s,r=12){let{city:o,world:a}=s;i.down>0?(i.vx=ve(i.vx,0,i.airborne?.2:4,n),i.vz=ve(i.vz,0,i.airborne?.2:4,n)):(i.vx=ve(i.vx,t,r,n),i.vz=ve(i.vz,e,r,n)),i.x+=i.vx*n,i.z+=i.vz*n,a.query(i.x,i.z,1.2,Tu);let l=!1;for(let u of Tu){if(i.y>u.top-.2||u.kind==="rail"&&i.y<-.5)continue;let d=_n(i.x,i.z,i.r,u);if(!d)continue;i.x+=d.nx*d.depth,i.z+=d.nz*d.depth;let p=i.vx*d.nx+i.vz*d.nz;p<0&&(i.vx-=p*d.nx,i.vz-=p*d.nz),l=!0}let c=Math.hypot(i.vx,i.vz);if(i.gait=c,i.phase+=c*n*(c>3?1.9:2.5),(o.isWater(i.x,i.z)||o.surface(i.x,i.z)===ct.BRIDGE&&i.y<-.5)&&i.y<.6)return!i.swim&&i.y<Ee+.4&&(i.swim=!0,i.down=0,s.fx.burst("splash",i.x,Ee,i.z,1),s.fx.sound("splash",i.x,i.z)),i.vy=i.swim?0:i.vy-18*n,i.y=i.swim?ve(i.y,Ee-1.05,6,n):i.y+i.vy*n,i.airborne=!i.swim,l;i.swim&&(i.swim=!1,i.y=0,i.vy=0,i.climbed=.5);let f=o.footHeight(i.x,i.z);return i.vy-=20*n,i.y+=i.vy*n,i.y<=f?(i.y=i.y<f-.3?f:ve(i.y,f,25,n),i.vy=0,i.airborne=!1):i.y-f<.35&&i.vy<=0?(i.y=ve(i.y,f,18,n),i.airborne=!1,i.vy=0):i.airborne=!0,l}function Nn(i,t,e,n,s,r){i.immune>0||(i.vx=t,i.vz=e,i.vy=n,i.y+=.1,i.airborne=!0,i.down=Math.max(i.down,s),i.fallYaw=Math.atan2(t,e),i.spin=(Math.random()-.5)*8,i.state="down",r.fx.sound("thud",i.x,i.z))}function Dn(i,t,e,n=1){i.sayCool>0||Math.random()>n||(i.sayCool=5+Math.random()*5,e.fx.say(i,Xn(fp[t])))}function bc(i,t,e){if(i.sayCool-=t,i.act=Math.max(0,i.act-t),i.down>0){Di(i,0,0,t,e),i.airborne||(i.down-=t),i.down<=0&&(i.hp=i.maxHp,i.state=i.role==="ped"?"flee":"walk",i.fear=6,i.threat={x:e.player.x,z:e.player.z},i.role==="ped"&&Dn(i,"hit",e,.7));return}if(i.swim){let o=i.z>0?1:-1;Di(i,0,o*1.8,t,e,4),i.yaw=o>0?0:Math.PI;return}let n=0,s=0;if(i.state==="flee"){i.fear-=t;let o=Math.atan2(i.x-i.threat.x,i.z-i.threat.z)+(i.veer??0);n=Math.sin(o)*5.2,s=Math.cos(o)*5.2,i.fear<=0&&(i.state="walk",i.goal=null)}else if(i.state==="idle")i.idle-=t,i.idle<=0&&(i.state="walk");else{i.goal||pp(i,e);let o=i.goal,a=o.x-i.x,l=o.z-i.z,c=Math.hypot(a,l);if(c<.7)mp(i,e);else if(i.waiting){let h=i.waiting.node;(e.city.light(h,i.waiting.axis,e.time)==="r"||(i.waited+=t)>12)&&(i.waiting=null)}else n=a/c*i.pace,s=l/c*i.pace}for(let o of e.peds){if(o===i||Math.abs(o.x-i.x)>1||Math.abs(o.z-i.z)>1)continue;let a=wt(i.x,i.z,o.x,o.z);a<.8&&a>.01&&(n+=(i.x-o.x)/a*.8,s+=(i.z-o.z)/a*.8)}for(let o of e.vehicles){if(o.speed<7||Math.abs(o.x-i.x)>16||Math.abs(o.z-i.z)>16)continue;let a=i.x-o.x,l=i.z-o.z,c=(a*o.vx+l*o.vz)/o.speed,h=(a*o.vz-l*o.vx)/o.speed;if(c>0&&c<o.speed*.75&&Math.abs(h)<o.hx+.9){let f=h>0?1:-1;Math.random()<.5&&(n=o.vz/o.speed*f*6,s=-o.vx/o.speed*f*6),Dn(i,"flee",e,.05)}}let r=Di(i,n,s,t,e);i.gait>.2&&(i.yaw=xi(i.yaw,Math.atan2(i.vx,i.vz),9,t)),r&&i.gait<.4&&(n||s)?(i.stuck+=t,i.stuck>1.2&&(i.stuck=0,i.goal=null,i.veer=(Math.random()-.5)*2.5)):i.stuck=0}function pr(i,t,e,n,s){i.role!=="ped"||i.down>0||(i.state!=="flee"&&Dn(i,"flee",s,.25),i.state="flee",i.fear=n,i.threat={x:t,z:e},i.veer=(Math.random()-.5)*.9)}function Au(i){let e=[];i.rings=i.blocks.map((n,s)=>[[n.x0+2.6,n.z0+2.6],[n.x1-2.6,n.z0+2.6],[n.x1-2.6,n.z1-2.6],[n.x0+2.6,n.z1-2.6]].map(([r,o],a)=>{let l={x:r,z:o,block:s,k:a,cross:[]};return e.push(l),l}));for(let n of e)for(let s of e){if(n.block===s.block)continue;let r=Math.abs(n.x-s.x),o=Math.abs(n.z-s.z);(r<.5&&o<26||o<.5&&r<26)&&n.cross.push({to:s,axis:r<.5?"x":"z",node:i.nearestNode((n.x+s.x)/2,(n.z+s.z)/2)})}}function pp(i,t){let e=null,n=1/0;for(let s of t.city.rings)for(let r=0;r<4;r++){let o=s[r],a=s[(r+1)%4],l=wt(o.x,o.z,a.x,a.z),c=zt(((i.x-o.x)*(a.x-o.x)+(i.z-o.z)*(a.z-o.z))/(l*l),0,1),h=wt(i.x,i.z,o.x+(a.x-o.x)*c,o.z+(a.z-o.z)*c);h<n&&(n=h,e={ring:s,k:r,x:o.x+(a.x-o.x)*c,z:o.z+(a.z-o.z)*c})}i.spin2=Math.random()<.5?1:-1,i.ring=e.ring,i.corner=i.spin2>0?e.k:(e.k+1)%4,i.goal=n>1.2?{x:e.x,z:e.z}:Mc(i.ring[i.corner=(i.corner+i.spin2+4)%4])}var Mc=i=>({x:i.x+(Math.random()-.5)*1.6,z:i.z+(Math.random()-.5)*1.6});function mp(i,t){let e=i.ring[i.corner];if(wt(e.x,e.z,i.x,i.z)<3&&e.cross.length&&Math.random()<.4){let n=e.cross[Math.floor(Math.random()*e.cross.length)];i.waiting={node:n.node,axis:n.axis},i.waited=0,i.ring=t.city.rings[n.to.block],i.corner=n.to.k,i.goal=Mc(n.to);return}i.corner=(i.corner+i.spin2+4)%4,i.goal=Mc(i.ring[i.corner]),Math.random()<.12&&(i.state="idle",i.idle=3+Math.random()*6,Dn(i,"idle",t,.6))}function Do(i,t){let e=i.player;for(let r of i.peds)!r.keep&&wt(r.x,r.z,e.x,e.z)>125&&(r.gone=!0);if(i.peds.reduce((r,o)=>r+(o.role==="ped"?1:0),0)>=t)return;let s=i.city.rings.filter(r=>e.x>r[0].x-95&&e.x<r[2].x+95&&e.z>r[0].z-95&&e.z<r[2].z+95);if(s.length)for(let r=0;r<8;r++){let o=s[Math.floor(Math.random()*s.length)],a=Math.floor(Math.random()*4),l=o[a],c=o[(a+1)%4],h=Math.random(),f=l.x+(c.x-l.x)*h,u=l.z+(c.z-l.z)*h,d=wt(f,u,e.x,e.z);if(d>110||!(i.warm?d>8:i.population.hidden(f,u,38))||i.city.surface(f,u)!==ct.WALK)continue;let p=new vn(f,u);p.y=.12,i.peds.push(p);return}}function Ru(i,t,e){if(i.sayCool-=t,i.act=Math.max(0,i.act-t),i.cool=Math.max(0,(i.cool??0)-t),i.down>0||i.swim){bc(i,t,e);return}let n=e.player,s=i.role==="guard",r=wt(i.x,i.z,n.x,n.z),o=n.free&&(s?i.alert>0:e.heat.level>0);s&&(n.free&&r<(n.brolly?7:15)&&e.city.lineOfSight(i.x,i.z,n.x,n.z)&&e.guardsActive&&(i.alert>0||Dn(i,"guard",e),i.alert=9),i.alert=Math.max(0,(i.alert??0)-t));let a=i.post?.x??i.x,l=i.post?.z??i.z,c=1.6;if(o){let m=s||e.heat.unseen<1.5;if(a=m?n.x:e.heat.last.x,l=m?n.z:e.heat.last.z,c=s?5.4:5.9,Dn(i,s?"guard":"officer",e,.004),n.vehicle&&n.vehicle.speed>6&&i.car?.alive&&wt(i.x,i.z,i.car.x,i.car.z)<25&&(a=i.car.x,l=i.car.z,wt(i.x,i.z,a,l)<3.4)){i.gone=!0,i.car.crew=(i.car.crew??0)+1,i.car.driver??=e.makeDriver(i.car);return}let g=n.vehicle?n.vehicle.hx+1.5:1.25;r<g+.4?(c=r<g*.8?0:c,(s||e.heat.level>=3&&!n.vehicle)&&i.cool<=0&&!n.vehicle&&(i.cool=1.1,i.act=.35,i.actKind="punch",n.hurt(s?12:9,e,(n.x-i.x)/r,(n.z-i.z)/r)),!s&&(!n.vehicle||n.vehicle.speed<2.5)&&(n.held=Math.max(n.held,.2))):!s&&e.heat.level>=3&&r<24&&r>3&&i.cool<=0&&e.city.lineOfSight(i.x,i.z,n.x,n.z)&&(i.cool=1.3+Math.random(),i.act=.3,i.actKind="shoot",e.shootPellet(i,n))}else if(i.car&&!s&&(a=i.car.x,l=i.car.z,wt(i.x,i.z,a,l)<3.4)){i.gone=!0,i.car.crew=(i.car.crew??0)+1,i.car.driver??=e.makeDriver(i.car);return}let h=a-i.x,f=l-i.z,u=Math.hypot(h,f),d=0,p=0;if(u>.6&&c){let m=Math.atan2(h,f)+(i.sidestep>0?i.sideDir*1.35:0);d=Math.sin(m)*c,p=Math.cos(m)*c}i.sidestep=Math.max(0,(i.sidestep??0)-t),Di(i,d,p,t,e)&&i.gait<c*.4&&u>1.5&&(i.sidestep=.9,i.sideDir=Math.random()<.5?1:-1),i.gait>.3?i.yaw=xi(i.yaw,Math.atan2(i.vx,i.vz),12,t):o&&(i.yaw+=Ln(Math.atan2(n.x-i.x,n.z-i.z)-i.yaw)*Math.min(1,10*t))}var No=class{constructor(){this.points=0,this.unseen=0,this.last={x:0,z:0},this.seen=!1,this.peak=0,this.lock=0}get level(){return Math.min(5,Math.ceil(this.points))}get need(){return 8+this.level*5}crime(t,e,n,s,r=!1){if(s.peace||!r&&!(s.peds.some(c=>c.down<=0&&wt(c.x,c.z,e,n)<(c.role==="officer"?70:38))||s.vehicles.some(c=>c.driver&&c!==s.player.vehicle&&wt(c.x,c.z,e,n)<45)))return;let o=this.level,a=t>=1?5:this.points<1?1:4.4;this.points=zt(Math.max(this.points+t*(this.points>2?.55:1),this.points<.01&&t>.3?.6:0),0,Math.max(a,this.points)),this.unseen=Math.min(this.unseen,1),this.last={x:e,z:n},this.level>o&&s.fx.sound("heat")}set(t,e){this.points=t,this.unseen=0,this.last={x:e.player.x,z:e.player.z}}clear(){this.points=0,this.unseen=0}update(t,e){if(this.points<=0){this.seen=!1;return}this.points<.5&&(this.points=Math.max(0,this.points-t*.03));let n=e.player,s=n.vehicle?.spec.bike,r=n.vehicle?s?24:75:n.brolly?17:48;this.seen=!1;let o=(l,c,h)=>{!this.seen&&wt(l,c,n.x,n.z)<h&&e.city.lineOfSight(l,c,n.x,n.z)&&(this.seen=!0)};for(let l of e.vehicles)l.spec.police&&l.alive&&l.driver&&o(l.x,l.z,r);for(let l of e.peds)l.role==="officer"&&l.down<=0&&o(l.x,l.z,r);let a=e.police.heli;a&&a.time>0&&wt(a.x,a.z,n.x,n.z)<(n.brolly||s?12:45)&&n.y>-.5&&(this.seen=!0),this.seen?(this.unseen=0,this.last={x:n.x,z:n.z}):this.lock||(this.unseen+=t*(s?2.4:1)*(n.brolly?1.6:1),this.unseen>this.need&&(this.clear(),e.fx.toast("Lost them. Just another wet face in the crowd."),e.fx.sound("clear")))}},Es=class{constructor(t){this.v=t,this.route=null,this.timer=0,this.stuck=0,this.back=0,this.jitter=Math.random()*6}update(t,e){let n=this.v,s=e.player,{city:r,heat:o}=e;n.siren=!0;let a=s.vehicle??s,l=wt(n.x,n.z,a.x,a.z),c=o.unseen<1.5,h=c?a.x+a.vx*zt(l/30,0,1.1):o.last.x,f=c?a.z+a.vz*zt(l/30,0,1.1):o.last.z;this.timer-=t;let u=Math.sign(n.z)===Math.sign(a.z)&&Math.abs(n.z)>72&&Math.abs(a.z)>72,d=Math.abs(n.z)<90&&Math.abs(a.z)<90&&Math.abs(n.x-a.x)<19,p=c&&l<60&&(u||d)&&r.lineOfSight(n.x,n.z,a.x,a.z),x=45;if(p)this.route=null,this.search=null,!s.vehicle||s.vehicle.speed<4?x=zt((l-(s.vehicle?5:8))*1.1,0,30):o.level<2&&(x=Math.min(x,a.speed+4+l*.3));else{if(this.timer<=0||!this.route){if(this.timer=1.2+Math.random()*.6,!c&&wt(n.x,n.z,o.last.x,o.last.z)<30){if(!this.search||wt(n.x,n.z,this.search.x,this.search.z)<14){let F=r.nodes.filter(D=>wt(D.x,D.z,o.last.x,o.last.z)<190);this.search=F[Math.floor(Math.random()*F.length)]??r.nodes[0]}}else c&&(this.search=null);let A=this.search??{x:h,z:f};this.route=r.routePoints(n.x,n.z,A.x,A.z),this.k=0}for(;this.k<this.route.length-1&&wt(n.x,n.z,this.route[this.k].x,this.route[this.k].z)<11+n.speed*.25;)this.k++;let E=this.route[this.k],b=wt(n.x,n.z,E.x,E.z);h=E.x,f=E.z;let _=Math.atan2(h-n.x,f-n.z),S=Math.abs(Math.cos(_))>.7?r.keepRight(n.x):2.1;h+=-Math.cos(_)*S,f+=Math.sin(_)*S;let P=this.route[this.k+1];P&&Math.abs(Ln(Math.atan2(P.x-E.x,P.z-E.z)-_))>.5&&(x=Math.min(x,9+Math.max(0,b-8)*.55)),this.search&&(x=Math.min(x,15))}let m=Ln(Math.atan2(h-n.x,f-n.z)-n.yaw),g=(E,b)=>{let _=n.x+Math.sin(n.yaw+E)*b,S=n.z+Math.cos(n.yaw+E)*b,P=r.surface(_,S);return P===ct.WATER||P===ct.BUILDING},v=7+n.speed*.55;if(n.y<.5&&n.speed>3){let E=g(.35,v*.8),b=g(-.35,v*.8);E&&!b?m=Math.min(m,-.35):b&&!E&&(m=Math.max(m,.35)),g(0,v)&&(x=Math.min(x,8))}n.steer=zt(-m*2.2,-1,1),Math.abs(m)>.7&&(x=Math.min(x,10));let y=x-n.vf;n.throttle=y>0?zt(y*.4,0,1):0,n.brake=y<-1?zt(-y*.2,0,1):x<.5?1:0,n.hand=Math.abs(m)>1.1&&n.speed>9,n.speed<1&&x>2?this.stuck+=t:this.stuck=Math.max(0,this.stuck-t*2),this.stuck>1.3&&(this.back=1.3,this.stuck=0),this.back>0&&(this.back-=t,n.throttle=-1,n.brake=0,n.steer=-Math.sign(m||1));let M=!s.vehicle||s.vehicle.speed<2.5;if(c&&M&&l<17&&n.speed<6&&n.crew>0&&s.free&&(n.throttle=0,n.brake=1,n.speed<1.5))for(;n.crew>0;n.crew--){let E=n.crew%2?1:-1,b=new vn(n.x-n.cos*E*(n.hx+.7),n.z+n.sin*E*(n.hx+.7),"officer");b.car=n,b.y=n.y,e.peds.push(b)}n.crew<=0&&(n.throttle=0,n.brake=1),n.type==="spuit"&&this.spray(t,e,l,c)}spray(t,e,n,s){let r=this.v,o=e.player,a=o.vehicle??o;if(r.jet=null,!s||n>30||!o.free||!e.city.lineOfSight(r.x,r.z,a.x,a.z))return;r.jet={x:a.x,y:a.y+.8,z:a.z};let l=(a.x-r.x)/n,c=(a.z-r.z)/n;o.vehicle?(a.vx+=l*7*t,a.vz+=c*7*t,a.w+=(Math.random()-.5)*3*t):(o.vx+=l*34*t,o.vz+=c*34*t,o.hurt(5*t,e))}},Uo=class{constructor(t){this.game=t,this.timer=0,this.heli=null,this.block=20}spawnUnit(t,e=!1){let s=this.game.population.spawnOnLane(t,e?90:75,e?200:190);return s?(s.color=dr(t),s.crew=t==="wachtbus"?4:2,e||(s.ai=new Es(s)),s):null}update(t){let e=this.game,n=e.heat.level;this.timer-=t;for(let r of e.vehicles)if(!(!r.spec.police||r===e.player.vehicle||!r.driver)&&(n>0&&!(r.ai instanceof Es)&&wt(r.x,r.z,e.player.x,e.player.z)<140&&(r.ai=new Es(r)),n===0&&r.ai instanceof Es)){r.siren=!1,r.jet=null,r.hand=!1;let o=e.city.nearestEdge(r.x,r.z),l=(o.e.axis==="z"?r.cos>0:r.sin>0)?o.e.a:o.e.b,c=Math.max(0,o.e.axis==="z"?Math.abs(r.z-l.z)-l.hh:Math.abs(r.x-l.x)-l.hv);r.ai=new _i(e.city,r,o.e,l,Math.min(c+4,o.e.len-30))}if(this.timer<=0){this.timer=n?1.4:3;let r=e.vehicles.filter(a=>a.spec.police&&a.alive&&a.driver&&a!==e.player.vehicle),o=[1,2,3,4,6,7][n];if(r.length<o){let a="wacht";n>=4&&!r.some(l=>l.type==="spuit")?a="spuit":n>=3&&Math.random()<.3&&(a="wachtbus"),this.spawnUnit(a,n===0)}}let s=e.player.vehicle;if(this.block-=t,n>=3&&s&&s.speed>14&&this.block<=0){this.block=16;let r=s.vx/s.speed,o=s.vz/s.speed,a=e.city.nodes.find(l=>{let c=(l.x-s.x)*r+(l.z-s.z)*o;return c>95&&c<210&&Math.abs((l.x-s.x)*o-(l.z-s.z)*r)<12});if(a){let l=Math.abs(r)>Math.abs(o);for(let c of[-1,1]){let h=a.x+(l?0:c*2.9),f=a.z+(l?c*2.9:0);if(!e.population.clear(h,f,3))continue;let u=e.addVehicle("wacht",h,f,l?0:Math.PI/2,dr("wacht"));u.siren=!0,u.barricade=!0;let d=new vn(h-r*-3,f-o*-3,"officer");d.car=u,e.peds.push(d)}}}this.updateHeli(t,n)}updateHeli(t,e){let n=this.game,s=n.player;e>=5&&!this.heli&&(this.heli={x:s.x+160,z:s.z-160,y:70,vx:0,vz:0,yaw:0,time:45,rest:0});let r=this.heli;if(!r)return;r.time-=t,r.time<-35&&(r.time=45);let o=r.time<=0||e<4,a=o?r.x+200:s.x+Math.sin(n.time*.3)*16,l=o?r.z-200:s.z+Math.cos(n.time*.3)*16;r.vx=ve(r.vx,zt((a-r.x)*.8,-34,34),1.2,t),r.vz=ve(r.vz,zt((l-r.z)*.8,-34,34),1.2,t),r.x+=r.vx*t,r.z+=r.vz*t,r.y=ve(r.y,o?130:42,.6,t),r.yaw+=Ln(Math.atan2(s.x-r.x,s.z-r.z)-r.yaw)*Math.min(1,1.5*t),e<4&&wt(r.x,r.z,s.x,s.z)>260&&(this.heli=null)}};var is=class extends Error{},gp={S:"Sjaan",R:"Rinus",F:"Fenna",K:"Kees",W:"Van Weelde"},ko=class{constructor(t,e=0){this.game=t,this.chapter=e,this.run=null,this.active=null,this.line=null,this.failed=null,this.job=null,this.spill=0,this.props=[],this.cool=1,this.intro=e===0}get endless(){return this.game.found.size>=this.game.city.umbrellas.length}get next(){return Ni[this.chapter]??null}bump(t){this.onBump&&this.onBump(t)}start(t){let e=this.game;this.failed=null,this.active=t,this.run=t.run(e,this),e.fx.title(t.title,t.side?"Odd job":`Chapter ${Ni.indexOf(t)+1}`)}abort(t){this.active&&(this.failed={ch:this.active,reason:t},this.clean(),this.game.fx.failed(t))}clean(){let t=this.game;for(let e of this.props)e.keep=!1,e.role&&e.role!=="ped"&&(e.gone=!0),e.locked=!1,e.immortal=!1;this.props=[],this.run=null,this.active=null,this.line=null,this.onBump=null,t.cutscene=null,t.timer=null,t.meter=null,t.objective=null,t.waypoint=null,t.markers=[],t.targets=[],t.guardsActive=!1,t.peace=!1,t.heat.lock=0,t.passenger=null,t.player.state==="crane"&&t.leaveCrane(),this.cool=2}complete(){let t=this.game,e=this.active,n=this.pay??e.pay;this.clean(),t.player.money+=n,this.pay=null,e.side||(this.chapter=Ni.indexOf(e)+1),t.fx.done(e.title,n),t.fx.save()}update(t,e){let n=this.game;if(this.dt=t,this.inp=e,this.line&&(this.line.t-=t,(this.line.t<=0||e.skip&&n.cutscene)&&(this.line=null)),this.run){try{this.run.next().done&&this.complete()}catch(o){if(!(o instanceof is))throw o;this.abort(o.message)}return}if(this.cool-=t,this.intro){this.intro=!1,this.start(Ni[0]);return}let s=n.player;n.markers=[];let r=[];this.next&&r.push([this.next,fe[this.next.at]]),this.chapter>=2&&r.push([vp,{x:fe.snackbar.x+9,z:fe.snackbar.z}]);for(let[o,a]of r)if(n.markers.push({x:a.x,z:a.z,kind:o.side?"job":"story"}),s.free&&!s.vehicle&&this.cool<=0&&wt(s.x,s.z,a.x,a.z)<1.9){if(n.heat.level>0)n.prompt={key:"!",text:"Lose the Stadswacht first"};else if(n.prompt={key:"E",text:`${o.side?"Odd job":"Start"}: ${o.title}`},e.use){this.start(o);return}}n.waypoint=this.next?{x:fe[this.next.at].x,z:fe[this.next.at].z}:null,n.objective=this.next?`See ${this.next.who} at ${fe[this.next.at].name}`:null,!n.prompt&&s.free&&!s.vehicle&&s.hp<100&&wt(s.x,s.z,fe.snackbar.x-4,207.5)<4&&(n.prompt={key:"E",text:"Kroket, \u20AC4"},e.use&&s.money>=4&&(s.money-=4,s.hp=Math.min(100,s.hp+50),n.fx.sound("eat"),n.fx.toast("Too hot. Eaten anyway.")))}};function*xp(i,t){let e=0;for(;e<t;)e+=i.dt,yield}function*Iu(i,t,e){let n={who:gp[t]??t,text:e,t:1.3+e.length*.052};for(i.line=n,i.game.fx.voice(t,e);i.line===n;)yield}function Un(i,t){let e=(function*(){for(let[n,s]of t)yield*Iu(i,n,s)})();return{tick(){this.done||(this.done=e.next().done)}}}function*qn(i,t,e){let n=i.game;n.cutscene={...t,t:0},yield*xp(i,.5);for(let[s,r,o]of e)o&&(n.cutscene={...o,t:0}),yield*Iu(i,s,r);n.cutscene=null,i.inp.skip=!1}function*Sn(i,t,e={}){let n=i.game,s=n.player,r=e.r??5;for(n.objective=e.text;;){e.tick?.();let o=e.need&&s.vehicle!==e.need,a=e.calm&&n.heat.level>0,l=o?e.need:t;if(n.waypoint=a&&!o?null:{x:l.x,z:l.z},n.markers=[{x:l.x,z:l.z,kind:o?"car":"goal",r}],n.objective=o?e.lost??`Get back in the ${e.need.spec.name}`:a?"Lose the Stadswacht":e.text,e.onFoot&&s.vehicle&&wt(s.x,s.z,t.x,t.z)<r+9&&(n.objective="Get out of the vehicle and walk to the marker (F)"),e.need&&!e.need.alive)throw new is(e.broken??"The vehicle is a write-off.");if(n.timer&&n.timer.t<=0)throw new is(n.timer.why);if(n.timer&&(n.timer.t-=i.dt),!o&&!a&&s.free&&wt(s.x,s.z,t.x,t.z)<r&&(!e.onFoot||!s.vehicle)&&(!s.vehicle||s.vehicle.speed<(e.speed??6))&&(!e.ok||e.ok()))break;yield}n.markers=[],n.waypoint=null}var qe=(i,t,e,n,s,r,o=0,a=0,l=0)=>({x:i,y:t,z:e,tx:n,ty:s,tz:r,dx:o,dy:a,dz:l});function ns(i,t,e,n,s,r){let o=new vn(e,n);return o.keep=!0,o.yaw=s,o.state="idle",o.idle=1e9,o.name=t,o.immune=1e9,o.y=.12,Object.assign(o.look,{brolly:null,scale:1},r),i.game.peds.push(o),i.props.push(o),o}var Cu={coat:15328470,pants:3817800,hair:10132122,hat:"cap",hatColor:14243131,scale:1.05},Fo={coat:4160884,pants:2238510,hair:14243131,hat:null},_p={coat:1909808,pants:1909808,hair:14866109,hat:null,scale:1.04},Ni=[{title:"Last Shift",at:"home",who:"yourself",pay:60,*run(i,t){let e=i.player,n=fe.home;yield*qn(t,qe(n.x+26,13,n.z+24,n.x,1,n.z-8,-.7,-.35,-.4),[["K","Dear Sjaan. Thank you for twenty-three years on Crane 12."],["K","Your position has been optimised. I am the optimisation. My name is Kees.",qe(e.x+2.6,1.9,e.z+3.4,e.x,1.45,e.z,.08,0,0)],["S","They gave the software a name and me a tote bag."],["K","The tote bag is a loan."],["R","Sjaan? Rinus, from the snack bar. Heard the news. I put chips on for you. Mayonnaise is free today.",qe(n.x-5,2.6,n.z+9,n.x+8,.8,n.z+3)]]);let s=i.car.alive?i.car:i.ownCar();s.keep=!0,yield*Sn(t,s,{r:99,need:s,lost:"Get in your yellow Tuffer (F)",text:""}),i.timer={label:"Chips going cold",t:105,total:105,why:"The chips went cold. Rinus is hurt."};let r=Un(t,[["S","On my way. If the chips are cold I am having a second bad thing today."],["R","Down the quay, over to the tram road, then south. Mind the cyclists. Legally they are always right."]]);yield*Sn(t,fe.snackbar,{r:6,need:s,text:"Drive to De Vette Meeuw before the chips go cold",tick:()=>r.tick()}),i.timer=null;let o=fe.snackbar,a=ns(t,"Rinus",o.x+2,o.z+3,Math.PI,Cu);e.vehicle&&i.leave(),yield*qn(t,qe(o.x-5,2.1,o.z-5,a.x,1.4,a.z,.15,0,.05),[["R","You drove here like a woman with no job."],["S","I drove here like a woman with chips."],["R","I might have something for you. Transport. Slightly greasy. Nobody asks what is in a drum if it smells bad enough."],["S","Is it legal?"],["R","It is lunch, Sjaan. Eat."]])}},{title:"Fresh Grease",at:"snackbar",who:"Rinus",pay:180,*run(i,t){let e=fe.snackbar,n=i.player;ns(t,"Rinus",e.x+2,e.z+3,Math.PI,Cu);let s=i.addVehicle("van",e.x-8.5,e.z+1,Math.PI,15254074);s.keep=!0,s.gift=!0,s.asleep=!0,t.props.push(s),yield*qn(t,qe(e.x-4,2.2,e.z-6,e.x,1.3,e.z+1,.12,0,0),[["R","Three drums of used frying fat. Three customers. Fenna runs her delivery bikes on it."],["S","And the other two?"],["R","I did not ask, and I advise the same. The lids are loose, so drive like there is soup on the seat."]]);let r=100;i.meter={label:"Grease on board",v:1},t.onBump=f=>{n.vehicle===s&&(r=Math.max(0,r-Math.max(0,f-4)*1.25),i.meter.v=r/100,f>6&&i.fx.burst("grease",s.x,1.2,s.z,1))};let o=()=>{if(r<=0)throw new is("The A-road is now a slide. The drums are empty.")},a={need:s,r:6,broken:"The van is finished. So is the fat."},l=Un(t,[["S","Twenty-three years lifting forty tonnes without a scratch. Now this."],["R","It is the same job, only it smells."]]);yield*Sn(t,fe.workshop,{...a,text:"Deliver a drum to Fenna's workshop, across the river",tick:()=>{l.tick(),o()}}),i.fx.toast("One drum delivered");let c=Un(t,[["F","Is that the good stuff? My bikes smell like Saturday night. Customers follow them home."]]);yield*Sn(t,fe.station,{...a,text:"Deliver a drum to Natte Stad Centraal",tick:()=>{c.tick(),o()}}),i.fx.toast("Two drums delivered"),i.heat.set(1.6,i);let h=Un(t,[["S","Rinus. The Stadswacht is looking at my tyres. My tyres are looking very shiny."],["R","Leaking without a permit. Shake them off first, then the last one. Old East."]]);yield*Sn(t,fe.dropEast,{...a,calm:!0,text:"Deliver the last drum in Old East",tick:()=>{h.tick(),o()}}),t.pay=100+Math.round(r)*2,i.fx.toast(`Grease saved: ${Math.round(r)}%`)}},{title:"A Borrowed Bike",at:"workshop",who:"Fenna",pay:260,*run(i,t){let e=fe.workshop,n=i.player;ns(t,"Fenna",e.x+2,e.z-2.4,0,Fo);let s=i.addVehicle("fiets",e.x-3,e.z+1,Math.PI/2,4160884);s.keep=!0,s.gift=!0,s.asleep=!0,t.props.push(s),yield*qn(t,qe(e.x-4,2,e.z+5,e.x+1,1.3,e.z-2,.1,0,0),[["F","You are the crane lady! I built a key that opens any HavenBrein crane. Ten minutes ago a courier stole it."],["S","On what?"],["F","My cargo bike."],["S","So he stole the key, and the bike, from a bike thief."],["F","Bike redistributor. Take that one. Hold Shift to pedal harder. And nobody looks twice at a cyclist here, not even the Stadswacht."]]);let r=i.city.nearestEdge(e.x+30,-90).e,o=i.addVehicle("bakfiets",0,0,0,14243131),a=Math.max(4,e.x+26-r.a.x),l=i.city.lane(r,r.a,r.bike);o.x=l.x0+a,o.z=l.z0,o.yaw=Math.PI/2,o.sin=1,o.cos=0,o.keep=!0,o.locked=!0,o.driver=i.makeDriver(o),o.hp=1e6,t.props.push(o),o.ai=new _i(i.city,o,r,r.a,a+2),o.ai.cruise=7.4;let c=Un(t,[["S","Sir! Your basket is somebody else's!"],["F","Just knock him off. Politely."]]),h=0,f=0;for(i.objective="Catch the courier and knock him off the cargo bike";o.driver;){c.tick(),f+=t.dt,o.ai.panic=1,o.ai.cruise=f<6?5.6:7.4;let p=wt(n.x,n.z,o.x,o.z);if(i.markers=[{x:o.x,z:o.z,kind:"foe"}],i.waypoint={x:o.x,z:o.z},h=p>170?h+t.dt:0,h>6)throw new is("The courier got away, ringing his bell.");if(o.sunk)break;p<2.3&&n.vehicle&&n.free&&(i.unseat(o,o.vx*1.2+o.cos*3,o.vz*1.2-o.sin*3),i.fx.sound("crash",o.x,o.z)),yield}let u={x:o.x+1.2,z:o.z+1.2},d=Un(t,[["S",'Got it. It says "do not lose" on it.'],["F","That was a note to myself."]]);yield*Sn(t,u,{r:2.6,text:"Pick up the crane key"}),i.fx.sound("collect"),yield*Sn(t,e,{r:5,calm:!0,text:"Bring the key back to Fenna",tick:()=>d.tick()})}},{title:"Paper Trail",at:"workshop",who:"Fenna",pay:420,*run(i,t){let e=fe.workshop,n=fe.tower,s=i.player,r=ns(t,"Fenna",e.x+2,e.z-2.4,0,Fo),o=i.addVehicle("sedan",e.x-4,e.z+1.5,Math.PI/2,4600394);o.keep=!0,o.gift=!0,o.asleep=!0,t.props.push(o),yield*qn(t,qe(e.x-3,2,e.z+5,e.x+1,1.3,e.z-2,.1,0,0),[["F","The key works, but it wants a password. The password is on paper. In the director's office."],["S","The man who automated the harbour writes his password on paper?"],["F","Maximiliaan van Weelde does not trust computers. He told a magazine."],["S","Get in. I will wait outside with the engine running, like in films nobody finishes."]]),r.gone=!0,i.passenger="Fenna",yield*Sn(t,n,{r:7,need:o,text:"Drive Fenna to the HavenBrein tower"}),i.passenger=null;let a=ns(t,"Fenna",n.x+1,n.z+1,0,Fo);a.immune=1e9,yield*qn(t,qe(n.x-15,2.4,n.z-9,n.x,9,n.z+9,.2,.25,0),[["F","Two minutes. If I am not back, sell my bikes."],["S","They are not your bikes."],["K","Good evening. An unregistered cyclist is in the lift.",qe(n.x-9,5,n.z-12,n.x,30,n.z+21,0,.6,0)],["F","Drive! Drive! It was on a sticky note!",qe(n.x-6,1.8,n.z-6,n.x+1,1.3,n.z+1)]]),a.gone=!0,i.passenger="Fenna",i.heat.set(3,i);let l=Un(t,[["F",'The password is "password". With a capital. He underlined the capital.'],["S","Twenty-three years I gave these people."],["K","Sjaan. Your turning radius is suboptimal."],["S","Is he in the RADIO?"]]);yield*Sn(t,e,{r:7,calm:!0,need:o,text:"Bring Fenna home",tick:()=>l.tick()})}},{title:"Early New Year",at:"workshop",who:"Fenna",pay:650,*run(i,t){let e=fe.workshop,n=i.player;ns(t,"Fenna",e.x+2,e.z-2.4,0,Fo),yield*qn(t,qe(e.x-4,2,e.z+5,e.x+1,1.3,e.z-2,.1,0,0),[["F","Before you touch a crane, Kees has to go blind. Four sensor masts. And you need something to reach them."],["S","A ladder?"],["F","Confiscated fireworks. There is a van full in the depot across the river. Four guards, one gate."],["S","It is not even New Year."],["F","It is somewhere."]]);let s=fe.depot,r=i.addVehicle("van",s.x,s.z+2,Math.PI,8003362);r.keep=!0,r.gift=!0,r.asleep=!0,t.props.push(r);for(let[h,f]of[[-12,-18],[12,-20],[-10,2],[14,4]]){let u=new vn(s.x+h,s.z+f,"guard");u.post={x:s.x+h,z:s.z+f},u.keep=!0,i.peds.push(u),t.props.push(u)}i.guardsActive=!0;let o=Un(t,[["F","An open umbrella helps. Nobody here looks under umbrellas. It would be rude."]]);yield*Sn(t,r,{r:99,need:r,lost:"Steal the van from the fireworks depot",text:"",tick:()=>o.tick()}),i.heat.set(1.8,i),n.ammo.pijl+=12,n.ammo.knaller+=8,n.item=3,i.fx.toast("Drainpipe rockets \xD712 \xB7 Bangers \xD78"),i.guardsActive=!1;let a=Un(t,[["S","There is a drainpipe in here with a trigger on it."],["F","Hold the right mouse button to aim, left to celebrate. Four masts, they are on your map."]]),l=[[268,78],[-62,84.5],[-168,292.5],[30.9-1.2,286]];i.targets=l.map(([h,f],u)=>({id:u,x:h,z:f,h:9,hp:1}));let c=4;for(;c>0;){a.tick();let h=i.targets.filter(u=>u.hp>0);h.length<c&&(c=h.length,i.fx.toast(c?`${c} mast${c>1?"s":""} to go`:"Kees is blind"),c===3&&(t.line={who:"Kees",text:"I appear to have something in my eye.",t:4}),c===1&&(t.line={who:"Kees",text:"Sjaan. This is not in your job description. You do not have a job description.",t:5})),i.objective="Take out the four HavenBrein sensor masts",i.markers=h.map(u=>({x:u.x,z:u.z,kind:"foe",high:u.h}));let f=h.sort((u,d)=>wt(u.x,u.z,n.x,n.z)-wt(d.x,d.z,n.x,n.z))[0];i.waypoint=f?{x:f.x,z:f.z}:null,h.length&&!i.has(3)&&!i.has(2)&&!n.vehicle&&(n.ammo.pijl+=4,i.fx.toast("Found four more rockets in your raincoat")),yield}yield*Sn(t,fe.home,{r:9,calm:!0,text:"Lie low at the houseboat"})}},{title:"Crane 12",at:"home",who:"yourself",pay:2500,*run(i,t){let e=i.player,n=fe.home;yield*qn(t,qe(n.x+6,2.4,n.z+7,n.x,1.3,n.z,-.1,0,0),[["F","Van Weelde is at the terminal tonight, showing Kees to investors. The server is in the boot of his limousine."],["S","Why is it in the boot?"],["F","He does not trust the cloud either."],["S","Then I would like to do one more shift."]]);let s=i.addVehicle("limo",ie.x,ie.z+3,Math.PI/2,1316635);s.keep=!0,s.locked=!0,s.immortal=!0,s.asleep=!0,t.props.push(s);let r=ns(t,"Van Weelde",ie.x-6,ie.z+17,0,_p);i.guardsActive=!0;for(let[h,f]of[[-290,262],[-280,180],[-256,112],[-285,112]]){let u=new vn(h,f,"guard");u.post={x:h,z:f},u.keep=!0,i.peds.push(u),t.props.push(u)}let o=Un(t,[["F","The gate is on the south side. The ladder is at the foot of Crane 12."],["S","I know where my crane is, Fenna."]]);yield*Sn(t,fe.crane,{r:2.6,onFoot:!0,text:"Get to the foot of Crane 12 in the terminal",tick:()=>o.tick()}),i.guardsActive=!1,i.peace=!0,i.heat.clear(),i.enterCrane(),yield*qn(t,qe(ie.x+24,14,ie.z+30,ie.x,8,ie.z,-.6,.5,-.3),[["K","Unauthorised human in cabin 12. Please state your purpose."],["S","Maintenance."],["W","Is that... is that the TOTE BAG woman?",qe(r.x+2.4,1.8,r.z+3.2,r.x,1.5,r.z)]]),i.fx.toast("W/S trolley \xB7 A/D sideways \xB7 Space up \xB7 Shift down \xB7 E grab","long");let a=Un(t,[["S","Lower the hook onto the roof. Let the swing die. Never rush a load."],["K","I calculate a zero percent chance that you will... oh."]]);for(;!s.sunk;){a.tick();let h=i.crane.load===s;i.objective=h?"Swing it out over the river and let go":"Pick up the limousine with the crane",i.markers=h?[{x:ie.x,z:48,kind:"goal",r:8}]:[{x:s.x,z:s.z,kind:"goal",r:3}],!h&&s.z<64&&!s.sunk&&s.grounded&&(s.sunk=.01),yield}yield*qn(t,qe(ie.x+20,6,66,s.x,0,s.z,-.4,.2,0),[["K","Sjaan. I am experiencing... Maas."],["W","My car! My company! My sandwiches were in there!",qe(r.x+2.4,1.8,r.z+3.2,r.x,1.5,r.z)],["S","Load delivered. Shift over.",qe(ie.x+24,14,ie.z+30,ie.x,12,ie.z)]]),i.leaveCrane();let l=i.addVehicle("sport",fe.crane.x+9,fe.crane.z+8,0,15906354);l.keep=!0,l.gift=!0,l.asleep=!0,t.props.push(l),i.peace=!1,i.heat.set(4,i);let c=Un(t,[["F","Every siren in the city is heading your way. I left you something fast."],["S","Is it stolen?"],["F","It is yellow. I thought of you."]]);yield*Sn(t,fe.home,{r:9,calm:!0,text:"Get home. Preferably dry.",tick:()=>c.tick()}),e.vehicle&&i.leave(),yield*qn(t,qe(n.x+7,2.2,n.z+6,n.x,1.3,n.z-2,-.1,.05,0),[["R","The terminal called. They need someone who can work the cranes by hand. Funny, that."],["S","Tell them my rates have been optimised."],["F","So what now?"],["S","Chips.",qe(n.x+30,16,n.z+26,n.x,1,n.z-8,-.5,.5,.2)]]),i.fx.credits()}}],vp={title:"Hot Snacks",side:!0,pay:0,*run(i,t){let e=i.player,n=i.city.rings.flat().filter(r=>{let o=wt(r.x,r.z,e.x,e.z);return o>110&&o<330&&r.z>90}),s=0;t.line={who:"Rinus",text:"Four orders, all hungry, all rude. Go!",t:3.5},i.timer={label:"Snacks going cold",t:75,total:75,why:"Cold kroket. The customer has written a review."};for(let r=0;r<4;r++){let o=n[Math.floor(Math.random()*n.length)];yield*Sn(t,o,{r:4.5,speed:9,text:`Deliver order ${r+1} of 4`}),s+=40+Math.round(i.timer.t*.4),i.timer.t=Math.min(90,i.timer.t+34),i.fx.sound("coin")}t.pay=s}};var yp=new Proxy({},{get:()=>()=>{}}),Ui=[{id:"fists",name:"Bare hands"},{id:"brolly",name:"Umbrella"},{id:"knaller",name:"Bangers"},{id:"pijl",name:"Drainpipe rockets"}],Mp={coat:15906354,pants:2240572,skin:15252888,hair:9409174,hat:"hood",hatColor:15906354,brolly:15029037,braid:!0},Sc=class extends vn{constructor(t,e){super(t,e,"player"),this.look=Mp,this.hp=100,this.maxHp=100,this.state="foot",this.vehicle=null,this.lastVehicle=null,this.money=20,this.item=0,this.ammo={knaller:3,pijl:0},this.brolly=!1,this.held=0,this.arrest=0,this.out=null,this.entering=null,this.aiming=!1,this.aim={x:0,y:0,z:1},this.safe=0,this.breath=0}get free(){return!this.out&&this.state!=="crane"&&this.state!=="scene"}hurt(t,e,n=0,s=0){!this.free||this.safe>0||e.cutscene||(this.hp-=t,this.sinceHurt=0,e.fx.hurt(t),(n||s)&&(this.vx+=n*3,this.vz+=s*3),this.hp<=0&&e.knockOut())}},mr=class{constructor({fx:t=yp,save:e=null,seed:n}={}){this.city=gu(n),Au(this.city),this.world=new Po(this.city.colliders),this.fx=t,this.time=0,this.clock=e?.clock??17.2,this.vehicles=[],this.peds=[],this.shots=[],this.cash=[],this.targets=[],this.view={x:0,z:1},this.player=new Sc(fe.home.x+3,fe.home.z+1),this.player.y=.12,this.heat=new No,this.population=new Lo(this),this.population.fresh=!0,this.police=new Uo(this),this.trams=[new ws(this.city,-300,1),new ws(this.city,210,-1),new ws(this.city,20,1)],this.found=new Set(e?.found??[]),this.prompt=null,this.cutscene=null,this.timer=null,this.meter=null,this.objective=null,this.waypoint=null,this.markers=[],this.crane={x:ie.x,z:ie.z,hook:14,sx:0,sz:0,svx:0,svz:0,vx:0,vz:0,load:null},this.stats={crashes:0,jump:0,distance:0},this.guardsActive=!1,this.peace=!1,e&&Object.assign(this.player,{money:e.money,ammo:{...e.ammo}}),this.story=new ko(this,e?.chapter??0),this.ownCar(),this.warm=!0;for(let s=0;s<60;s++)Do(this,44);for(let s=0;s<60;s++)this.population.timer=0,this.population.fresh=!0,this.population.update(1);this.warm=!1}save(){let t=this.player;return{v:1,chapter:this.story.chapter,money:t.money,ammo:t.ammo,found:[...this.found],clock:this.clock}}ownCar(){let t=this.addVehicle("hatch",-92,80,Math.PI/2,15906354);return t.own=!0,t.keep=!0,t.asleep=!0,this.car=t,t}addVehicle(t,e,n,s,r){let o=new zo(t,e,n,s,r);return this.vehicles.push(o),o}makeDriver(t){return{look:new vn(0,0,t.spec.police?"officer":"ped").look}}step(t,e){this.time+=t,this.cutscene||(this.clock=(this.clock+t/55)%24),this.view={x:Math.sin(e.yaw),z:Math.cos(e.yaw)},this.prompt=null,this.story.update(t,e);let n=this.player;this.cutscene&&(e={...e,mx:0,my:0,attack:!1,aim:!1,enter:!1,use:!1,jump:!1,hand:!0,run:!1,brolly:!1,frozen:!0}),n.out?this.updateOut(t):n.state==="crane"?this.updateCrane(t,e):n.vehicle?this.drive(t,e):this.walk(t,e),n.safe=Math.max(0,n.safe-t),n.held=Math.max(0,n.held-t),n.sinceHurt=(n.sinceHurt??9)+t,n.sinceHurt>8&&n.hp<55&&!n.out&&(n.hp=Math.min(55,n.hp+4*t)),n.free&&n.held>0&&this.heat.level>0?(n.arrest+=t*(n.vehicle?.42:n.gait>5?.25:.62),n.arrest>=1&&this.arrested()):n.arrest=Math.max(0,n.arrest-t*.8);for(let r of this.trams)r.update(t,this);for(let r of this.vehicles)if(r.horn=Math.max(0,r.horn-t),!r.held&&(r.ai&&r.driver&&r.alive&&r!==n.vehicle&&r.ai.update(t,this),!(r.asleep&&!r.driver&&r.speed<.05&&!r.burn))){if(Mu(r,t,this.city),!r.driver&&r.speed<.04&&Math.abs(r.w)<.02&&r.grounded&&!r.sunk?r.asleep=!0:r.asleep=!1,r.sunk){r.splash&&this.splash(r);continue}Su(r,this.world,this.onHit),r.landed&&(r.landed>9&&this.damage(r,(r.landed-8)*2),this.fx.sound("land",r.x,r.z),r===n.vehicle&&this.fx.shake(.25),r.landed=0),r.hp<r.spec.hp*.18&&!r.wreck&&!r.spec.bike&&(r.burn+=t,r.burn>5&&this.blowUp(r))}let s=this.vehicles;for(let r=0;r<s.length;r++){let o=s[r];if(!(o.sunk||o.held)){for(let a=r+1;a<s.length;a++){let l=s[a];l.sunk||l.held||o.asleep&&l.asleep||xc(o,l,this.onHit)}for(let a of this.trams)for(let l of a.cars)!l.hidden&&Math.abs(l.x-o.x)<9&&Math.abs(l.z-o.z)<12&&xc(o,l,this.onHit)}}this.peopleVsVehicles(t);for(let r of this.peds)r.role==="ped"?bc(r,t,this):Ru(r,t,this);this.updateShots(t),this.updateCash(t),this.heat.update(t,this),this.police.update(t),this.cutscene||this.population.update(t),(this.pedTick=(this.pedTick??0)-t)<0&&(this.pedTick=.2,Do(this,this.heat.level>3?24:42)),s.some(r=>r.gone)&&(this.vehicles=s.filter(r=>!r.gone)),this.peds.some(r=>r.gone)&&(this.peds=this.peds.filter(r=>!r.gone)),this.collect()}walk(t,e){let n=this.player;if(n.entering){let f=n.entering;f.t+=t;let u=f.v;n.x=ve(n.x,u.x-u.cos*-f.side*(u.hx+.2),9,t),n.z=ve(n.z,u.z+u.sin*-f.side*(u.hx+.2),9,t),n.yaw=xi(n.yaw,u.yaw,10,t),u.gone||u.wreck?n.entering=null:f.t>(u.spec.bike?.25:.5)&&this.board(u);return}if(n.down>0){Di(n,0,0,t,this),n.airborne||(n.down-=t);return}let s=Math.min(1,Math.hypot(e.mx,e.my)),r=e.yaw+Math.atan2(-e.mx,e.my);n.aiming=e.aim&&!n.brolly;let o=n.swim?2.4:n.aiming?1.7:e.run?7:3.9;n.brolly&&(o*=.86),n.held>0&&(o*=.62),n.act>.12&&(o*=.45);let a=s>.05?Math.sin(r)*o*s:0,l=s>.05?Math.cos(r)*o*s:0;e.jump&&!n.airborne&&!n.swim&&(n.vy=6.6,n.y+=.36,n.airborne=!0),n.brolly&&n.airborne&&n.vy<-2.2&&(n.vy=-2.2);let c=n.vy;Di(n,a,l,t,this,n.airborne?2.5:n.swim?4:13),!n.airborne&&c<-13&&!n.swim&&(n.hurt((-c-12)*6,this),Nn(n,n.vx,n.vz,1,1,this)),n.climbed>0&&(n.climbed-=t),n.act=Math.max(0,n.act-t),n.aiming||n.act>0?n.yaw=xi(n.yaw,e.yaw,18,t):n.gait>.4&&(n.yaw=xi(n.yaw,Math.atan2(n.vx,n.vz),12,t)),n.aim=e.aimDir??{x:Math.sin(e.yaw),y:0,z:Math.cos(e.yaw)},n.swim&&(n.brolly=!1),e.brolly&&!n.swim&&(n.brolly=!n.brolly,this.fx.sound("brolly")),e.item!==void 0&&e.item!==null&&this.selectItem(e.item),e.attack&&n.act<=0&&!n.swim&&this.attack();for(let f of this.peds){if(f.down>0||Math.abs(f.x-n.x)>1||Math.abs(f.z-n.z)>1)continue;let u=wt(f.x,f.z,n.x,n.z);if(u<.64&&u>.01){let d=(.64-u)/u;f.x+=(f.x-n.x)*d,f.z+=(f.z-n.z)*d,f.role==="ped"&&(n.gait>6&&Math.random()<.06&&Nn(f,n.vx*.7,n.vz*.7,1.5,1.4,this),Dn(f,"bump",this,.25))}}let h=this.nearestVehicle();if(h&&!n.airborne&&(this.prompt??={key:"F",text:h.locked?"Locked":h.driver?`Borrow ${h.spec.name}, against advice`:h.own?"Your trusty Tuffer":`Take ${h.spec.name}`},e.enter&&!h.locked)){let f=(h.x-n.x)*h.cos-(h.z-n.z)*h.sin>0?-1:1;n.entering={v:h,t:0,side:(h.spec.bike,f)},n.brolly=!1,this.fx.sound("door",n.x,n.z),h.driver&&this.jack(h),h.throttle=0,h.brake=1,h.ai=null}}selectItem(t){let e=this.player,n=Ui.length;if(t==="next"||t==="prev"){let s=e.item;for(let r=0;r<n&&(s=(s+(t==="next"?1:n-1))%n,!this.has(s));r++);e.item=s}else this.has(t)&&(e.item=t)}has(t){let e=Ui[t]?.id;return!!e&&(!(e in this.player.ammo)||this.player.ammo[e]>0||this.story.endless)}nearestVehicle(){let t=this.player,e=null,n=2.4;for(let s of this.vehicles){if(!s.alive||s.held||s.speed>7||Math.abs(s.y-t.y)>1.6)continue;let r=_n(t.x,t.z,2.4,{...s,r:void 0});if(!r)continue;let o=2.4-r.depth+(s.spec.bike?.3:0);o<n&&(n=o,e=s)}return e}jack(t){let e=new vn(t.x-t.cos*(t.hx+1),t.z+t.sin*(t.hx+1),t.spec.police?"officer":"ped");e.look=t.driver.look,e.y=t.y,t.spec.police&&(e.car=null),this.peds.push(e),t.driver=null,Nn(e,-t.cos*2.5,t.sin*2.5,1.5,1.6,this),e.sayCool=0,Dn(e,t.spec.bike?"bike":"jack",this),this.heat.crime(t.spec.police?1.2:t.spec.bike?.15:.55,t.x,t.z,this,t.spec.police)}board(t){let e=this.player;e.entering=null,e.vehicle=t,e.lastVehicle=t,e.state="drive",t.driver=e,t.ai=null,t.asleep=!1,t.siren=!1,t.barricade=!1,t.parkedAt&&(t.parkedAt.taken=!0,this.population.parked.delete(t.parkedAt),t.parkedAt=null,!t.own&&!t.gift&&this.heat.crime(t.spec.bike?0:.3,t.x,t.z,this)),this.fx.sound(t.spec.bike?"bell":"start",t.x,t.z),this.fx.toast(t.spec.name,"car")}leave(t=null){let e=this.player,n=e.vehicle;if(!n)return;e.vehicle=null,e.state="foot",n.driver=null,n.throttle=0,n.steer=0,n.hand=!1;let s=[[1,0],[-1,0],[0,-1],[0,1]],r=null;for(let[o,a]of s){let l=n.x+n.cos*o*(n.hx+.55)+n.sin*a*(n.hz+.6),c=n.z-n.sin*o*(n.hx+.55)+n.cos*a*(n.hz+.6);if(!this.world.query(l,c,1,[]).some(f=>n.y<f.top&&_n(l,c,.35,f))){r={x:l,z:c};break}}r??={x:n.x,z:n.z},e.x=r.x,e.z=r.z,e.y=n.sunk?Math.max(n.y,Ee):n.y+.1,e.vx=n.vx*.5,e.vz=n.vz*.5,e.vy=0,e.yaw=n.yaw,e.swim=!1,t?Nn(e,t.x,t.z,4,1.1,this):n.speed>9&&(Nn(e,n.vx*.8,n.vz*.8,1.5,1.1,this),e.hurt(n.speed*.9,this)),this.fx.sound("door",e.x,e.z)}drive(t,e){let n=this.player,s=n.vehicle;if(e.frozen)s.throttle=0,s.brake=1,s.steer=0,s.hand=!1;else{let r=e.my;if(s.throttle=r>0?r:0,s.brake=0,r<0?s.vf>1?s.brake=-r:s.throttle=r:r>0&&s.vf<-1&&(s.throttle=0,s.brake=r),s.spec.bike&&e.run&&r>0&&s.vf<s.spec.top*1.15&&(s.vx+=s.sin*2.2*t,s.vz+=s.cos*2.2*t),s.steer=ve(s.steer,e.mx,9,t),s.hand=e.hand,e.horn&&s.horn<=0){s.horn=.35,this.fx.sound(s.spec.bike?"bell":"horn",s.x,s.z);for(let o of this.peds)wt(o.x,o.z,s.x,s.z)<10&&pr(o,s.x,s.z,1.5,this)}s.spec.police&&e.use&&(s.siren=!s.siren),e.attack&&n.act<=0&&this.has(2)&&Ui[n.item].id==="knaller"&&(n.act=.6,this.throwBanger()),e.item!==void 0&&e.item!==null&&this.selectItem(e.item)}if(n.act=Math.max(0,n.act-t),n.x=s.x,n.z=s.z,n.y=s.y,n.yaw=s.yaw,n.vx=s.vx,n.vz=s.vz,n.gait=0,n.phase+=Math.max(0,s.vf)*t*1.6,this.stats.distance+=s.speed*t,!s.grounded&&s.speed>8)this.air=(this.air??0)+t;else{if(this.air>.7){let r=Math.round(this.air*s.speed);this.fx.toast(`Airborne: ${r} metres`),n.money+=r,this.stats.jump=Math.max(this.stats.jump,r)}this.air=0}if(s.sunk>.8){this.leave(),n.swim=!1;return}if(s.wreck){this.leave();return}e.enter&&this.leave()}attack(){let t=this.player,e=Ui[t.item].id;if(e==="knaller"){if(!this.has(2)){t.item=0;return}t.act=.5,t.actKind="throw",this.throwBanger();return}if(e==="pijl"){if(!this.has(3)){t.item=0;return}t.act=.7,t.actKind="shoot",this.fireRocket();return}let n=e==="brolly";n&&(t.brolly=!1),t.act=n?.5:.36,t.actKind=n?"swing":"punch",this.fx.sound("whoosh",t.x,t.z);let s=n?2.2:1.55,r=Math.sin(t.yaw),o=Math.cos(t.yaw);for(let a of this.peds){if(a.down>0)continue;let l=a.x-t.x,c=a.z-t.z,h=Math.hypot(l,c);h>s||(l*r+c*o)/(h||1)<.35||(a.hp-=n?34:22,this.fx.sound("hit",a.x,a.z),this.fx.burst("stars",a.x,a.y+1.5,a.z,1),a.hp<=0||n||Math.random()<.35?Nn(a,l/h*4.5,c/h*4.5,2.4,a.hp<=0?9:2.2,this):(a.vx+=l/h*4,a.vz+=c/h*4,pr(a,t.x,t.z,7,this)),a.role==="guard"&&(a.alert=12),a.role==="ped"&&(Dn(a,"hit",this,.6),Math.random()<.4&&this.dropCash(a.x,a.z)),this.heat.crime(a.role==="officer"?1:a.role==="guard"?0:.3,a.x,a.z,this,a.role==="officer"),this.alarm(t.x,t.z,14))}for(let a of this.vehicles)if(a.alive&&!a.spec.bike&&_n(t.x+r,t.z+o,.5,{...a,r:void 0})){this.damage(a,n?5:2),this.fx.sound("dent",a.x,a.z),a.driver&&a.ai&&(a.ai.panic=5);break}}throwBanger(){let t=this.player;this.story.endless||t.ammo.knaller--;let e=t.vehicle,n=e?{x:this.view.x,y:.15,z:this.view.z}:t.aim;this.shots.push({kind:"knaller",x:t.x+n.x*(e?1.6:.6),y:t.y+1.5,z:t.z+n.z*(e?1.6:.6),vx:n.x*13+t.vx*.7,vy:4.4+n.y*13,vz:n.z*13+t.vz*.7,t:1.7,mine:!0}),this.fx.sound("fuse",t.x,t.z)}fireRocket(){let t=this.player;this.story.endless||t.ammo.pijl--;let e=t.aim;this.shots.push({kind:"pijl",x:t.x+e.x*1.1,y:t.y+1.45,z:t.z+e.z*1.1,vx:e.x*46,vy:e.y*46+1,vz:e.z*46,t:2.4,mine:!0}),t.vx-=e.x*2.5,t.vz-=e.z*2.5,this.fx.sound("rocket",t.x,t.z),this.heat.crime(.4,t.x,t.z,this)}shootPellet(t,e){let n=wt(t.x,t.z,e.x,e.z),s=.05,r=(e.x-t.x)/n+(Math.random()-.5)*s,o=(e.z-t.z)/n+(Math.random()-.5)*s;this.shots.push({kind:"pellet",x:t.x+r*.7,y:t.y+1.4,z:t.z+o*.7,vx:r*42,vy:0,vz:o*42,t:.9}),this.fx.sound("pop",t.x,t.z)}updateShots(t){let e=this.player;for(let n of this.shots){n.t-=t;let s=n.kind==="knaller"?1:3;for(let r=0;r<s&&!n.done;r++){let o=t/s;n.kind==="knaller"?n.vy-=16*o:n.kind==="pijl"&&(n.vy-=2*o),n.x+=n.vx*o,n.y+=n.vy*o,n.z+=n.vz*o;let a=this.city.isWater(n.x,n.z)?Ee:this.city.footHeight(n.x,n.z),l=this.world.query(n.x,n.z,.4,[]).some(h=>n.y<h.top&&h.kind!=="edge"&&_n(n.x,n.z,.12,h)),c=this.vehicles.find(h=>!h.sunk&&Math.abs(h.x-n.x)<5&&Math.abs(h.z-n.z)<5&&n.y<h.y+h.spec.h&&n.y>h.y&&_n(n.x,n.z,.1,{...h,r:void 0}));if(n.kind==="knaller")n.y<a+.06&&(n.y=a+.06,n.vy=Math.abs(n.vy)*.35,n.vx*=.7,n.vz*=.7,this.city.isWater(n.x,n.z)&&(n.done=!0,this.fx.burst("splash",n.x,Ee,n.z,.3))),l&&(n.x-=n.vx*o*2,n.z-=n.vz*o*2,n.vx*=-.35,n.vz*=-.35);else if(n.kind==="pellet")l||c&&c!==e.vehicle?n.done=!0:c&&c===e.vehicle?(this.damage(c,1.6),n.done=!0,this.fx.burst("spark",n.x,n.y,n.z,.3)):!e.vehicle&&wt(n.x,n.z,e.x,e.z)<.55&&Math.abs(n.y-e.y-1)<1&&(e.hurt(7,this,n.vx/42,n.vz/42),n.done=!0);else{let h=this.targets.find(u=>u.hp>0&&wt(u.x,u.z,n.x,n.z)<1.3&&n.y<u.h+1),f=this.peds.find(u=>u.down<=0&&wt(u.x,u.z,n.x,n.z)<.7&&n.y<u.y+1.9&&n.y>u.y);(l||c||h||f||n.y<a||n.t<=0)&&(n.done=!0,this.explode(n.x,Math.max(n.y,a),n.z,1,!0,!0))}}n.t<=0&&!n.done&&(n.done=!0,n.kind==="knaller"&&this.explode(n.x,n.y,n.z,.8,!0,!1))}this.shots=this.shots.filter(n=>!n.done)}explode(t,e,n,s,r,o){let a=6.5*s;this.fx.burst(o?"firework":"explosion",t,e,n,s),this.fx.sound("boom",t,n,s);let l=this.player;this.fx.shake(zt(1.2-wt(t,n,l.x,l.z)/40,0,.8)*s);for(let c of this.peds){let h=wt(c.x,c.z,t,n);if(h<a){c.hp-=40;let f=(1-h/a)*9+3;(c.down<=0||c.airborne)&&Nn(c,(c.x-t)/(h||1)*f,(c.z-n)/(h||1)*f,4,6,this),c.role==="officer"&&this.heat.crime(r?.8:0,t,n,this,r)}else h<40&&pr(c,t,n,9,this)}if(!l.vehicle&&l.free){let c=wt(l.x,l.z,t,n);c<a&&Math.abs(l.y-e)<5&&(l.hurt(38*(1-c/a)*s,this),Nn(l,(l.x-t)/(c||1)*6,(l.z-n)/(c||1)*6,4,1.2,this))}for(let c of this.vehicles){let h=Math.max(0,wt(c.x,c.z,t,n)-c.hx);if(h>a||c.sunk||c.held)continue;let f=1-h/a,u=wt(c.x,c.z,t,n)||1,d=f*9e3*s/c.mass;c.vx+=(c.x-t)/u*d,c.vz+=(c.z-n)/u*d,c.w+=(Math.random()-.5)*d*.5,c.vy+=d*.6,c.asleep=!1,d>2&&(c.y+=.15,c.grounded=!1),this.damage(c,62*f*s),c.spec.bike&&c.driver&&c.driver!==l&&this.unseat(c,c.vx,c.vz),c.ai&&(c.ai.panic=8)}for(let c of this.targets)c.hp>0&&wt(c.x,c.z,t,n)<a*.7&&this.breakTarget(c);r&&this.heat.crime(.7,t,n,this)}breakTarget(t){t.hp=0,t.fall=0,this.fx.sound("crash",t.x,t.z),this.fx.burst("spark",t.x,t.h*.8,t.z,2)}blowUp(t){if(t.wreck)return;t.wreck=!0,t.hp=0,t.siren=!1,t.jet=null,t.color=1710360,t.vy=5,t.y+=.2,t.grounded=!1,t.w+=(Math.random()-.5)*4;let e=t.driver,n=this.player;e===n?(this.leave({x:-t.cos*7,z:t.sin*7}),n.hurt(35,this)):e&&this.unseat(t,-t.cos*5,t.sin*5),t.driver=null,t.ai=null,this.explode(t.x,t.y+.5,t.z,1.15,!1,!1)}unseat(t,e,n){let s=new vn(t.x-t.cos*(t.spec.bike?0:t.hx+.8),t.z+t.sin*(t.spec.bike?0:t.hx+.8),t.spec.police?"officer":"ped");return s.look=t.driver.look,s.y=t.y+.4,t.driver=null,t.ai=null,this.peds.push(s),Nn(s,zt(e,-12,12),zt(n,-12,12),3.2,3.5,this),Dn(s,"hit",this,.7),s}damage(t,e){t.immortal||(t.hp=Math.max(0,t.hp-e))}alarm(t,e,n){for(let s of this.peds)wt(s.x,s.z,t,e)<n&&pr(s,t,e,6,this)}splash(t){if(t.splash=!1,this.fx.burst("splash",t.x,Ee,t.z,3),this.fx.sound("splash",t.x,t.z,2),t.driver&&t.driver!==this.player){let e=this.unseat(t,0,0);e.down=0,e.y=Ee,e.role="ped"}}onHit=(t,e,n,s,r)=>{let o=this.player,a=o.vehicle,l=t===a||e===a;if(n>2){let h=zt(n/14,.1,1);this.fx.sound(n>8?"crash":"dent",s.px,s.pz,h),n>4&&this.fx.burst("spark",s.px,t.y+.6,s.pz,zt(n/12,.3,1.5)),l&&n>4&&(this.fx.shake(zt(n/30,0,.6)),this.stats.crashes++,this.story.bump(n))}for(let[h,f]of[[t,e],[e,t]]){if(!h||h.fixed||!h.spec?.name)continue;let u=f?2*f.mass/(f.mass+h.mass):1,d=Math.max(0,n-5)*zt(u,.2,1.7)*(h===a?.7:1.2);if(d>0&&(this.damage(h,d),n>7&&!h.spec.bike&&h.dents.length<14)){let p=s.px-h.x,x=s.pz-h.z;h.dents.push({x:-(p*h.cos-x*h.sin),z:p*h.sin+x*h.cos,p:zt(n/26,.1,.55)}),h.dented=!0}if(h.spec.bike&&h.driver&&n*u>5.5){let p=f??h;h===a?(this.leave({x:h.vx*.6+(f?p.vx*.5:0),z:h.vz*.6+(f?p.vz*.5:0)}),o.hurt(n*1.1,this)):(this.unseat(h,h.vx+(f?p.vx*.4:0),h.vz+(f?p.vz*.4:0)),f===a&&this.heat.crime(.45,h.x,h.z,this))}else h===a&&n>13&&o.hurt((n-13)*1.5,this);h.ai&&f===a&&n>3&&(h.ai.panic=4)}let c=t===a?e:t;l&&c?.driver&&c.spec?.name&&n>4&&this.heat.crime(c.spec.police?.35:.1+n*.008,s.px,s.pz,this,c.spec.police&&n>7)};peopleVsVehicles(){let t=this.player,e=t.vehicle||t.out||t.state==="crane"||t.entering?this.peds:[...this.peds,t],n=[...this.vehicles];for(let s of this.trams)for(let r of s.cars)r.hidden||n.push(r);for(let s of n){if(s.sunk||s.held)continue;let r=s.hz+.6;for(let o of e){if(Math.abs(o.x-s.x)>r||Math.abs(o.z-s.z)>r||Math.abs(o.y-s.y)>1.5||o.swim||o===t&&t.y>s.y+(s.spec.h??3)-.3)continue;let a=_n(o.x,o.z,o.r,{x:s.x,z:s.z,hx:s.hx,hz:s.hz,sin:s.sin,cos:s.cos});if(!a)continue;o.x+=a.nx*a.depth,o.z+=a.nz*a.depth;let l=s.vx*a.nx+s.vz*a.nz;if(l<3.2||o.down>0)continue;let c=s.spec.bike?.5:1;o.hp-=l*4*c,Nn(o,s.vx*.75+a.nx*3,s.vz*.75+a.nz*3,2+l*.22,o===t?1.3:3+l*.3,this),this.fx.burst("stars",o.x,o.y+1.4,o.z,1),o===t?(t.hp+=l*4*c,t.hurt(l*2.4*c,this)):(Dn(o,"hit",this,.4),s===t.vehicle&&(this.heat.crime(o.role==="officer"?1:s.spec.bike?.12:.5,o.x,o.z,this,o.role==="officer"),this.alarm(o.x,o.z,20),o.role==="ped"&&Math.random()<.3&&this.dropCash(o.x,o.z)))}}if(t.vehicle&&t.vehicle.speed>6)for(let s of this.targets)s.hp>0&&_n(s.x,s.z,.6,{...t.vehicle,r:void 0})&&(this.breakTarget(s),this.damage(t.vehicle,12))}dropCash(t,e){this.cash.push({x:t+Math.random()-.5,z:e+Math.random()-.5,n:5+Math.floor(Math.random()*30),t:40})}updateCash(t){let e=this.player;for(let n of this.cash)n.t-=t,!e.vehicle&&e.free&&wt(n.x,n.z,e.x,e.z)<1.1&&(n.t=0,e.money+=n.n,this.fx.sound("coin"),this.fx.toast(`+ \u20AC${n.n}`));this.cash=this.cash.filter(n=>n.t>0)}collect(){let t=this.player;if(t.free)for(let e of this.city.umbrellas){if(this.found.has(e.id)||wt(e.x,e.z,t.x,t.z)>(t.vehicle?2.4:1.4)||t.y<-1)continue;this.found.add(e.id),t.money+=50,this.fx.sound("collect");let n=this.found.size,s=n===this.city.umbrellas.length;this.fx.toast(s?"All umbrellas found. Fireworks are now on the house.":`Lost umbrella ${n} of ${this.city.umbrellas.length} \xB7 \u20AC50`),this.fx.save()}}knockOut(){this.goOut("ko")}arrested(){this.goOut("arrest")}goOut(t){let e=this.player;e.out||(e.vehicle&&t==="ko"&&this.leave(),e.vehicle&&this.leave(),e.out={kind:t,t:0},e.hp=Math.max(0,e.hp),t==="ko"&&Nn(e,e.vx,e.vz,1,99,this),this.fx.out(t),this.story.abort(t==="ko"?"Sjaan needs a lie-down.":"Sjaan is filling in forms."))}updateOut(t){let e=this.player;if(e.out.t+=t,Di(e,0,0,t,this),e.out.t<3.6)return;let n=e.out.kind==="ko",s=n?fe.hospital:fe.police,r=Math.floor(e.money*(n?.1:.15));e.money-=r,n||(e.ammo={knaller:0,pijl:0}),e.out=null,e.down=0,e.hp=100,e.state="foot",e.arrest=0,e.held=0,e.safe=3,e.swim=!1,e.airborne=!1,e.item=0,e.brolly=!1,this.heat.clear(),this.police.heli=null,this.teleport(s.x,s.z,s.yaw),this.fx.toast(n?`Sint-Druppel patched you up. Own risk: \u20AC${r}`:`Released with a stern leaflet. Fine: \u20AC${r}`)}teleport(t,e,n=0){let s=this.player;s.vehicle&&this.leave(),Object.assign(s,{x:t,z:e,y:.12,vx:0,vz:0,vy:0,yaw:n,swim:!1,down:0});for(let r of this.vehicles)r.keep||(r.gone=!0);this.vehicles=this.vehicles.filter(r=>!r.gone),this.population.parked.clear(),this.peds=this.peds.filter(r=>r.keep),this.warm=!0,this.population.fresh=!0;for(let r=0;r<40;r++)Do(this,36);for(let r=0;r<40;r++)this.population.timer=0,this.population.fresh=!0,this.population.update(1);this.warm=!1,this.fx.moved()}enterCrane(){let t=this.player;t.vehicle&&this.leave(),t.state="crane",t.brolly=!1,Object.assign(this.crane,{x:ie.x,z:ie.z-8,hook:14,sx:0,sz:0,svx:0,svz:0,vx:0,vz:0,load:null})}leaveCrane(){let t=this.player;t.state="foot",Object.assign(t,{x:fe.crane.x,z:fe.crane.z,y:0,vx:0,vz:0,vy:0})}updateCrane(t,e){let n=this.crane,s=this.player,r=zt(e.mx*5-n.vx*1.1,-5,5),o=zt(-e.my*6-n.vz*.9,-6,6),a=n.vx,l=n.vz;n.vx+=r*t,n.vz+=o*t,n.x+=n.vx*t,n.z+=n.vz*t,Math.abs(n.x-ie.x)>6.5&&(n.x=ie.x+Math.sign(n.x-ie.x)*6.5,n.vx=0),n.z<ie.z+ie.reach&&(n.z=ie.z+ie.reach,n.vz=0),n.z>ie.back&&(n.z=ie.back,n.vz=0),n.moving=Math.hypot(n.vx,n.vz);let c=(e.hand?1:0)-(e.run?1:0),h=n.load?n.load.spec.h+.1:.9,f=this.city.isWater(n.x+n.sx,n.z+n.sz);n.hook=zt(n.hook+c*5*t,f?Ee+(n.load?n.load.spec.h-1:1):h,24);let u=30-n.hook;for(let[m,g,v,y]of[["sx","svx",a,n.vx],["sz","svz",l,n.vz]]){let M=(y-v)/Math.max(t,1e-4);n[g]+=(-(9.8/u)*n[m]-M*.8-n[g]*.35)*t,n[m]+=n[g]*t}let d=n.x+n.sx,p=n.z+n.sz,x=n.load;if(x)x.x=d,x.z=p,x.y=n.hook-x.spec.h,x.vx=n.vx+n.svx,x.vz=n.vz+n.svz,x.vy=0,x.yaw=ve(x.yaw,Math.PI/2,.6,t),x.sin=Math.sin(x.yaw),x.cos=Math.cos(x.yaw),this.prompt={key:"E",text:this.city.isWater(d,p)?"Let go. You know you want to.":"Release"},e.use&&(x.held=!1,x.asleep=!1,x.grounded=!1,n.load=null,this.fx.sound("clunk"));else{let m=this.vehicles.find(g=>g.alive&&!g.spec.bike&&wt(g.x,g.z,d,p)<2&&Math.abs(g.y+g.spec.h-n.hook)<1.1);m&&(this.prompt={key:"E",text:`Grab ${m.spec.name}`},e.use&&(n.load=m,m.held=!0,m.asleep=!1,this.fx.sound("clunk")))}s.x=ie.x,s.z=ie.z,s.y=27,s.vx=0,s.vz=0,s.gait=0}};var ff=0,rh=1,df=2;var us=1,pf=2,Qs=3,Xi=0,nn=1,sn=2,Ri=0,tr=1,qi=2,oh=3,ah=4,$a=5;var fs=100,mf=101,gf=102,xf=103,_f=104,vf=200,Ja=201,yf=202,Mf=203,lh=204,jr=205,bf=206,Sf=207,wf=208,Ef=209,Tf=210,Af=211,Rf=212,Cf=213,If=214,xa=0,_a=1,va=2,Hs=3,ya=4,Ma=5,ba=6,Sa=7,ch=0,Pf=1,zf=2,di=0,Qr=1,to=2,eo=3,ds=4,no=5,io=6,so=7;var hh=300,Ci=301,Yi=302,ro=303,oo=304,wa=1e3,ri=1001,Ea=1002,Le=1003,ja=1004;var uh=1005;var yn=1006,Lf=1007;var ps=1008;var wn=1009,fh=1010,dh=1011,er=1012,Qa=1013,jn=1014,Pn=1015,Ve=1016,tl=1017,el=1018,ms=1020,ph=35902,mh=35899,gh=1021,xh=1022,Qn=1023,ai=1026,pi=1027,nl=1028,il=1029,Zi=1030,sl=1031;var rl=1033,ao=33776,lo=33777,co=33778,ho=33779,ol=35840,al=35841,ll=35842,cl=35843,hl=36196,ul=37492,fl=37496,dl=37488,pl=37489,uo=37490,ml=37491,gl=37808,xl=37809,_l=37810,vl=37811,yl=37812,Ml=37813,bl=37814,Sl=37815,wl=37816,El=37817,Tl=37818,Al=37819,Rl=37820,Cl=37821,Il=36492,Pl=36494,zl=36495,Ll=36283,Dl=36284,fo=36285,Nl=36286;var Sr=2300,Ta=2301,ma=2302,Kc=2303,$c=2400,Jc=2401,jc=2402;var Df=3200;var Ul=0,Nf=1,Ii="",hn="srgb",wr="srgb-linear",Er="linear",me="srgb";var ga=7680;var Uf=519,Ff=512,kf=513,Of=514,_h=515,Bf=516,Hf=517,vh=518,yh=519,Gf=35044;var Mh="300 es",kn=2e3,Gs=2001;function bp(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var Sp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Sp.Float16Array=Float16Array);function wp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Tr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Vf(){let i=Tr("canvas");return i.style.display="block",i}var Pu={},Vs=null;function bh(...i){let t="THREE."+i.shift();Vs?Vs("log",t,...i):console.log(t,...i)}function Wf(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Wt(...i){i=Wf(i);let t="THREE."+i.shift();if(Vs)Vs("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Yt(...i){i=Wf(i);let t="THREE."+i.shift();if(Vs)Vs("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function oi(...i){let t=i.join(" ");t in Pu||(Pu[t]=!0,Wt(...i))}function Xf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var qf={[xa]:xa,[va]:ba,[ya]:ya,[Hs]:Ma,[_a]:_a,[ba]:va,[Sa]:Sa,[Ma]:Hs},li=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var wc=Math.PI/180,Ar=180/Math.PI;function po(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ln[i&255]+ln[i>>8&255]+ln[i>>16&255]+ln[i>>24&255]+"-"+ln[t&255]+ln[t>>8&255]+"-"+ln[t>>16&15|64]+ln[t>>24&255]+"-"+ln[e&63|128]+ln[e>>8&255]+"-"+ln[e>>16&255]+ln[e>>24&255]+ln[n&255]+ln[n>>8&255]+ln[n>>16&255]+ln[n>>24&255]).toLowerCase()}function he(i,t,e){return Math.max(t,Math.min(e,i))}function Ep(i,t){return(i%t+t)%t}function Ec(i,t,e){return(1-e)*i+e*t}function Fl(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Sh(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Tp(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Sh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Ap(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Sh(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Ft=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(he(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},On=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],f=n[s+3],u=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(f!==x||l!==u||c!==d||h!==p){let m=l*u+c*d+h*p+f*x;m<0&&(u=-u,d=-d,p=-p,x=-x,m=-m);let g=1-a;if(m<.9995){let v=Math.acos(m),y=Math.sin(v);g=Math.sin(g*v)/y,a=Math.sin(a*v)/y,l=l*g+u*a,c=c*g+d*a,h=h*g+p*a,f=f*g+x*a}else{l=l*g+u*a,c=c*g+d*a,h=h*g+p*a,f=f*g+x*a;let v=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=v,c*=v,h*=v,f*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],f=r[o],u=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+h*f+l*d-c*u,t[e+1]=l*p+h*u+c*f-a*d,t[e+2]=c*p+h*d+a*u-l*f,t[e+3]=h*p-a*f-l*u-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),f=a(r/2),u=l(n/2),d=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=u*h*f+c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f-u*d*p;break;case"YXZ":this._x=u*h*f+c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f+u*d*p;break;case"ZXY":this._x=u*h*f-c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f-u*d*p;break;case"ZYX":this._x=u*h*f-c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f+u*d*p;break;case"YZX":this._x=u*h*f+c*d*p,this._y=c*d*f+u*h*p,this._z=c*h*p-u*d*f,this._w=c*h*f-u*d*p;break;case"XZY":this._x=u*h*f-c*d*p,this._y=c*d*f-u*h*p,this._z=c*h*p+u*d*f,this._w=c*h*f+u*d*p;break;default:Wt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],f=e[10],u=n+a+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>f){let d=2*Math.sqrt(1+n-a-f);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>f){let d=2*Math.sqrt(1+a-n-f);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+f-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(he(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},k=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(zu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(zu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),f=2*(r*n-o*e);return this.x=e+l*c+o*f-a*h,this.y=n+l*h+a*c-r*f,this.z=s+l*f+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Tc.copy(this).projectOnVector(t),this.sub(Tc)}reflect(t){return this.sub(Tc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(he(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Tc=new k,zu=new On,Jt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],d=n[5],p=n[8],x=s[0],m=s[3],g=s[6],v=s[1],y=s[4],M=s[7],E=s[2],b=s[5],_=s[8];return r[0]=o*x+a*v+l*E,r[3]=o*m+a*y+l*b,r[6]=o*g+a*M+l*_,r[1]=c*x+h*v+f*E,r[4]=c*m+h*y+f*b,r[7]=c*g+h*M+f*_,r[2]=u*x+d*v+p*E,r[5]=u*m+d*y+p*b,r[8]=u*g+d*M+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],f=h*o-a*c,u=a*l-h*r,d=c*r-o*l,p=e*f+n*u+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=f*x,t[1]=(s*c-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=u*x,t[4]=(h*e-s*l)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(n*l-c*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return oi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ac.makeScale(t,e)),this}rotate(t){return oi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ac.makeRotation(-t)),this}translate(t,e){return oi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ac.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ac=new Jt,Lu=new Jt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Du=new Jt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Rp(){let i={enabled:!0,workingColorSpace:wr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===me&&(s.r=wi(s.r),s.g=wi(s.g),s.b=wi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===me&&(s.r=Bs(s.r),s.g=Bs(s.g),s.b=Bs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ii?Er:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[wr]:{primaries:t,whitePoint:n,transfer:Er,toXYZ:Lu,fromXYZ:Du,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:hn},outputColorSpaceConfig:{drawingBufferColorSpace:hn}},[hn]:{primaries:t,whitePoint:n,transfer:me,toXYZ:Lu,fromXYZ:Du,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:hn}}}),i}var le=Rp();function wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Bs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ts,Aa=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ts===void 0&&(Ts=Tr("canvas")),Ts.width=t.width,Ts.height=t.height;let s=Ts.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Ts}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Tr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=wi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(wi(e[n]/255)*255):e[n]=wi(e[n]);return{data:e,width:t.width,height:t.height}}else return Wt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Cp=0,Ws=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=po(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Rc(s[o].image)):r.push(Rc(s[o]))}else r=Rc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Rc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Aa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Wt("Texture: Unable to serialize Texture."),{})}var Ip=0,Cc=new k,Mn=class i extends li{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ri,s=ri,r=yn,o=ps,a=Qn,l=wn,c=i.DEFAULT_ANISOTROPY,h=Ii){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ip++}),this.uuid=po(),this.name="",this.source=new Ws(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ft(0,0),this.repeat=new Ft(1,1),this.center=new Ft(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Jt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Cc).x}get height(){return this.source.getSize(Cc).y}get depth(){return this.source.getSize(Cc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Wt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Wt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==hh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case wa:t.x=t.x-Math.floor(t.x);break;case ri:t.x=t.x<0?0:1;break;case Ea:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case wa:t.y=t.y-Math.floor(t.y);break;case ri:t.y=t.y<0?0:1;break;case Ea:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Mn.DEFAULT_IMAGE=null;Mn.DEFAULT_MAPPING=hh;Mn.DEFAULT_ANISOTROPY=1;var Te=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=he(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],f=l[8],u=l[1],d=l[5],p=l[9],x=l[2],m=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-x)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+x)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(c+1)/2,M=(d+1)/2,E=(g+1)/2,b=(h+u)/4,_=(f+x)/4,S=(p+m)/4;return y>M&&y>E?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=b/n,r=_/n):M>E?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=S/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=_/r,s=S/r),this.set(n,s,r,e),this}let v=Math.sqrt((m-p)*(m-p)+(f-x)*(f-x)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(m-p)/v,this.y=(f-x)/v,this.z=(u-h)/v,this.w=Math.acos((c+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=he(this.x,t.x,e.x),this.y=he(this.y,t.y,e.y),this.z=he(this.z,t.z,e.z),this.w=he(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=he(this.x,t,e),this.y=he(this.y,t,e),this.z=he(this.z,t,e),this.w=he(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(he(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ra=class extends li{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:yn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Te(0,0,t,e),this.scissorTest=!1,this.viewport=new Te(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Mn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:yn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=t,l.height=e,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ws(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fe=class extends Ra{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Rr=class extends Mn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ca=class extends Mn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Le,this.minFilter=Le,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ee=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,l,c,h,f,u,d,p,x,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,f,u,d,p,x,m)}set(t,e,n,s,r,o,a,l,c,h,f,u,d,p,x,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=f,g[14]=u,g[3]=d,g[7]=p,g[11]=x,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/As.setFromMatrixColumn(t,0).length(),r=1/As.setFromMatrixColumn(t,1).length(),o=1/As.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=o*h,d=o*f,p=a*h,x=a*f;e[0]=l*h,e[4]=-l*f,e[8]=c,e[1]=d+p*c,e[5]=u-x*c,e[9]=-a*l,e[2]=x-u*c,e[6]=p+d*c,e[10]=o*l}else if(t.order==="YXZ"){let u=l*h,d=l*f,p=c*h,x=c*f;e[0]=u+x*a,e[4]=p*a-d,e[8]=o*c,e[1]=o*f,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=x+u*a,e[10]=o*l}else if(t.order==="ZXY"){let u=l*h,d=l*f,p=c*h,x=c*f;e[0]=u-x*a,e[4]=-o*f,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=x-u*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let u=o*h,d=o*f,p=a*h,x=a*f;e[0]=l*h,e[4]=p*c-d,e[8]=u*c+x,e[1]=l*f,e[5]=x*c+u,e[9]=d*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let u=o*l,d=o*c,p=a*l,x=a*c;e[0]=l*h,e[4]=x-u*f,e[8]=p*f+d,e[1]=f,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=d*f+p,e[10]=u-x*f}else if(t.order==="XZY"){let u=o*l,d=o*c,p=a*l,x=a*c;e[0]=l*h,e[4]=-f,e[8]=c*h,e[1]=u*f+x,e[5]=o*h,e[9]=d*f-p,e[2]=p*f-d,e[6]=a*h,e[10]=x*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Pp,t,zp)}lookAt(t,e,n){let s=this.elements;return An.subVectors(t,e),An.lengthSq()===0&&(An.z=1),An.normalize(),Fi.crossVectors(n,An),Fi.lengthSq()===0&&(Math.abs(n.z)===1?An.x+=1e-4:An.z+=1e-4,An.normalize(),Fi.crossVectors(n,An)),Fi.normalize(),Oo.crossVectors(An,Fi),s[0]=Fi.x,s[4]=Oo.x,s[8]=An.x,s[1]=Fi.y,s[5]=Oo.y,s[9]=An.y,s[2]=Fi.z,s[6]=Oo.z,s[10]=An.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],d=n[13],p=n[2],x=n[6],m=n[10],g=n[14],v=n[3],y=n[7],M=n[11],E=n[15],b=s[0],_=s[4],S=s[8],P=s[12],A=s[1],F=s[5],D=s[9],U=s[13],B=s[2],H=s[6],j=s[10],X=s[14],st=s[3],K=s[7],tt=s[11],ht=s[15];return r[0]=o*b+a*A+l*B+c*st,r[4]=o*_+a*F+l*H+c*K,r[8]=o*S+a*D+l*j+c*tt,r[12]=o*P+a*U+l*X+c*ht,r[1]=h*b+f*A+u*B+d*st,r[5]=h*_+f*F+u*H+d*K,r[9]=h*S+f*D+u*j+d*tt,r[13]=h*P+f*U+u*X+d*ht,r[2]=p*b+x*A+m*B+g*st,r[6]=p*_+x*F+m*H+g*K,r[10]=p*S+x*D+m*j+g*tt,r[14]=p*P+x*U+m*X+g*ht,r[3]=v*b+y*A+M*B+E*st,r[7]=v*_+y*F+M*H+E*K,r[11]=v*S+y*D+M*j+E*tt,r[15]=v*P+y*U+M*X+E*ht,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],f=t[6],u=t[10],d=t[14],p=t[3],x=t[7],m=t[11],g=t[15],v=l*d-c*u,y=a*d-c*f,M=a*u-l*f,E=o*d-c*h,b=o*u-l*h,_=o*f-a*h;return e*(x*v-m*y+g*M)-n*(p*v-m*E+g*b)+s*(p*y-x*E+g*_)-r*(p*M-x*b+m*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],f=t[9],u=t[10],d=t[11],p=t[12],x=t[13],m=t[14],g=t[15],v=e*a-n*o,y=e*l-s*o,M=e*c-r*o,E=n*l-s*a,b=n*c-r*a,_=s*c-r*l,S=h*x-f*p,P=h*m-u*p,A=h*g-d*p,F=f*m-u*x,D=f*g-d*x,U=u*g-d*m,B=v*U-y*D+M*F+E*A-b*P+_*S;if(B===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/B;return t[0]=(a*U-l*D+c*F)*H,t[1]=(s*D-n*U-r*F)*H,t[2]=(x*_-m*b+g*E)*H,t[3]=(u*b-f*_-d*E)*H,t[4]=(l*A-o*U-c*P)*H,t[5]=(e*U-s*A+r*P)*H,t[6]=(m*M-p*_-g*y)*H,t[7]=(h*_-u*M+d*y)*H,t[8]=(o*D-a*A+c*S)*H,t[9]=(n*A-e*D-r*S)*H,t[10]=(p*b-x*M+g*v)*H,t[11]=(f*M-h*b-d*v)*H,t[12]=(a*P-o*F-l*S)*H,t[13]=(e*F-n*P+s*S)*H,t[14]=(x*y-p*E-m*v)*H,t[15]=(h*E-f*y+u*v)*H,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,f=a+a,u=r*c,d=r*h,p=r*f,x=o*h,m=o*f,g=a*f,v=l*c,y=l*h,M=l*f,E=n.x,b=n.y,_=n.z;return s[0]=(1-(x+g))*E,s[1]=(d+M)*E,s[2]=(p-y)*E,s[3]=0,s[4]=(d-M)*b,s[5]=(1-(u+g))*b,s[6]=(m+v)*b,s[7]=0,s[8]=(p+y)*_,s[9]=(m-v)*_,s[10]=(1-(u+x))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=As.set(s[0],s[1],s[2]).length(),a=As.set(s[4],s[5],s[6]).length(),l=As.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Yn.copy(this);let c=1/o,h=1/a,f=1/l;return Yn.elements[0]*=c,Yn.elements[1]*=c,Yn.elements[2]*=c,Yn.elements[4]*=h,Yn.elements[5]*=h,Yn.elements[6]*=h,Yn.elements[8]*=f,Yn.elements[9]*=f,Yn.elements[10]*=f,e.setFromRotationMatrix(Yn),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=kn,l=!1){let c=this.elements,h=2*r/(e-t),f=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),p,x;if(l)p=r/(o-r),x=o*r/(o-r);else if(a===kn)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Gs)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=kn,l=!1){let c=this.elements,h=2/(e-t),f=2/(n-s),u=-(e+t)/(e-t),d=-(n+s)/(n-s),p,x;if(l)p=1/(o-r),x=o/(o-r);else if(a===kn)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===Gs)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},As=new k,Yn=new ee,Pp=new k(0,0,0),zp=new k(1,1,1),Fi=new k,Oo=new k,An=new k,Nu=new ee,Uu=new On,Cn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],f=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(he(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-he(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(he(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-he(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(he(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-he(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Wt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Nu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Nu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Uu.setFromEuler(this),this.setFromQuaternion(Uu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Cn.DEFAULT_ORDER="XYZ";var Cr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Lp=0,Fu=new k,Rs=new On,vi=new ee,Bo=new k,gr=new k,Dp=new k,Np=new On,ku=new k(1,0,0),Ou=new k(0,1,0),Bu=new k(0,0,1),Hu={type:"added"},Up={type:"removed"},Cs={type:"childadded",child:null},Ic={type:"childremoved",child:null},Pc=!0,zc=!0,Ge=class i extends li{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Lp++}),this.uuid=po(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new k,e=new Cn,n=new On,s=new k(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ee},normalMatrix:{value:new Jt}}),this.matrix=new ee,this.matrixWorld=new ee,this.matrixAutoUpdate=Pc,this.matrixWorldAutoUpdate=zc,this.matrixWorldNeedsUpdate=!1,this.layers=new Cr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Rs.setFromAxisAngle(t,e),this.quaternion.multiply(Rs),this}rotateOnWorldAxis(t,e){return Rs.setFromAxisAngle(t,e),this.quaternion.premultiply(Rs),this}rotateX(t){return this.rotateOnAxis(ku,t)}rotateY(t){return this.rotateOnAxis(Ou,t)}rotateZ(t){return this.rotateOnAxis(Bu,t)}translateOnAxis(t,e){return Fu.copy(t).applyQuaternion(this.quaternion),this.position.add(Fu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ku,t)}translateY(t){return this.translateOnAxis(Ou,t)}translateZ(t){return this.translateOnAxis(Bu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(vi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Bo.copy(t):Bo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),gr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?vi.lookAt(gr,Bo,this.up):vi.lookAt(Bo,gr,this.up),this.quaternion.setFromRotationMatrix(vi),s&&(vi.extractRotation(s.matrixWorld),Rs.setFromRotationMatrix(vi),this.quaternion.premultiply(Rs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Yt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Hu),Cs.child=t,this.dispatchEvent(Cs),Cs.child=null):Yt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Up),Ic.child=t,this.dispatchEvent(Ic),Ic.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),vi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),vi.multiply(t.parent.matrixWorld)),t.applyMatrix4(vi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Hu),Cs.child=t,this.dispatchEvent(Cs),Cs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gr,t,Dp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gr,Np,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),f=o(t.shapes),u=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return oi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Pc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){oi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Pc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return oi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),zc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){oi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),zc=t}};Ge.DEFAULT_UP=new k(0,1,0);var je=class extends Ge{constructor(){super(),this.isGroup=!0,this.type="Group"}},Fp={type:"move"},Xs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new je,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new je,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new je,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let x of t.hand.values()){let m=e.getJointPose(x,n),g=this._getHandJoint(c,x);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,p=.005;c.inputState.pinching&&u>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Fp)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new je;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Yf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zn={h:0,s:0,l:0},ss={h:0,s:0,l:0};function Lc(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ct=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=hn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,le.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=le.workingColorSpace){return this.r=t,this.g=e,this.b=n,le.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=le.workingColorSpace){if(t=Ep(t,1),e=he(e,0,1),n=he(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Lc(o,r,t+1/3),this.g=Lc(o,r,t),this.b=Lc(o,r,t-1/3)}return le.colorSpaceToWorking(this,s),this}setStyle(t,e=hn){function n(r){r!==void 0&&parseFloat(r)<1&&Wt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Wt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Wt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=hn){let n=Yf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Wt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=wi(t.r),this.g=wi(t.g),this.b=wi(t.b),this}copyLinearToSRGB(t){return this.r=Bs(t.r),this.g=Bs(t.g),this.b=Bs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=hn){return le.workingToColorSpace(cn.copy(this),t),Math.round(he(cn.r*255,0,255))*65536+Math.round(he(cn.g*255,0,255))*256+Math.round(he(cn.b*255,0,255))}getHexString(t=hn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=le.workingColorSpace){le.workingToColorSpace(cn.copy(this),e);let n=cn.r,s=cn.g,r=cn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let f=o-a;switch(c=h<=.5?f/(o+a):f/(2-o-a),o){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=le.workingColorSpace){return le.workingToColorSpace(cn.copy(this),e),t.r=cn.r,t.g=cn.g,t.b=cn.b,t}getStyle(t=hn){le.workingToColorSpace(cn.copy(this),t);let e=cn.r,n=cn.g,s=cn.b;return t!==hn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Zn),this.setHSL(Zn.h+t,Zn.s+e,Zn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Zn),t.getHSL(ss),Zn.s===0&&(Zn.h=ss.h),ss.s===0&&(ss.h=Zn.h);let n=Ec(Zn.h,ss.h,e),s=Ec(Zn.s,ss.s,e),r=Ec(Zn.l,ss.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},cn=new Ct;Ct.NAMES=Yf;var Ir=class i{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ct(t),this.density=e}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var qs=class extends Ge{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Cn,this.environmentIntensity=1,this.environmentRotation=new Cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Kn=new k,yi=new k,Dc=new k,Mi=new k,Is=new k,Ps=new k,Gu=new k,Nc=new k,Uc=new k,Fc=new k,kc=new Te,Oc=new Te,Bc=new Te,Pr=class i{constructor(t=new k,e=new k,n=new k){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Kn.subVectors(t,e),s.cross(Kn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Kn.subVectors(s,e),yi.subVectors(n,e),Dc.subVectors(t,e);let o=Kn.dot(Kn),a=Kn.dot(yi),l=Kn.dot(Dc),c=yi.dot(yi),h=yi.dot(Dc),f=o*c-a*a;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(c*l-a*h)*u,p=(o*h-a*l)*u;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Mi)===null?!1:Mi.x>=0&&Mi.y>=0&&Mi.x+Mi.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Mi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Mi.x),l.addScaledVector(o,Mi.y),l.addScaledVector(a,Mi.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return kc.setScalar(0),Oc.setScalar(0),Bc.setScalar(0),kc.fromBufferAttribute(t,e),Oc.fromBufferAttribute(t,n),Bc.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(kc,r.x),o.addScaledVector(Oc,r.y),o.addScaledVector(Bc,r.z),o}static isFrontFacing(t,e,n,s){return Kn.subVectors(n,e),yi.subVectors(t,e),Kn.cross(yi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Kn.subVectors(this.c,this.b),yi.subVectors(this.a,this.b),Kn.cross(yi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Is.subVectors(s,n),Ps.subVectors(r,n),Nc.subVectors(t,n);let l=Is.dot(Nc),c=Ps.dot(Nc);if(l<=0&&c<=0)return e.copy(n);Uc.subVectors(t,s);let h=Is.dot(Uc),f=Ps.dot(Uc);if(h>=0&&f<=h)return e.copy(s);let u=l*f-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(n).addScaledVector(Is,o);Fc.subVectors(t,r);let d=Is.dot(Fc),p=Ps.dot(Fc);if(p>=0&&d<=p)return e.copy(r);let x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return a=c/(c-p),e.copy(n).addScaledVector(Ps,a);let m=h*p-d*f;if(m<=0&&f-h>=0&&d-p>=0)return Gu.subVectors(r,s),a=(f-h)/(f-h+(d-p)),e.copy(s).addScaledVector(Gu,a);let g=1/(m+x+u);return o=x*g,a=u*g,e.copy(n).addScaledVector(Is,o).addScaledVector(Ps,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ci=class{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint($n.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint($n.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=$n.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,$n):$n.fromBufferAttribute(r,o),$n.applyMatrix4(t.matrixWorld),this.expandByPoint($n);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ho.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ho.copy(n.boundingBox)),Ho.applyMatrix4(t.matrixWorld),this.union(Ho)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,$n),$n.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(xr),Go.subVectors(this.max,xr),zs.subVectors(t.a,xr),Ls.subVectors(t.b,xr),Ds.subVectors(t.c,xr),!Hc(kp,zs,Ls,Ds,Go)))return!1;ki.subVectors(Ls,zs),Oi.subVectors(Ds,Ls),rs.subVectors(zs,Ds);let e=[0,-ki.z,ki.y,0,-Oi.z,Oi.y,0,-rs.z,rs.y,ki.z,0,-ki.x,Oi.z,0,-Oi.x,rs.z,0,-rs.x,-ki.y,ki.x,0,-Oi.y,Oi.x,0,-rs.y,rs.x,0];return Hc(e,zs,Ls,Ds,Go)?(Vo.crossVectors(ki,Oi),e=[Vo.x,Vo.y,Vo.z],Hc(e,zs,Ls,Ds,Go)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,$n).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize($n).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(bi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),bi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),bi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),bi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),bi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),bi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),bi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),bi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(bi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},bi=[new k,new k,new k,new k,new k,new k,new k,new k],$n=new k,Ho=new ci,zs=new k,Ls=new k,Ds=new k,ki=new k,Oi=new k,rs=new k,xr=new k,Go=new k,Vo=new k,os=new k,kp=[1,0,0,0,1,0,0,0,1];function Hc(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){os.fromArray(i,r);let a=s.x*Math.abs(os.x)+s.y*Math.abs(os.y)+s.z*Math.abs(os.z),l=t.dot(os),c=e.dot(os),h=n.dot(os);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var He=new k,Wo=new Ft,Op=0,Ue=class extends li{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Op++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Gf,this.updateRanges=[],this.gpuType=Pn,this.version=0,this._normalizationScale=t!==void 0?Sh(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Wo.fromBufferAttribute(this,e),Wo.applyMatrix3(t),this.setXY(e,Wo.x,Wo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyMatrix3(t),this.setXYZ(e,He.x,He.y,He.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyMatrix4(t),this.setXYZ(e,He.x,He.y,He.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyNormalMatrix(t),this.setXYZ(e,He.x,He.y,He.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.transformDirection(t),this.setXYZ(e,He.x,He.y,He.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Tp(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ap(t,this.array)}};var zr=class extends Ue{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Lr=class extends Ue{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Gt=class extends Ue{constructor(t,e,n){super(new Float32Array(t),e,n)}},Bp=new ci,_r=new k,Gc=new k,hi=class{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Bp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;_r.subVectors(t,this.center);let e=_r.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(_r,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Gc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(_r.copy(t.center).add(Gc)),this.expandByPoint(_r.copy(t.center).sub(Gc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Hp=0,Fn=new ee,Vc=new Ge,Ns=new k,Rn=new ci,vr=new ci,ii=new k,Xo=new k,qo=new k,ye=class i extends li{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Hp++}),this.uuid=po(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(bp(t)?Lr:zr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Jt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Fn.makeRotationFromQuaternion(t),this.applyMatrix4(Fn),this}rotateX(t){return Fn.makeRotationX(t),this.applyMatrix4(Fn),this}rotateY(t){return Fn.makeRotationY(t),this.applyMatrix4(Fn),this}rotateZ(t){return Fn.makeRotationZ(t),this.applyMatrix4(Fn),this}translate(t,e,n){return Fn.makeTranslation(t,e,n),this.applyMatrix4(Fn),this}scale(t,e,n){return Fn.makeScale(t,e,n),this.applyMatrix4(Fn),this}lookAt(t){return Vc.lookAt(t),Vc.updateMatrix(),this.applyMatrix4(Vc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ns).negate(),this.translate(Ns.x,Ns.y,Ns.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Gt(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Wt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Rn.setFromBufferAttribute(r),this.morphTargetsRelative?(Xo.addVectors(this.boundingBox.min,Rn.min),qo.addVectors(this.boundingBox.max,Rn.max),this.boundingBox.expandByPoint(Xo),this.boundingBox.expandByPoint(qo)):(this.boundingBox.expandByPoint(Rn.min),this.boundingBox.expandByPoint(Rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Yt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Yt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new k,1/0);return}if(t){let n=this.boundingSphere.center;if(Rn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];vr.setFromBufferAttribute(a),this.morphTargetsRelative?(Xo.addVectors(Rn.min,vr.min),qo.addVectors(Rn.max,vr.max),Rn.expandByPoint(Xo),Rn.expandByPoint(qo)):(Rn.expandByPoint(vr.min),Rn.expandByPoint(vr.max))}Rn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)ii.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ii));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)ii.fromBufferAttribute(a,c),l&&(Ns.fromBufferAttribute(t,c),ii.add(Ns)),s=Math.max(s,n.distanceToSquared(ii))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Yt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Yt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Ue(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let P=0;P<n.count;P++)a[P]=new k,l[P]=new k;let h=new k,f=new k,u=new k,d=new Ft,p=new Ft,x=new Ft,m=new k,g=new k;function v(P,A,F){c[P]=c[A]=c[F]=1,h.fromBufferAttribute(n,P),f.fromBufferAttribute(n,A),u.fromBufferAttribute(n,F),d.fromBufferAttribute(r,P),p.fromBufferAttribute(r,A),x.fromBufferAttribute(r,F),f.sub(h),u.sub(h),p.sub(d),x.sub(d);let D=1/(p.x*x.y-x.x*p.y);isFinite(D)&&(m.copy(f).multiplyScalar(x.y).addScaledVector(u,-p.y).multiplyScalar(D),g.copy(u).multiplyScalar(p.x).addScaledVector(f,-x.x).multiplyScalar(D),a[P].add(m),a[A].add(m),a[F].add(m),l[P].add(g),l[A].add(g),l[F].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let P=0,A=y.length;P<A;++P){let F=y[P],D=F.start,U=F.count;for(let B=D,H=Math.min(t.count,D+U);B<H;B+=3)v(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let M=new k,E=new k,b=new k,_=new k;function S(P){b.fromBufferAttribute(s,P),_.copy(b);let A=a[P];M.copy(A),M.sub(b.multiplyScalar(b.dot(A))).normalize(),M.lengthSq()===0&&(Math.abs(_.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(_,M).normalize()),E.crossVectors(_,A);let D=E.dot(l[P])<0?-1:1;o.setXYZW(P,M.x,M.y,M.z,D)}for(let P=0,A=n.count;P<A;++P)c[P]&&S(P);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Ue(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let s=new k,r=new k,o=new k,a=new k,l=new k,c=new k,h=new k,f=new k;if(t)for(let u=0,d=t.count;u<d;u+=3){let p=t.getX(u+0),x=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,m),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ii.fromBufferAttribute(t,e),ii.normalize(),t.setXYZ(e,ii.x,ii.y,ii.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,f=a.normalized,u=new c.constructor(l.length*h),d=0,p=0;for(let x=0,m=l.length;x<m;x++){a.isInterleavedBufferAttribute?d=l[x]*a.data.stride+a.offset:d=l[x]*h;for(let g=0;g<h;g++)u[p++]=c[d++]}return new Ue(u,h,f)}if(this.index===null)return Wt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,f=c.length;h<f;h++){let u=c[h],d=t(u,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){let d=c[f];h.push(d.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],f=r[c];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let f=o[c];this.addGroup(f.start,f.count,f.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Wc=new k,Gp=new k,Vp=new Jt,Jn=class{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Wc.subVectors(n,e).cross(Gp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Wc),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Vp.getNormalMatrix(t),s=this.coplanarPoint(Wc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Wp=0,ui=class extends li{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Wp++}),this.uuid=po(),this.name="",this.type="Material",this.blending=tr,this.side=Xi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=lh,this.blendDst=jr,this.blendEquation=fs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ct(0,0,0),this.blendAlpha=0,this.depthFunc=Hs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Uf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ga,this.stencilZFail=ga,this.stencilZPass=ga,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Wt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Wt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ct().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Jn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ft().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ft().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Si=new k,Xc=new k,Yo=new k,Zo=new k,Ys=class{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Si)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Si.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Si.copy(this.origin).addScaledVector(this.direction,e),Si.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Xc.copy(t).add(e).multiplyScalar(.5),Yo.copy(e).sub(t).normalize(),Zo.copy(this.origin).sub(Xc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Yo),a=Zo.dot(this.direction),l=-Zo.dot(Yo),c=Zo.lengthSq(),h=Math.abs(1-o*o),f,u,d,p;if(h>0)if(f=o*l-a,u=o*a-l,p=r*h,f>=0)if(u>=-p)if(u<=p){let x=1/h;f*=x,u*=x,d=f*(f+o*u+2*a)+u*(o*f+u+2*l)+c}else u=r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;else u<=-p?(f=Math.max(0,-(-o*r+a)),u=f>0?-r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c):u<=p?(f=0,u=Math.min(Math.max(-r,-l),r),d=u*(u+2*l)+c):(f=Math.max(0,-(o*r+a)),u=f>0?r:Math.min(Math.max(-r,-l),r),d=-f*f+u*(u+2*l)+c);else u=o>0?-r:r,f=Math.max(0,-(o*u+a)),d=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Xc).addScaledVector(Yo,u),d}intersectSphere(t,e){if(t.radius<0)return null;Si.subVectors(t.center,this.origin);let n=Si.dot(this.direction),s=Si.dot(Si)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,o=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,o=(t.min.y-u.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(t.min.z-u.z)*f,l=(t.max.z-u.z)*f):(a=(t.max.z-u.z)*f,l=(t.min.z-u.z)*f),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Si)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,f=t.x-o.x,u=t.y-o.y,d=t.z-o.z,p=e.x-o.x,x=e.y-o.y,m=e.z-o.z,g=n.x-o.x,v=n.y-o.y,y=n.z-o.z,M=Math.abs(l),E=Math.abs(c),b=Math.abs(h),_,S,P,A,F,D,U,B,H,j,X,st;if(M>=E&&M>=b?(P=l,D=f,H=p,st=g,l>=0?(_=c,S=h,A=u,F=d,U=x,B=m,j=v,X=y):(_=h,S=c,A=d,F=u,U=m,B=x,j=y,X=v)):E>=b?(P=c,D=u,H=x,st=v,c>=0?(_=h,S=l,A=d,F=f,U=m,B=p,j=y,X=g):(_=l,S=h,A=f,F=d,U=p,B=m,j=g,X=y)):(P=h,D=d,H=m,st=y,h>=0?(_=l,S=c,A=f,F=u,U=p,B=x,j=g,X=v):(_=c,S=l,A=u,F=f,U=x,B=p,j=v,X=g)),P===0)return null;let K=_/P,tt=S/P,ht=1/P,Et=A-K*D,jt=F-tt*D,Q=U-K*H,mt=B-tt*H,It=j-K*st,Ot=X-tt*st,xt=It*mt-Ot*Q,Zt=Et*Ot-jt*It,De=Q*jt-mt*Et;if(s){if(xt<0||Zt<0||De<0)return null}else if((xt<0||Zt<0||De<0)&&(xt>0||Zt>0||De>0))return null;let Vt=xt+Zt+De;if(Vt===0)return null;let C=ht*(xt*D+Zt*H+De*st);return(Vt>0?C<0:C>0)?null:this.at(C/Vt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},un=class extends ui{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=ch,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Vu=new ee,as=new Ys,Ko=new hi,Wu=new k,$o=new k,Jo=new k,jo=new k,Xu=new k,qu=new k,Yu=new k,Qo=new Ft,ta=new Ft,ea=new Ft,qc=new Te,na=new Te,Zu=new k,ia=new k,$t=class extends Ge{constructor(t=new ye,e=new un){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(o&&l){na.setScalar(0);for(let c=0,h=o.length;c<h;c++){let f=l[c];f!==0&&(qc.fromBufferAttribute(o[c],e),a?na.addScaledVector(qc,f):na.addScaledVector(qc.sub(n),f))}n.add(na)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ko.copy(n.boundingSphere),Ko.applyMatrix4(r),as.copy(t.ray).recast(t.near),!(Ko.containsPoint(as.origin)===!1&&(as.intersectSphere(Ko,Wu)===null||as.origin.distanceToSquared(Wu)>(t.far-t.near)**2))&&(Vu.copy(r).invert(),as.copy(t.ray).applyMatrix4(Vu),!(n.boundingBox!==null&&as.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,as)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=u.length;p<x;p++){let m=u[p],g=o[m.materialIndex],v=Math.max(m.start,d.start),y=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let M=v,E=y;M<E;M+=3){let b=a.getX(M),_=a.getX(M+1),S=a.getX(M+2);s=sa(this,g,t,n,c,h,f,b,_,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let v=a.getX(m),y=a.getX(m+1),M=a.getX(m+2);s=sa(this,o,t,n,c,h,f,v,y,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,x=u.length;p<x;p++){let m=u[p],g=o[m.materialIndex],v=Math.max(m.start,d.start),y=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let M=v,E=y;M<E;M+=3){let b=M,_=M+1,S=M+2;s=sa(this,g,t,n,c,h,f,b,_,S),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=p,g=x;m<g;m+=3){let v=m,y=m+1,M=m+2;s=sa(this,o,t,n,c,h,f,v,y,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Xp(i,t,e,n,s,r,o,a){let l;if(t.side===nn?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Xi,a),l===null)return null;ia.copy(a),ia.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(ia);return c<e.near||c>e.far?null:{distance:c,point:ia.clone(),object:i}}function sa(i,t,e,n,s,r,o,a,l,c){i.getVertexAttribute("position",a,$o),i.getVertexAttribute("position",l,Jo),i.getVertexAttribute("position",c,jo);let h=Xp(i,t,e,n,$o,Jo,jo,Zu);if(h){let f=new k;Pr.getBarycoord(Zu,$o,Jo,jo,f),s&&(i.getVertexAttribute("uv",a,Qo),i.getVertexAttribute("uv",l,ta),i.getVertexAttribute("uv",c,ea),h.uv=new Ft().addScaledVector(Qo,f.x).addScaledVector(ta,f.y).addScaledVector(ea,f.z)),r&&(i.getVertexAttribute("uv1",a,Qo),i.getVertexAttribute("uv1",l,ta),i.getVertexAttribute("uv1",c,ea),h.uv1=new Ft().addScaledVector(Qo,f.x).addScaledVector(ta,f.y).addScaledVector(ea,f.z)),o&&(i.getVertexAttribute("normal",a,Xu),i.getVertexAttribute("normal",l,qu),i.getVertexAttribute("normal",c,Yu),h.normal=new k().addScaledVector(Xu,f.x).addScaledVector(qu,f.y).addScaledVector(Yu,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new k,materialIndex:0};Pr.getNormal($o,Jo,jo,u.normal),h.face=u,h.barycoord=f}return h}var Dr=class extends Mn{constructor(t=null,e=1,n=1,s,r,o,a,l,c=Le,h=Le,f,u){super(null,o,a,l,c,h,s,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Nr=class extends Ue{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Us=new ee,Ku=new ee,ra=[],$u=new ci,qp=new ee,yr=new $t,Mr=new hi,fi=class extends $t{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Nr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,qp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ci),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Us),$u.copy(t.boundingBox).applyMatrix4(Us),this.boundingBox.union($u)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new hi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Us),Mr.copy(t.boundingSphere).applyMatrix4(Us),this.boundingSphere.union(Mr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(yr.geometry=this.geometry,yr.material=this.material,yr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Mr.copy(this.boundingSphere),Mr.applyMatrix4(n),t.ray.intersectsSphere(Mr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Us),Ku.multiplyMatrices(n,Us),yr.matrixWorld=Ku,yr.raycast(t,ra);for(let o=0,a=ra.length;o<a;o++){let l=ra[o];l.instanceId=r,l.object=this,e.push(l)}ra.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Nr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Dr(new Float32Array(s*this.count),s,this.count,nl,Pn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ls=new hi,Yp=new Ft(.5,.5),oa=new k,Hi=class{constructor(t=new Jn,e=new Jn,n=new Jn,s=new Jn,r=new Jn,o=new Jn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=kn,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],d=r[7],p=r[8],x=r[9],m=r[10],g=r[11],v=r[12],y=r[13],M=r[14],E=r[15];if(s[0].setComponents(c-o,d-h,g-p,E-v).normalize(),s[1].setComponents(c+o,d+h,g+p,E+v).normalize(),s[2].setComponents(c+a,d+f,g+x,E+y).normalize(),s[3].setComponents(c-a,d-f,g-x,E-y).normalize(),n)s[4].setComponents(l,u,m,M).normalize(),s[5].setComponents(c-l,d-u,g-m,E-M).normalize();else if(s[4].setComponents(c-l,d-u,g-m,E-M).normalize(),e===kn)s[5].setComponents(c+l,d+u,g+m,E+M).normalize();else if(e===Gs)s[5].setComponents(l,u,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ls.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ls.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ls)}intersectsSprite(t){ls.center.set(0,0,0);let e=Yp.distanceTo(t.center);return ls.radius=.7071067811865476+e,ls.applyMatrix4(t.matrixWorld),this.intersectsSphere(ls)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(oa.x=s.normal.x>0?t.max.x:t.min.x,oa.y=s.normal.y>0?t.max.y:t.min.y,oa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(oa)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ju=new ee,Ia=class i{constructor(){this.coordinateSystem=kn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Ju.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Hi),n[s].setFromProjectionMatrix(Ju,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Hi),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Pa=class extends ui{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ct(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},za=new k,La=new k,ju=new ee,br=new Ys,aa=new hi,Yc=new k,Qu=new k,Da=class extends Ge{constructor(t=new ye,e=new Pa){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)za.fromBufferAttribute(e,s-1),La.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=za.distanceTo(La);t.setAttribute("lineDistance",new Gt(n,1))}else Wt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),aa.copy(n.boundingSphere),aa.applyMatrix4(s),aa.radius+=r,t.ray.intersectsSphere(aa)===!1)return;ju.copy(s).invert(),br.copy(t.ray).applyMatrix4(ju);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let x=d,m=p-1;x<m;x+=c){let g=h.getX(x),v=h.getX(x+1),y=la(this,t,br,l,g,v,x);y&&e.push(y)}if(this.isLineLoop){let x=h.getX(p-1),m=h.getX(d),g=la(this,t,br,l,x,m,p-1);g&&e.push(g)}}else{let d=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let x=d,m=p-1;x<m;x+=c){let g=la(this,t,br,l,x,x+1,x);g&&e.push(g)}if(this.isLineLoop){let x=la(this,t,br,l,p-1,d,p-1);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function la(i,t,e,n,s,r,o){let a=i.geometry.attributes.position;if(za.fromBufferAttribute(a,s),La.fromBufferAttribute(a,r),e.distanceSqToSegment(za,La,Yc,Qu)>n)return;Yc.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Yc);if(!(c<t.near||c>t.far))return{distance:c,point:Qu.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var tf=new k,ef=new k,Ur=class extends Da{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)tf.fromBufferAttribute(e,s),ef.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+tf.distanceTo(ef);t.setAttribute("lineDistance",new Gt(n,1))}else Wt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Na=class extends ui{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ct(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},nf=new ee,Qc=new Ys,ca=new hi,ha=new k,Zs=class extends Ge{constructor(t=new ye,e=new Na){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ca.copy(n.boundingSphere),ca.applyMatrix4(s),ca.radius+=r,t.ray.intersectsSphere(ca)===!1)return;nf.copy(s).invert(),Qc.copy(t.ray).applyMatrix4(nf);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=n.index,f=n.attributes.position;if(c!==null){let u=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let p=u,x=d;p<x;p++){let m=c.getX(p);ha.fromBufferAttribute(f,m),sf(ha,m,l,s,t,e,this)}}else{let u=Math.max(0,o.start),d=Math.min(f.count,o.start+o.count);for(let p=u,x=d;p<x;p++)ha.fromBufferAttribute(f,p),sf(ha,p,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function sf(i,t,e,n,s,r,o){let a=Qc.distanceSqToPoint(i);if(a<e){let l=new k;Qc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Fr=class extends Mn{constructor(t=[],e=Ci,n,s,r,o,a,l,c,h){super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Ks=class extends Mn{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ei=class extends Mn{constructor(t,e,n=jn,s,r,o,a=Le,l=Le,c,h=ai,f=1){if(h!==ai&&h!==pi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ws(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},kr=class extends Ei{constructor(t,e=jn,n=Ci,s,r,o=Le,a=Le,l,c=ai){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Or=class extends Mn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},fn=class i extends ye{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],f=[],u=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Gt(c,3)),this.setAttribute("normal",new Gt(h,3)),this.setAttribute("uv",new Gt(f,2));function p(x,m,g,v,y,M,E,b,_,S,P){let A=M/_,F=E/S,D=M/2,U=E/2,B=b/2,H=_+1,j=S+1,X=0,st=0,K=new k;for(let tt=0;tt<j;tt++){let ht=tt*F-U;for(let Et=0;Et<H;Et++){let jt=Et*A-D;K[x]=jt*v,K[m]=ht*y,K[g]=B,c.push(K.x,K.y,K.z),K[x]=0,K[m]=0,K[g]=b>0?1:-1,h.push(K.x,K.y,K.z),f.push(Et/_),f.push(1-tt/S),X+=1}}for(let tt=0;tt<S;tt++)for(let ht=0;ht<_;ht++){let Et=u+ht+H*tt,jt=u+ht+H*(tt+1),Q=u+(ht+1)+H*(tt+1),mt=u+(ht+1)+H*tt;l.push(Et,jt,mt),l.push(jt,Q,mt),st+=6}a.addGroup(d,st,P),d+=st,u+=X}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Br=class i extends ye{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let o=[],a=[],l=[],c=[],h=e/2,f=Math.PI/2*t,u=e,d=2*f+u,p=n*2+r,x=s+1,m=new k,g=new k;for(let v=0;v<=p;v++){let y=0,M=0,E=0,b=0;if(v<=n){let P=v/n,A=P*Math.PI/2;M=-h-t*Math.cos(A),E=t*Math.sin(A),b=-t*Math.cos(A),y=P*f}else if(v<=n+r){let P=(v-n)/r;M=-h+P*e,E=t,b=0,y=f+P*u}else{let P=(v-n-r)/n,A=P*Math.PI/2;M=h+t*Math.sin(A),E=t*Math.cos(A),b=t*Math.sin(A),y=f+u+P*f}let _=Math.max(0,Math.min(1,y/d)),S=0;v===0?S=-.5/s:v===p&&(S=.5/s);for(let P=0;P<=s;P++){let A=P/s,F=A*Math.PI*2,D=Math.sin(F),U=Math.cos(F);g.x=-E*U,g.y=M,g.z=E*D,a.push(g.x,g.y,g.z),m.set(-E*U,b,E*D),m.normalize(),l.push(m.x,m.y,m.z),c.push(A+S,_)}if(v>0){let P=(v-1)*x;for(let A=0;A<s;A++){let F=P+A,D=P+A+1,U=v*x+A,B=v*x+A+1;o.push(F,D,U),o.push(D,B,U)}}}this.setIndex(o),this.setAttribute("position",new Gt(a,3)),this.setAttribute("normal",new Gt(l,3)),this.setAttribute("uv",new Gt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Hr=class i extends ye{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],l=[],c=new k,h=new Ft;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let d=n+f/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[u]/t+1)/2,h.y=(o[u+1]/t+1)/2,l.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Gt(o,3)),this.setAttribute("normal",new Gt(a,3)),this.setAttribute("uv",new Gt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},dn=class i extends ye{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],f=[],u=[],d=[],p=0,x=[],m=n/2,g=0;v(),o===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(d,2));function v(){let M=new k,E=new k,b=0,_=(e-t)/n;for(let S=0;S<=r;S++){let P=[],A=S/r,F=A*(e-t)+t;for(let D=0;D<=s;D++){let U=D/s,B=U*l+a,H=Math.sin(B),j=Math.cos(B);E.x=F*H,E.y=-A*n+m,E.z=F*j,f.push(E.x,E.y,E.z),M.set(H,_,j).normalize(),u.push(M.x,M.y,M.z),d.push(U,1-A),P.push(p++)}x.push(P)}for(let S=0;S<s;S++)for(let P=0;P<r;P++){let A=x[P][S],F=x[P+1][S],D=x[P+1][S+1],U=x[P][S+1];(t>0||P!==0)&&(h.push(A,F,U),b+=3),(e>0||P!==r-1)&&(h.push(F,D,U),b+=3)}c.addGroup(g,b,0),g+=b}function y(M){let E=p,b=new Ft,_=new k,S=0,P=M===!0?t:e,A=M===!0?1:-1;for(let D=1;D<=s;D++)f.push(0,m*A,0),u.push(0,A,0),d.push(.5,.5),p++;let F=p;for(let D=0;D<=s;D++){let B=D/s*l+a,H=Math.cos(B),j=Math.sin(B);_.x=P*j,_.y=m*A,_.z=P*H,f.push(_.x,_.y,_.z),u.push(0,A,0),b.x=H*.5+.5,b.y=j*.5*A+.5,d.push(b.x,b.y),p++}for(let D=0;D<s;D++){let U=E+D,B=F+D;M===!0?h.push(B,B+1,U):h.push(B+1,B,U),S+=3}c.addGroup(g,S,M===!0?1:2),g+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ti=class i extends dn{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ua=class i extends ye{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new Gt(r,3)),this.setAttribute("normal",new Gt(r.slice(),3)),this.setAttribute("uv",new Gt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let y=new k,M=new k,E=new k;for(let b=0;b<e.length;b+=3)d(e[b+0],y),d(e[b+1],M),d(e[b+2],E),l(y,M,E,v)}function l(v,y,M,E){let b=E+1,_=[];for(let S=0;S<=b;S++){_[S]=[];let P=v.clone().lerp(M,S/b),A=y.clone().lerp(M,S/b),F=b-S;for(let D=0;D<=F;D++)D===0&&S===b?_[S][D]=P:_[S][D]=P.clone().lerp(A,D/F)}for(let S=0;S<b;S++)for(let P=0;P<2*(b-S)-1;P++){let A=Math.floor(P/2);P%2===0?(u(_[S][A+1]),u(_[S+1][A]),u(_[S][A])):(u(_[S][A+1]),u(_[S+1][A+1]),u(_[S+1][A]))}}function c(v){let y=new k;for(let M=0;M<r.length;M+=3)y.x=r[M+0],y.y=r[M+1],y.z=r[M+2],y.normalize().multiplyScalar(v),r[M+0]=y.x,r[M+1]=y.y,r[M+2]=y.z}function h(){let v=new k;for(let y=0;y<r.length;y+=3){v.x=r[y+0],v.y=r[y+1],v.z=r[y+2];let M=m(v)/2/Math.PI+.5,E=g(v)/Math.PI+.5;o.push(M,1-E)}p(),f()}function f(){for(let v=0;v<o.length;v+=6){let y=o[v+0],M=o[v+2],E=o[v+4],b=Math.max(y,M,E),_=Math.min(y,M,E);b>.9&&_<.1&&(y<.2&&(o[v+0]+=1),M<.2&&(o[v+2]+=1),E<.2&&(o[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function d(v,y){let M=v*3;y.x=t[M+0],y.y=t[M+1],y.z=t[M+2]}function p(){let v=new k,y=new k,M=new k,E=new k,b=new Ft,_=new Ft,S=new Ft;for(let P=0,A=0;P<r.length;P+=9,A+=6){v.set(r[P+0],r[P+1],r[P+2]),y.set(r[P+3],r[P+4],r[P+5]),M.set(r[P+6],r[P+7],r[P+8]),b.set(o[A+0],o[A+1]),_.set(o[A+2],o[A+3]),S.set(o[A+4],o[A+5]),E.copy(v).add(y).add(M).divideScalar(3);let F=m(E);x(b,A+0,v,F),x(_,A+2,y,F),x(S,A+4,M,F)}}function x(v,y,M,E){E<0&&v.x===1&&(o[y]=v.x-1),M.x===0&&M.z===0&&(o[y]=E/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function g(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Gr=class i extends Ua{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Ai=class i extends ye{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,f=t/a,u=e/l,d=[],p=[],x=[],m=[];for(let g=0;g<h;g++){let v=g*u-o;for(let y=0;y<c;y++){let M=y*f-r;p.push(M,-v,0),x.push(0,0,1),m.push(y/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<a;v++){let y=v+c*g,M=v+c*(g+1),E=v+1+c*(g+1),b=v+1+c*g;d.push(y,M,b),d.push(M,E,b)}this.setIndex(d),this.setAttribute("position",new Gt(p,3)),this.setAttribute("normal",new Gt(x,3)),this.setAttribute("uv",new Gt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Vr=class i extends ye{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],l=[],c=[],h=[],f=t,u=(e-t)/s,d=new k,p=new Ft;for(let x=0;x<=s;x++){for(let m=0;m<=n;m++){let g=r+m/n*o;d.x=f*Math.cos(g),d.y=f*Math.sin(g),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}f+=u}for(let x=0;x<s;x++){let m=x*(n+1);for(let g=0;g<n;g++){let v=g+m,y=v,M=v+n+1,E=v+n+2,b=v+1;a.push(y,M,b),a.push(M,E,b)}}this.setIndex(a),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(c,3)),this.setAttribute("uv",new Gt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var en=class i extends ye{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],f=new k,u=new k,d=[],p=[],x=[],m=[];for(let g=0;g<=n;g++){let v=[],y=g/n,M=o+y*a,E=t*Math.cos(M),b=Math.sqrt(t*t-E*E),_=0;g===0&&o===0?_=.5/e:g===n&&l===Math.PI&&(_=-.5/e);for(let S=0;S<=e;S++){let P=S/e,A=s+P*r;f.x=-b*Math.cos(A),f.y=E,f.z=b*Math.sin(A),p.push(f.x,f.y,f.z),u.copy(f).normalize(),x.push(u.x,u.y,u.z),m.push(P+_,1-y),v.push(c++)}h.push(v)}for(let g=0;g<n;g++)for(let v=0;v<e;v++){let y=h[g][v+1],M=h[g][v],E=h[g+1][v],b=h[g+1][v+1];(g!==0||o>0)&&d.push(y,M,b),(g!==n-1||l<Math.PI)&&d.push(M,E,b)}this.setIndex(d),this.setAttribute("position",new Gt(p,3)),this.setAttribute("normal",new Gt(x,3)),this.setAttribute("uv",new Gt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Wr=class i extends ye{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],f=[],u=new k,d=new k,p=new k;for(let x=0;x<=n;x++){let m=o+x/n*a;for(let g=0;g<=s;g++){let v=g/s*r;d.x=(t+e*Math.cos(m))*Math.cos(v),d.y=(t+e*Math.cos(m))*Math.sin(v),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),u.x=t*Math.cos(v),u.y=t*Math.sin(v),p.subVectors(d,u).normalize(),h.push(p.x,p.y,p.z),f.push(g/s),f.push(x/n)}}for(let x=1;x<=n;x++)for(let m=1;m<=s;m++){let g=(s+1)*x+m-1,v=(s+1)*(x-1)+m-1,y=(s+1)*(x-1)+m,M=(s+1)*x+m;l.push(g,v,M),l.push(v,y,M)}this.setIndex(l),this.setAttribute("position",new Gt(c,3)),this.setAttribute("normal",new Gt(h,3)),this.setAttribute("uv",new Gt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function gs(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(rf(s))s.isRenderTargetTexture?(Wt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(rf(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function pn(i){let t={};for(let e=0;e<i.length;e++){let n=gs(i[e]);for(let s in n)t[s]=n[s]}return t}function rf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Zp(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function wh(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:le.workingColorSpace}var Pi={clone:gs,merge:pn},Kp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,$p=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Ce=class extends ui{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Kp,this.fragmentShader=$p,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=gs(t.uniforms),this.uniformsGroups=Zp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Ct().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ft().fromArray(s.value);break;case"v3":this.uniforms[n].value=new k().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Te().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Jt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ee().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},$s=class extends Ce{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Oe=class extends ui{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ct(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ct(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ul,this.normalScale=new Ft(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Fa=class extends ui{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Df,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ka=class extends ui{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Fs(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ua(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Gi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];t:{e:{let o;n:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break e}o=e.length;break n}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break e}o=n,n=0;break n}break t}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Oa=class extends Gi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$c,endingEnd:$c}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Jc:r=t,a=2*e-n;break;case jc:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Jc:o=t,l=2*n-e;break;case jc:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),x=p*p,m=x*p,g=-u*m+2*u*x-u*p,v=(1+u)*m+(-1.5-2*u)*x+(-.5+u)*p+1,y=(-1-d)*m+(1.5+d)*x+.5*p,M=d*m-d*x;for(let E=0;E!==a;++E)r[E]=g*o[h+E]+v*o[c+E]+y*o[l+E]+M*o[f+E];return r}},Ba=class extends Gi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(s-e),f=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*f+o[l+u]*h;return r}},Ha=class extends Gi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Ga=class extends Gi{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,f=this.outTangents;if(!h||!f){let p=(n-e)/(s-e),x=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*x+o[l+m]*p;return r}let u=a*2,d=t-1;for(let p=0;p!==a;++p){let x=o[c+p],m=o[l+p],g=d*u+p*2,v=f[g],y=f[g+1],M=t*u+p*2,E=h[M],b=h[M+1],_=jp(n,e,v,E,s);r[p]=Zf(_,x,y,b,m)}return r}};function Zf(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Jp(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function jp(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=Zf(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let l=Jp(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var In=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Fs(e,this.TimeBufferType),this.values=Fs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Fs(t.times,Array),values:Fs(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),ua(t.settings)&&(n.settings={inTangents:Fs(t.settings.inTangents,Array),outTangents:Fs(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ha(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ba(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Oa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Ga(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Sr:e=this.InterpolantFactoryMethodDiscrete;break;case Ta:e=this.InterpolantFactoryMethodLinear;break;case ma:e=this.InterpolantFactoryMethodSmooth;break;case Kc:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Wt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Sr;case this.InterpolantFactoryMethodLinear:return Ta;case this.InterpolantFactoryMethodSmooth:return ma;case this.InterpolantFactoryMethodBezier:return Kc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;ua(this.settings)&&(of(this.settings.inTangents,t),of(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;ua(this.settings)&&(af(this.settings.inTangents,t),af(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Yt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Yt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){Yt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){Yt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&wp(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Yt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ma,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let f=a*n,u=f-n,d=f+n;for(let p=0;p!==n;++p){let x=e[f+p];if(x!==e[u+p]||x!==e[d+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let f=a*n,u=o*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,ua(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function of(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function af(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}In.prototype.ValueTypeName="";In.prototype.TimeBufferType=Float32Array;In.prototype.ValueBufferType=Float32Array;In.prototype.DefaultInterpolation=Ta;var Vi=class extends In{constructor(t,e,n){super(t,e,n)}};Vi.prototype.ValueTypeName="bool";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=Sr;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Va=class extends In{constructor(t,e,n,s){super(t,e,n,s)}};Va.prototype.ValueTypeName="color";var Wa=class extends In{constructor(t,e,n,s){super(t,e,n,s)}};Wa.prototype.ValueTypeName="number";var Xa=class extends Gi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)On.slerpFlat(r,0,o,c-a,o,c,l);return r}},Xr=class extends In{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Xa(this.times,this.values,this.getValueSize(),t)}};Xr.prototype.ValueTypeName="quaternion";Xr.prototype.InterpolantFactoryMethodSmooth=void 0;var Wi=class extends In{constructor(t,e,n){super(t,e,n)}};Wi.prototype.ValueTypeName="string";Wi.prototype.ValueBufferType=Array;Wi.prototype.DefaultInterpolation=Sr;Wi.prototype.InterpolantFactoryMethodLinear=void 0;Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var qa=class extends In{constructor(t,e,n,s){super(t,e,n,s)}};qa.prototype.ValueTypeName="vector";var Ya=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){let f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){let d=c[f],p=c[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Kf=new Ya,Za=class{constructor(t){this.manager=t!==void 0?t:Kf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Za.DEFAULT_MATERIAL_NAME="__DEFAULT";var cs=class extends Ge{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ct(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},qr=class extends cs{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ct(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Zc=new ee,lf=new k,cf=new k,Js=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ft(512,512),this.mapType=wn,this.map=null,this.mapPass=null,this.matrix=new ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Hi,this._frameExtents=new Ft(1,1),this._viewportCount=1,this._viewports=[new Te(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;lf.setFromMatrixPosition(t.matrixWorld),e.position.copy(lf),cf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(cf),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Zc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Zc,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Gs||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(Zc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},fa=new k,da=new On,si=new k,Yr=class extends Ge{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ee,this.projectionMatrix=new ee,this.projectionMatrixInverse=new ee,this.coordinateSystem=kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(fa,da,si),si.x===1&&si.y===1&&si.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(fa,da,si.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(fa,da,si),si.x===1&&si.y===1&&si.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(fa,da,si.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Bi=new k,hf=new Ft,uf=new Ft,Je=class extends Yr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ar*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(wc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ar*2*Math.atan(Math.tan(wc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Bi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Bi.x,Bi.y).multiplyScalar(-t/Bi.z),Bi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Bi.x,Bi.y).multiplyScalar(-t/Bi.z)}getViewSize(t,e){return this.getViewBounds(t,hf,uf),e.subVectors(uf,hf)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(wc*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},th=class extends Js{constructor(){super(new Je(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Ar*2*t.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||s!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=s,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Zr=class extends cs{constructor(t,e,n=0,s=Math.PI/3,r=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.target=new Ge,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new th}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},eh=class extends Js{constructor(){super(new Je(90,1,.5,500)),this.isPointLightShadow=!0}},Kr=class extends cs{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new eh}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},hs=class extends Yr{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},nh=class extends Js{constructor(){super(new hs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},$r=class extends cs{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.target=new Ge,this.shadow=new nh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var ks=-90,Os=1,js=class extends Ge{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Je(ks,Os,t,e);s.layers=this.layers,this.add(s);let r=new Je(ks,Os,t,e);r.layers=this.layers,this.add(r);let o=new Je(ks,Os,t,e);o.layers=this.layers,this.add(o);let a=new Je(ks,Os,t,e);a.layers=this.layers,this.add(a);let l=new Je(ks,Os,t,e);l.layers=this.layers,this.add(l);let c=new Je(ks,Os,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===kn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Gs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Ka=class extends Je{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},Jr=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=Qp.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Qp(){this._document.hidden===!1&&this.reset()}var Eh="\\[\\]\\.:\\/",t0=new RegExp("["+Eh+"]","g"),Th="[^"+Eh+"]",e0="[^"+Eh.replace("\\.","")+"]",n0=/((?:WC+[\/:])*)/.source.replace("WC",Th),i0=/(WCOD+)?/.source.replace("WCOD",e0),s0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Th),r0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Th),o0=new RegExp("^"+n0+i0+s0+r0+"$"),a0=["material","materials","bones","map"],pa=["__proto__","constructor","prototype"],ih=class{constructor(t,e,n){let s=n||Re.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Re=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(t0,"")}static parseTrackName(t){let e=o0.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);a0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Wt("PropertyBinding: No target node found for track: "+this.path+".");return}if(pa.includes(n)||pa.includes(e.objectIndex)||pa.includes(s)||pa.includes(r)){Yt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Yt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Yt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Yt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Yt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Yt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Yt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;Yt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Yt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){Yt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Re.Composite=ih;Re.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Re.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Re.prototype.GetterByBindingType=[Re.prototype._getValue_direct,Re.prototype._getValue_array,Re.prototype._getValue_arrayElement,Re.prototype._getValue_toArray];Re.prototype.SetterByBindingTypeAndVersioning=[[Re.prototype._setValue_direct,Re.prototype._setValue_direct_setNeedsUpdate,Re.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_array,Re.prototype._setValue_array_setNeedsUpdate,Re.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_arrayElement,Re.prototype._setValue_arrayElement_setNeedsUpdate,Re.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Re.prototype._setValue_fromArray,Re.prototype._setValue_fromArray_setNeedsUpdate,Re.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var iy=new Float32Array(1);var sh=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function Ah(i,t,e,n){let s=l0(n);switch(e){case gh:return i*t;case nl:return i*t/s.components*s.byteLength;case il:return i*t/s.components*s.byteLength;case Zi:return i*t*2/s.components*s.byteLength;case sl:return i*t*2/s.components*s.byteLength;case xh:return i*t*3/s.components*s.byteLength;case Qn:return i*t*4/s.components*s.byteLength;case rl:return i*t*4/s.components*s.byteLength;case ao:case lo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case co:case ho:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case al:case cl:return Math.max(i,16)*Math.max(t,8)/4;case ol:case ll:return Math.max(i,8)*Math.max(t,8)/2;case hl:case ul:case dl:case pl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case fl:case uo:case ml:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case gl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case xl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case _l:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case vl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case yl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ml:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case bl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Sl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case wl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case El:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Tl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Al:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Rl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Cl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Il:case Pl:case zl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Ll:case Dl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case fo:case Nl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function l0(i){switch(i){case wn:case fh:return{byteLength:1,components:1};case er:case dh:case Ve:return{byteLength:2,components:1};case tl:case el:return{byteLength:2,components:4};case jn:case Qa:case Pn:return{byteLength:4,components:1};case ph:case mh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Wt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function xd(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function h0(i){let t=new WeakMap;function e(l,c){let h=l.array,f=l.usage,u=h.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,h,f),l.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){let f=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,f);else{u.sort(s);let d=0;for(let p=1;p<u.length;p++){let x=u[d],m=u[p];m.start<=x.start+x.count+1?x.count=Math.max(x.count,m.start+m.count-x.start):(++d,u[d]=m)}u.length=d+1;for(let p=0,x=u.length;p<x;p++){let m=u[p];i.bufferSubData(h,m.start*f.BYTES_PER_ELEMENT,f,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let f=t.get(l);(!f||f.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var u0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,f0=`#ifdef USE_ALPHAHASH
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
#endif`,d0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,p0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,m0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,g0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,x0=`#ifdef USE_AOMAP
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
#endif`,_0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,v0=`#ifdef USE_BATCHING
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
#endif`,y0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,M0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,b0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,S0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,w0=`#ifdef USE_IRIDESCENCE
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
#endif`,E0=`#ifdef USE_BUMPMAP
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
#endif`,T0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,A0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,R0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,C0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,I0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,P0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,z0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,L0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,D0=`#define PI 3.141592653589793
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
} // validated`,N0=`vec3 transformedNormal = objectNormal;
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
#endif`,U0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,F0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,k0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,O0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,B0="gl_FragColor = linearToOutputTexel( gl_FragColor );",H0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,G0=`#ifdef USE_ENVMAP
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
#endif`,V0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,W0=`#ifdef USE_ENVMAP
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
#endif`,X0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,q0=`#ifdef USE_ENVMAP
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
#endif`,Y0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Z0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,K0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,$0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,J0=`#ifdef USE_GRADIENTMAP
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
}`,j0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Q0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,tm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,em=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,nm=`#ifdef USE_ANISOTROPY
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
#endif`,im=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,sm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,rm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,om=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,am=`PhysicalMaterial material;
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
#endif`,lm=`uniform sampler2D dfgLUT;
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
}`,cm=`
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
#endif`,hm=`#if defined( RE_IndirectDiffuse )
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
#endif`,um=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,fm=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,dm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,pm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,mm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,xm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,_m=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,ym=`#if defined( USE_POINTS_UV )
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
#endif`,Mm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Sm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wm=`#if defined( USE_MORPHCOLORS )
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
#endif`,Em=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Tm=`#ifdef USE_MORPHTARGETS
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
#endif`,Am=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Cm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Im=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Lm=`#ifdef USE_NORMALMAP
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
#endif`,Dm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Nm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Um=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Fm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,km=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Om=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Bm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Hm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Gm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Vm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Wm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Xm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,qm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ym=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Zm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Km=`float getShadowMask() {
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
}`,$m=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Jm=`#ifdef USE_SKINNING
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
#endif`,jm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Qm=`#ifdef USE_SKINNING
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
#endif`,tg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,eg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ng=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ig=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,sg=`#ifdef USE_TRANSMISSION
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
#endif`,rg=`#ifdef USE_TRANSMISSION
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
#endif`,og=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ag=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,lg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,hg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ug=`uniform sampler2D t2D;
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
}`,fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dg=`uniform float backgroundBlurriness;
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
}`,pg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gg=`#include <common>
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
}`,xg=`#if DEPTH_PACKING == 3200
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
}`,_g=`#define DISTANCE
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
}`,vg=`#define DISTANCE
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
}`,yg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Mg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bg=`uniform float scale;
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
}`,Sg=`uniform vec3 diffuse;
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
}`,wg=`#include <common>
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
}`,Eg=`uniform vec3 diffuse;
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
}`,Tg=`#define LAMBERT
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
}`,Ag=`#define LAMBERT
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
}`,Rg=`#define MATCAP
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
}`,Cg=`#define MATCAP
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
}`,Ig=`#define NORMAL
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
}`,Pg=`#define NORMAL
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
}`,zg=`#define PHONG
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
}`,Lg=`#define PHONG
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
}`,Dg=`#define STANDARD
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
}`,Ng=`#define STANDARD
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
}`,Ug=`#define TOON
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
}`,Fg=`#define TOON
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
}`,kg=`uniform float size;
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
}`,Og=`uniform vec3 diffuse;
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
}`,Bg=`#include <common>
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
}`,Hg=`uniform vec3 color;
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
}`,Gg=`uniform float rotation;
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
}`,Vg=`uniform vec3 diffuse;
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
}`,oe={alphahash_fragment:u0,alphahash_pars_fragment:f0,alphamap_fragment:d0,alphamap_pars_fragment:p0,alphatest_fragment:m0,alphatest_pars_fragment:g0,aomap_fragment:x0,aomap_pars_fragment:_0,batching_pars_vertex:v0,batching_vertex:y0,begin_vertex:M0,beginnormal_vertex:b0,bsdfs:S0,iridescence_fragment:w0,bumpmap_pars_fragment:E0,clipping_planes_fragment:T0,clipping_planes_pars_fragment:A0,clipping_planes_pars_vertex:R0,clipping_planes_vertex:C0,color_fragment:I0,color_pars_fragment:P0,color_pars_vertex:z0,color_vertex:L0,common:D0,defaultnormal_vertex:N0,displacementmap_pars_vertex:U0,displacementmap_vertex:F0,emissivemap_fragment:k0,emissivemap_pars_fragment:O0,colorspace_fragment:B0,colorspace_pars_fragment:H0,envmap_fragment:G0,envmap_common_pars_fragment:V0,envmap_pars_fragment:W0,envmap_pars_vertex:X0,envmap_physical_pars_fragment:nm,envmap_vertex:q0,fog_vertex:Y0,fog_pars_vertex:Z0,fog_fragment:K0,fog_pars_fragment:$0,gradientmap_pars_fragment:J0,lightmap_pars_fragment:j0,lights_lambert_fragment:Q0,lights_lambert_pars_fragment:tm,lights_pars_begin:em,lights_toon_fragment:im,lights_toon_pars_fragment:sm,lights_phong_fragment:rm,lights_phong_pars_fragment:om,lights_physical_fragment:am,lights_physical_pars_fragment:lm,lights_fragment_begin:cm,lights_fragment_maps:hm,lights_fragment_end:um,lightprobes_pars_fragment:fm,logdepthbuf_fragment:dm,logdepthbuf_pars_fragment:pm,logdepthbuf_pars_vertex:mm,logdepthbuf_vertex:gm,map_fragment:xm,map_pars_fragment:_m,map_particle_fragment:vm,map_particle_pars_fragment:ym,metalnessmap_fragment:Mm,metalnessmap_pars_fragment:bm,morphinstance_vertex:Sm,morphcolor_vertex:wm,morphnormal_vertex:Em,morphtarget_pars_vertex:Tm,morphtarget_vertex:Am,normal_fragment_begin:Rm,normal_fragment_maps:Cm,normal_pars_fragment:Im,normal_pars_vertex:Pm,normal_vertex:zm,normalmap_pars_fragment:Lm,clearcoat_normal_fragment_begin:Dm,clearcoat_normal_fragment_maps:Nm,clearcoat_pars_fragment:Um,iridescence_pars_fragment:Fm,opaque_fragment:km,packing:Om,premultiplied_alpha_fragment:Bm,project_vertex:Hm,dithering_fragment:Gm,dithering_pars_fragment:Vm,roughnessmap_fragment:Wm,roughnessmap_pars_fragment:Xm,shadowmap_pars_fragment:qm,shadowmap_pars_vertex:Ym,shadowmap_vertex:Zm,shadowmask_pars_fragment:Km,skinbase_vertex:$m,skinning_pars_vertex:Jm,skinning_vertex:jm,skinnormal_vertex:Qm,specularmap_fragment:tg,specularmap_pars_fragment:eg,tonemapping_fragment:ng,tonemapping_pars_fragment:ig,transmission_fragment:sg,transmission_pars_fragment:rg,uv_pars_fragment:og,uv_pars_vertex:ag,uv_vertex:lg,worldpos_vertex:cg,background_vert:hg,background_frag:ug,backgroundCube_vert:fg,backgroundCube_frag:dg,cube_vert:pg,cube_frag:mg,depth_vert:gg,depth_frag:xg,distance_vert:_g,distance_frag:vg,equirect_vert:yg,equirect_frag:Mg,linedashed_vert:bg,linedashed_frag:Sg,meshbasic_vert:wg,meshbasic_frag:Eg,meshlambert_vert:Tg,meshlambert_frag:Ag,meshmatcap_vert:Rg,meshmatcap_frag:Cg,meshnormal_vert:Ig,meshnormal_frag:Pg,meshphong_vert:zg,meshphong_frag:Lg,meshphysical_vert:Dg,meshphysical_frag:Ng,meshtoon_vert:Ug,meshtoon_frag:Fg,points_vert:kg,points_frag:Og,shadow_vert:Bg,shadow_frag:Hg,sprite_vert:Gg,sprite_frag:Vg},xo=class extends Fe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Fr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new fn(5,5,5),r=new Ce({name:"CubemapFromEquirect",uniforms:gs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:nn,blending:Ri});r.uniforms.tEquirect.value=e;let o=new $t(s,r),a=e.minFilter;return e.minFilter===ps&&(e.minFilter=yn),new js(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},Bl=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new js(1,10,null),this._boxMesh=new $t(new fn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Ci||t.mapping===Yi?(this._cubemapMaterial===null&&(this._cubemapMaterial=Jf(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=$f(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Jf(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=$f(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Hl(i,t,e){return new xo(i,{minFilter:ps,generateMipmaps:t,type:Ve,colorSpace:wr,depthBuffer:e})}function sr(i,t,e){return new Ce({name:i,uniforms:t,vertexShader:oe.cube_vert,fragmentShader:e,side:nn,blending:Ri,depthTest:!1,depthWrite:!1})}function $f(i){return sr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Jf(i){return sr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Wg=256,jf=256,Xg=512,Ih=class{constructor(t){this._cubeMapGenerator=new Bl(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(Fl(6/r),16),Wg),a=Math.min(2*o,jf),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=Hl(o,!1,!1),n.texture.minFilter=yn);let f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=qg());let u=this._blurMaterial.uniforms;return u.envMap.value=f.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(f.width/a),u.sourceSize.value=a,u.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===Ci||t.mapping===Yi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Fl(s),jf),Xg);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Hl(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function qg(){return sr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var At={common:{diffuse:{value:new Ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Jt},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Jt}},envmap:{envMap:{value:null},envMapRotation:{value:new Jt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Jt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Jt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Jt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Jt},normalScale:{value:new Ft(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Jt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Jt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Jt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Jt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ct(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0},uvTransform:{value:new Jt}},sprite:{diffuse:{value:new Ct(16777215)},opacity:{value:1},center:{value:new Ft(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Jt},alphaMap:{value:null},alphaMapTransform:{value:new Jt},alphaTest:{value:0}}},gi={basic:{uniforms:pn([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.fog]),vertexShader:oe.meshbasic_vert,fragmentShader:oe.meshbasic_frag},lambert:{uniforms:pn([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Ct(0)},envMapIntensity:{value:1}}]),vertexShader:oe.meshlambert_vert,fragmentShader:oe.meshlambert_frag},phong:{uniforms:pn([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Ct(0)},specular:{value:new Ct(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:oe.meshphong_vert,fragmentShader:oe.meshphong_frag},standard:{uniforms:pn([At.common,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.roughnessmap,At.metalnessmap,At.fog,At.lights,{emissive:{value:new Ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag},toon:{uniforms:pn([At.common,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.gradientmap,At.fog,At.lights,{emissive:{value:new Ct(0)}}]),vertexShader:oe.meshtoon_vert,fragmentShader:oe.meshtoon_frag},matcap:{uniforms:pn([At.common,At.bumpmap,At.normalmap,At.displacementmap,At.fog,{matcap:{value:null}}]),vertexShader:oe.meshmatcap_vert,fragmentShader:oe.meshmatcap_frag},points:{uniforms:pn([At.points,At.fog]),vertexShader:oe.points_vert,fragmentShader:oe.points_frag},dashed:{uniforms:pn([At.common,At.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:oe.linedashed_vert,fragmentShader:oe.linedashed_frag},depth:{uniforms:pn([At.common,At.displacementmap]),vertexShader:oe.depth_vert,fragmentShader:oe.depth_frag},normal:{uniforms:pn([At.common,At.bumpmap,At.normalmap,At.displacementmap,{opacity:{value:1}}]),vertexShader:oe.meshnormal_vert,fragmentShader:oe.meshnormal_frag},sprite:{uniforms:pn([At.sprite,At.fog]),vertexShader:oe.sprite_vert,fragmentShader:oe.sprite_frag},background:{uniforms:{uvTransform:{value:new Jt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:oe.background_vert,fragmentShader:oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Jt}},vertexShader:oe.backgroundCube_vert,fragmentShader:oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:oe.cube_vert,fragmentShader:oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:oe.equirect_vert,fragmentShader:oe.equirect_frag},distance:{uniforms:pn([At.common,At.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:oe.distance_vert,fragmentShader:oe.distance_frag},shadow:{uniforms:pn([At.lights,At.fog,{color:{value:new Ct(0)},opacity:{value:1}}]),vertexShader:oe.shadow_vert,fragmentShader:oe.shadow_frag}};gi.physical={uniforms:pn([gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Jt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Jt},clearcoatNormalScale:{value:new Ft(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Jt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Jt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Jt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Jt},sheen:{value:0},sheenColor:{value:new Ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Jt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Jt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Jt},transmissionSamplerSize:{value:new Ft},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Jt},attenuationDistance:{value:0},attenuationColor:{value:new Ct(0)},specularColor:{value:new Ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Jt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Jt},anisotropyVector:{value:new Ft},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Jt}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag};var kl={r:0,b:0,g:0},Yg=new ee,_d=new Jt;_d.set(-1,0,0,0,1,0,0,0,1);function Zg(i,t,e,n,s,r){let o=new Ct(0),a=s===!0?0:1,l,c,h=null,f=0,u=null,d=new WeakMap,p=null;function x(E){let b=E.isScene===!0?E.background:null;if(b&&b.isTexture){let _=b.mapping;(_===Ci||_===Yi||_===ro||_===oo)&&E.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(E):b=t.get(b)}return b}function m(E){let b=E.background,_=d.get(E);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},d.set(E,_));let S=E.backgroundBlurriness;if(_.texture!==b||_.version!==b.pmremVersion||_.blurriness!==S){let P=b.image;if(!(P&&(b.isCubeTexture===!0?P.length===6&&P.includes(void 0)===!1:P.height>0)))return null;p===null&&(p=new Ih(i)),_.renderTarget=p.fromTexture(b,S,_.renderTarget),_.texture!==b&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),b.addEventListener("dispose",_.onTextureDispose),_.texture=b),_.version=b.pmremVersion,_.blurriness=S}return _.renderTarget.texture}function g(E){let b=!1,_=x(E);_===null?y(o,a):_&&_.isColor&&(y(_,1),b=!0);let S=i.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(E,b){let _=x(b);_&&_.isCubeTexture?(c===void 0&&(c=new $t(new fn(1,1,1),new Ce({name:"BackgroundCubeMaterial",uniforms:gs(gi.backgroundCube.uniforms),vertexShader:gi.backgroundCube.vertexShader,fragmentShader:gi.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(S,P,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Yg.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(_d),c.material.toneMapped=le.getTransfer(_.colorSpace)!==me,(h!==_||f!==_.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,u=i.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new $t(new Ai(2,2),new Ce({name:"BackgroundMaterial",uniforms:gs(gi.background.uniforms),vertexShader:gi.background.vertexShader,fragmentShader:gi.background.fragmentShader,side:Xi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=le.getTransfer(_.colorSpace)!==me,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=_,f=_.version,u=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function y(E,b){E.getRGB(kl,wh(i)),e.buffers.color.setClear(kl.r,kl.g,kl.b,b,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(E,b=1){o.set(E),a=b,y(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(E){a=E,y(o,a)},render:g,addToRenderList:v,dispose:M}}function Kg(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,o=!1;function a(F,D,U,B,H){let j=!1,X=f(F,B,U,D);r!==X&&(r=X,c(r.object)),j=d(F,B,U,H),j&&p(F,B,U,H),H!==null&&t.update(H,i.ELEMENT_ARRAY_BUFFER),(j||o)&&(o=!1,M(F,D,U,B),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function l(){return i.createVertexArray()}function c(F){return i.bindVertexArray(F)}function h(F){return i.deleteVertexArray(F)}function f(F,D,U,B){let H=B.wireframe===!0,j=n[D.id];j===void 0&&(j={},n[D.id]=j);let X=F.isInstancedMesh===!0?F.id:0,st=j[X];st===void 0&&(st={},j[X]=st);let K=st[U.id];K===void 0&&(K={},st[U.id]=K);let tt=K[H];return tt===void 0&&(tt=u(l()),K[H]=tt),tt}function u(F){let D=[],U=[],B=[];for(let H=0;H<e;H++)D[H]=0,U[H]=0,B[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:U,attributeDivisors:B,object:F,attributes:{},index:null}}function d(F,D,U,B){let H=r.attributes,j=D.attributes,X=0,st=U.getAttributes();for(let K in st)if(st[K].location>=0){let ht=H[K],Et=j[K];if(Et===void 0&&(K==="instanceMatrix"&&F.instanceMatrix&&(Et=F.instanceMatrix),K==="instanceColor"&&F.instanceColor&&(Et=F.instanceColor)),ht===void 0||ht.attribute!==Et||Et&&ht.data!==Et.data)return!0;X++}return r.attributesNum!==X||r.index!==B}function p(F,D,U,B){let H={},j=D.attributes,X=0,st=U.getAttributes();for(let K in st)if(st[K].location>=0){let ht=j[K];ht===void 0&&(K==="instanceMatrix"&&F.instanceMatrix&&(ht=F.instanceMatrix),K==="instanceColor"&&F.instanceColor&&(ht=F.instanceColor));let Et={};Et.attribute=ht,ht&&ht.data&&(Et.data=ht.data),H[K]=Et,X++}r.attributes=H,r.attributesNum=X,r.index=B}function x(){let F=r.newAttributes;for(let D=0,U=F.length;D<U;D++)F[D]=0}function m(F){g(F,0)}function g(F,D){let U=r.newAttributes,B=r.enabledAttributes,H=r.attributeDivisors;U[F]=1,B[F]===0&&(i.enableVertexAttribArray(F),B[F]=1),H[F]!==D&&(i.vertexAttribDivisor(F,D),H[F]=D)}function v(){let F=r.newAttributes,D=r.enabledAttributes;for(let U=0,B=D.length;U<B;U++)D[U]!==F[U]&&(i.disableVertexAttribArray(U),D[U]=0)}function y(F,D,U,B,H,j,X){X===!0?i.vertexAttribIPointer(F,D,U,H,j):i.vertexAttribPointer(F,D,U,B,H,j)}function M(F,D,U,B){x();let H=B.attributes,j=U.getAttributes(),X=D.defaultAttributeValues;for(let st in j){let K=j[st];if(K.location>=0){let tt=H[st];if(tt===void 0&&(st==="instanceMatrix"&&F.instanceMatrix&&(tt=F.instanceMatrix),st==="instanceColor"&&F.instanceColor&&(tt=F.instanceColor)),tt!==void 0){let ht=tt.normalized,Et=tt.itemSize,jt=t.get(tt);if(jt===void 0)continue;let Q=jt.buffer,mt=jt.type,It=jt.bytesPerElement,Ot=mt===i.INT||mt===i.UNSIGNED_INT||tt.gpuType===Qa;if(tt.isInterleavedBufferAttribute){let xt=tt.data,Zt=xt.isInterleavedBuffer===!0?xt.stride:xt.itemSize,De=tt.offset;if(xt.isInstancedInterleavedBuffer||xt.isInstancedBufferAttribute){for(let Vt=0;Vt<K.locationSize;Vt++)g(K.location+Vt,xt.meshPerAttribute);F.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let Vt=0;Vt<K.locationSize;Vt++)m(K.location+Vt);i.bindBuffer(i.ARRAY_BUFFER,Q);for(let Vt=0;Vt<K.locationSize;Vt++)y(K.location+Vt,Et/K.locationSize,mt,ht,Zt*It,(De+Et/K.locationSize*Vt)*It,Ot)}else{if(tt.isInstancedBufferAttribute){for(let xt=0;xt<K.locationSize;xt++)g(K.location+xt,tt.meshPerAttribute);F.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let xt=0;xt<K.locationSize;xt++)m(K.location+xt);i.bindBuffer(i.ARRAY_BUFFER,Q);for(let xt=0;xt<K.locationSize;xt++)y(K.location+xt,Et/K.locationSize,mt,ht,Et*It,Et/K.locationSize*xt*It,Ot)}}else if(X!==void 0){let ht=X[st];if(ht!==void 0)switch(ht.length){case 2:i.vertexAttrib2fv(K.location,ht);break;case 3:i.vertexAttrib3fv(K.location,ht);break;case 4:i.vertexAttrib4fv(K.location,ht);break;default:i.vertexAttrib1fv(K.location,ht)}}}}v()}function E(){P();for(let F in n){let D=n[F];for(let U in D){let B=D[U];for(let H in B){let j=B[H];for(let X in j)h(j[X].object),delete j[X];delete B[H]}}delete n[F]}}function b(F){if(n[F.id]===void 0)return;let D=n[F.id];for(let U in D){let B=D[U];for(let H in B){let j=B[H];for(let X in j)h(j[X].object),delete j[X];delete B[H]}}delete n[F.id]}function _(F){for(let D in n){let U=n[D];for(let B in U){let H=U[B];if(H[F.id]===void 0)continue;let j=H[F.id];for(let X in j)h(j[X].object),delete j[X];delete H[F.id]}}}function S(F){for(let D in n){let U=n[D],B=F.isInstancedMesh===!0?F.id:0,H=U[B];if(H!==void 0){for(let j in H){let X=H[j];for(let st in X)h(X[st].object),delete X[st];delete H[j]}delete U[B],Object.keys(U).length===0&&delete n[D]}}}function P(){A(),o=!0,r!==s&&(r=s,c(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:P,resetDefaultState:A,dispose:E,releaseStatesOfGeometry:b,releaseStatesOfObject:S,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function $g(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Jg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==Qn&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let S=_===Ve&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==wn&&_!==Pn&&!S&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Wt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Wt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Wt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:M,maxSamples:E,samples:b}}function jg(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Jn,a=new Jt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||s;return s=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let p=f.clippingPlanes,x=f.clipIntersection,m=f.clipShadows,g=i.get(f);if(!s||p===null||p.length===0||r&&!m)r?h(null):c();else{let v=r?0:n,y=v*4,M=g.clippingState||null;l.value=M,M=h(p,u,y,d);for(let E=0;E!==y;++E)M[E]=e[E];g.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,p){let x=f!==null?f.length:0,m=null;if(x!==0){if(m=l.value,p!==!0||m===null){let g=d+x*4,v=u.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<g)&&(m=new Float32Array(g));for(let y=0,M=d;y!==x;++y,M+=4)o.copy(f[y]).applyMatrix4(v,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,m}}var Qf=256,Qg=3,tx=20,vd=256,yd=16,ex=3,nx=new k,ix=new Ct,ir=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Bl(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=nx}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let f=l.autoClear,u=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(ix));let m=new js(n,s,h);return m.position.copy(a),m.update(l,t),l.autoClear=f,l.autoClearColor=u,l.autoClearDepth=d,l.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Qf,Fl(t))}_fromTexture(t,e){t.mapping===Ci||t.mapping===Yi?this._setSize(t.image.length===0?Qf:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Hl(t,!1,!1),n=Math.log2(t)-Qg;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Hl(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=sx(),this._integrationMaterial=rx());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/yd);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-ex)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(vd*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=ox());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function sx(){return sr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${vd}u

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
	`)}function rx(){return sr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:yd}},`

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
	`)}function ox(){return sr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${tx}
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
	`)}function ax(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,d=!1){return u==null?null:d?o(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===ro||d===oo)if(t.has(u)){let p=t.get(u).texture;return a(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let x=new xo(p.height);return x.fromEquirectangularTexture(i,u),t.set(u,x),u.addEventListener("dispose",c),a(x.texture,u.mapping)}else return null}}return u}function o(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,p=d===ro||d===oo,x=d===Ci||d===Yi;if(p||x){let m=e.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new ir(i)),m=p?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),m.texture;if(m!==void 0)return m.texture;{let v=u.image;return p&&v&&v.height>0||x&&v&&l(v)?(n===null&&(n=new ir(i)),m=p?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function a(u,d){return d===ro?u.mapping=Ci:d===oo&&(u.mapping=Yi),u}function l(u){let d=0,p=6;for(let x=0;x<p;x++)u[x]!==void 0&&d++;return d===p}function c(u){let d=u.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function lx(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&oi("WebGLRenderer: "+n+" extension not supported."),s}}}function cx(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),e.memory.geometries++),x}function h(p){let x=p.attributes;for(let m in x)t.update(x[m],i.ARRAY_BUFFER)}function f(p){let x=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let v=x!==null?x.count:m.count-1,y=m.count>=65535?Lr:zr,M=new y(Math.ceil(v/3)*6,1),E=M.array;if(x!==null){let _=x.array;g=x.version;for(let S=0,P=0;S<v;S+=3){let A=_[S+0],F=_[S+1],D=_[S+2];E[P++]=A,E[P++]=F,E[P++]=F,E[P++]=D,E[P++]=D,E[P++]=A}}else{g=m.version;for(let _=0,S=0;_<v;_+=3){let P=_+0,A=_+1,F=_+2;E[S++]=P,E[S++]=A,E[S++]=A,E[S++]=F,E[S++]=F,E[S++]=P}}M.version=g;let b=r.get(p);b&&t.remove(b),r.set(p,M)}function u(p){let x=r.get(p);if(x){let m=p.index;m!==null&&x.version<m.version&&f(p)}else f(p);return r.get(p)}function d(){for(let p in s){let x=s[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:u,dispose:d}}function hx(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,u){i.drawElements(n,u,r,f*o),e.update(u,n,1)}function c(f,u,d){d!==0&&(i.drawElementsInstanced(n,u,r,f*o,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let x=0;for(let m=0;m<d;m++)x+=u[m];e.update(x,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function ux(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:Yt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function fx(i,t,e){let n=new WeakMap,s=new Te;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(a);if(u===void 0||u.count!==f){let P=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",P)};u!==void 0&&u.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],y=0;d===!0&&(y=1),p===!0&&(y=2),x===!0&&(y=3);let M=a.attributes.position.count*y,E=1;M>t.maxTextureSize&&(E=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let b=new Float32Array(M*E*4*f),_=new Rr(b,M,E,f);_.type=Pn,_.needsUpdate=!0;let S=y*4;for(let A=0;A<f;A++){let F=m[A],D=g[A],U=v[A],B=M*E*4*A;for(let H=0;H<F.count;H++){let j=H*S;d===!0&&(s.fromBufferAttribute(F,H),b[B+j+0]=s.x,b[B+j+1]=s.y,b[B+j+2]=s.z,b[B+j+3]=0),p===!0&&(s.fromBufferAttribute(D,H),b[B+j+4]=s.x,b[B+j+5]=s.y,b[B+j+6]=s.z,b[B+j+7]=0),x===!0&&(s.fromBufferAttribute(U,H),b[B+j+8]=s.x,b[B+j+9]=s.y,b[B+j+10]=s.z,b[B+j+11]=U.itemSize===4?s.w:1)}}u={count:f,texture:_,size:new Ft(M,E)},n.set(a,u),a.addEventListener("dispose",P)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function dx(i,t,e,n,s){let r=new WeakMap;function o(c){let h=s.render.frame,f=c.geometry,u=t.get(c,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var px={[Qr]:"LINEAR_TONE_MAPPING",[to]:"REINHARD_TONE_MAPPING",[eo]:"CINEON_TONE_MAPPING",[ds]:"ACES_FILMIC_TONE_MAPPING",[io]:"AGX_TONE_MAPPING",[so]:"NEUTRAL_TONE_MAPPING",[no]:"CUSTOM_TONE_MAPPING"};function mx(i,t,e,n,s,r){let o=new Fe(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new ye;h.setAttribute("position",new Gt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Gt([0,2,0,0,2,0],2));let f=new $s({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new $t(h,f),d=new hs(-1,1,1,-1,0,1),p=null,x=null,m=!1,g,v=null,y=[],M=!1,E=performance.now();this.setSize=function(b,_){o.setSize(b,_),a!==null&&a.setSize(b,_),l!==null&&l.setSize(b,_);for(let S=0;S<y.length;S++){let P=y[S];P.setSize&&P.setSize(b,_)}},this.setEffects=function(b){y=b,M=y.length>0&&y[0].isRenderPass===!0;let _=o.width,S=o.height;y.length>0&&a===null&&(a=new Fe(_,S,{type:Ve,depthBuffer:!1,stencilBuffer:!1}),l=new Fe(_,S,{type:Ve,depthBuffer:!1,stencilBuffer:!1}));let P=s===!0&&y.some(A=>A.needsDepthTexture===!0);P!==(o.depthTexture!==null)&&(P===!0&&c===null&&(c=new Ei(_,S),r===!0&&(c.format=pi,c.type=ms)),o.dispose(),o.depthTexture=P?c:null,o.resolveDepthBuffer=P,o.storeMultisampledDepthBuffer=P);for(let A=0;A<y.length;A++){let F=y[A];F.setSize&&F.setSize(_,S),P&&F.needsDepthTexture===!0&&F.setDepthTexture&&F.setDepthTexture(c)}},this.begin=function(b,_){if(m||b.toneMapping===di&&y.length===0)return!1;if(v=_,_!==null){let S=_.width,P=_.height;(o.width!==S||o.height!==P)&&this.setSize(S,P)}return M===!1&&b.setRenderTarget(o),g=b.toneMapping,b.toneMapping=di,!0},this.hasRenderPass=function(){return M},this.end=function(b){b.toneMapping=g,m=!0;let _=performance.now(),S=(_-E)/1e3;E=_;let P=o,A=a;for(let F=0;F<y.length;F++){let D=y[F];D.enabled!==!1&&(D.render(b,A,P,S),D.needsSwap!==!1&&(P=A,A=A===a?l:a))}if(p!==b.outputColorSpace||x!==b.toneMapping){p=b.outputColorSpace,x=b.toneMapping,f.defines={},le.getTransfer(p)===me&&(f.defines.SRGB_TRANSFER="");let F=px[x];F&&(f.defines[F]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=P.texture,b.setRenderTarget(v),b.render(u,d),v=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),f.dispose()}}var Md=new Mn,bd=new Ei(1,1),Sd=new kr(1),wd=new Rr,Ed=new Ca,Td=new Fr,td=[],ed=[],nd=new Float32Array(16),id=new Float32Array(9),sd=new Float32Array(4);function rr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=td[s];if(r===void 0&&(r=new Float32Array(s),td[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ye(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ze(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Vl(i,t){let e=ed[t];e===void 0&&(e=new Int32Array(t),ed[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function gx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function xx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2fv(this.addr,t),Ze(e,t)}}function _x(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ye(e,t))return;i.uniform3fv(this.addr,t),Ze(e,t)}}function vx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4fv(this.addr,t),Ze(e,t)}}function yx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,n))return;sd.set(n),i.uniformMatrix2fv(this.addr,!1,sd),Ze(e,n)}}function Mx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,n))return;id.set(n),i.uniformMatrix3fv(this.addr,!1,id),Ze(e,n)}}function bx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ye(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ze(e,t)}else{if(Ye(e,n))return;nd.set(n),i.uniformMatrix4fv(this.addr,!1,nd),Ze(e,n)}}function Sx(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function wx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2iv(this.addr,t),Ze(e,t)}}function Ex(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;i.uniform3iv(this.addr,t),Ze(e,t)}}function Tx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4iv(this.addr,t),Ze(e,t)}}function Ax(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Rx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ye(e,t))return;i.uniform2uiv(this.addr,t),Ze(e,t)}}function Cx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ye(e,t))return;i.uniform3uiv(this.addr,t),Ze(e,t)}}function Ix(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ye(e,t))return;i.uniform4uiv(this.addr,t),Ze(e,t)}}function Wl(i){return i.version===0&&(i.compareFunction=yh,i.needsUpdate=!0),i}function Px(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Wl(bd):r=Md,e.setTexture2D(t||r,s)}function zx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Ed,s)}function Lx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Wl(Sd):r=Td,e.setTextureCube(t||r,s)}function Dx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||wd,s)}function Nx(i){switch(i){case 5126:return gx;case 35664:return xx;case 35665:return _x;case 35666:return vx;case 35674:return yx;case 35675:return Mx;case 35676:return bx;case 5124:case 35670:return Sx;case 35667:case 35671:return wx;case 35668:case 35672:return Ex;case 35669:case 35673:return Tx;case 5125:return Ax;case 36294:return Rx;case 36295:return Cx;case 36296:return Ix;case 35678:case 36198:case 36298:case 36306:case 35682:return Px;case 35679:case 36299:case 36307:return zx;case 35680:case 36300:case 36308:case 36293:return Lx;case 36289:case 36303:case 36311:case 36292:return Dx}}function Ux(i,t){i.uniform1fv(this.addr,t)}function Fx(i,t){let e=rr(t,this.size,2);i.uniform2fv(this.addr,e)}function kx(i,t){let e=rr(t,this.size,3);i.uniform3fv(this.addr,e)}function Ox(i,t){let e=rr(t,this.size,4);i.uniform4fv(this.addr,e)}function Bx(i,t){let e=rr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Hx(i,t){let e=rr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Gx(i,t){let e=rr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Vx(i,t){i.uniform1iv(this.addr,t)}function Wx(i,t){i.uniform2iv(this.addr,t)}function Xx(i,t){i.uniform3iv(this.addr,t)}function qx(i,t){i.uniform4iv(this.addr,t)}function Yx(i,t){i.uniform1uiv(this.addr,t)}function Zx(i,t){i.uniform2uiv(this.addr,t)}function Kx(i,t){i.uniform3uiv(this.addr,t)}function $x(i,t){i.uniform4uiv(this.addr,t)}function Jx(i,t,e){let n=this.cache,s=t.length,r=Vl(e,s);Ye(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Wl(bd):o=Md;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function jx(i,t,e){let n=this.cache,s=t.length,r=Vl(e,s);Ye(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Ed,r[o])}function Qx(i,t,e){let n=this.cache,s=t.length,r=Vl(e,s);Ye(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Wl(Sd):o=Td;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function t_(i,t,e){let n=this.cache,s=t.length,r=Vl(e,s);Ye(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||wd,r[o])}function e_(i){switch(i){case 5126:return Ux;case 35664:return Fx;case 35665:return kx;case 35666:return Ox;case 35674:return Bx;case 35675:return Hx;case 35676:return Gx;case 5124:case 35670:return Vx;case 35667:case 35671:return Wx;case 35668:case 35672:return Xx;case 35669:case 35673:return qx;case 5125:return Yx;case 36294:return Zx;case 36295:return Kx;case 36296:return $x;case 35678:case 36198:case 36298:case 36306:case 35682:return Jx;case 35679:case 36299:case 36307:return jx;case 35680:case 36300:case 36308:case 36293:return Qx;case 36289:case 36303:case 36311:case 36292:return t_}}var Ph=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Nx(e.type)}},zh=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=e_(e.type)}},Lh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Rh=/(\w+)(\])?(\[|\.)?/g;function rd(i,t){i.seq.push(t),i.map[t.id]=t}function n_(i,t,e){let n=i.name,s=n.length;for(Rh.lastIndex=0;;){let r=Rh.exec(n),o=Rh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){rd(e,c===void 0?new Ph(a,i,t):new zh(a,i,t));break}else{let f=e.map[a];f===void 0&&(f=new Lh(a),rd(e,f)),e=f}}}var nr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);n_(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function od(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var i_=37297,s_=0;function r_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var ad=new Jt;function o_(i){le._getMatrix(ad,le.workingColorSpace,i);let t=`mat3( ${ad.elements.map(e=>e.toFixed(4))} )`;switch(le.getTransfer(i)){case Er:return[t,"LinearTransferOETF"];case me:return[t,"sRGBTransferOETF"];default:return Wt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function ld(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+r_(i.getShaderSource(t),a)}else return r}function a_(i,t){let e=o_(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var l_={[Qr]:"Linear",[to]:"Reinhard",[eo]:"Cineon",[ds]:"ACESFilmic",[io]:"AgX",[so]:"Neutral",[no]:"Custom"};function c_(i,t){let e=l_[t];return e===void 0?(Wt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Ol=new k;function h_(){le.getLuminanceCoefficients(Ol);let i=Ol.x.toFixed(4),t=Ol.y.toFixed(4),e=Ol.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function u_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(go).join(`
`)}function f_(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function d_(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function go(i){return i!==""}function cd(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function hd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var p_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Dh(i){return i.replace(p_,m_)}function m_(i,t){let e=oe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Dh(e)}var g_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ud(i){return i.replace(g_,x_)}function x_(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function fd(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var __={[us]:"SHADOWMAP_TYPE_PCF",[Qs]:"SHADOWMAP_TYPE_VSM"};function v_(i){return __[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var y_={[Yi]:"ENVMAP_MODE_REFRACTION"};function M_(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":y_[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var b_={[ch]:"ENVMAP_BLENDING_MULTIPLY",[Pf]:"ENVMAP_BLENDING_MIX",[zf]:"ENVMAP_BLENDING_ADD"};function S_(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":b_[i.combine]||"ENVMAP_BLENDING_NONE"}function w_(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=v_(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=M_(e),f=S_(e),u=u_(e),d=f_(r),p=s.createProgram(),x,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(go).join(`
`),x.length>0&&(x+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(go).join(`
`),m.length>0&&(m+=`
`)):(x=[fd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(go).join(`
`),m=[fd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==di?"#define TONE_MAPPING":"",e.toneMapping!==di?oe.tonemapping_pars_fragment:"",e.toneMapping!==di?c_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",oe.colorspace_pars_fragment,a_("linearToOutputTexel",e.outputColorSpace),h_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(go).join(`
`)),o=Dh(o),o=cd(o,e),o=hd(o,e),a=Dh(a),a=cd(a,e),a=hd(a,e),o=ud(o),a=ud(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,m=["#define varying in",e.glslVersion===Mh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Mh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=g+x+o,y=g+m+a,M=od(s,s.VERTEX_SHADER,v),E=od(s,s.FRAGMENT_SHADER,y);s.attachShader(p,M),s.attachShader(p,E),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(A){if(i.debug.checkShaderErrors){let F=s.getProgramInfoLog(p)||"",D=s.getShaderInfoLog(M)||"",U=s.getShaderInfoLog(E)||"",B=F.trim(),H=D.trim(),j=U.trim(),X=!0,st=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,M,E);else{let K=ld(s,M,"vertex"),tt=ld(s,E,"fragment");Yt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+B+`
`+K+`
`+tt)}else B!==""?Wt("WebGLProgram: Program Info Log:",B):(H===""||j==="")&&(st=!1);st&&(A.diagnostics={runnable:X,programLog:B,vertexShader:{log:H,prefix:x},fragmentShader:{log:j,prefix:m}})}s.deleteShader(M),s.deleteShader(E),_=new nr(s,p),S=d_(s,p)}let _;this.getUniforms=function(){return _===void 0&&b(this),_};let S;this.getAttributes=function(){return S===void 0&&b(this),S};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=s.getProgramParameter(p,i_)),P},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=s_++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=E,this}var E_=0,Nh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Uh(t),e.set(t,n)),n}},Uh=class{constructor(t){this.id=E_++,this.code=t,this.usedTimes=0}};function T_(i){return i===Zi||i===uo||i===fo}function A_(i,t,e,n,s,r){let o=new Cr,a=new Nh,l=new Set,c=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,S,P,A,F,D){let U=A.fog,B=F.geometry,H=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,j=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,X=t.get(_.envMap||H,j),st=u[_.type],K=n.precision;_.precision!==null&&(K=n.getMaxPrecision(_.precision),K!==_.precision&&Wt("WebGLProgram.getParameters:",_.precision,"not supported, using",K,"instead."));let tt=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ht=tt!==void 0?tt.length:0,Et=0;B.morphAttributes.position!==void 0&&(Et=1),B.morphAttributes.normal!==void 0&&(Et=2),B.morphAttributes.color!==void 0&&(Et=3);let jt,Q,mt,It;if(st){let St=gi[st];jt=St.vertexShader,Q=St.fragmentShader}else{jt=_.vertexShader,Q=_.fragmentShader;let St=a.getVertexShaderStage(_),re=a.getFragmentShaderStage(_);a.update(_,St,re),mt=St.id,It=re.id}let Ot=i.getRenderTarget(),xt=i.state.buffers.depth.getReversed(),Zt=F.isInstancedMesh===!0,De=F.isBatchedMesh===!0,Vt=!!_.map,C=!!_.matcap,R=!!X,z=R&&X.isPMREMTexture===!0,G=!!_.aoMap,V=!!_.lightMap,W=!!_.bumpMap&&_.wireframe===!1,J=!!_.normalMap,ut=!!_.displacementMap,Tt=!!_.emissiveMap,Pt=!!_.metalnessMap,Ht=!!_.roughnessMap,se=_.anisotropy>0,N=_.clearcoat>0,Se=_.diffuseRoughness>0,de=_.dispersion>0,_e=_.retroreflectivity>0,dt=_.iridescence>0,We=_.sheen>0,Xt=_.transmission>0,Qt=se&&!!_.anisotropyMap,I=N&&!!_.clearcoatMap,w=N&&!!_.clearcoatNormalMap,q=N&&!!_.clearcoatRoughnessMap,ot=Se&&!!_.diffuseRoughnessMap,rt=dt&&!!_.iridescenceMap,pt=dt&&!!_.iridescenceThicknessMap,_t=We&&!!_.sheenColorMap,nt=We&&!!_.sheenRoughnessMap,it=!!_.specularMap,gt=!!_.specularColorMap,Lt=!!_.specularIntensityMap,L=Xt&&!!_.transmissionMap,et=Xt&&!!_.thicknessMap,at=!!_.gradientMap,ft=!!_.alphaMap,Mt=_.alphaTest>0,bt=!!_.alphaHash,qt=!!_.extensions,lt=di;_.toneMapped&&(Ot===null||Ot.isXRRenderTarget===!0)&&(lt=i.toneMapping);let ne=z?X.isCompressedCubeTexture?X.image[0].mipmaps:X.mipmaps:null,kt={shaderID:st,shaderType:_.type,shaderName:_.name,vertexShader:jt,fragmentShader:Q,defines:_.defines,customVertexShaderID:mt,customFragmentShaderID:It,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:K,batching:De,batchingColor:De&&F._colorsTexture!==null,instancing:Zt,instancingColor:Zt&&F.instanceColor!==null,instancingMorph:Zt&&F.morphTexture!==null,outputColorSpace:Ot===null?i.outputColorSpace:Ot.isXRRenderTarget===!0?Ot.texture.colorSpace:le.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Vt,matcap:C,envMap:R,envMapMode:R&&X.mapping,envMapPMREM:z,envMapMaxLod:z?ne.length-1:null,envMapSize:z?ne[0].width:null,aoMap:G,lightMap:V,bumpMap:W,normalMap:J,displacementMap:ut,emissiveMap:Tt,normalMapObjectSpace:J&&_.normalMapType===Nf,normalMapTangentSpace:J&&_.normalMapType===Ul,packedNormalMap:J&&_.normalMapType===Ul&&T_(_.normalMap.format),metalnessMap:Pt,roughnessMap:Ht,anisotropy:se,anisotropyMap:Qt,clearcoat:N,clearcoatMap:I,clearcoatNormalMap:w,clearcoatRoughnessMap:q,diffuseRoughness:Se,diffuseRoughnessMap:ot,dispersion:de,retroreflection:_e,iridescence:dt,iridescenceMap:rt,iridescenceThicknessMap:pt,sheen:We,sheenColorMap:_t,sheenRoughnessMap:nt,specularMap:it,specularColorMap:gt,specularIntensityMap:Lt,transmission:Xt,transmissionMap:L,thicknessMap:et,gradientMap:at,opaque:_.transparent===!1&&_.blending===tr&&_.alphaToCoverage===!1,alphaMap:ft,alphaTest:Mt,alphaHash:bt,combine:_.combine,mapUv:Vt&&d(_.map.channel),aoMapUv:G&&d(_.aoMap.channel),lightMapUv:V&&d(_.lightMap.channel),bumpMapUv:W&&d(_.bumpMap.channel),normalMapUv:J&&d(_.normalMap.channel),displacementMapUv:ut&&d(_.displacementMap.channel),emissiveMapUv:Tt&&d(_.emissiveMap.channel),metalnessMapUv:Pt&&d(_.metalnessMap.channel),roughnessMapUv:Ht&&d(_.roughnessMap.channel),anisotropyMapUv:Qt&&d(_.anisotropyMap.channel),clearcoatMapUv:I&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:w&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ot&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:rt&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:pt&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:_t&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:nt&&d(_.sheenRoughnessMap.channel),specularMapUv:it&&d(_.specularMap.channel),specularColorMapUv:gt&&d(_.specularColorMap.channel),specularIntensityMapUv:Lt&&d(_.specularIntensityMap.channel),transmissionMapUv:L&&d(_.transmissionMap.channel),thicknessMapUv:et&&d(_.thicknessMap.channel),alphaMapUv:ft&&d(_.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(J||se),vertexNormals:!!B.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:F.isPoints===!0&&!!B.attributes.uv&&(Vt||ft),fog:!!U,useFog:_.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||B.attributes.normal===void 0&&J===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:xt,skinning:F.isSkinnedMesh===!0,hasPositionAttribute:B.attributes.position!==void 0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:ht,morphTextureStride:Et,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:D.filter(St=>St.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:lt,decodeVideoTexture:Vt&&_.map.isVideoTexture===!0&&le.getTransfer(_.map.colorSpace)===me,decodeVideoTextureEmissive:Tt&&_.emissiveMap.isVideoTexture===!0&&le.getTransfer(_.emissiveMap.colorSpace)===me,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===sn,flipSided:_.side===nn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:qt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(qt&&_.extensions.multiDraw===!0||De)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return kt.vertexUv1s=l.has(1),kt.vertexUv2s=l.has(2),kt.vertexUv3s=l.has(3),l.clear(),kt}function x(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let P in _.defines)S.push(P),S.push(_.defines[P]);return _.isRawShaderMaterial===!1&&(m(S,_),g(S,_)),S.push(_.customProgramCacheKey),S.join()}function m(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapPMREM),_.push(S.envMapMaxLod),_.push(S.envMapSize),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.diffuseRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.numSunLights),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numSunLightShadows),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbeGrids),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function g(_,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.retroreflection&&o.enable(24),S.diffuseRoughness&&o.enable(25),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),S.packedNormalMap&&o.enable(22),S.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),S.numLightProbeGrids>0&&o.enable(22),S.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function v(_){let S=u[_.type],P;if(S){let A=gi[S];P=Pi.clone(A.uniforms)}else P=_.uniforms;return P}function y(_,S){let P=h.get(S);return P!==void 0?++P.usedTimes:(P=new w_(i,S,_,s),c.push(P),h.set(S,P)),P}function M(_){if(--_.usedTimes===0){let S=c.indexOf(_);c[S]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function E(_){a.remove(_)}function b(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:v,acquireProgram:y,releaseProgram:M,releaseShaderCache:E,programs:c,dispose:b}}function R_(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function C_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function dd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function pd(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function a(u,d,p,x,m,g){let v=i[t];return v===void 0?(v={id:u.id,object:u,geometry:d,material:p,materialVariant:o(u),groupOrder:x,renderOrder:u.renderOrder,z:m,group:g},i[t]=v):(v.id=u.id,v.object=u,v.geometry=d,v.material=p,v.materialVariant=o(u),v.groupOrder=x,v.renderOrder=u.renderOrder,v.z=m,v.group=g),t++,v}function l(u,d,p,x,m,g,v){v.reversedDepth===!0&&(m=-m);let y=a(u,d,p,x,m,g);p.transmission>0?n.push(y):p.transparent===!0?s.push(y):e.push(y)}function c(u,d,p,x,m,g){let v=a(u,d,p,x,m,g);p.transmission>0?n.unshift(v):p.transparent===!0?s.unshift(v):e.unshift(v)}function h(u,d){e.length>1&&e.sort(u||C_),n.length>1&&n.sort(d||dd),s.length>1&&s.sort(d||dd)}function f(){for(let u=t,d=i.length;u<d;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:f,sort:h}}function I_(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new pd,i.set(n,[o])):s>=r.length?(o=new pd,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function P_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new k,color:new Ct};break;case"SpotLight":e={position:new k,direction:new k,color:new Ct,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new Ct,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new Ct,groundColor:new Ct};break;case"RectAreaLight":e={color:new Ct,position:new k,halfWidth:new k,halfHeight:new k};break}return i[t.id]=e,e}}}function z_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ft,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var L_=0;function D_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function N_(i){let t=new P_,e=z_(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new k,r=new ee,o=new ee;function a(c){let h=0,f=0,u=0,d=0,p=0,x=0,m=0,g=0,v=0,y=0,M=0,E=0,b=0,_=0,S=0,P=0;c.sort(D_);for(let F=0,D=c.length;F<D;F++){let U=c[F],B=U.color,H=U.intensity,j=U.distance,X=null;if(U.shadow&&U.shadow.map&&(U.shadow.map.texture.format===Zi?X=U.shadow.map.texture:X=U.shadow.map.depthTexture||U.shadow.map.texture),U.isAmbientLight)h+=B.r*H,f+=B.g*H,u+=B.b*H;else if(U.isSunLight){let st=t.get(U);if(st.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let K=U.shadow,tt=e.get(U);tt.shadowIntensity=K.intensity,tt.shadowBias=K.bias,tt.shadowNormalBias=K.normalBias,tt.shadowRadius=K.radius,tt.shadowMapSize.copy(K.mapSize).multiply(K.getFrameExtents()),n.sunShadow[p]=tt,n.sunShadowMap[p]=X;let ht=K.getViewportCount();for(let Et=0;Et<ht;Et++)n.sunShadowMatrix[x+Et]=K.getMatrix(Et),n.sunShadowCascade[x+Et]=K._cascadeData[Et];x+=ht,p++}n.sun[d]=st,d++}else if(U.isDirectionalLight){let st=t.get(U);if(st.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let K=U.shadow,tt=e.get(U);tt.shadowIntensity=K.intensity,tt.shadowBias=K.bias,tt.shadowNormalBias=K.normalBias,tt.shadowRadius=K.radius,tt.shadowMapSize=K.mapSize,n.directionalShadow[m]=tt,n.directionalShadowMap[m]=X,n.directionalShadowMatrix[m]=U.shadow.matrix,E++}n.directional[m]=st,m++}else if(U.isSpotLight){let st=t.get(U);st.position.setFromMatrixPosition(U.matrixWorld),st.color.copy(B).multiplyScalar(H),st.distance=j,st.coneCos=Math.cos(U.angle),st.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),st.decay=U.decay,n.spot[v]=st;let K=U.shadow;if(U.map&&(n.spotLightMap[S]=U.map,S++,K.updateMatrices(U),U.castShadow&&P++),n.spotLightMatrix[v]=K.matrix,U.castShadow){let tt=e.get(U);tt.shadowIntensity=K.intensity,tt.shadowBias=K.bias,tt.shadowNormalBias=K.normalBias,tt.shadowRadius=K.radius,tt.shadowMapSize=K.mapSize,n.spotShadow[v]=tt,n.spotShadowMap[v]=X,_++}v++}else if(U.isRectAreaLight){let st=t.get(U);st.color.copy(B).multiplyScalar(H),st.halfWidth.set(U.width*.5,0,0),st.halfHeight.set(0,U.height*.5,0),n.rectArea[y]=st,y++}else if(U.isPointLight){let st=t.get(U);if(st.color.copy(U.color).multiplyScalar(U.intensity),st.distance=U.distance,st.decay=U.decay,U.castShadow){let K=U.shadow,tt=e.get(U);tt.shadowIntensity=K.intensity,tt.shadowBias=K.bias,tt.shadowNormalBias=K.normalBias,tt.shadowRadius=K.radius,tt.shadowMapSize=K.mapSize,tt.shadowCameraNear=K.camera.near,tt.shadowCameraFar=K.camera.far,n.pointShadow[g]=tt,n.pointShadowMap[g]=X,n.pointShadowMatrix[g]=U.shadow.matrix,b++}n.point[g]=st,g++}else if(U.isHemisphereLight){let st=t.get(U);st.skyColor.copy(U.color).multiplyScalar(H),st.groundColor.copy(U.groundColor).multiplyScalar(H),n.hemi[M]=st,M++}}y>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=At.LTC_FLOAT_1,n.rectAreaLTC2=At.LTC_FLOAT_2):(n.rectAreaLTC1=At.LTC_HALF_1,n.rectAreaLTC2=At.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let A=n.hash;(A.sunLength!==d||A.directionalLength!==m||A.pointLength!==g||A.spotLength!==v||A.rectAreaLength!==y||A.hemiLength!==M||A.numSunShadows!==p||A.numDirectionalShadows!==E||A.numPointShadows!==b||A.numSpotShadows!==_||A.numSpotMaps!==S)&&(n.sun.length=d,n.directional.length=m,n.spot.length=v,n.rectArea.length=y,n.point.length=g,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+S-P,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=P,A.sunLength=d,A.directionalLength=m,A.pointLength=g,A.spotLength=v,A.rectAreaLength=y,A.hemiLength=M,A.numSunShadows=p,A.numDirectionalShadows=E,A.numPointShadows=b,A.numSpotShadows=_,A.numSpotMaps=S,n.version=L_++)}function l(c,h){let f=0,u=0,d=0,p=0,x=0,m=0,g=h.matrixWorldInverse;for(let v=0,y=c.length;v<y;v++){let M=c[v];if(M.isSunLight){let E=n.sun[f];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(g),f++}else if(M.isDirectionalLight){let E=n.directional[u];E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),u++}else if(M.isSpotLight){let E=n.spot[p];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),p++}else if(M.isRectAreaLight){let E=n.rectArea[x];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),o.identity(),r.copy(M.matrixWorld),r.premultiply(g),o.extractRotation(r),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),x++}else if(M.isPointLight){let E=n.point[d];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),d++}else if(M.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:n}}function md(i){let t=new N_(i),e=[],n=[],s=[];function r(f){h.camera=f,e.length=0,n.length=0,s.length=0}function o(f){f.isLightProbeGrid?s.push(f):e.push(f)}function a(f){n.push(f)}function l(){t.setup(e),s.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function c(f){t.setupView(e,f)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function U_(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new md(i),t.set(s,[a])):r>=o.length?(a=new md(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var F_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,k_=`uniform sampler2D shadow_pass;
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
}`,O_=[new k(1,0,0),new k(-1,0,0),new k(0,1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1)],B_=[new k(0,-1,0),new k(0,-1,0),new k(0,0,1),new k(0,0,-1),new k(0,-1,0),new k(0,-1,0)],gd=new ee,mo=new k,Ch=new k;function H_(i,t,e){let n=new Hi,s=new Ft,r=new Ft,o=new Te,a=new Fa,l=new ka,c={},h=e.maxTextureSize,f={[Xi]:nn,[nn]:Xi,[sn]:sn},u=new Ce({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ft},radius:{value:4}},vertexShader:F_,fragmentShader:k_}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let p=new ye;p.setAttribute("position",new Ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new $t(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=us;let g=this.type;this.render=function(b,_,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===pf&&(Wt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=us);let P=i.getRenderTarget(),A=i.getActiveCubeFace(),F=i.getActiveMipmapLevel(),D=i.state;D.setBlending(Ri),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let U=g!==this.type;U&&_.traverse(function(B){B.material&&(Array.isArray(B.material)?B.material.forEach(H=>H.needsUpdate=!0):B.material.needsUpdate=!0)});for(let B=0,H=b.length;B<H;B++){let j=b[B],X=j.shadow;if(X===void 0){Wt("WebGLShadowMap:",j,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);let st=X.getFrameExtents();s.multiply(st),r.copy(X.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/st.x),s.x=r.x*st.x,X.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/st.y),s.y=r.y*st.y,X.mapSize.y=r.y));let K=i.state.buffers.depth.getReversed();if(X.camera._reversedDepth=K,X.map===null||U===!0){if(X.map!==null&&(X.map.depthTexture!==null&&(X.map.depthTexture.dispose(),X.map.depthTexture=null),X.map.dispose()),this.type===Qs){if(j.isPointLight){Wt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}X.map=new Fe(s.x,s.y,{format:Zi,type:Ve,minFilter:yn,magFilter:yn,generateMipmaps:!1}),X.map.texture.name=j.name+".shadowMap",X.map.depthTexture=new Ei(s.x,s.y,Pn),X.map.depthTexture.name=j.name+".shadowMapDepth",X.map.depthTexture.format=ai,X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Le,X.map.depthTexture.magFilter=Le}else j.isPointLight?(X.map=new xo(s.x),X.map.depthTexture=new kr(s.x,jn)):(X.map=new Fe(s.x,s.y),X.map.depthTexture=new Ei(s.x,s.y,jn)),X.map.depthTexture.name=j.name+".shadowMap",X.map.depthTexture.format=ai,this.type===us?(X.map.depthTexture.compareFunction=K?vh:_h,X.map.depthTexture.minFilter=yn,X.map.depthTexture.magFilter=yn):(X.map.depthTexture.compareFunction=null,X.map.depthTexture.minFilter=Le,X.map.depthTexture.magFilter=Le);X.camera.updateProjectionMatrix()}X.map.isWebGLCubeRenderTarget!==!0&&(X.map.width!==s.x||X.map.height!==s.y)&&X.map.setSize(s.x,s.y);let tt=X.map.isWebGLCubeRenderTarget?6:X.getViewportCount();j.isPointLight!==!0&&X.updateMatrices(j,S);let ht=(X.camera.layers.mask&4294967294)!==0?X.camera.layers:S.layers;for(let Et=0;Et<tt;Et++){let jt=X.getCamera(Et);if(j.isPointLight){let Q=X.camera,mt=X.matrix,It=j.distance||Q.far;It!==Q.far&&(Q.far=It,Q.updateProjectionMatrix()),mo.setFromMatrixPosition(j.matrixWorld),Q.position.copy(mo),Ch.copy(Q.position),Ch.add(O_[Et]),Q.up.copy(B_[Et]),Q.lookAt(Ch),Q.updateMatrixWorld(),mt.makeTranslation(-mo.x,-mo.y,-mo.z),gd.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),X._frustum.setFromProjectionMatrix(gd,Q.coordinateSystem,Q.reversedDepth)}if(X.map.isWebGLCubeRenderTarget)i.setRenderTarget(X.map,Et),i.clear();else{Et===0&&(i.setRenderTarget(X.map),i.clear());let Q=X.getViewport(Et);o.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),D.viewport(o)}n=X.getFrustum(Et),M(_,S,jt,j,ht,this.type)}X.isPointLightShadow!==!0&&this.type===Qs&&v(X,S),X.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(P,A,F)};function v(b,_){let S=t.update(x);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null?b.mapPass=new Fe(s.x,s.y,{format:Zi,type:Ve}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(_,null,S,u,x,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(_,null,S,d,x,null)}function y(b,_,S,P){let A=null,F=S.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(F!==void 0)A=F;else if(A=S.isPointLight===!0?l:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let D=A.uuid,U=_.uuid,B=c[D];B===void 0&&(B={},c[D]=B);let H=B[U];H===void 0&&(H=A.clone(),B[U]=H,_.addEventListener("dispose",E)),A=H}if(A.visible=_.visible,A.wireframe=_.wireframe,P===Qs?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:f[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,S.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let D=i.properties.get(A);D.light=S}return A}function M(b,_,S,P,A,F){if(b.visible===!1)return;if(b.layers.test(A)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&F===Qs)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,b.matrixWorld);let B=t.update(b),H=b.material;if(Array.isArray(H)){let j=B.groups;for(let X=0,st=j.length;X<st;X++){let K=j[X],tt=H[K.materialIndex];if(tt&&tt.visible){let ht=y(b,tt,P,F);b.onBeforeShadow(i,b,_,S,B,ht,K),i.renderBufferDirect(S,null,B,ht,b,K),b.onAfterShadow(i,b,_,S,B,ht,K)}}}else if(H.visible){let j=y(b,H,P,F);b.onBeforeShadow(i,b,_,S,B,j,null),i.renderBufferDirect(S,null,B,j,b,null),b.onAfterShadow(i,b,_,S,B,j,null)}}let U=b.children;for(let B=0,H=U.length;B<H;B++)M(U[B],_,S,P,A,F)}function E(b){b.target.removeEventListener("dispose",E);for(let S in c){let P=c[S],A=b.target.uuid;A in P&&(P[A].dispose(),delete P[A])}}}function G_(i,t){function e(){let L=!1,et=new Te,at=null,ft=new Te(0,0,0,0);return{setMask:function(Mt){at!==Mt&&!L&&(i.colorMask(Mt,Mt,Mt,Mt),at=Mt)},setLocked:function(Mt){L=Mt},setClear:function(Mt,bt,qt,lt,ne){ne===!0&&(Mt*=lt,bt*=lt,qt*=lt),et.set(Mt,bt,qt,lt),ft.equals(et)===!1&&(i.clearColor(Mt,bt,qt,lt),ft.copy(et))},reset:function(){L=!1,at=null,ft.set(-1,0,0,0)}}}function n(){let L=!1,et=!1,at=null,ft=null,Mt=null;return{setReversed:function(bt){if(et!==bt){let qt=t.get("EXT_clip_control");bt?qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.ZERO_TO_ONE_EXT):qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.NEGATIVE_ONE_TO_ONE_EXT),et=bt;let lt=Mt;Mt=null,this.setClear(lt)}},getReversed:function(){return et},setTest:function(bt){bt?xt(i.DEPTH_TEST):Zt(i.DEPTH_TEST)},setMask:function(bt){at!==bt&&!L&&(i.depthMask(bt),at=bt)},setFunc:function(bt){if(et&&(bt=qf[bt]),ft!==bt){switch(bt){case xa:i.depthFunc(i.NEVER);break;case _a:i.depthFunc(i.ALWAYS);break;case va:i.depthFunc(i.LESS);break;case Hs:i.depthFunc(i.LEQUAL);break;case ya:i.depthFunc(i.EQUAL);break;case Ma:i.depthFunc(i.GEQUAL);break;case ba:i.depthFunc(i.GREATER);break;case Sa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ft=bt}},setLocked:function(bt){L=bt},setClear:function(bt){Mt!==bt&&(Mt=bt,et&&(bt=1-bt),i.clearDepth(bt))},reset:function(){L=!1,at=null,ft=null,Mt=null,et=!1}}}function s(){let L=!1,et=null,at=null,ft=null,Mt=null,bt=null,qt=null,lt=null,ne=null;return{setTest:function(kt){L||(kt?xt(i.STENCIL_TEST):Zt(i.STENCIL_TEST))},setMask:function(kt){et!==kt&&!L&&(i.stencilMask(kt),et=kt)},setFunc:function(kt,St,re){(at!==kt||ft!==St||Mt!==re)&&(i.stencilFunc(kt,St,re),at=kt,ft=St,Mt=re)},setOp:function(kt,St,re){(bt!==kt||qt!==St||lt!==re)&&(i.stencilOp(kt,St,re),bt=kt,qt=St,lt=re)},setLocked:function(kt){L=kt},setClear:function(kt){ne!==kt&&(i.clearStencil(kt),ne=kt)},reset:function(){L=!1,et=null,at=null,ft=null,Mt=null,bt=null,qt=null,lt=null,ne=null}}}let r=new e,o=new n,a=new s,l={},c=new WeakMap,h={},f={},u={},d=new WeakMap,p=[],x=null,m=!1,g=null,v=null,y=null,M=null,E=null,b=null,_=null,S=new Ct(0,0,0),P=0,A=!1,F=null,D=null,U=null,B=null,H=null,j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),X=!1,st=0,K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(st=parseFloat(/^WebGL (\d)/.exec(K)[1]),X=st>=1):K.indexOf("OpenGL ES")!==-1&&(st=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),X=st>=2);let tt=null,ht={},Et=i.getParameter(i.SCISSOR_BOX),jt=i.getParameter(i.VIEWPORT),Q=new Te().fromArray(Et),mt=new Te().fromArray(jt);function It(L,et,at,ft){let Mt=new Uint8Array(4),bt=i.createTexture();i.bindTexture(L,bt),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let qt=0;qt<at;qt++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(et,0,i.RGBA,1,1,ft,0,i.RGBA,i.UNSIGNED_BYTE,Mt):i.texImage2D(et+qt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Mt);return bt}let Ot={};Ot[i.TEXTURE_2D]=It(i.TEXTURE_2D,i.TEXTURE_2D,1),Ot[i.TEXTURE_CUBE_MAP]=It(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ot[i.TEXTURE_2D_ARRAY]=It(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ot[i.TEXTURE_3D]=It(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),xt(i.DEPTH_TEST),o.setFunc(Hs),J(!1),ut(rh),xt(i.CULL_FACE),V(Ri);function xt(L){h[L]!==!0&&(i.enable(L),h[L]=!0)}function Zt(L){h[L]!==!1&&(i.disable(L),h[L]=!1)}function De(L,et){return L===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===et&&u[i.READ_FRAMEBUFFER]===et?!1:(i.bindFramebuffer(i.FRAMEBUFFER,et),u[i.DRAW_FRAMEBUFFER]=et,u[i.READ_FRAMEBUFFER]=et,!0):u[L]===et?!1:(i.bindFramebuffer(L,et),u[L]=et,!0)}function Vt(L){return L===i.FRAMEBUFFER&&(L=i.DRAW_FRAMEBUFFER),u[L]||null}function C(L,et){let at=p,ft=!1;if(L){at=d.get(et),at===void 0&&(at=[],d.set(et,at));let Mt=L.textures;if(at.length!==Mt.length||at[0]!==i.COLOR_ATTACHMENT0){for(let bt=0,qt=Mt.length;bt<qt;bt++)at[bt]=i.COLOR_ATTACHMENT0+bt;at.length=Mt.length,ft=!0}}else at[0]!==i.BACK&&(at[0]=i.BACK,ft=!0);ft&&i.drawBuffers(at)}function R(L){return x!==L?(i.useProgram(L),x=L,!0):!1}let z={[fs]:i.FUNC_ADD,[mf]:i.FUNC_SUBTRACT,[gf]:i.FUNC_REVERSE_SUBTRACT};z[xf]=i.MIN,z[_f]=i.MAX;let G={[vf]:i.ZERO,[Ja]:i.ONE,[yf]:i.SRC_COLOR,[lh]:i.SRC_ALPHA,[Tf]:i.SRC_ALPHA_SATURATE,[wf]:i.DST_COLOR,[bf]:i.DST_ALPHA,[Mf]:i.ONE_MINUS_SRC_COLOR,[jr]:i.ONE_MINUS_SRC_ALPHA,[Ef]:i.ONE_MINUS_DST_COLOR,[Sf]:i.ONE_MINUS_DST_ALPHA,[Af]:i.CONSTANT_COLOR,[Rf]:i.ONE_MINUS_CONSTANT_COLOR,[Cf]:i.CONSTANT_ALPHA,[If]:i.ONE_MINUS_CONSTANT_ALPHA};function V(L,et,at,ft,Mt,bt,qt,lt,ne,kt){if(L===Ri){m===!0&&(Zt(i.BLEND),m=!1);return}if(m===!1&&(xt(i.BLEND),m=!0),L!==$a){if(L!==g||kt!==A){if((v!==fs||E!==fs)&&(i.blendEquation(i.FUNC_ADD),v=fs,E=fs),kt)switch(L){case tr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case qi:i.blendFunc(i.ONE,i.ONE);break;case oh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ah:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Yt("WebGLState: Invalid blending: ",L);break}else switch(L){case tr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case qi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case oh:Yt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ah:Yt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Yt("WebGLState: Invalid blending: ",L);break}y=null,M=null,b=null,_=null,S.set(0,0,0),P=0,g=L,A=kt}return}Mt=Mt||et,bt=bt||at,qt=qt||ft,(et!==v||Mt!==E)&&(i.blendEquationSeparate(z[et],z[Mt]),v=et,E=Mt),(at!==y||ft!==M||bt!==b||qt!==_)&&(i.blendFuncSeparate(G[at],G[ft],G[bt],G[qt]),y=at,M=ft,b=bt,_=qt),(lt.equals(S)===!1||ne!==P)&&(i.blendColor(lt.r,lt.g,lt.b,ne),S.copy(lt),P=ne),g=L,A=!1}function W(L,et){L.side===sn?Zt(i.CULL_FACE):xt(i.CULL_FACE);let at=L.side===nn;et&&(at=!at),J(at),L.blending===tr&&L.transparent===!1?V(Ri):V(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),o.setFunc(L.depthFunc),o.setTest(L.depthTest),o.setMask(L.depthWrite),r.setMask(L.colorWrite);let ft=L.stencilWrite;a.setTest(ft),ft&&(a.setMask(L.stencilWriteMask),a.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),a.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Pt(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?xt(i.SAMPLE_ALPHA_TO_COVERAGE):Zt(i.SAMPLE_ALPHA_TO_COVERAGE)}function J(L){F!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),F=L)}function ut(L){L!==ff?(xt(i.CULL_FACE),L!==D&&(L===rh?i.cullFace(i.BACK):L===df?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Zt(i.CULL_FACE),D=L}function Tt(L){L!==U&&(X&&i.lineWidth(L),U=L)}function Pt(L,et,at){L?(xt(i.POLYGON_OFFSET_FILL),(B!==et||H!==at)&&(B=et,H=at,o.getReversed()&&(et=-et,at=-at),i.polygonOffset(et,at))):Zt(i.POLYGON_OFFSET_FILL)}function Ht(L){L?xt(i.SCISSOR_TEST):Zt(i.SCISSOR_TEST)}function se(L){L===void 0&&(L=i.TEXTURE0+j-1),tt!==L&&(i.activeTexture(L),tt=L)}function N(L,et,at){at===void 0&&(tt===null?at=i.TEXTURE0+j-1:at=tt);let ft=ht[at];ft===void 0&&(ft={type:void 0,texture:void 0},ht[at]=ft),(ft.type!==L||ft.texture!==et)&&(tt!==at&&(i.activeTexture(at),tt=at),i.bindTexture(L,et||Ot[L]),ft.type=L,ft.texture=et)}function Se(){let L=ht[tt];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function de(){try{i.compressedTexImage2D(...arguments)}catch(L){Yt("WebGLState:",L)}}function _e(){try{i.compressedTexImage3D(...arguments)}catch(L){Yt("WebGLState:",L)}}function dt(){try{i.texSubImage2D(...arguments)}catch(L){Yt("WebGLState:",L)}}function We(){try{i.texSubImage3D(...arguments)}catch(L){Yt("WebGLState:",L)}}function Xt(){try{i.compressedTexSubImage2D(...arguments)}catch(L){Yt("WebGLState:",L)}}function Qt(){try{i.compressedTexSubImage3D(...arguments)}catch(L){Yt("WebGLState:",L)}}function I(){try{i.texStorage2D(...arguments)}catch(L){Yt("WebGLState:",L)}}function w(){try{i.texStorage3D(...arguments)}catch(L){Yt("WebGLState:",L)}}function q(){try{i.texImage2D(...arguments)}catch(L){Yt("WebGLState:",L)}}function ot(){try{i.texImage3D(...arguments)}catch(L){Yt("WebGLState:",L)}}function rt(L){return f[L]!==void 0?f[L]:i.getParameter(L)}function pt(L,et){f[L]!==et&&(i.pixelStorei(L,et),f[L]=et)}function _t(L){Q.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),Q.copy(L))}function nt(L){mt.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),mt.copy(L))}function it(L,et){let at=c.get(et);at===void 0&&(at=new WeakMap,c.set(et,at));let ft=at.get(L);ft===void 0&&(ft=i.getUniformBlockIndex(et,L.name),i.uniformBlockBinding(et,ft,ft),at.set(L,ft))}function gt(L,et,at){let Mt=c.get(et).get(L);l[Mt]!==at&&(i.bindBufferBase(i.UNIFORM_BUFFER,Mt,at),l[Mt]=at)}function Lt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},tt=null,ht={},u={},l={},d=new WeakMap,p=[],x=null,m=!1,g=null,v=null,y=null,M=null,E=null,b=null,_=null,S=new Ct(0,0,0),P=0,A=!1,F=null,D=null,U=null,B=null,H=null,Q.set(0,0,i.canvas.width,i.canvas.height),mt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:xt,disable:Zt,bindFramebuffer:De,getBoundFramebuffer:Vt,drawBuffers:C,useProgram:R,setBlending:V,setMaterial:W,setFlipSided:J,setCullFace:ut,setLineWidth:Tt,setPolygonOffset:Pt,setScissorTest:Ht,activeTexture:se,bindTexture:N,unbindTexture:Se,compressedTexImage2D:de,compressedTexImage3D:_e,texImage2D:q,texImage3D:ot,pixelStorei:pt,getParameter:rt,updateUBOMapping:it,uniformBlockBinding:gt,texStorage2D:I,texStorage3D:w,texSubImage2D:dt,texSubImage3D:We,compressedTexSubImage2D:Xt,compressedTexSubImage3D:Qt,scissor:_t,viewport:nt,reset:Lt}}function V_(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ft,h=new WeakMap,f=new Set,u,d=new WeakMap,p=new Set,x=new FinalizationRegistry(I=>p.delete(I)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,w){return m?new OffscreenCanvas(I,w):Tr("canvas")}function v(I,w,q){let ot=1,rt=Qt(I);if((rt.width>q||rt.height>q)&&(ot=q/Math.max(rt.width,rt.height)),ot<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let pt=Math.floor(ot*rt.width),_t=Math.floor(ot*rt.height);u===void 0&&(u=g(pt,_t));let nt=w?g(pt,_t):u;return nt.width=pt,nt.height=_t,nt.getContext("2d").drawImage(I,0,0,pt,_t),Wt("WebGLRenderer: Texture has been resized from ("+rt.width+"x"+rt.height+") to ("+pt+"x"+_t+")."),nt}else return"data"in I&&Wt("WebGLRenderer: Image in DataTexture is too big ("+rt.width+"x"+rt.height+")."),I;return I}function y(I){return I.type===Pn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:I.generateMipmaps}function M(I){i.generateMipmap(I)}function E(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(I,w,q,ot,rt,pt=!1){if(I!==null){if(i[I]!==void 0)return i[I];Wt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let _t;ot&&(_t=t.get("EXT_texture_norm16"),_t||Wt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let nt=w;if(w===i.RED&&(q===i.FLOAT&&(nt=i.R32F),q===i.HALF_FLOAT&&(nt=i.R16F),q===i.UNSIGNED_BYTE&&(nt=i.R8),q===i.UNSIGNED_SHORT&&_t&&(nt=_t.R16_EXT),q===i.SHORT&&_t&&(nt=_t.R16_SNORM_EXT)),w===i.RED_INTEGER&&(q===i.UNSIGNED_BYTE&&(nt=i.R8UI),q===i.UNSIGNED_SHORT&&(nt=i.R16UI),q===i.UNSIGNED_INT&&(nt=i.R32UI),q===i.BYTE&&(nt=i.R8I),q===i.SHORT&&(nt=i.R16I),q===i.INT&&(nt=i.R32I)),w===i.RG&&(q===i.FLOAT&&(nt=i.RG32F),q===i.HALF_FLOAT&&(nt=i.RG16F),q===i.UNSIGNED_BYTE&&(nt=i.RG8),q===i.UNSIGNED_SHORT&&_t&&(nt=_t.RG16_EXT),q===i.SHORT&&_t&&(nt=_t.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(q===i.UNSIGNED_BYTE&&(nt=i.RG8UI),q===i.UNSIGNED_SHORT&&(nt=i.RG16UI),q===i.UNSIGNED_INT&&(nt=i.RG32UI),q===i.BYTE&&(nt=i.RG8I),q===i.SHORT&&(nt=i.RG16I),q===i.INT&&(nt=i.RG32I)),w===i.RGB_INTEGER&&(q===i.UNSIGNED_BYTE&&(nt=i.RGB8UI),q===i.UNSIGNED_SHORT&&(nt=i.RGB16UI),q===i.UNSIGNED_INT&&(nt=i.RGB32UI),q===i.BYTE&&(nt=i.RGB8I),q===i.SHORT&&(nt=i.RGB16I),q===i.INT&&(nt=i.RGB32I)),w===i.RGBA_INTEGER&&(q===i.UNSIGNED_BYTE&&(nt=i.RGBA8UI),q===i.UNSIGNED_SHORT&&(nt=i.RGBA16UI),q===i.UNSIGNED_INT&&(nt=i.RGBA32UI),q===i.BYTE&&(nt=i.RGBA8I),q===i.SHORT&&(nt=i.RGBA16I),q===i.INT&&(nt=i.RGBA32I)),w===i.RGB&&(q===i.UNSIGNED_SHORT&&_t&&(nt=_t.RGB16_EXT),q===i.SHORT&&_t&&(nt=_t.RGB16_SNORM_EXT),q===i.UNSIGNED_INT_5_9_9_9_REV&&(nt=i.RGB9_E5),q===i.UNSIGNED_INT_10F_11F_11F_REV&&(nt=i.R11F_G11F_B10F)),w===i.RGBA){let it=pt?Er:le.getTransfer(rt);q===i.FLOAT&&(nt=i.RGBA32F),q===i.HALF_FLOAT&&(nt=i.RGBA16F),q===i.UNSIGNED_BYTE&&(nt=it===me?i.SRGB8_ALPHA8:i.RGBA8),q===i.UNSIGNED_SHORT&&_t&&(nt=_t.RGBA16_EXT),q===i.SHORT&&_t&&(nt=_t.RGBA16_SNORM_EXT),q===i.UNSIGNED_SHORT_4_4_4_4&&(nt=i.RGBA4),q===i.UNSIGNED_SHORT_5_5_5_1&&(nt=i.RGB5_A1)}return(nt===i.R16F||nt===i.R32F||nt===i.RG16F||nt===i.RG32F||nt===i.RGBA16F||nt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),nt}function _(I,w){let q;return I?w===null||w===jn||w===ms?q=i.DEPTH24_STENCIL8:w===Pn?q=i.DEPTH32F_STENCIL8:w===er&&(q=i.DEPTH24_STENCIL8,Wt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===jn||w===ms?q=i.DEPTH_COMPONENT24:w===Pn?q=i.DEPTH_COMPONENT32F:w===er&&(q=i.DEPTH_COMPONENT16),q}function S(I,w){return y(I)===!0||I.isFramebufferTexture&&I.minFilter!==Le&&I.minFilter!==yn?Math.log2(Math.max(w.width,w.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?w.mipmaps.length:1}function P(I){let w=new WeakRef(I);n.get(I).__ref=w,p.add(w),x.register(I,w,w)}function A(I){let w=n.get(I).__ref;w!==void 0&&(p.delete(w),x.unregister(w))}function F(I){U(I.target)}function D(I){B(I.target)}function U(I){I.removeEventListener("dispose",F),A(I),j(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&f.delete(I)}function B(I){I.removeEventListener("dispose",D),A(I),st(I)}function H(){for(let I of p){let w=I.deref();w!==void 0&&(w.isRenderTarget===!0?B(w):U(w))}p.clear(),f.clear()}function j(I){let w=n.get(I);if(w.__webglInit===void 0)return;let q=I.source,ot=d.get(q);if(ot){let rt=ot[w.__cacheKey];rt.usedTimes--,rt.usedTimes===0&&X(I),Object.keys(ot).length===0&&d.delete(q)}n.remove(I)}function X(I){let w=n.get(I);i.deleteTexture(w.__webglTexture);let q=I.source,ot=d.get(q);delete ot[w.__cacheKey],o.memory.textures--}function st(I){let w=n.get(I);w.__depthDisposeCallback&&w.__depthDisposeCallback();let q=I.depthTexture;if(q&&q.renderTarget===I&&U(q),I.isWebGLCubeRenderTarget)for(let rt=0;rt<6;rt++){if(Array.isArray(w.__webglFramebuffer[rt]))for(let pt=0;pt<w.__webglFramebuffer[rt].length;pt++)i.deleteFramebuffer(w.__webglFramebuffer[rt][pt]);else i.deleteFramebuffer(w.__webglFramebuffer[rt]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[rt])}else{if(Array.isArray(w.__webglFramebuffer))for(let rt=0;rt<w.__webglFramebuffer.length;rt++)i.deleteFramebuffer(w.__webglFramebuffer[rt]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let rt=0;rt<w.__webglColorRenderbuffer.length;rt++)w.__webglColorRenderbuffer[rt]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[rt]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let ot=I.textures;for(let rt=0,pt=ot.length;rt<pt;rt++){let _t=n.get(ot[rt]);_t.__webglTexture&&(i.deleteTexture(_t.__webglTexture),o.memory.textures--),n.remove(ot[rt])}n.remove(I)}let K=0;function tt(){K=0}function ht(){return K}function Et(I){K=I}function jt(){let I=K;return I>=s.maxTextures&&Wt("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),K+=1,I}function Q(I){let w=[];return w.push(I.wrapS),w.push(I.wrapT),w.push(I.wrapR||0),w.push(I.magFilter),w.push(I.minFilter),w.push(I.anisotropy),w.push(I.internalFormat),w.push(I.format),w.push(I.type),w.push(I.generateMipmaps),w.push(I.mipmapsAutoUpdate),w.push(I.premultiplyAlpha),w.push(I.flipY),w.push(I.unpackAlignment),w.push(I.colorSpace),w.join()}function mt(I,w){let q=n.get(I);if(I.isVideoTexture&&We(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&q.__version!==I.version){let ot=I.image;if(ot===null)Wt("WebGLRenderer: Texture marked for update but no image data found.");else if(ot.complete===!1)Wt("WebGLRenderer: Texture marked for update but image is incomplete");else{V(q,I,w);return}}else I.isExternalTexture&&(q.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,q.__webglTexture,i.TEXTURE0+w)}function It(I,w){let q=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&q.__version!==I.version){V(q,I,w);return}else I.isExternalTexture&&(q.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,q.__webglTexture,i.TEXTURE0+w)}function Ot(I,w){let q=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&q.__version!==I.version){V(q,I,w);return}e.bindTexture(i.TEXTURE_3D,q.__webglTexture,i.TEXTURE0+w)}function xt(I,w){let q=n.get(I);if(I.version>0&&q.__version!==I.version){W(q,I,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture,i.TEXTURE0+w)}let Zt={[wa]:i.REPEAT,[ri]:i.CLAMP_TO_EDGE,[Ea]:i.MIRRORED_REPEAT},De={[Le]:i.NEAREST,[ja]:i.NEAREST_MIPMAP_NEAREST,[uh]:i.NEAREST_MIPMAP_LINEAR,[yn]:i.LINEAR,[Lf]:i.LINEAR_MIPMAP_NEAREST,[ps]:i.LINEAR_MIPMAP_LINEAR},Vt={[Ff]:i.NEVER,[yh]:i.ALWAYS,[kf]:i.LESS,[_h]:i.LEQUAL,[Of]:i.EQUAL,[vh]:i.GEQUAL,[Bf]:i.GREATER,[Hf]:i.NOTEQUAL};function C(I,w){let q=w.magFilter,ot=w.minFilter;if(w.type===Pn&&w.format!==ai&&w.format!==pi&&t.has("OES_texture_float_linear")===!1&&((q!==Le||ot!==Le&&ot!==ja)&&oi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),q=Le,ot=ot!==Le&&ot!==yn&&w.mipmaps.length>0?ja:Le),i.texParameteri(I,i.TEXTURE_WRAP_S,Zt[w.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,Zt[w.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,Zt[w.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,De[q]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,De[ot]),w.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,Vt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Le||w.minFilter!==uh&&w.minFilter!==ps||w.type===Pn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let rt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,rt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function R(I,w){let q=!1;I.__webglInit===void 0&&(I.__webglInit=!0,w.addEventListener("dispose",F),P(w));let ot=w.source,rt=d.get(ot);rt===void 0&&(rt={},d.set(ot,rt));let pt=Q(w);if(pt!==I.__cacheKey){rt[pt]===void 0&&(rt[pt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,q=!0),rt[pt].usedTimes++;let _t=rt[I.__cacheKey];_t!==void 0&&(rt[I.__cacheKey].usedTimes--,_t.usedTimes===0&&X(w)),I.__cacheKey=pt,I.__webglTexture=rt[pt].texture}return q}function z(I,w,q){return Math.floor(Math.floor(I/q)/w)}function G(I,w,q,ot){let pt=I.updateRanges;if(pt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,q,ot,w.data);else{pt.sort((Lt,L)=>Lt.start-L.start);let _t=0;for(let Lt=1;Lt<pt.length;Lt++){let L=pt[_t],et=pt[Lt],at=L.start+L.count,ft=z(et.start,w.width,4),Mt=z(L.start,w.width,4);et.start<=at+1&&ft===Mt&&z(et.start+et.count-1,w.width,4)===ft?L.count=Math.max(L.count,et.start+et.count-L.start):(++_t,pt[_t]=et)}pt.length=_t+1;let nt=e.getParameter(i.UNPACK_ROW_LENGTH),it=e.getParameter(i.UNPACK_SKIP_PIXELS),gt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let Lt=0,L=pt.length;Lt<L;Lt++){let et=pt[Lt],at=Math.floor(et.start/4),ft=Math.ceil(et.count/4),Mt=at%w.width,bt=Math.floor(at/w.width),qt=ft,lt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Mt),e.pixelStorei(i.UNPACK_SKIP_ROWS,bt),e.texSubImage2D(i.TEXTURE_2D,0,Mt,bt,qt,lt,q,ot,w.data)}I.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,nt),e.pixelStorei(i.UNPACK_SKIP_PIXELS,it),e.pixelStorei(i.UNPACK_SKIP_ROWS,gt)}}function V(I,w,q){let ot=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(ot=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(ot=i.TEXTURE_3D);let rt=R(I,w),pt=w.source;e.bindTexture(ot,I.__webglTexture,i.TEXTURE0+q);let _t=n.get(pt);if(pt.version!==_t.__version||rt===!0){if(e.activeTexture(i.TEXTURE0+q),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let lt=le.getPrimaries(le.workingColorSpace),ne=w.colorSpace===Ii?null:le.getPrimaries(w.colorSpace),kt=w.colorSpace===Ii||lt===ne?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,kt)}e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let it=v(w.image,!1,s.maxTextureSize);it=Xt(w,it);let gt=r.convert(w.format,w.colorSpace),Lt=r.convert(w.type),L=b(w.internalFormat,gt,Lt,w.normalized,w.colorSpace,w.isVideoTexture);C(ot,w);let et,at=w.mipmaps,ft=w.isVideoTexture!==!0,Mt=_t.__version===void 0||rt===!0,bt=pt.dataReady,qt=S(w,it);if(w.isDepthTexture)L=_(w.format===pi,w.type),Mt&&(ft?e.texStorage2D(i.TEXTURE_2D,1,L,it.width,it.height):e.texImage2D(i.TEXTURE_2D,0,L,it.width,it.height,0,gt,Lt,null));else if(w.isDataTexture)if(at.length>0){ft&&Mt&&e.texStorage2D(i.TEXTURE_2D,qt,L,at[0].width,at[0].height);for(let lt=0,ne=at.length;lt<ne;lt++)et=at[lt],ft?bt&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,et.width,et.height,gt,Lt,et.data):e.texImage2D(i.TEXTURE_2D,lt,L,et.width,et.height,0,gt,Lt,et.data);w.generateMipmaps=!1}else ft?(Mt&&e.texStorage2D(i.TEXTURE_2D,qt,L,it.width,it.height),bt&&G(w,it,gt,Lt)):e.texImage2D(i.TEXTURE_2D,0,L,it.width,it.height,0,gt,Lt,it.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){ft&&Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,qt,L,at[0].width,at[0].height,it.depth);for(let lt=0,ne=at.length;lt<ne;lt++)if(et=at[lt],w.format!==Qn)if(gt!==null)if(ft){if(bt)if(w.layerUpdates.size>0){let kt=Ah(et.width,et.height,w.format,w.type);for(let St of w.layerUpdates){let re=et.data.subarray(St*kt/et.data.BYTES_PER_ELEMENT,(St+1)*kt/et.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,St,et.width,et.height,1,gt,re)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,0,et.width,et.height,it.depth,gt,et.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,lt,L,et.width,et.height,it.depth,0,et.data,0,0);else Wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ft?bt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,0,et.width,et.height,it.depth,gt,Lt,et.data):e.texImage3D(i.TEXTURE_2D_ARRAY,lt,L,et.width,et.height,it.depth,0,gt,Lt,et.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{ft&&Mt&&e.texStorage2D(i.TEXTURE_2D,qt,L,at[0].width,at[0].height);for(let lt=0,ne=at.length;lt<ne;lt++)et=at[lt],w.format!==Qn?gt!==null?ft?bt&&e.compressedTexSubImage2D(i.TEXTURE_2D,lt,0,0,et.width,et.height,gt,et.data):e.compressedTexImage2D(i.TEXTURE_2D,lt,L,et.width,et.height,0,et.data):Wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ft?bt&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,et.width,et.height,gt,Lt,et.data):e.texImage2D(i.TEXTURE_2D,lt,L,et.width,et.height,0,gt,Lt,et.data)}else if(w.isDataArrayTexture)if(ft){if(Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,qt,L,it.width,it.height,it.depth),bt)if(w.layerUpdates.size>0){let lt=Ah(it.width,it.height,w.format,w.type);for(let ne of w.layerUpdates){let kt=it.data.subarray(ne*lt/it.data.BYTES_PER_ELEMENT,(ne+1)*lt/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ne,it.width,it.height,1,gt,Lt,kt)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,gt,Lt,it.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,L,it.width,it.height,it.depth,0,gt,Lt,it.data);else if(w.isData3DTexture)ft?(Mt&&e.texStorage3D(i.TEXTURE_3D,qt,L,it.width,it.height,it.depth),bt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,gt,Lt,it.data)):e.texImage3D(i.TEXTURE_3D,0,L,it.width,it.height,it.depth,0,gt,Lt,it.data);else if(w.isFramebufferTexture){if(Mt)if(ft)e.texStorage2D(i.TEXTURE_2D,qt,L,it.width,it.height);else{let lt=it.width,ne=it.height;for(let kt=0;kt<qt;kt++)e.texImage2D(i.TEXTURE_2D,kt,L,lt,ne,0,gt,Lt,null),lt>>=1,ne>>=1}}else if(w.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let lt=i.canvas;if(lt.getAttribute("content")!=="drawable"&&lt.setAttribute("content","drawable"),it.hasAttribute("drawable")||it.setAttribute("drawable",""),it.parentNode!==lt){lt.appendChild(it),f.add(w),lt.onpaint=re=>{let Be=re.changedElements;for(let Gn of f)Be.includes(Gn.image)&&(Gn.needsUpdate=!0)},lt.requestPaint();return}let ne;try{ne=lt.getElementImageDefaultSize(it)}catch(re){if(re.name!=="InvalidStateError")throw re;lt.requestPaint();return}let kt=Math.ceil(ne.width),St=Math.ceil(ne.height);if(kt===0||St===0)return;(Mt||I.__width!==kt||I.__height!==St)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,kt,St,0,i.RGBA,i.UNSIGNED_BYTE,null),I.__width=kt,I.__height=St),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,it,{width:kt,height:St}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(at.length>0){if(ft&&Mt){let lt=Qt(at[0]);e.texStorage2D(i.TEXTURE_2D,qt,L,lt.width,lt.height)}for(let lt=0,ne=at.length;lt<ne;lt++)et=at[lt],ft?bt&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,gt,Lt,et):e.texImage2D(i.TEXTURE_2D,lt,L,gt,Lt,et);w.generateMipmaps=!1}else if(ft){if(Mt){let lt=Qt(it);e.texStorage2D(i.TEXTURE_2D,qt,L,lt.width,lt.height)}bt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,gt,Lt,it)}else e.texImage2D(i.TEXTURE_2D,0,L,gt,Lt,it);y(w)&&w.mipmapsAutoUpdate===!0&&M(ot),_t.__version=pt.version,w.onUpdate&&w.onUpdate(w)}I.__version=w.version}function W(I,w,q){if(w.image.length!==6)return;let ot=R(I,w),rt=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+q);let pt=n.get(rt);if(rt.version!==pt.__version||ot===!0){e.activeTexture(i.TEXTURE0+q);let _t=le.getPrimaries(le.workingColorSpace),nt=w.colorSpace===Ii?null:le.getPrimaries(w.colorSpace),it=w.colorSpace===Ii||_t===nt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,it);let gt=w.isCompressedTexture||w.image[0].isCompressedTexture,Lt=w.image[0]&&w.image[0].isDataTexture,L=[];for(let St=0;St<6;St++)!gt&&!Lt?L[St]=v(w.image[St],!0,s.maxCubemapSize):L[St]=Lt?w.image[St].image:w.image[St],L[St]=Xt(w,L[St]);let et=L[0],at=r.convert(w.format,w.colorSpace),ft=r.convert(w.type),Mt=b(w.internalFormat,at,ft,w.normalized,w.colorSpace),bt=w.isVideoTexture!==!0,qt=pt.__version===void 0||ot===!0,lt=rt.dataReady,ne=S(w,et);C(i.TEXTURE_CUBE_MAP,w);let kt;if(w.isDepthTexture){if(Mt=_(w.format===pi,w.type),qt)if(bt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Mt,et.width,et.height);else for(let St=0;St<6;St++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,Mt,et.width,et.height,0,at,ft,null)}else if(gt){bt&&qt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ne,Mt,et.width,et.height);for(let St=0;St<6;St++){kt=L[St].mipmaps;for(let re=0;re<kt.length;re++){let Be=kt[re];w.format!==Qn?at!==null?bt?lt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,re,0,0,Be.width,Be.height,at,Be.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,re,Mt,Be.width,Be.height,0,Be.data):Wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):bt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,re,0,0,Be.width,Be.height,at,ft,Be.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,re,Mt,Be.width,Be.height,0,at,ft,Be.data)}}}else{if(kt=w.mipmaps,bt&&qt){kt.length>0&&ne++;let St=Qt(L[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ne,Mt,St.width,St.height)}for(let St=0;St<6;St++)if(Lt){bt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,0,0,L[St].width,L[St].height,at,ft,L[St].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,Mt,L[St].width,L[St].height,0,at,ft,L[St].data);for(let re=0;re<kt.length;re++){let Gn=kt[re].image[St].image;bt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,re+1,0,0,Gn.width,Gn.height,at,ft,Gn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,re+1,Mt,Gn.width,Gn.height,0,at,ft,Gn.data)}}else{bt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,0,0,at,ft,L[St]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,Mt,at,ft,L[St]);for(let re=0;re<kt.length;re++){let Be=kt[re];bt?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,re+1,0,0,at,ft,Be.image[St]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,re+1,Mt,at,ft,Be.image[St])}}}y(w)&&w.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),pt.__version=rt.version,w.onUpdate&&w.onUpdate(w)}I.__version=w.version}function J(I,w,q,ot,rt,pt){let _t=r.convert(q.format,q.colorSpace),nt=r.convert(q.type),it=b(q.internalFormat,_t,nt,q.normalized,q.colorSpace),gt=n.get(w),Lt=n.get(q);if(Lt.__renderTarget=w,!gt.__hasExternalTextures){let L=Math.max(1,w.width>>pt),et=Math.max(1,w.height>>pt);rt===i.TEXTURE_3D||rt===i.TEXTURE_2D_ARRAY?e.texImage3D(rt,pt,it,L,et,w.depth,0,_t,nt,null):e.texImage2D(rt,pt,it,L,et,0,_t,nt,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),dt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ot,rt,Lt.__webglTexture,0,_e(w)):(rt===i.TEXTURE_2D||rt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&rt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ot,rt,Lt.__webglTexture,pt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ut(I,w,q){if(i.bindRenderbuffer(i.RENDERBUFFER,I),w.depthBuffer){let ot=w.depthTexture,rt=ot&&ot.isDepthTexture?ot.type:null,pt=_(w.stencilBuffer,rt),_t=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;dt(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e(w),pt,w.width,w.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e(w),pt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,pt,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_t,i.RENDERBUFFER,I)}else{let ot=w.textures;for(let rt=0;rt<ot.length;rt++){let pt=ot[rt],_t=r.convert(pt.format,pt.colorSpace),nt=r.convert(pt.type),it=b(pt.internalFormat,_t,nt,pt.normalized,pt.colorSpace);dt(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e(w),it,w.width,w.height):q?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e(w),it,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,it,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Tt(I,w,q){let ot=w.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let rt=n.get(w.depthTexture);rt.__renderTarget=w;let pt=ot?w.depthTexture.image[0]:w.depthTexture.image;(!rt.__webglTexture||pt.width!==w.width||pt.height!==w.height)&&(pt.width=w.width,pt.height=w.height,w.depthTexture.needsUpdate=!0),ot?xt(w.depthTexture,0):mt(w.depthTexture,0);let _t=rt.__webglTexture,nt=_e(w),it=ot?i.TEXTURE_CUBE_MAP_POSITIVE_X+q:i.TEXTURE_2D,gt=w.depthTexture.format===pi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===ai)dt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,gt,it,_t,0,nt):i.framebufferTexture2D(i.FRAMEBUFFER,gt,it,_t,0);else if(w.depthTexture.format===pi)dt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,gt,it,_t,0,nt):i.framebufferTexture2D(i.FRAMEBUFFER,gt,it,_t,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Pt(I){let w=n.get(I),q=I.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==I.depthTexture){let ot=I.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),ot){let rt=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,ot.removeEventListener("dispose",rt)};ot.addEventListener("dispose",rt),w.__depthDisposeCallback=rt}w.__boundDepthTexture=ot}if(I.depthTexture&&!w.__autoAllocateDepthBuffer)if(q)for(let ot=0;ot<6;ot++)Tt(w.__webglFramebuffer[ot],I,ot);else I.texture.mipmaps.length>0?Tt(w.__webglFramebuffer[0],I,0):Tt(w.__webglFramebuffer,I,0);else if(q){w.__webglDepthbuffer=[];for(let ot=0;ot<6;ot++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[ot]),w.__webglDepthbuffer[ot]===void 0)w.__webglDepthbuffer[ot]=i.createRenderbuffer(),ut(w.__webglDepthbuffer[ot],I,!1);else{let rt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=w.__webglDepthbuffer[ot];i.bindRenderbuffer(i.RENDERBUFFER,pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,rt,i.RENDERBUFFER,pt)}}else if(I.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),ut(w.__webglDepthbuffer,I,!1);else{let rt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pt=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,pt),i.framebufferRenderbuffer(i.FRAMEBUFFER,rt,i.RENDERBUFFER,pt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ht(I,w,q){let ot=n.get(I);w!==void 0&&J(ot.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),q!==void 0&&Pt(I)}function se(I){let w=I.texture,q=n.get(I),ot=n.get(w);I.addEventListener("dispose",D),P(I);let rt=I.textures,pt=I.isWebGLCubeRenderTarget===!0,_t=rt.length>1;if(_t||(ot.__webglTexture===void 0&&(ot.__webglTexture=i.createTexture()),ot.__version=w.version,o.memory.textures++),pt){q.__webglFramebuffer=[];for(let nt=0;nt<6;nt++)if(w.mipmaps.length>0){q.__webglFramebuffer[nt]=[];for(let it=0;it<w.mipmaps.length;it++)q.__webglFramebuffer[nt][it]=i.createFramebuffer()}else q.__webglFramebuffer[nt]=i.createFramebuffer()}else{if(w.mipmaps.length>0){q.__webglFramebuffer=[];for(let nt=0;nt<w.mipmaps.length;nt++)q.__webglFramebuffer[nt]=i.createFramebuffer()}else q.__webglFramebuffer=i.createFramebuffer();if(_t)for(let nt=0,it=rt.length;nt<it;nt++){let gt=n.get(rt[nt]);gt.__webglTexture===void 0&&(gt.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&dt(I)===!1){q.__webglMultisampledFramebuffer=i.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let nt=0;nt<rt.length;nt++){let it=rt[nt];q.__webglColorRenderbuffer[nt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,q.__webglColorRenderbuffer[nt]);let gt=r.convert(it.format,it.colorSpace),Lt=r.convert(it.type),L=b(it.internalFormat,gt,Lt,it.normalized,it.colorSpace,I.isXRRenderTarget===!0),et=_e(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,et,L,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+nt,i.RENDERBUFFER,q.__webglColorRenderbuffer[nt])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(q.__webglDepthRenderbuffer=i.createRenderbuffer(),ut(q.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(pt){e.bindTexture(i.TEXTURE_CUBE_MAP,ot.__webglTexture),C(i.TEXTURE_CUBE_MAP,w);for(let nt=0;nt<6;nt++)if(w.mipmaps.length>0)for(let it=0;it<w.mipmaps.length;it++)J(q.__webglFramebuffer[nt][it],I,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,it);else J(q.__webglFramebuffer[nt],I,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0);y(w)?M(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}else if(_t){for(let nt=0,it=rt.length;nt<it;nt++){let gt=rt[nt],Lt=n.get(gt),L=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(L=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(L,Lt.__webglTexture),C(L,gt),J(q.__webglFramebuffer,I,gt,i.COLOR_ATTACHMENT0+nt,L,0),y(gt)&&M(L)}e.unbindTexture()}else{let nt=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(nt=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(nt,ot.__webglTexture),C(nt,w),w.mipmaps.length>0)for(let it=0;it<w.mipmaps.length;it++)J(q.__webglFramebuffer[it],I,w,i.COLOR_ATTACHMENT0,nt,it);else J(q.__webglFramebuffer,I,w,i.COLOR_ATTACHMENT0,nt,0);y(w)?M(nt):w.mipmaps.length>0&&i.texParameteri(nt,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),e.unbindTexture()}I.depthBuffer&&Pt(I)}function N(I){let w=I.textures;for(let q=0,ot=w.length;q<ot;q++){let rt=w[q];if(y(rt)&&rt.mipmapsAutoUpdate===!0){let pt=E(I),_t=n.get(rt).__webglTexture;e.bindTexture(pt,_t),M(pt),e.unbindTexture()}}}let Se=[];function de(I){if(I.samples>0){if(dt(I)===!1){let w=I.textures,q=I.width,ot=I.height,rt=i.COLOR_BUFFER_BIT,pt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(I),nt=w.length>1;if(nt)for(let gt=0;gt<w.length;gt++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let gt=0;gt<w.length;gt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(rt|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(rt|=i.STENCIL_BUFFER_BIT)),nt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[gt]);let Lt=n.get(w[gt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Lt,0)}i.blitFramebuffer(0,0,q,ot,0,0,q,ot,rt,i.NEAREST),l===!0&&(Se.length=0,Se.push(i.COLOR_ATTACHMENT0+gt),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&Se.push(pt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Se))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),nt)for(let gt=0;gt<w.length;gt++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.RENDERBUFFER,_t.__webglColorRenderbuffer[gt]);let Lt=n.get(w[gt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.TEXTURE_2D,Lt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){let w=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function _e(I){return Math.min(s.maxSamples,I.samples)}function dt(I){let w=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function We(I){let w=o.render.frame;h.get(I)!==w&&(h.set(I,w),I.update())}function Xt(I,w){let q=I.colorSpace,ot=I.format,rt=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||q!==wr&&q!==Ii&&(le.getTransfer(q)===me?(ot!==Qn||rt!==wn)&&Wt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Yt("WebGLTextures: Unsupported texture color space:",q)),w}function Qt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=jt,this.resetTextureUnits=tt,this.getTextureUnits=ht,this.setTextureUnits=Et,this.setTexture2D=mt,this.setTexture2DArray=It,this.setTexture3D=Ot,this.setTextureCube=xt,this.rebindTextures=Ht,this.setupRenderTarget=se,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=de,this.setupDepthRenderbuffer=Pt,this.setupFrameBufferTexture=J,this.useMultisampledRTT=dt,this.dispose=H}function W_(i,t){function e(n,s=Ii){let r,o=le.getTransfer(s);if(n===wn)return i.UNSIGNED_BYTE;if(n===tl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===el)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ph)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===mh)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===fh)return i.BYTE;if(n===dh)return i.SHORT;if(n===er)return i.UNSIGNED_SHORT;if(n===Qa)return i.INT;if(n===jn)return i.UNSIGNED_INT;if(n===Pn)return i.FLOAT;if(n===Ve)return i.HALF_FLOAT;if(n===gh)return i.ALPHA;if(n===xh)return i.RGB;if(n===Qn)return i.RGBA;if(n===ai)return i.DEPTH_COMPONENT;if(n===pi)return i.DEPTH_STENCIL;if(n===nl)return i.RED;if(n===il)return i.RED_INTEGER;if(n===Zi)return i.RG;if(n===sl)return i.RG_INTEGER;if(n===rl)return i.RGBA_INTEGER;if(n===ao||n===lo||n===co||n===ho)if(o===me)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ao)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===lo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===co)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ho)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ao)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===lo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===co)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ho)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ol||n===al||n===ll||n===cl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ol)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===al)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ll)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===cl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===hl||n===ul||n===fl||n===dl||n===pl||n===uo||n===ml)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===hl||n===ul)return o===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===fl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===dl)return r.COMPRESSED_R11_EAC;if(n===pl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===uo)return r.COMPRESSED_RG11_EAC;if(n===ml)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===gl||n===xl||n===_l||n===vl||n===yl||n===Ml||n===bl||n===Sl||n===wl||n===El||n===Tl||n===Al||n===Rl||n===Cl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===gl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===xl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===_l)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===vl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===yl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ml)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===bl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Sl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===wl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===El)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Tl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Al)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Rl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Cl)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Il||n===Pl||n===zl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Il)return o===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Pl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===zl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ll||n===Dl||n===fo||n===Nl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ll)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Dl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===fo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Nl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ms?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var X_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,q_=`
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

}`,Fh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Or(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Ce({vertexShader:X_,fragmentShader:q_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new $t(new Ai(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},kh=class extends li{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,f=null,u=null,d=null,p=null,x=typeof XRWebGLBinding<"u",m=new Fh,g={},v=e.getContextAttributes(),y=null,M=null,E=[],b=[],_=new Ft,S=null,P=null,A=new Je;A.viewport=new Te;let F=new Je;F.viewport=new Te;let D=[A,F],U=new Ka,B=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let mt=E[Q];return mt===void 0&&(mt=new Xs,E[Q]=mt),mt.getTargetRaySpace()},this.getControllerGrip=function(Q){let mt=E[Q];return mt===void 0&&(mt=new Xs,E[Q]=mt),mt.getGripSpace()},this.getHand=function(Q){let mt=E[Q];return mt===void 0&&(mt=new Xs,E[Q]=mt),mt.getHandSpace()};function j(Q){let mt=b.indexOf(Q.inputSource);if(mt===-1)return;let It=E[mt];It!==void 0&&(It.update(Q.inputSource,Q.frame,c||o),It.dispatchEvent({type:Q.type,data:Q.inputSource}))}function X(){s.removeEventListener("select",j),s.removeEventListener("selectstart",j),s.removeEventListener("selectend",j),s.removeEventListener("squeeze",j),s.removeEventListener("squeezestart",j),s.removeEventListener("squeezeend",j),s.removeEventListener("end",X),s.removeEventListener("inputsourceschange",st);for(let Q=0;Q<E.length;Q++){let mt=b[Q];mt!==null&&(b[Q]=null,E[Q].disconnect(mt))}B=null,H=null,m.reset();for(let Q in g)delete g[Q];if(t.setRenderTarget(y),d=null,u=null,f=null,s=null,M=null,jt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(_.width,_.height,!1),P!==null){let Q=P.camera;Q.fov=P.fov,Q.zoom=P.zoom,Q.updateProjectionMatrix(),P=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,n.isPresenting===!0&&Wt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){a=Q,n.isPresenting===!0&&Wt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&x&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Q){if(s=Q,s!==null){if(y=t.getRenderTarget(),s.addEventListener("select",j),s.addEventListener("selectstart",j),s.addEventListener("selectend",j),s.addEventListener("squeeze",j),s.addEventListener("squeezestart",j),s.addEventListener("squeezeend",j),s.addEventListener("end",X),s.addEventListener("inputsourceschange",st),v.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let It=null,Ot=null,xt=null;v.depth&&(xt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,It=v.stencil?pi:ai,Ot=v.stencil?ms:jn);let Zt={colorFormat:e.RGBA8,depthFormat:xt,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Zt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new Fe(u.textureWidth,u.textureHeight,{format:Qn,type:wn,depthTexture:new Ei(u.textureWidth,u.textureHeight,Ot,void 0,void 0,void 0,void 0,void 0,void 0,It),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let It={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,It),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new Fe(d.framebufferWidth,d.framebufferHeight,{format:Qn,type:wn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),jt.setContext(s),jt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function st(Q){for(let mt=0;mt<Q.removed.length;mt++){let It=Q.removed[mt],Ot=b.indexOf(It);Ot>=0&&(b[Ot]=null,E[Ot].disconnect(It))}for(let mt=0;mt<Q.added.length;mt++){let It=Q.added[mt],Ot=b.indexOf(It);if(Ot===-1){for(let Zt=0;Zt<E.length;Zt++)if(Zt>=b.length){b.push(It),Ot=Zt;break}else if(b[Zt]===null){b[Zt]=It,Ot=Zt;break}if(Ot===-1)break}let xt=E[Ot];xt&&xt.connect(It)}}function K(Q,mt){mt===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(mt.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(s===null)return;let mt=Q.near,It=Q.far;m.texture!==null&&(m.depthNear>0&&(mt=m.depthNear),m.depthFar>0&&(It=m.depthFar)),U.near=F.near=A.near=mt,U.far=F.far=A.far=It,(B!==U.near||H!==U.far)&&(s.updateRenderState({depthNear:U.near,depthFar:U.far}),B=U.near,H=U.far),U.layers.mask=Q.layers.mask|6,A.layers.mask=U.layers.mask&-5,F.layers.mask=U.layers.mask&-3;let Ot=Q.parent,xt=U.cameras;K(U,Ot);for(let Zt=0;Zt<xt.length;Zt++)K(xt[Zt],Ot);U.projectionMatrix.copy(A.projectionMatrix),U.projectionMatrixInverse.copy(A.projectionMatrixInverse),P===null&&Q.isPerspectiveCamera&&(P={camera:Q,fov:Q.fov,zoom:Q.zoom}),tt(Q,U,Ot)};function tt(Q,mt,It){It===null?Q.matrix.copy(mt.matrixWorld):(Q.matrix.copy(It.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(mt.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(mt.projectionMatrix),Q.projectionMatrixInverse.copy(mt.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=Ar*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(u===null&&d===null))return l},this.setFoveation=function(Q){l=Q,u!==null&&(u.fixedFoveation=Q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Q)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(Q){return g[Q]};let ht=null;function Et(Q,mt){if(h=mt.getViewerPose(c||o),p=mt,h!==null){let It=h.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let Ot=!1;It.length!==U.cameras.length&&(U.cameras.length=0,Ot=!0);for(let Vt=0;Vt<It.length;Vt++){let C=It[Vt],R=null;if(d!==null)R=d.getViewport(C);else{let G=f.getViewSubImage(u,C);R=G.viewport,Vt===0&&(t.setRenderTargetTextures(M,G.colorTexture,G.depthStencilTexture),t.setRenderTarget(M))}let z=D[Vt];z===void 0&&(z=new Je,z.layers.enable(Vt),z.viewport=new Te,D[Vt]=z),z.matrix.fromArray(C.transform.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale),z.projectionMatrix.fromArray(C.projectionMatrix),z.projectionMatrixInverse.copy(z.projectionMatrix).invert(),z.viewport.set(R.x,R.y,R.width,R.height),Vt===0&&(U.matrix.copy(z.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Ot===!0&&U.cameras.push(z)}let xt=s.enabledFeatures;if(xt&&xt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){f=n.getBinding();let Vt=f.getDepthInformation(It[0]);Vt&&Vt.isValid&&Vt.texture&&m.init(Vt,s.renderState)}if(xt&&xt.includes("camera-access")&&x){t.state.unbindTexture(),f=n.getBinding();for(let Vt=0;Vt<It.length;Vt++){let C=It[Vt].camera;if(C){let R=g[C];R||(R=new Or,g[C]=R);let z=f.getCameraImage(C);R.sourceTexture=z}}}}for(let It=0;It<E.length;It++){let Ot=b[It],xt=E[It];Ot!==null&&xt!==void 0&&xt.update(Ot,mt,c||o)}ht&&ht(Q,mt),mt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:mt}),p=null}let jt=new xd;jt.setAnimationLoop(Et),this.setAnimationLoop=function(Q){ht=Q},this.dispose=function(){}}},Y_=new ee,Ad=new Jt;Ad.set(-1,0,0,0,1,0,0,0,1);function Z_(i,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,wh(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,v,y,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),f(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&d(m,g,M)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),x(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,v,y):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===nn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===nn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let v=t.get(g),y=v.envMap,M=v.envMapRotation;y&&(m.envMap.value=y,m.envMapRotation.value.setFromMatrix4(Y_.makeRotationFromEuler(M)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Ad),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,v,y){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*v,m.scale.value=y*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function f(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,v){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===nn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function x(m,g){let v=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function K_(i,t,e,n){let s={},r={};function o(v,y){let M=y.program;n.uniformBlockBinding(v,M,s[v.id])}function a(v,y){let M=s[v.id];M===void 0&&(p(v),M=l(v),s[v.id]=M,v.addEventListener("dispose",m));let E=y.program;n.updateUBOMapping(v,E);let b=t.render.frame;r[v.id]!==b&&(c(v),r[v.id]=b)}function l(v){let y=i.createBuffer(),M=v.__size,E=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,M,E),i.bindBuffer(i.UNIFORM_BUFFER,null),y}function c(v){let y=s[v.id],M=v.uniforms,E=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let b=0,_=M.length;b<_;b++){let S=M[b];if(Array.isArray(S))for(let P=0,A=S.length;P<A;P++)h(S[P],b,P,E);else h(S,b,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,y,M,E){if(u(v,y,M,E)===!0){let b=v.__offset,_=v.value;if(Array.isArray(_)){let S=0;for(let P=0;P<_.length;P++){let A=_[P],F=x(A,!0);f(A,v.__data,S),S+=F.storage/Float32Array.BYTES_PER_ELEMENT}}else f(_,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,v.__data)}}function f(v,y,M){typeof v=="number"||typeof v=="boolean"?y[M]=v:v.isMatrix3?(y[M]=v.elements[0],y[M+1]=v.elements[1],y[M+2]=v.elements[2],y[M+3]=0,y[M+4]=v.elements[3],y[M+5]=v.elements[4],y[M+6]=v.elements[5],y[M+7]=0,y[M+8]=v.elements[6],y[M+9]=v.elements[7],y[M+10]=v.elements[8],y[M+11]=0):ArrayBuffer.isView(v)?y.set(v.subarray(0,y.length-M),M):v.toArray(y,M)}function u(v,y,M,E){let b=v.value,_=y+"_"+M;if(Array.isArray(b)){E[_]===void 0&&(E[_]=[]);let S=E[_],P=!1;for(let A=0;A<b.length;A++)d(b[A],S,A)===!0&&(P=!0);return P}return d(b,E,_)}function d(v,y,M){if(y[M]===void 0)return typeof v=="number"||typeof v=="boolean"?y[M]=v:ArrayBuffer.isView(v)?y[M]=v.slice():y[M]=v.clone(),!0;{let E=y[M];if(typeof v=="number"||typeof v=="boolean"){if(E!==v)return y[M]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(E.equals(v)===!1)return E.copy(v),!0}}return!1}function p(v){let y=v.uniforms,M=0,E=16;for(let _=0,S=y.length;_<S;_++){let P=Array.isArray(y[_])?y[_]:[y[_]];for(let A=0,F=P.length;A<F;A++){let D=P[A],U=Array.isArray(D.value)?D.value:[D.value],B=Array.isArray(y[_])||Array.isArray(D.value),H=M;for(let X=0,st=U.length;X<st;X++){let K=U[X],tt=x(K,B),ht=M%E,Et=ht%tt.boundary,jt=ht+Et;M+=Et,jt!==0&&E-jt<tt.storage&&(M+=E-jt),X===0&&(H=M),M+=tt.storage}let j=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new j((M-H)/Float32Array.BYTES_PER_ELEMENT),D.__offset=H}}let b=M%E;return b>0&&(M+=E-b),v.__size=M,v.__cache={},this}function x(v,y){let M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=16,M.storage=48):v.isMatrix4?(M.boundary=16,M.storage=64):v.isTexture?Wt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(M.boundary=16,M.storage=v.byteLength):Wt("WebGLRenderer: Unsupported uniform value type.",v),y===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(v){let y=v.target;y.removeEventListener("dispose",m),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function g(){for(let v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:o,update:a,dispose:g}}var $_=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),mi=null;function J_(){return mi===null&&(mi=new Dr($_,16,16,Zi,Ve),mi.name="DFG_LUT",mi.minFilter=yn,mi.magFilter=yn,mi.wrapS=ri,mi.wrapT=ri,mi.generateMipmaps=!1,mi.needsUpdate=!0),mi}var Gl=class{constructor(t={}){let{canvas:e=Vf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=wn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let x=d,m=new Set([rl,sl,il]),g=new Set([wn,jn,er,ms,tl,el]),v=new Uint32Array(4),y=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,b=null,_=[],S=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,F=!1,D=null,U=null,B=null,H=null;this._outputColorSpace=hn;let j=0,X=0,st=null,K=-1,tt=null,ht=new Te,Et=new Te,jt=null,Q=new Ct(0),mt=0,It=e.width,Ot=e.height,xt=1,Zt=null,De=null,Vt=new Te(0,0,It,Ot),C=new Te(0,0,It,Ot),R=!1,z=new Hi,G=new Ia,V=!1,W=!1,J=new ee,ut=new k,Tt=new Te,Pt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ht=!1;function se(){return st===null?xt:1}let N=n;function Se(T,O){return e.getContext(T,O)}let de,_e,dt,We,Xt,Qt,I,w,q,ot,rt,pt,_t,nt,it,gt,Lt,L,et,at,ft,Mt,bt;try{let T={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ne,!1),e.addEventListener("webglcontextrestored",kt,!1),e.addEventListener("webglcontextcreationerror",St,!1),N===null){let O="webgl2";if(N=Se(O,T),N===null)throw Se(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}qt()}catch(T){throw e.removeEventListener("webglcontextlost",ne,!1),e.removeEventListener("webglcontextrestored",kt,!1),e.removeEventListener("webglcontextcreationerror",St,!1),Yt("WebGLRenderer: "+T.message),T}function qt(){de=new lx(N),de.init(),ft=new W_(N,de),_e=new Jg(N,de,t,ft),dt=new G_(N,de),_e.reversedDepthBuffer&&u&&dt.buffers.depth.setReversed(!0),U=N.createFramebuffer(),B=N.createFramebuffer(),H=N.createFramebuffer(),We=new ux(N),Xt=new R_,Qt=new V_(N,de,dt,Xt,_e,ft,We),I=new ax(A),w=new h0(N),Mt=new Kg(N,w),q=new cx(N,w,We,Mt),ot=new dx(N,q,w,Mt,We),L=new fx(N,_e,Qt),it=new jg(Xt),rt=new A_(A,I,de,_e,Mt,it),pt=new Z_(A,Xt),_t=new I_,nt=new U_(de),Lt=new Zg(A,I,dt,ot,p,l),gt=new H_(A,ot,_e),bt=new K_(N,We,_e,dt),et=new $g(N,de,We),at=new hx(N,de,We),We.programs=rt.programs,A.capabilities=_e,A.extensions=de,A.properties=Xt,A.renderLists=_t,A.shadowMap=gt,A.state=dt,A.info=We}x!==wn&&(P=new mx(x,e.width,e.height,a,s,r));let lt=new kh(A,N);this.xr=lt,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){let T=de.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=de.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return xt},this.setPixelRatio=function(T){T===void 0||T===xt||(xt=T,this.setSize(It,Ot,!1))},this.getSize=function(T){return T.set(It,Ot)},this.setSize=function(T,O,$=!0){if(lt.isPresenting){Wt("WebGLRenderer: Can't change size while VR device is presenting.");return}It=T,Ot=O,e.width=Math.floor(T*xt),e.height=Math.floor(O*xt),$===!0&&(e.style.width=T+"px",e.style.height=O+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(It*xt,Ot*xt).floor()},this.setDrawingBufferSize=function(T,O,$){It=T,Ot=O,xt=$,e.width=Math.floor(T*$),e.height=Math.floor(O*$),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,T,O)},this.setEffects=function(T){if(x===wn){Yt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let O=0;O<T.length;O++)if(T[O].isOutputPass===!0){Wt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(ht)},this.getViewport=function(T){return T.copy(Vt)},this.setViewport=function(T,O,$,Y){T.isVector4?Vt.set(T.x,T.y,T.z,T.w):Vt.set(T,O,$,Y),dt.viewport(ht.copy(Vt).multiplyScalar(se()).round())},this.getScissor=function(T){return T.copy(C)},this.setScissor=function(T,O,$,Y){T.isVector4?C.set(T.x,T.y,T.z,T.w):C.set(T,O,$,Y),dt.scissor(Et.copy(C).multiplyScalar(se()).round())},this.getScissorTest=function(){return R},this.setScissorTest=function(T){dt.setScissorTest(R=T)},this.setOpaqueSort=function(T){Zt=T},this.setTransparentSort=function(T){De=T},this.getClearColor=function(T){return T.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor(...arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha(...arguments)},this.clear=function(T=!0,O=!0,$=!0){let Y=0;if(T){let Z=!1;if(st!==null){let vt=st.texture.format;Z=m.has(vt)}if(Z){let vt=st.texture.type,Dt=g.has(vt),yt=Lt.getClearColor(),Rt=Lt.getClearAlpha(),Bt=yt.r,Kt=yt.g,ce=yt.b;Dt?(v[0]=Bt,v[1]=Kt,v[2]=ce,v[3]=Rt,N.clearBufferuiv(N.COLOR,0,v)):(y[0]=Bt,y[1]=Kt,y[2]=ce,y[3]=Rt,N.clearBufferiv(N.COLOR,0,y))}else Y|=N.COLOR_BUFFER_BIT}O&&(Y|=N.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),$&&(Y|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Y!==0&&N.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),D=T},this.dispose=function(){e.removeEventListener("webglcontextlost",ne,!1),e.removeEventListener("webglcontextrestored",kt,!1),e.removeEventListener("webglcontextcreationerror",St,!1),P!==null&&P.dispose(),Lt.dispose(),_t.dispose(),nt.dispose(),Qt.dispose(),Xt.dispose(),I.dispose(),ot.dispose(),q.dispose(),Mt.dispose(),bt.dispose(),rt.dispose(),lt.dispose(),lt.removeEventListener("sessionstart",Qh),lt.removeEventListener("sessionend",tu),ji.stop()};function ne(T){T.preventDefault(),bh("WebGLRenderer: Context Lost."),F=!0}function kt(){bh("WebGLRenderer: Context Restored."),F=!1;let T=We.autoReset,O=gt.enabled,$=gt.autoUpdate,Y=gt.needsUpdate,Z=gt.type;qt(),We.autoReset=T,gt.enabled=O,gt.autoUpdate=$,gt.needsUpdate=Y,gt.type=Z}function St(T){Yt("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function re(T){let O=T.target;O.removeEventListener("dispose",re),Be(O)}function Be(T){Gn(T),Xt.remove(T)}function Gn(T){let O=Xt.get(T).programs;O!==void 0&&(O.forEach(function($){rt.releaseProgram($)}),(T.isShaderMaterial||T.isNodeMaterial)&&rt.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,$,Y,Z,vt){O===null&&(O=Pt);let Dt=Z.isMesh&&Z.matrixWorld.determinantAffine()<0,yt=jd(T,O,$,Y,Z);dt.setMaterial(Y,Dt);let Rt=$.index,Bt=1;if(Y.wireframe===!0){if(Rt=q.getWireframeAttribute($),Rt===void 0)return;Bt=2}let Kt=$.drawRange,ce=$.attributes.position,Ut=Kt.start*Bt,ae=(Kt.start+Kt.count)*Bt;vt!==null&&(Ut=Math.max(Ut,vt.start*Bt),ae=Math.min(ae,(vt.start+vt.count)*Bt)),Rt!==null?(Ut=Math.max(Ut,0),ae=Math.min(ae,Rt.count)):ce!=null&&(Ut=Math.max(Ut,0),ae=Math.min(ae,ce.count));let Ne=ae-Ut;if(Ne<0||Ne===1/0)return;Mt.setup(Z,Y,yt,$,Rt);let we,be=et;if(Rt!==null&&(we=w.get(Rt),be=at,be.setIndex(we)),Z.isMesh)Y.wireframe===!0?(dt.setLineWidth(Y.wireframeLinewidth*se()),be.setMode(N.LINES)):be.setMode(N.TRIANGLES);else if(Z.isLine){let rn=Y.linewidth;rn===void 0&&(rn=1),dt.setLineWidth(rn*se()),Z.isLineSegments?be.setMode(N.LINES):Z.isLineLoop?be.setMode(N.LINE_LOOP):be.setMode(N.LINE_STRIP)}else Z.isPoints?be.setMode(N.POINTS):Z.isSprite&&be.setMode(N.TRIANGLES);if(Z.isBatchedMesh)if(de.get("WEBGL_multi_draw"))be.renderMultiDraw(Z._multiDrawStarts,Z._multiDrawCounts,Z._multiDrawCount);else{let rn=Z._multiDrawStarts,Nt=Z._multiDrawCounts,xn=Z._multiDrawCount,xe=Rt?w.get(Rt).bytesPerElement:1,Qi=Xt.get(Y).currentProgram.getUniforms();for(let on=0;on<xn;on++)Qi.setValue(N,"_gl_DrawID",on),be.render(rn[on]/xe,Nt[on])}else if(Z.isInstancedMesh)be.renderInstances(Ut,Ne,Z.count);else if($.isInstancedBufferGeometry){let rn=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,Nt=Math.min($.instanceCount,rn);be.renderInstances(Ut,Ne,Nt)}else be.render(Ut,Ne)};function jh(T,O,$,Y){D!==null&&T.isNodeMaterial&&D.setObject(Y,T),V===!0&&it.setState(T,$,!1),T.transparent===!0&&T.side===sn&&T.forceSinglePass===!1?(T.side=nn,T.needsUpdate=!0,ur(T,O,Y),T.side=Xi,T.needsUpdate=!0,ur(T,O,Y),T.side=sn):ur(T,O,Y)}this.compile=function(T,O,$=null){$===null&&($=T),D!==null&&D.renderStart(T,O,$),b=nt.get($),b.init(O),S.push(b),$.traverseVisible(function(Z){Z.isLight&&Z.layers.test(O.layers)&&(b.pushLight(Z),Z.castShadow&&b.pushShadow(Z))}),T!==$&&T.traverseVisible(function(Z){Z.isLight&&Z.layers.test(O.layers)&&(b.pushLight(Z),Z.castShadow&&b.pushShadow(Z))}),b.setupLights(),D!==null&&D.updateLights(b.state.lightsArray),W=this.localClippingEnabled,V=it.init(this.clippingPlanes,W),V===!0&&it.setGlobalState(this.clippingPlanes,O),D!==null&&gt.render(b.state.shadowsArray,$,O);let Y=new Set;return T.traverse(function(Z){if(!(Z.isMesh||Z.isPoints||Z.isLine||Z.isSprite))return;let vt=Z.material;if(vt)if(Array.isArray(vt))for(let Dt=0;Dt<vt.length;Dt++){let yt=vt[Dt];jh(yt,$,O,Z),Y.add(yt)}else jh(vt,$,O,Z),Y.add(vt)}),b=S.pop(),D!==null&&D.renderEnd(),Y},this.compileAsync=function(T,O,$=null){let Y=this.compile(T,O,$);return new Promise(Z=>{function vt(){if(Y.forEach(function(Dt){let Rt=Xt.get(Dt).currentProgram;(Rt===void 0||Rt.isReady())&&Y.delete(Dt)}),Y.size===0){Z(T);return}setTimeout(vt,10)}de.get("KHR_parallel_shader_compile")!==null?vt():setTimeout(vt,10)})};let dc=null;function $d(T){dc&&dc(T)}function Qh(){ji.stop()}function tu(){ji.start()}let ji=new xd;ji.setAnimationLoop($d),typeof self<"u"&&ji.setContext(self),this.setAnimationLoop=function(T){dc=T,lt.setAnimationLoop(T),T===null?ji.stop():ji.start()},lt.addEventListener("sessionstart",Qh),lt.addEventListener("sessionend",tu),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){Yt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;D!==null&&D.renderStart(T,O);let $=lt.enabled===!0&&lt.isPresenting===!0,Y=P!==null&&(st===null||$)&&P.begin(A,st);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(O),O=lt.getCamera()),T.isScene===!0&&T.onBeforeRender(A,T,O,st),b=nt.get(T,S.length),b.init(O),b.state.textureUnits=Qt.getTextureUnits(),S.push(b),J.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?G.setFromArrayCamera(O):z.setFromProjectionMatrix(J,kn,O.reversedDepth),W=this.localClippingEnabled,V=it.init(this.clippingPlanes,W),E=_t.get(T,_.length),E.init(),_.push(E),this.info.render.frame++,lt.enabled===!0&&lt.isPresenting===!0){let Dt=A.xr.getDepthSensingMesh();Dt!==null&&pc(Dt,O,-1/0,A.sortObjects)}pc(T,O,0,A.sortObjects),E.finish(),D!==null&&D.updateLights(b.state.lightsArray),A.sortObjects===!0&&E.sort(Zt,De),Ht=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,Ht&&Lt.addToRenderList(E,T),this.info.autoReset===!0&&this.info.reset(),V===!0&&it.beginShadows();let Z=b.state.shadowsArray;if(gt.render(Z,T,O),V===!0&&it.endShadows(),(Y&&P.hasRenderPass())===!1){let Dt=E.opaque,yt=E.transmissive;if(b.setupLights(),O.isArrayCamera){let Rt=O.cameras;if(yt.length>0)for(let Bt=0,Kt=Rt.length;Bt<Kt;Bt++){let ce=Rt[Bt];nu(Dt,yt,T,ce)}Ht&&Lt.render(T);for(let Bt=0,Kt=Rt.length;Bt<Kt;Bt++){let ce=Rt[Bt];eu(E,T,ce,ce.viewport)}}else yt.length>0&&nu(Dt,yt,T,O),Ht&&Lt.render(T),eu(E,T,O)}st!==null&&X===0&&(Qt.updateMultisampleRenderTarget(st),Qt.updateRenderTargetMipmap(st)),Y&&P.end(A),T.isScene===!0&&T.onAfterRender(A,T,O),Mt.resetDefaultState(),K=-1,tt=null,S.pop(),S.length>0?(b=S[S.length-1],Qt.setTextureUnits(b.state.textureUnits),V===!0&&it.setGlobalState(A.clippingPlanes,b.state.camera)):b=null,_.pop(),_.length>0?E=_[_.length-1]:E=null,D!==null&&D.renderEnd()};function pc(T,O,$,Y){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)$=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)b.pushLight(T),T.castShadow&&b.pushShadow(T);else if(T.isSprite){let Dt=O.isArrayCamera?G:z;if(!T.frustumCulled||T.intersectsFrustum(Dt)){Y&&Tt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(J);let yt=ot.update(T),Rt=T.material;Rt.visible&&E.push(T,yt,Rt,$,Tt.z,null,O)}}else if(T.isMesh||T.isLine||T.isPoints){let Dt=O.isArrayCamera?G:z;if(!T.frustumCulled||T.intersectsFrustum(Dt)){let yt=ot.update(T),Rt=T.material;if(Y&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Tt.copy(T.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),Tt.copy(yt.boundingSphere.center)),Tt.applyMatrix4(T.matrixWorld).applyMatrix4(J)),Array.isArray(Rt)){let Bt=yt.groups;for(let Kt=0,ce=Bt.length;Kt<ce;Kt++){let Ut=Bt[Kt],ae=Rt[Ut.materialIndex];ae&&ae.visible&&E.push(T,yt,ae,$,Tt.z,Ut,O)}}else Rt.visible&&E.push(T,yt,Rt,$,Tt.z,null,O)}}}let vt=T.children;for(let Dt=0,yt=vt.length;Dt<yt;Dt++)pc(vt[Dt],O,$,Y)}function eu(T,O,$,Y){let{opaque:Z,transmissive:vt,transparent:Dt}=T;b.setupLightsView($),V===!0&&it.setGlobalState(A.clippingPlanes,$),Y&&dt.viewport(ht.copy(Y)),Z.length>0&&Eo(Z,O,$),vt.length>0&&Eo(vt,O,$),Dt.length>0&&Eo(Dt,O,$),dt.buffers.depth.setTest(!0),dt.buffers.depth.setMask(!0),dt.buffers.color.setMask(!0),dt.setPolygonOffset(!1)}function nu(T,O,$,Y){if(($.isScene===!0?$.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[Y.id]===void 0){let Ut=de.has("EXT_color_buffer_half_float")||de.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[Y.id]=new Fe(1,1,{generateMipmaps:!0,type:Ut?Ve:wn,minFilter:ps,samples:Math.max(4,_e.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:le.workingColorSpace})}let vt=b.state.transmissionRenderTarget[Y.id],Dt=Y.viewport||ht;vt.setSize(Dt.z*A.transmissionResolutionScale,Dt.w*A.transmissionResolutionScale);let yt=A.getRenderTarget(),Rt=A.getActiveCubeFace(),Bt=A.getActiveMipmapLevel();A.setRenderTarget(vt),A.getClearColor(Q),mt=A.getClearAlpha(),mt<1&&A.setClearColor(16777215,.5),A.clear(),Ht&&Lt.render($);let Kt=A.toneMapping;A.toneMapping=di;let ce=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),b.setupLightsView(Y),V===!0&&it.setGlobalState(A.clippingPlanes,Y),Eo(T,$,Y),Qt.updateMultisampleRenderTarget(vt),Qt.updateRenderTargetMipmap(vt),de.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let ae=0,Ne=O.length;ae<Ne;ae++){let we=O[ae],{object:be,geometry:rn,material:Nt,group:xn}=we;if(Nt.side===sn&&be.layers.test(Y.layers)){let xe=Nt.side;Nt.side=nn,Nt.needsUpdate=!0,iu(be,$,Y,rn,Nt,xn),Nt.side=xe,Nt.needsUpdate=!0,Ut=!0}}Ut===!0&&(Qt.updateMultisampleRenderTarget(vt),Qt.updateRenderTargetMipmap(vt))}A.setRenderTarget(yt,Rt,Bt),A.setClearColor(Q,mt),ce!==void 0&&(Y.viewport=ce),A.toneMapping=Kt}function Eo(T,O,$){let Y=O.isScene===!0?O.overrideMaterial:null;for(let Z=0,vt=T.length;Z<vt;Z++){let Dt=T[Z],{object:yt,geometry:Rt,group:Bt}=Dt,Kt=Dt.material;Kt.allowOverride===!0&&Y!==null&&(Kt=Y),yt.layers.test($.layers)&&iu(yt,O,$,Rt,Kt,Bt)}}function iu(T,O,$,Y,Z,vt){D!==null&&Z.isNodeMaterial&&D.setObject(T,Z),T.onBeforeRender(A,O,$,Y,Z,vt),T.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),Z.onBeforeRender(A,O,$,Y,T,vt),Z.transparent===!0&&Z.side===sn&&Z.forceSinglePass===!1?(Z.side=nn,Z.needsUpdate=!0,A.renderBufferDirect($,O,Y,Z,T,vt),Z.side=Xi,Z.needsUpdate=!0,A.renderBufferDirect($,O,Y,Z,T,vt),Z.side=sn):A.renderBufferDirect($,O,Y,Z,T,vt),T.onAfterRender(A,O,$,Y,Z,vt)}function su(T){let O=0;for(let $ of T)$.texture!==null&&O++;return O}function ur(T,O,$){O.isScene!==!0&&(O=Pt);let Y=Xt.get(T),Z=b.state.lights,vt=b.state.shadowsArray,Dt=Z.state.version,yt=rt.getParameters(T,Z.state,vt,O,$,b.state.lightProbeGridArray),Rt=rt.getProgramCacheKey(yt),Bt=Y.programs;Y.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?O.environment:null,Y.fog=O.fog;let Kt=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;Y.envMap=I.get(T.envMap||Y.environment,Kt),Y.envMapRotation=Y.environment!==null&&T.envMap===null?O.environmentRotation:T.envMapRotation,Bt===void 0&&(T.addEventListener("dispose",re),Bt=new Map,Y.programs=Bt,Y.programVariants=new Map);let ce=Bt.get(Rt);if(ce!==void 0){if(Y.currentProgram===ce&&Y.lightsStateVersion===Dt)return ou(T,yt),ce}else yt.uniforms=rt.getUniforms(T),D!==null&&T.isNodeMaterial&&D.build(T,$,yt),T.onBeforeCompile(yt,A),ce=rt.acquireProgram(yt,Rt),Bt.set(Rt,ce),Y.uniforms=yt.uniforms;let Ut=Y.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Ut.clippingPlanes=it.uniform),ou(T,yt),Y.needsLights=tp(T),Y.lightsStateVersion=Dt,Y.needsLights&&(Ut.ambientLightColor.value=Z.state.ambient,Ut.sunLights.value=Z.state.sun,Ut.sunLightShadows.value=Z.state.sunShadow,Ut.directionalLights.value=Z.state.directional,Ut.directionalLightShadows.value=Z.state.directionalShadow,Ut.spotLights.value=Z.state.spot,Ut.spotLightShadows.value=Z.state.spotShadow,Ut.rectAreaLights.value=Z.state.rectArea,Ut.ltc_1.value=Z.state.rectAreaLTC1,Ut.ltc_2.value=Z.state.rectAreaLTC2,Ut.pointLights.value=Z.state.point,Ut.pointLightShadows.value=Z.state.pointShadow,Ut.hemisphereLights.value=Z.state.hemi,Ut.sunShadowMatrix.value=Z.state.sunShadowMatrix,Ut.sunShadowCascade.value=Z.state.sunShadowCascade,Ut.directionalShadowMatrix.value=Z.state.directionalShadowMatrix,Ut.spotLightMatrix.value=Z.state.spotLightMatrix,Ut.spotLightMap.value=Z.state.spotLightMap,Ut.pointShadowMatrix.value=Z.state.pointShadowMatrix),Y.numLightProbeGrids=su(b.state.lightProbeGridArray),Y.currentProgram=ce,Y.uniformsList=null,ce}function Jd(T,O,$,Y,Z){let vt=Xt.get(T),Dt=vt.currentProgram.id+","+Y+","+Z,yt=vt.programVariants.get(Dt);return yt===void 0?(yt=ur(T,O,$),vt.programVariants.set(Dt,yt)):(vt.currentProgram=yt,vt.uniformsList=null,vt.outputColorSpace=Y,vt.toneMapping=Z),yt}function ru(T){if(T.uniformsList===null){let O=T.currentProgram.getUniforms();T.uniformsList=nr.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function ou(T,O){let $=Xt.get(T);$.outputColorSpace=O.outputColorSpace,$.batching=O.batching,$.batchingColor=O.batchingColor,$.instancing=O.instancing,$.instancingColor=O.instancingColor,$.instancingMorph=O.instancingMorph,$.skinning=O.skinning,$.morphTargets=O.morphTargets,$.morphNormals=O.morphNormals,$.morphColors=O.morphColors,$.morphTargetsCount=O.morphTargetsCount,$.numClippingPlanes=O.numClippingPlanes,$.numIntersection=O.numClipIntersection,$.vertexAlphas=O.vertexAlphas,$.vertexTangents=O.vertexTangents,$.toneMapping=O.toneMapping}function jd(T,O,$,Y,Z){O.isScene!==!0&&(O=Pt),Qt.resetTextureUnits();let vt=O.fog,Dt=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial?O.environment:null,yt=st===null?A.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:le.workingColorSpace,Rt=Y.isMeshStandardMaterial||Y.isMeshLambertMaterial&&!Y.envMap||Y.isMeshPhongMaterial&&!Y.envMap,Bt=I.get(Y.envMap||Dt,Rt),Kt=Y.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,ce=!!$.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Ut=!!$.morphAttributes.position,ae=!!$.morphAttributes.normal,Ne=!!$.morphAttributes.color,we=di;Y.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(we=A.toneMapping);let be=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,rn=be!==void 0?be.length:0,Nt=Xt.get(Y),xn=b.state.lights;if(V===!0&&(W===!0||T!==tt)){let Ae=T===tt&&Y.id===K;it.setState(Y,T,Ae)}let xe=!1,Qi=!1;Y.version===Nt.__version?Nt.needsLights&&Nt.lightsStateVersion!==xn.state.version||Z.isBatchedMesh&&Nt.batching===!1||!Z.isBatchedMesh&&Nt.batching===!0||Z.isBatchedMesh&&Nt.batchingColor===!0&&Z._colorsTexture===null||Z.isBatchedMesh&&Nt.batchingColor===!1&&Z._colorsTexture!==null||Z.isInstancedMesh&&Nt.instancing===!1||!Z.isInstancedMesh&&Nt.instancing===!0||Z.isSkinnedMesh&&Nt.skinning===!1||!Z.isSkinnedMesh&&Nt.skinning===!0||Z.isInstancedMesh&&Nt.instancingColor===!0&&Z.instanceColor===null||Z.isInstancedMesh&&Nt.instancingColor===!1&&Z.instanceColor!==null||Z.isInstancedMesh&&Nt.instancingMorph===!0&&Z.morphTexture===null||Z.isInstancedMesh&&Nt.instancingMorph===!1&&Z.morphTexture!==null||Nt.envMap!==Bt||Y.fog===!0&&Nt.fog!==vt||Nt.numClippingPlanes!==void 0&&(Nt.numClippingPlanes!==it.numPlanes||Nt.numIntersection!==it.numIntersection)||Nt.vertexAlphas!==Kt||Nt.vertexTangents!==ce||Nt.morphTargets!==Ut||Nt.morphNormals!==ae||Nt.morphColors!==Ne||Nt.morphTargetsCount!==rn||Nt.numLightProbeGrids!==su(b.state.lightProbeGridArray)?xe=!0:(Nt.outputColorSpace!==yt||Nt.toneMapping!==we)&&(Qi=!0):(xe=!0,Nt.__version=Y.version);let on=Nt.currentProgram;(xe===!0||Qi===!0)&&(on=Qi===!0?Jd(Y,O,Z,yt,we):ur(Y,O,Z),D&&Y.isNodeMaterial&&D.onUpdateProgram(Y,on,Nt));let To=!1,zi=!1,ts=!1,pe=on.getUniforms(),$e=Nt.uniforms;if(dt.useProgram(on.program)&&(To=!0,zi=!0,ts=!0),Y.id!==K&&(K=Y.id,zi=!0),To||tt!==T){dt.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),pe.setValue(N,"projectionMatrix",T.projectionMatrix),pe.setValue(N,"viewMatrix",T.matrixWorldInverse);let Xe=pe.map.cameraPosition;Xe!==void 0&&Xe.setValue(N,ut.setFromMatrixPosition(T.matrixWorld)),_e.logarithmicDepthBuffer&&pe.setValue(N,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&pe.setValue(N,"isOrthographic",T.isOrthographicCamera===!0),tt!==T&&(tt=T,zi=!0,ts=!0)}if(Nt.needsLights&&(xn.state.sunShadowMap.length>0&&pe.setValue(N,"sunShadowMap",xn.state.sunShadowMap,Qt),xn.state.directionalShadowMap.length>0&&pe.setValue(N,"directionalShadowMap",xn.state.directionalShadowMap,Qt),xn.state.spotShadowMap.length>0&&pe.setValue(N,"spotShadowMap",xn.state.spotShadowMap,Qt),xn.state.pointShadowMap.length>0&&pe.setValue(N,"pointShadowMap",xn.state.pointShadowMap,Qt)),Z.isSkinnedMesh){pe.setOptional(N,Z,"bindMatrix"),pe.setOptional(N,Z,"bindMatrixInverse");let Ae=Z.skeleton;Ae&&(Ae.boneTexture===null&&Ae.computeBoneTexture(),pe.setValue(N,"boneTexture",Ae.boneTexture,Qt))}Z.isBatchedMesh&&(pe.setOptional(N,Z,"batchingTexture"),pe.setValue(N,"batchingTexture",Z._matricesTexture,Qt),pe.setOptional(N,Z,"batchingIdTexture"),pe.setValue(N,"batchingIdTexture",Z._indirectTexture,Qt),pe.setOptional(N,Z,"batchingColorTexture"),Z._colorsTexture!==null&&pe.setValue(N,"batchingColorTexture",Z._colorsTexture,Qt));let Vn=$.morphAttributes;if((Vn.position!==void 0||Vn.normal!==void 0||Vn.color!==void 0)&&L.update(Z,$,on),(zi||Nt.receiveShadow!==Z.receiveShadow)&&(Nt.receiveShadow=Z.receiveShadow,pe.setValue(N,"receiveShadow",Z.receiveShadow)),(Y.isMeshStandardMaterial||Y.isMeshLambertMaterial||Y.isMeshPhongMaterial)&&Y.envMap===null&&O.environment!==null&&($e.envMapIntensity.value=O.environmentIntensity),$e.dfgLUT!==void 0&&($e.dfgLUT.value=J_()),zi){if(pe.setValue(N,"toneMappingExposure",A.toneMappingExposure),Nt.needsLights&&Qd($e,ts),vt&&Y.fog===!0&&pt.refreshFogUniforms($e,vt),pt.refreshMaterialUniforms($e,Y,xt,Ot,b.state.transmissionRenderTarget[T.id]),Nt.needsLights&&Nt.numLightProbeGrids>0){let Ae=M,Xe=0;for(let ni of b.state.lightProbeGridArray)ni.texture!==null&&(Ae.textures[Xe]=ni.texture,Ae.min[Xe]=ni.boundingBox.min,Ae.max[Xe]=ni.boundingBox.max,Ae.resolution[Xe]=ni.resolution,Ae.intensity[Xe]=ni.intensity,Xe++);for(let ni in Ae)Ae[ni].length=Xe;$e.probesSH.value=Ae.textures,$e.probesMin.value=Ae.min,$e.probesMax.value=Ae.max,$e.probesResolution.value=Ae.resolution,$e.probesIntensity.value=Ae.intensity}nr.upload(N,ru(Nt),$e,Qt)}if(Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(nr.upload(N,ru(Nt),$e,Qt),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&pe.setValue(N,"center",Z.center),pe.setValue(N,"modelViewMatrix",Z.modelViewMatrix),pe.setValue(N,"normalMatrix",Z.normalMatrix),pe.setValue(N,"modelMatrix",Z.matrixWorld),Y.uniformsGroups!==void 0){let Ae=Y.uniformsGroups;for(let Xe=0,ni=Ae.length;Xe<ni;Xe++){let lu=Ae[Xe];bt.update(lu,on),bt.bind(lu,on)}}return on}function Qd(T,O){T.ambientLightColor.needsUpdate=O,T.sunLights.needsUpdate=O,T.sunLightShadows.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function tp(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return st},this.setRenderTargetTextures=function(T,O,$){let Y=Xt.get(T);Y.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,Y.__autoAllocateDepthBuffer===!1&&(Y.__useRenderToTexture=!1),Xt.get(T.texture).__webglTexture=O,Xt.get(T.depthTexture).__webglTexture=Y.__autoAllocateDepthBuffer?void 0:$,Y.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,O){let $=Xt.get(T);$.__webglFramebuffer=O,$.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(T,O=0,$=0){st=T,j=O,X=$;let Y=null,Z=!1,vt=!1;if(T){let yt=Xt.get(T);if(yt.__useDefaultFramebuffer!==void 0){dt.bindFramebuffer(N.FRAMEBUFFER,yt.__webglFramebuffer),ht.copy(T.viewport),Et.copy(T.scissor),jt=T.scissorTest,dt.viewport(ht),dt.scissor(Et),dt.setScissorTest(jt),K=-1;return}else if(yt.__webglFramebuffer===void 0)Qt.setupRenderTarget(T);else if(yt.__hasExternalTextures)Qt.rebindTextures(T,Xt.get(T.texture).__webglTexture,Xt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Kt=T.depthTexture;if(yt.__boundDepthTexture!==Kt){if(Kt!==null&&Xt.has(Kt)&&(T.width!==Kt.image.width||T.height!==Kt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Qt.setupDepthRenderbuffer(T)}}let Rt=T.texture;(Rt.isData3DTexture||Rt.isDataArrayTexture||Rt.isCompressedArrayTexture)&&(vt=!0);let Bt=Xt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Bt[O])?Y=Bt[O][$]:Y=Bt[O],Z=!0):T.samples>0&&Qt.useMultisampledRTT(T)===!1?Y=Xt.get(T).__webglMultisampledFramebuffer:Array.isArray(Bt)?Y=Bt[$]:Y=Bt,ht.copy(T.viewport),Et.copy(T.scissor),jt=T.scissorTest}else ht.copy(Vt).multiplyScalar(xt).round(),Et.copy(C).multiplyScalar(xt).round(),jt=R;if($!==0&&(Y=U),dt.bindFramebuffer(N.FRAMEBUFFER,Y)&&dt.drawBuffers(T,Y),dt.viewport(ht),dt.scissor(Et),dt.setScissorTest(jt),Z){let yt=Xt.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+O,yt.__webglTexture,$)}else if(vt){let yt=O;for(let Rt=0;Rt<T.textures.length;Rt++){let Bt=Xt.get(T.textures[Rt]);N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0+Rt,Bt.__webglTexture,$,yt)}}else if(T!==null&&$!==0){let yt=Xt.get(T.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,yt.__webglTexture,$)}K=-1};function au(T){let O=Xt.get(T);return(O.__readFormat!==T.format||O.__readType!==T.type)&&(O.__readFormat=T.format,O.__readType=T.type,O.__formatReadable=_e.textureFormatReadable(T.format),O.__typeReadable=_e.textureTypeReadable(T.type)),O}this.readRenderTargetPixels=function(T,O,$,Y,Z,vt,Dt,yt=0){if(!(T&&T.isWebGLRenderTarget)){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=Xt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Dt!==void 0&&(Rt=Rt[Dt]),Array.isArray(Rt)&&(Rt=Rt[0]),Rt){let Bt=dt.getBoundFramebuffer(N.READ_FRAMEBUFFER);dt.bindFramebuffer(N.READ_FRAMEBUFFER,Rt);try{let Kt=T.textures[yt],ce=Kt.format,Ut=Kt.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+yt);let ae=au(Kt);if(ae.__formatReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ae.__typeReadable===!1){Yt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-Y&&$>=0&&$<=T.height-Z&&N.readPixels(O,$,Y,Z,ft.convert(ce),ft.convert(Ut),vt)}finally{dt.bindFramebuffer(N.READ_FRAMEBUFFER,Bt)}}},this.readRenderTargetPixelsAsync=async function(T,O,$,Y,Z,vt,Dt,yt=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=Xt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Dt!==void 0&&(Rt=Rt[Dt]),Array.isArray(Rt)&&(Rt=Rt[0]),Rt)if(O>=0&&O<=T.width-Y&&$>=0&&$<=T.height-Z){let Bt=dt.getBoundFramebuffer(N.READ_FRAMEBUFFER);dt.bindFramebuffer(N.READ_FRAMEBUFFER,Rt);let Kt=T.textures[yt],ce=Kt.format,Ut=Kt.type;T.textures.length>1&&N.readBuffer(N.COLOR_ATTACHMENT0+yt);let ae=au(Kt);if(ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ne=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Ne),N.bufferData(N.PIXEL_PACK_BUFFER,vt.byteLength,N.STREAM_READ),N.readPixels(O,$,Y,Z,ft.convert(ce),ft.convert(Ut),0),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),dt.bindFramebuffer(N.READ_FRAMEBUFFER,Bt);let we=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);return N.flush(),await Xf(N,we,4),N.bindBuffer(N.PIXEL_PACK_BUFFER,Ne),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,vt),N.bindBuffer(N.PIXEL_PACK_BUFFER,null),N.deleteBuffer(Ne),N.deleteSync(we),vt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,O=null,$=0){let Y=Math.pow(2,-$),Z=Math.floor(T.image.width*Y),vt=Math.floor(T.image.height*Y),Dt=O!==null?O.x:0,yt=O!==null?O.y:0;Qt.setTexture2D(T,0),dt.activeTexture(N.TEXTURE0),N.copyTexSubImage2D(N.TEXTURE_2D,$,0,0,Dt,yt,Z,vt),dt.unbindTexture()},this.copyTextureToTexture=function(T,O,$=null,Y=null,Z=0,vt=0){let Dt,yt,Rt,Bt,Kt,ce,Ut,ae,Ne,we=T.isCompressedTexture?T.mipmaps[vt]:T.image;if($!==null)Dt=$.max.x-$.min.x,yt=$.max.y-$.min.y,Rt=$.isBox3?$.max.z-$.min.z:1,Bt=$.min.x,Kt=$.min.y,ce=$.isBox3?$.min.z:0;else{let pe=Math.pow(2,-Z);Dt=Math.floor(T.width*pe),yt=Math.floor(T.height*pe),T.isDataArrayTexture?Rt=we.depth:T.isData3DTexture?Rt=Math.floor(we.depth*pe):Rt=1,Bt=0,Kt=0,ce=0}Y!==null?(Ut=Y.x,ae=Y.y,Ne=Y.z):(Ut=0,ae=0,Ne=0);let be=ft.convert(O.format),rn=ft.convert(O.type),Nt;O.isData3DTexture?(Qt.setTexture3D(O,0),Nt=N.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(Qt.setTexture2DArray(O,0),Nt=N.TEXTURE_2D_ARRAY):(Qt.setTexture2D(O,0),Nt=N.TEXTURE_2D),dt.activeTexture(N.TEXTURE0),dt.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,O.flipY),dt.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),dt.pixelStorei(N.UNPACK_ALIGNMENT,O.unpackAlignment);let xn=dt.getParameter(N.UNPACK_ROW_LENGTH),xe=dt.getParameter(N.UNPACK_IMAGE_HEIGHT),Qi=dt.getParameter(N.UNPACK_SKIP_PIXELS),on=dt.getParameter(N.UNPACK_SKIP_ROWS),To=dt.getParameter(N.UNPACK_SKIP_IMAGES);dt.pixelStorei(N.UNPACK_ROW_LENGTH,we.width),dt.pixelStorei(N.UNPACK_IMAGE_HEIGHT,we.height),dt.pixelStorei(N.UNPACK_SKIP_PIXELS,Bt),dt.pixelStorei(N.UNPACK_SKIP_ROWS,Kt),dt.pixelStorei(N.UNPACK_SKIP_IMAGES,ce);let zi=T.isDataArrayTexture||T.isData3DTexture,ts=O.isDataArrayTexture||O.isData3DTexture;if(T.isDepthTexture){let pe=Xt.get(T),$e=Xt.get(O),Vn=Xt.get(pe.__renderTarget),Ae=Xt.get($e.__renderTarget);dt.bindFramebuffer(N.READ_FRAMEBUFFER,Vn.__webglFramebuffer),dt.bindFramebuffer(N.DRAW_FRAMEBUFFER,Ae.__webglFramebuffer);for(let Xe=0;Xe<Rt;Xe++)zi&&(N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Xt.get(T).__webglTexture,Z,ce+Xe),N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,Xt.get(O).__webglTexture,vt,Ne+Xe)),N.blitFramebuffer(Bt,Kt,Bt+Dt,Kt+yt,Ut,ae,Ut+Dt,ae+yt,N.DEPTH_BUFFER_BIT,N.NEAREST);dt.bindFramebuffer(N.READ_FRAMEBUFFER,null),dt.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else if(Z!==0||T.isRenderTargetTexture||Xt.has(T)){let pe=Xt.get(T),$e=Xt.get(O);dt.bindFramebuffer(N.READ_FRAMEBUFFER,B),dt.bindFramebuffer(N.DRAW_FRAMEBUFFER,H);for(let Vn=0;Vn<Rt;Vn++)zi?N.framebufferTextureLayer(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,pe.__webglTexture,Z,ce+Vn):N.framebufferTexture2D(N.READ_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,pe.__webglTexture,Z),ts?N.framebufferTextureLayer(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,$e.__webglTexture,vt,Ne+Vn):N.framebufferTexture2D(N.DRAW_FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_2D,$e.__webglTexture,vt),Z!==0?N.blitFramebuffer(Bt,Kt,Bt+Dt,Kt+yt,Ut,ae,Ut+Dt,ae+yt,N.COLOR_BUFFER_BIT,N.NEAREST):ts?N.copyTexSubImage3D(Nt,vt,Ut,ae,Ne+Vn,Bt,Kt,Dt,yt):N.copyTexSubImage2D(Nt,vt,Ut,ae,Bt,Kt,Dt,yt);dt.bindFramebuffer(N.READ_FRAMEBUFFER,null),dt.bindFramebuffer(N.DRAW_FRAMEBUFFER,null)}else ts?T.isDataTexture||T.isData3DTexture?N.texSubImage3D(Nt,vt,Ut,ae,Ne,Dt,yt,Rt,be,rn,we.data):O.isCompressedArrayTexture?N.compressedTexSubImage3D(Nt,vt,Ut,ae,Ne,we.width,we.height,Rt,be,we.data):N.texSubImage3D(Nt,vt,Ut,ae,Ne,Dt,yt,Rt,be,rn,we):T.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,vt,Ut,ae,Dt,yt,be,rn,we.data):T.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,vt,Ut,ae,we.width,we.height,be,we.data):N.texSubImage2D(N.TEXTURE_2D,vt,Ut,ae,Dt,yt,be,rn,we);dt.pixelStorei(N.UNPACK_ROW_LENGTH,xn),dt.pixelStorei(N.UNPACK_IMAGE_HEIGHT,xe),dt.pixelStorei(N.UNPACK_SKIP_PIXELS,Qi),dt.pixelStorei(N.UNPACK_SKIP_ROWS,on),dt.pixelStorei(N.UNPACK_SKIP_IMAGES,To),vt===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&N.generateMipmap(Nt),dt.unbindTexture()},this.initRenderTarget=function(T){Xt.get(T).__webglFramebuffer===void 0&&Qt.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Qt.setTextureCube(T,0):T.isData3DTexture?Qt.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Qt.setTexture2DArray(T,0):Qt.setTexture2D(T,0),dt.unbindTexture()},this.resetState=function(){j=0,X=0,st=null,dt.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=le._getDrawingBufferColorSpace(t),e.unpackColorSpace=le._getUnpackColorSpace()}};var or={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var zn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},j_=new hs(-1,1,1,-1,0,1),Oh=class extends ye{constructor(){super(),this.setAttribute("position",new Gt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Gt([0,2,0,0,2,0],2))}},Q_=new Oh,Ki=class{constructor(t){this._mesh=new $t(Q_,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,j_)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var ar=class extends zn{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof Ce?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Pi.clone(t.uniforms),this.material=new Ce({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new Ki(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var _o=class extends zn{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let s=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Xl=class extends zn{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var ql=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new Ft);this._width=n.width,this._height=n.height,e=new Fe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Ve}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ar(or),this.copyPass.material.blending=Ri,this.timer=new Jr}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}_o!==void 0&&(o instanceof _o?n=!0:o instanceof Xl&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new Ft);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Yl=class extends zn{constructor(t,e,n=null,s=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Ct}render(t,e,n){let s=t.autoClear;t.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),t.autoClear=s}};var Rd={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ct(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var lr=class i extends zn{constructor(t,e=1,n,s){super(),this.strength=e,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new Ft(t.x,t.y):new Ft(256,256),this.clearColor=new Ct(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Fe(r,o,{type:Ve,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let f=new Fe(r,o,{type:Ve,depthBuffer:!1});f.texture.name="UnrealBloomPass.h"+h,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);let u=new Fe(r,o,{type:Ve,depthBuffer:!1});u.texture.name="UnrealBloomPass.v"+h,u.texture.generateMipmaps=!1,this.renderTargetsVertical.push(u),r=Math.round(r/2),o=Math.round(o/2)}let a=Rd;this.highPassUniforms=Pi.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ce({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new Ft(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1),new k(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Pi.clone(or.uniforms),this.blendMaterial=new Ce({uniforms:this.copyUniforms,vertexShader:or.vertexShader,fragmentShader:or.fragmentShader,premultipliedAlpha:!0,blending:qi,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Ct,this._oldClearAlpha=1,this._basic=new un,this._fsQuad=new Ki(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new Ft(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let o=0;o<t;o++)e.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let s=[],r=[];for(let o=1;o<t;o+=2){let a=e[o],l=o+1<t?e[o+1]:0,c=a+l;s.push((o*a+(o+1)*l)/c),r.push(c)}return new Ce({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new Ft(.5,.5)},direction:{value:new Ft(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(t){return new Ce({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};lr.BlurDirectionX=new Ft(1,0);lr.BlurDirectionY=new Ft(0,1);var vo={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var Zl=class extends zn{constructor(){super(),this.isOutputPass=!0,this.uniforms=Pi.clone(vo.uniforms),this.material=new $s({name:vo.name,uniforms:this.uniforms,vertexShader:vo.vertexShader,fragmentShader:vo.fragmentShader}),this._fsQuad=new Ki(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},le.getTransfer(this._outputColorSpace)===me&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Qr?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===to?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===eo?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ds?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===io?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===so?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===no&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var ge={time:{value:0},night:{value:0},wet:{value:1},rain:{value:1},mirror:{value:null},mirrorMatrix:{value:new ee},mirrorOn:{value:1},sky:{value:new Ct}},Kl=`
  float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;function Cd(){let i=new Oe({vertexColors:!0,roughness:1,metalness:1});return i.onBeforeCompile=t=>{Object.assign(t.uniforms,{uNight:ge.night,uWet:ge.wet}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aFac; attribute vec4 aMisc; flat varying vec4 vFac; flat varying vec4 vMisc; varying vec2 vWall;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vFac = aFac; vMisc = aMisc; vWall = uv;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
flat varying vec4 vFac; flat varying vec4 vMisc; varying vec2 vWall; uniform float uNight; uniform float uWet;${Kl}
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
        totalEmissiveRadiance += vColor.rgb * (gl >= 0. ? gl : -gl * uNight);`)},i}function Id(){let i=new Oe({vertexColors:!0,roughness:1,metalness:0});return i.onBeforeCompile=t=>{Object.assign(t.uniforms,{uTime:ge.time,uWet:ge.wet,uRain:ge.rain,uMirror:ge.mirror,uMM:ge.mirrorMatrix,uMirrorOn:ge.mirrorOn}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute float aKind; varying float vKind; varying vec3 vW; varying vec4 vMir; uniform mat4 uMM;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vKind = aKind; vW = (modelMatrix * vec4(position, 1.)).xyz; vMir = uMM * vec4(vW, 1.);`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying float vKind; varying vec3 vW; varying vec4 vMir; uniform float uTime, uWet, uRain, uMirrorOn; uniform sampler2D uMirror;${Kl}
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
        #include <opaque_fragment>`)},i}function Pd(){let i=new Oe({color:1189419,roughness:.16,metalness:0});return i.onBeforeCompile=t=>{Object.assign(t.uniforms,{uTime:ge.time,uRain:ge.rain,uMirror:ge.mirror,uMM:ge.mirrorMatrix,uMirrorOn:ge.mirrorOn}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vW; varying vec4 vMir; uniform mat4 uMM;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vW = (modelMatrix * vec4(position, 1.)).xyz; vMir = uMM * vec4(vW.x, 0., vW.z, 1.);`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vW; varying vec4 vMir; uniform float uTime, uRain, uMirrorOn; uniform sampler2D uMirror;${Kl}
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
        #include <opaque_fragment>`)},i}function zd(){return new Ce({side:nn,depthWrite:!1,fog:!1,uniforms:{top:{value:new Ct},horizon:{value:new Ct},glow:{value:new Ct},sun:{value:new k(0,.2,1)},uTime:ge.time,cover:{value:.8}},vertexShader:"varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`varying vec3 d; uniform vec3 top, horizon, glow, sun; uniform float uTime, cover; ${Kl}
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
      }`})}var $l=new Ct,Jl=new k,tv=[0,0,0,0],En=class{constructor(){this.p=[],this.n=[],this.c=[],this.u=[],this.f=[],this.m=[],this.mat=null}tri(t,e,n,s,r=[0,0],o=[0,0],a=[0,0],l=null){let c=[t,e,n];this.mat&&(c=c.map(A=>(Jl.set(A[0],A[1],A[2]).applyMatrix4(this.mat),[Jl.x,Jl.y,Jl.z])));let[h,f,u]=c,d=f[0]-h[0],p=f[1]-h[1],x=f[2]-h[2],m=u[0]-h[0],g=u[1]-h[1],v=u[2]-h[2],y=p*v-x*g,M=x*m-d*v,E=d*g-p*m,b=Math.hypot(y,M,E)||1;y/=b,M/=b,E/=b,$l.setHex(s.color??16777215);let _=s.shade??1,S=s.fac??tv,P=[r,o,a];for(let A=0;A<3;A++)this.p.push(c[A][0],c[A][1],c[A][2]),l?this.n.push(...l[A]):this.n.push(y,M,E),this.c.push($l.r*_,$l.g*_,$l.b*_),this.u.push(P[A][0],P[A][1]),this.f.push(S[0],S[1],S[2],S[3]),this.m.push(s.seed??0,s.glow??0,s.rough??.85,s.metal??0)}quad(t,e,n,s,r,o){let[a,l,c,h]=o??[[0,0],[1,0],[1,1],[0,1]];this.tri(t,e,n,r,a,l,c),this.tri(t,n,s,r,a,c,h)}box(t,e,n,s,r,o,a={},l=0){let c=Math.sin(l),h=Math.cos(l),f=(g,v,y)=>[t+g*h+y*c,e+v,n-g*c+y*h],u=s/2,d=o/2,p=a.v0??0,x=(g,v,y)=>this.quad([...f(g[0],0,g[1])],[...f(v[0],0,v[1])],[...f(v[0],r,v[1])],[...f(g[0],r,g[1])],a,[[0,p],[y,p],[y,p+r],[0,p+r]]);x([-u,d],[u,d],s),x([u,-d],[-u,-d],s),x([u,d],[u,-d],o),x([-u,-d],[-u,d],o);let m={...a,fac:void 0,color:a.top??a.color};this.quad(f(-u,r,d),f(u,r,d),f(u,r,-d),f(-u,r,-d),m),a.under&&this.quad(f(-u,0,-d),f(u,0,-d),f(u,0,d),f(-u,0,d),m)}cyl(t,e,n,s,r,o,a,l={},c=!0){for(let h=0;h<a;h++){let f=h/a*Math.PI*2,u=(h+1)/a*Math.PI*2,d=[Math.sin(f),Math.cos(f)],p=[Math.sin(u),Math.cos(u)],x=[t+d[0]*s,e,n+d[1]*s],m=[t+p[0]*s,e,n+p[1]*s],g=[t+p[0]*r,e+o,n+p[1]*r],v=[t+d[0]*r,e+o,n+d[1]*r],y=s*Math.PI*2/a,M=[[h*y,0],[(h+1)*y,0],[(h+1)*y,o],[h*y,o]];if(c&&!this.mat){let b=[d[0],0,d[1]],_=[p[0],0,p[1]];this.tri(x,m,g,l,M[0],M[1],M[2],[b,_,_]),this.tri(x,g,v,l,M[0],M[2],M[3],[b,_,b])}else this.quad(x,m,g,v,l,M);let E={...l,fac:void 0,color:l.top??l.color};r>.01&&this.tri([t,e+o,n],v,g,E),l.under&&s>.01&&this.tri([t,e,n],m,x,E)}}beam(t,e,n,s={},r=n){let o=new k(...t),a=new k(...e),l=a.clone().sub(o).normalize(),c=Math.abs(l.y)>.95?new k(1,0,0):new k(0,1,0),h=new k().crossVectors(l,c).normalize().multiplyScalar(n/2),f=new k().crossVectors(h,l).normalize().multiplyScalar(r/2),u=(p,x,m)=>[p.x+h.x*x+f.x*m,p.y+h.y*x+f.y*m,p.z+h.z*x+f.z*m],d=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let p=0;p<4;p++){let[x,m]=d[p],[g,v]=d[(p+1)%4];this.quad(u(o,g,v),u(o,x,m),u(a,x,m),u(a,g,v),s)}this.quad(u(o,-1,-1),u(o,1,-1),u(o,1,1),u(o,-1,1),s),this.quad(u(a,-1,1),u(a,1,1),u(a,1,-1),u(a,-1,-1),s)}gable(t,e,n,s,r,o,a,l={},c=l){let h=s/2+(a==="x"?0:.35),f=r/2+(a==="x"?.35:0);if(a==="x"){let u=[t-h,e+o,n],d=[t+h,e+o,n];this.quad([t-h,e,n+f],[t+h,e,n+f],d,u,l),this.quad([t+h,e,n-f],[t-h,e,n-f],u,d,l),this.tri([t+h,e,n+f],[t+h,e,n-f],d,c),this.tri([t-h,e,n-f],[t-h,e,n+f],u,c)}else{let u=[t,e+o,n-f],d=[t,e+o,n+f];this.quad([t+h,e,n+f],[t+h,e,n-f],u,d,l),this.quad([t-h,e,n-f],[t-h,e,n+f],d,u,l),this.tri([t-h,e,n+f],[t+h,e,n+f],d,c),this.tri([t+h,e,n-f],[t-h,e,n-f],u,c)}}ball(t,e,n,s,r={},o=1,a=1){let c=new Gr(s,a).attributes.position;for(let h=0;h<c.count;h+=3){let f=[0,1,2].map(u=>[t+c.getX(h+u),e+c.getY(h+u)*o,n+c.getZ(h+u)]);this.tri(f[0],f[1],f[2],r)}}loft(t,e,n=!0,s=null){for(let c=0;c<t.length-1;c++){let[h,f]=t[c],[u,d]=t[c+1];for(let p=0;p<f.length;p++){let x=(p+1)%f.length,m=s?.(c,p)??e;this.quad([f[p][0],f[p][1],h],[d[p][0],d[p][1],u],[d[x][0],d[x][1],u],[f[x][0],f[x][1],h],m)}}if(!n)return;let[r,o]=t[0],[a,l]=t[t.length-1];for(let c=1;c<o.length-1;c++)this.tri([...o[0],r],[...o[c],r],[...o[c+1],r],e),this.tri([...l[0],a],[...l[c+1],a],[...l[c],a],e)}get empty(){return this.p.length===0}build(){let t=new ye;return t.setAttribute("position",new Gt(this.p,3)),t.setAttribute("normal",new Gt(this.n,3)),t.setAttribute("color",new Gt(this.c,3)),t.setAttribute("uv",new Gt(this.u,2)),t.setAttribute("aFac",new Gt(this.f,4)),t.setAttribute("aMisc",new Gt(this.m,4)),t.computeBoundingSphere(),t}},yo=class{constructor(t=150){this.size=t,this.map=new Map}at(t,e){let n=`${Math.floor(t/this.size)},${Math.floor(e/this.size)}`;return this.map.has(n)||this.map.set(n,new En),this.map.get(n)}meshes(t){return[...this.map.values()].filter(e=>!e.empty).map(e=>new $t(e.build(),t))}};var Bh={brick:[2.7,3.3,.44,.52],house:[3.2,3.2,.5,.46],glass:[1.6,3.6,.88,.76],concrete:[3.1,3.4,.6,.48],plinth:[4.2,4,.86,.66]},ev={[ct.ROAD]:[3882562,0],[ct.BIKE]:[9191992,1],[ct.WALK]:[9408394,2],[ct.PLAZA]:[9273202,5],[ct.GRASS]:[5005623,3],[ct.YARD]:[8224120,4],[ct.BUILDING]:[6974054,4],[ct.TRAM]:[5593178,0],[ct.PARKING]:[4474699,0]},Ld=new Set([ct.WALK,ct.PLAZA,ct.GRASS,ct.YARD,ct.BUILDING,ct.PARKING]);function kd(i,t){let e=new je,n=Ro(77),s=new yo;e.add(nv(i)),iv(i,e);for(let c of i.buildings)sv(s.at(c.x,c.z),c,n);for(let c of i.trees)ov(s.at(c.x,c.z),c);for(let c of i.containers)Od(s.at(c.x,c.z),c);for(let c of i.fences)av(s.at((c.x0+c.x1)/2,(c.z0+c.z1)/2),c);for(let c of i.ramps)lv(s.at(c.x,c.z),c);let r=[];for(let c of i.landmarks)(uv[c.kind]??(()=>{}))(s.at(c.x,c.z??0),c,n,s,r);let o=new yo;cv(o,i);for(let c of o.meshes(t))c.receiveShadow=!0,c.layers.set(1),e.add(c);hv(s);for(let c of s.meshes(t))c.castShadow=!0,c.receiveShadow=!0,e.add(c);let a=new $t(new Ai(2600,an*2).rotateX(-Math.PI/2),Pd());a.position.y=Ee,a.layers.set(1),e.add(a);let l=i.landmarks.filter(c=>c.kind==="pond");for(let c of l){let h=new $t(new Hr(1,40).rotateX(-Math.PI/2),a.material);h.scale.set(c.rx,1,c.rz),h.position.set(c.x,ke+.03,c.z),h.layers.set(1),e.add(h)}return e.add(dv(i)),{root:e,water:a,ship:fv(t,e,n)}}function nv(i){let{W:t,H:e,raster:n}=i,s=new Uint8Array(t*e),r=[],o=[],a=[],l=[],c=[],h=new Ct,f=(x,m,g,v=[0,1,0])=>{let y=r.length/3;h.setHex(m);for(let M of x)r.push(...M),o.push(...v),a.push(h.r,h.g,h.b),l.push(g);c.push(y,y+1,y+2,y,y+2,y+3)},u=[];for(let x=0;x<e;x++)for(let m=0;m<t;m++){let g=x*t+m,v=n[g];if(s[g]||v===ct.WATER||v===ct.BRIDGE)continue;let y=1;for(;y<100&&m+y<t&&!s[g+y]&&n[g+y]===v;)y++;let M=1;t:for(;M<100&&x+M<e;){for(let D=0;D<y;D++){let U=g+M*t+D;if(s[U]||n[U]!==v)break t}M++}for(let D=0;D<M;D++)s.fill(1,g+D*t,g+D*t+y);let E=ue.minX+m,b=ue.minZ+x,_=E+y,S=b+M,P=Ld.has(v)?ke:0,[A,F]=ev[v];if(f([[E,P,S],[_,P,S],[_,P,b],[E,P,b]],A,F),P){let D=(U,B,H,j)=>{let X=null,st=H?M:y;for(let K=0;K<=st;K++){let tt=H?m+(H>0?y:-1):m+K,ht=H?x+K:x+(j>0?M:-1),jt=K<st&&tt>=0&&ht>=0&&tt<t&&ht<e&&!Ld.has(n[ht*t+tt])&&n[ht*t+tt]!==ct.WATER;if(jt&&X===null&&(X=K),!jt&&X!==null){let Q=H?[H>0?_:E,b+X]:[E+X,j>0?S:b],mt=H?[Q[0],b+K]:[E+K,Q[1]],It=H>0||j<0,[Ot,xt]=It?[mt,Q]:[Q,mt];f([[Ot[0],0,Ot[1]],[xt[0],0,xt[1]],[xt[0],P,xt[1]],[Ot[0],P,Ot[1]]],11119010,4,[H,0,j]),X=null}}};D(0,0,1,0),D(0,0,-1,0),D(0,0,0,1),D(0,0,0,-1)}}for(let x of[-1,1]){let m=x<0?-1500:an,g=x<0?-an:1500;for(let M of[-1,1]){let E=M<0?-1500:ue.maxX,b=M<0?ue.minX:1500;f([[E,ke,g],[b,ke,g],[b,ke,m],[E,ke,m]],4610362,3)}let v=x<0?-1500:ue.maxZ,y=x<0?ue.minZ:1500;f([[ue.minX,ke,y],[ue.maxX,ke,y],[ue.maxX,ke,v],[ue.minX,ke,v]],4610362,3)}for(let x of i.landmarks){if(x.kind!=="cableBridge"&&x.kind!=="archBridge")continue;let m=x.kind==="cableBridge"?[[-9.6,-7.5,9191992],[-7.5,-3.4,3882562],[-3.4,3.4,5593178],[3.4,7.5,3882562],[7.5,9.6,9191992]]:[[-6.2,-4.1,9191992],[-4.1,4.1,3882562],[4.1,6.2,9191992]];for(let g=-74;g<74;g+=4){let v=g,y=g+4,M=tn(v)+.005,E=tn(y)+.005,b=new k(0,4,M-E).normalize();for(let[_,S,P]of m)f([[x.x+_,E,y],[x.x+S,E,y],[x.x+S,M,v],[x.x+_,M,v]],P,6,[b.x,b.y,b.z])}}let d=new ye;d.setAttribute("position",new Gt(r,3)),d.setAttribute("normal",new Gt(o,3)),d.setAttribute("color",new Gt(a,3)),d.setAttribute("aKind",new Gt(l,1)),d.setIndex(c);let p=new $t(d,Id());return p.receiveShadow=!0,p.layers.set(1),p.frustumCulled=!1,p}function iv(i,t){let e=new En,n={color:14276815,rough:.7},s={color:10133668,rough:.25,metal:.9},r=(h,f,u,d,p=n,x=.012)=>e.quad([h-u/2,x,f+d/2],[h+u/2,x,f+d/2],[h+u/2,x,f-d/2],[h-u/2,x,f-d/2],p),o=(h,f,u,d,p)=>{for(let x=f;x<u;x+=4){let m=Math.min(x+4,u);e.quad([h-d/2,tn(m)+.02,m],[h+d/2,tn(m)+.02,m],[h+d/2,tn(x)+.02,x],[h-d/2,tn(x)+.02,x],p)}};for(let h of i.edges){let f=h.axis==="z",u=f?h.a.z+h.a.hh:h.a.x+h.a.hv,d=f?h.b.z-h.b.hh:h.b.x-h.b.hv,p=f?h.a.x:h.a.z,x=(m,g,v,y,M,E)=>{for(let b=g;b+y<=v;b+=y+M)h.bridge?o(p+m,b,b+y,E,n):f?r(p+m,b+y/2,E,y):r(b+y/2,p+m,y,E)};h.tram||x(0,u+6,d-6,3,4.5,.14);for(let m of[-1,1])x(m*(h.half-2.1),u+6,d-6,1.2,1.2,.12);if(!h.bridge)for(let[m,g,v]of[[h.a,u,1],[h.b,d,-1]]){if(!m.signal)continue;let y=h.half-2.2;for(let _=-y+.4;_<y;_+=1.05)h.tram&&Math.abs(_)<3.4||(f?r(p+_,g+v*2.6,.5,2.8):r(g+v*2.6,p+_,2.8,.5));let M=f?-v:v,E=h.tram?3.5:.15,b=M*-1*((E+y)/2)*-1;f?r(p+b*(v>0,1),g+v*4.9,y-E,.35):r(g+v*4.9,p+b,.35,y-E)}}let a=i.tram;for(let h of[-1,1])for(let f of[-.72,.72])o(a.x+h*a.offset+f,a.z0-6,a.z1+6,.09,s);for(let h of a.stops)for(let f of[-1,1])r(a.x+f*3.2,h-f*14,.25,26,{color:15921902});for(let h of i.markings)r(h.x,h.z,h.w,h.d,n,ke+.012);let l=new Oe({vertexColors:!0,roughness:.55,metalness:0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),c=new $t(e.build(),l);c.receiveShadow=!0,c.layers.set(1),t.add(c)}function Hh(i,t=128){let e=document.createElement("canvas");e.width=e.height=t;let n=e.getContext("2d"),s=n.createRadialGradient(t/2,t/2,0,t/2,t/2,t/2);for(let[o,a]of i)s.addColorStop(o,a);n.fillStyle=s,n.fillRect(0,0,t,t);let r=new Ks(e);return r.colorSpace=hn,r}var Dd=[10242608,8010282,4867395,11556922,6045752];function sv(i,t,e){let n=Bh[t.style],s={color:t.color,fac:n,seed:t.shop&&t.style==="plinth"?-1-t.seed%50:t.seed%97+1,rough:t.style==="glass"?.35:.9,metal:t.style==="glass"?.35:0,top:5066834};if(t.style==="shed")return rv(i,t,s);let r=t.y,o=t.h;if(t.style==="plinth")i.box(t.x,r,t.z,t.w,Math.min(o,4.2),t.d,{...s,fac:[4.2,4.2,.86,.66]}),o>4.2&&i.box(t.x,r+4.2,t.z,t.w,o-4.2,t.d,{...s,fac:Bh.concrete,seed:Math.abs(s.seed)}),i.box(t.x,r+4,t.z,t.w+.5,.28,t.d+.5,{color:2895923,under:!0});else if(t.shop)i.box(t.x,r,t.z,t.w,4,t.d,{...s,color:3356474,fac:Bh.plinth,seed:-1-t.seed%50}),i.box(t.x,r+3.9,t.z,t.w+.7,.2,t.d+.7,{color:2369579,under:!0}),r+=4,o-=4,i.box(t.x,r,t.z,t.w,o,t.d,s);else if(i.box(t.x,r,t.z,t.w,o,t.d,s),t.style==="house"){let l=t.door==="n"?-1:1;i.box(t.x-2,r,t.z+l*(t.d/2+.04),1.05,2.3,.1,{color:[3104080,8003362,2110538,13214266][t.seed%4],rough:.4}),i.box(t.x-2,r+2.35,t.z+l*(t.d/2+.35),1.5,.12,.8,{color:14209732,under:!0})}let a=t.y+t.h;if(t.roof==="gable"){let l={color:Dd[t.seed%Dd.length],rough:.7},c=t.style==="house"?3.1:Math.min(t.w,t.d)*.34;if(i.gable(t.x,a,t.z,t.w,t.d,c,t.ridge,l,{color:t.color,rough:.9}),t.seed%3){let h=t.x+t.w*.28;i.box(h,a+c*.4,t.z+(t.ridge==="x"?0:t.d*.2),.8,c*.9,.8,{color:6111032})}}else if(t.y+t.h<140){let c={color:t.style==="glass"?2896696:6974054};i.box(t.x,a,t.z+t.d/2-.4/2,t.w,.8,.4,c),i.box(t.x,a,t.z-t.d/2+.4/2,t.w,.8,.4,c),i.box(t.x+t.w/2-.4/2,a,t.z,.4,.8,t.d,c),i.box(t.x-t.w/2+.4/2,a,t.z,.4,.8,t.d,c),t.w>9&&(i.box(t.x+e.range(-.2,.2)*t.w,a,t.z+e.range(-.2,.2)*t.d,3.4,2.4,2.8,{color:8159618}),i.cyl(t.x-t.w*.25,a,t.z+t.d*.2,.7,.7,1.3,8,{color:10132635,metal:.6,rough:.4})),a>55&&(i.beam([t.x,a,t.z],[t.x,a+9,t.z],.25,{color:9080723}),i.ball(t.x,a+9.2,t.z,.35,{color:16722458,glow:-4},1,0))}}function rv(i,t,e){e={...e,fac:void 0,rough:.6,metal:.25},i.box(t.x,t.y,t.z,t.w,t.h,t.d,e);for(let r=-t.w/2+1;r<t.w/2;r+=2)for(let o of[-1,1])i.box(t.x+r,.1,t.z+o*(t.d/2+.05),.18,t.h-.3,.12,{...e,shade:.8});for(let r=-t.d/2+1;r<t.d/2;r+=2)for(let o of[-1,1])i.box(t.x+o*(t.w/2+.05),.1,t.z+r,.12,t.h-.3,.18,{...e,shade:.8});for(let r of[-1,1])i.box(t.x,.12,t.z+r*(t.d/2+.12),Math.min(7,t.w*.4),Math.min(5,t.h*.65),.16,{color:12170408,rough:.5});let n=Math.max(2,Math.round(t.w/9)),s=t.w/n;for(let r=0;r<n;r++){let o=t.x-t.w/2+r*s,a=t.y+t.h,l=t.z-t.d/2,c=t.z+t.d/2;i.quad([o,a+2.4,c],[o+s,a,c],[o+s,a,l],[o,a+2.4,l],{color:5659485,rough:.5,metal:.3}),i.quad([o,a,l],[o,a,c],[o,a+2.4,c],[o,a+2.4,l],{color:16777215,fac:[2.4,2.4,.9,.7],seed:5+r},[[0,0],[t.d,0],[t.d,2.4],[0,2.4]]),i.tri([o,a,c],[o+s,a,c],[o,a+2.4,c],e),i.tri([o+s,a,l],[o,a,l],[o,a+2.4,l],e)}}var Nd=[5204788,7043637,11040044,9195304,4152376,11569716];function ov(i,t){let e=t.s,n=Math.floor(t.seed*997),s=Nd[n%Nd.length];i.cyl(t.x,0,t.z,.2*e+.06,.12*e,3*e,5,{color:4142123}),i.ball(t.x,4.3*e,t.z,1.75*e,{color:s},1.05,1),i.ball(t.x+Math.sin(n)*.9*e,5.5*e,t.z+Math.cos(n)*.9*e,1.15*e,{color:s,shade:1.16},1,0),i.ball(t.x-Math.sin(n)*1*e,3.9*e,t.z-Math.cos(n)*.8*e,1.05*e,{color:s,shade:.84},1,0)}function Od(i,t){let e=t.yaw,n={color:t.color,rough:.55,metal:.25};i.box(t.x,t.y+.06,t.z,2.44,2.5,12.1,{...n,top:t.color,under:!1},e);let s=Math.sin(e),r=Math.cos(e);for(let o=-5;o<=5;o+=1.25)for(let a of[-1,1])i.box(t.x+a*1.23*r+o*s,t.y+.2,t.z-a*1.23*s+o*r,.07,2.2,.5,{...n,shade:.78},e);for(let o of[-1,1])i.box(t.x+o*6.08*s,t.y+.25,t.z+o*6.08*r,.08,2.1,.06,{color:13684936,metal:.6,rough:.4},e)}function av(i,t){let e=Math.hypot(t.x1-t.x0,t.z1-t.z0),n=Math.max(1,Math.round(e/3)),s={color:7305852,metal:.6,rough:.5};for(let r=0;r<=n;r++){let o=r/n;i.box(t.x0+(t.x1-t.x0)*o,0,t.z0+(t.z1-t.z0)*o,.09,2.6,.09,s)}for(let r of[.35,.9,1.45,2,2.5])i.beam([t.x0,r,t.z0],[t.x1,r,t.z1],.045,s)}function lv(i,t){i.mat=new ee().makeRotationY(t.yaw).setPosition(t.x,0,t.z);let e=t.wid/2,n=t.len/2,s={color:12159566,rough:.8},r={color:5982774};i.quad([e,.02,-n],[-e,.02,-n],[-e,t.h,n],[e,t.h,n],s),i.quad([-e,0,n],[e,0,n],[e,t.h,n],[-e,t.h,n],r),i.tri([e,0,n],[e,0,-n],[e,t.h,n],r),i.tri([-e,0,-n],[-e,0,n],[-e,t.h,n],r);for(let o of[.25,.5,.75]){let a=-n+t.len*o,l=t.h*o+.03;i.quad([e*.7,l-.05,a-.3],[-e*.7,l-.05,a-.3],[-e*.7,l+.1,a+.3],[e*.7,l+.1,a+.3],{color:15921902})}i.mat=null}function cv(i,t){for(let e=ue.minX;e<ue.maxX;e+=10)for(let n of[-1,1]){let s=i.at(e,n*an),r=n*an,o=[[e,-5,r],[e+10,-5,r],[e+10,ke,r],[e,ke,r]],a={color:5591627,rough:.8};n<0?s.quad(o[0],o[1],o[2],o[3],a):s.quad(o[1],o[0],o[3],o[2],a),s.box(e+5,ke,r+n*.25,10,.1,.5,{color:9276032}),e%40===0&&s.box(e+2,-2.6,r-n*.2,.5,2.6,.4,{color:1776669})}}function hv(i){let t={color:5005623,rough:.95},e={color:9210496},n=(h,f,u,d,p,x)=>{let m=Math.hypot(u-h,d-f),g=Math.ceil(m/40),v=(u-h)/g,y=(d-f)/g;for(let M=0;M<g;M++){let E=[h+v*M,f+y*M],b=[E[0]+v,E[1]+y],_=i.at(E[0],E[1]),S=(P,A,F)=>[P[0]+p*A,F,P[1]+x*A];_.quad(S(E,0,0),S(b,0,0),S(b,13,5.5),S(E,13,5.5),{...t,shade:.9+M%3*.05}),_.quad(S(E,13,5.5),S(b,13,5.5),S(b,17,5.5),S(E,17,5.5),e)}},{minX:s,maxX:r,minZ:o,maxZ:a}=ue,l=7;n(s-17,o+l,r+17,o+l,0,-1),n(r+17,a-l,s-17,a-l,0,1);for(let h of[-1,1]){let f=h<0?o-11:an,u=h<0?-an:a+11;n(s+l,u,s+l,f,-1,0),n(r-l,f,r-l,u,1,0)}let c={color:14672866,rough:.5};[[-420,-640],[-180,-690],[120,-650],[380,-700],[-640,-300],[-660,330],[650,-240],[670,260],[-300,680],[60,700],[400,660]].forEach(([h,f],u)=>{let d=i.at(h,f);d.cyl(h,0,f,2,1,74,8,c);let p=Math.atan2(-h,-f),x=h+Math.sin(p)*3,m=f+Math.cos(p)*3;d.ball(x,74,m,1.6,c),d.ball(h,76.4,f,.5,{color:16722458,glow:-5},1,0);for(let g=0;g<3;g++){let v=u*.7+g*Math.PI*2/3,y=Math.cos(v)*34;d.beam([x,74,m],[x+Math.cos(p)*y,74+Math.sin(v)*34,m-Math.sin(p)*y],1.1,c,.3)}})}var Ud=(i,t,e,n={color:15330278,rough:.4})=>i.beam(t,e,.14,n);function Fd(i,t,e,n){for(let s=-74;s<74;s+=4){let r=i.at(t,s),o=tn(s),a=tn(s+4);for(let l of[-1,1])r.beam([t+l*(e+.3),o-.4,s],[t+l*(e+.3),a-.4,s+4],.6,{color:n},1.3),r.beam([t+l*(e+.35),o+1.1,s],[t+l*(e+.35),a+1.1,s+4],.09,{color:14014676,metal:.5,rough:.4}),r.beam([t+l*(e+.35),o,s],[t+l*(e+.35),o+1.1,s],.08,{color:14014676}),Math.abs(s+2)<60&&r.box(t+l*(e+.62),(o+a)/2-.25,s+2,.06,.12,2.6,{color:16757854,glow:-2.2});r.quad([t-e,o-1,s],[t+e,o-1,s],[t+e,a-1,s+4],[t-e,a-1,s+4],{color:3356474})}}var uv={cableBridge(i,t,e,n){let s=t.x,r=t.half,o=n.at(s,-36);Fd(n,s,r,5923174);let a={color:14833482,rough:.45},l=-38,c=tn(l)-1,h=[0,40,l-13],f=[0,76,l+9];for(let u of[-1,1]){o.beam([s+u*(r+2.4),-4,l],[s+u*4.2,h[1],h[2]],2.3,a,3.2),o.beam([s+u*4.2,h[1],h[2]],[s+u*.9,f[1],f[2]],1.7,a,2.4),o.box(s+u*(r+2.4),-5,l,5,4.4,9,{color:7829626});for(let d=1;d<=9;d++){let p=d/9,x=l+12+p*94,m=.25+.75*p,g=h[1]+(f[1]-h[1])*m,v=h[2]+(f[2]-h[2])*m,y=4.2+(.9-4.2)*m;Ud(o,[s+u*(r+.4),tn(x)+.2,x],[s+u*y,g,v])}for(let d=0;d<3;d++)Ud(o,[s+u*(r+.4),.3,-70-d*3],[s+u*(1.4+d),72-d*9,f[2]-d*5])}o.beam([s-4.6,h[1],h[2]],[s+4.6,h[1],h[2]],1.5,a,2),o.beam([s-8,22,l-6.4],[s+8,22,l-6.4],1.2,a,1.6),o.ball(s,f[1]+1.2,f[2],.6,{color:16722458,glow:-5},1,0)},archBridge(i,t,e,n){Fd(n,t.x,t.half,3104080);let s={color:3832424,rough:.5},r=o=>24*Math.max(0,1-(o/66)**2)-2;for(let o of[-1,1]){let a=t.x+o*(t.half+.9);for(let l=-66;l<66;l+=6){let c=n.at(t.x,l);c.beam([a,r(l),l],[a,r(l+6),l+6],1,s,1.5),r(l)>tn(l)+2&&c.beam([a,tn(l),l],[a,r(l),l],.22,s),r(l)>tn(l)+7&&o>0&&c.beam([a,r(l),l],[t.x-(t.half+.9),r(l),l],.5,s)}}},spriet(i,t){let{x:e,z:n}=t,s={color:13618370,rough:.7};i.cyl(e,0,n,6,4.2,88,16,s),i.cyl(e,84,n,4.2,12,5,20,{color:3951184,under:!0}),i.cyl(e,89,n,12,11,5,24,{color:3951184,fac:[1.8,5,.9,.7],seed:-3,rough:.4}),i.cyl(e,94,n,11.6,4,2.6,20,{color:14833482}),i.cyl(e,96,n,2.4,1.6,34,10,s),i.cyl(e,130,n,.7,.15,22,6,{color:14833482}),i.ball(e,152,n,.6,{color:16722458,glow:-6},1,0);for(let r=12;r<84;r+=12)i.cyl(e,r,n,6.1-r*.02,6.1-r*.02,.5,16,{color:16761466,glow:-1.2})},die(i,t){let{x:e,z:n}=t;i.cyl(e,0,n,1.9,1.5,8,6,{color:7170660});let s=new Cn(.42+Math.sin(t.yaw)*.2,t.yaw,.38);i.mat=new ee().makeRotationFromEuler(s).setPosition(e,13,n);let r=5;i.box(0,-r,0,r*2,r*2,r*2,{color:t.color,rough:.6,under:!0,top:t.color});let o=[[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]].forEach(([l,c,h],f)=>{o[f].forEach(([u,d],p)=>{let x=(f*7+p*3+Math.floor(t.yaw*10))%3===0,m=(g,v,y)=>{let M=[0,1,2].map(b=>l[b]*(r+v)+c[b]*u*2.7+h[b]*d*2.7),E=b=>[0,1,2].map(_=>M[_]+(c[_]*Math.cos(b)+h[_]*Math.sin(b))*g);for(let b=0;b<12;b++)i.tri(M,E(b/12*6.2832),E((b+1)/12*6.2832),y)};m(1.12,.04,{color:2830129}),m(.92,.08,x?{color:16761466,glow:-1.4,rough:.2}:{color:1846067,rough:.12,metal:.5})})}),i.mat=null},markt(i,t){let{x:e,z:n,w:s,d:r,h:o}=t,a=18,l=7,c=(h,f)=>{let u=Math.PI*(h/a);return[e-Math.cos(u)*(s/2-f),Math.max(0,Math.sin(u))**.72*(o-f)]};for(let h=0;h<a;h++){let f=c(h,0),u=c(h+1,0),d=c(h,l),p=c(h+1,l),x={color:h%2?14209732:10463395,rough:.7},m=Math.hypot(u[0]-f[0],u[1]-f[1]);i.quad([f[0],f[1],n-r/2],[f[0],f[1],n+r/2],[u[0],u[1],n+r/2],[u[0],u[1],n-r/2],{...x,fac:[3,Math.max(2.5,m/2),.55,.5],seed:20+h},[[0,0],[r,0],[r,m],[0,m]]),i.quad([d[0],d[1],n+r/2],[d[0],d[1],n-r/2],[p[0],p[1],n-r/2],[p[0],p[1],n+r/2],{color:[14833482,15906354,4160884,14711456][h%4],glow:-.22,rough:.8});for(let g of[-1,1]){let v=n+g*r/2,y=[[f[0],f[1],v],[u[0],u[1],v],[p[0],p[1],v],[d[0],d[1],v]];g<0?i.quad(...y,{color:9211788}):i.quad(y[1],y[0],y[3],y[2],{color:9211788})}}for(let h=-2;h<=2;h++){i.beam([e-13,15,n+h*11],[e+13,15,n+h*11],.12,{color:3355443});for(let f=-3;f<=3;f++)i.ball(e+f*4,14.6,n+h*11,.3,{color:16765066,glow:2.4},1,0)}},station(i,t){let{x:e,z:n,w:s,d:r}=t,o=5,a=s/o;for(let l=0;l<o;l++){let c=e-s/2+l*a,h=14+(l%2?5:11),f=n+r/2+13,u=n-r/2,d={color:l%2?12830662:11449524,rough:.28,metal:.6},p=[c,10.8,f],x=[c+a,10.8,f],m=[c+a/2,h,f-3],g=[c,10.8,u],v=[c+a,10.8,u],y=[c+a/2,h*.8,u];i.quad(g,p,m,y,d),i.quad(x,v,y,m,d),i.tri(p,x,m,{color:16777215,fac:[2.2,2.2,.9,.9],seed:-9},[0,0],[a,0],[a/2,h-11]),i.quad(p,g,v,x,{color:9075302,glow:-.12}),i.beam([c+.4,0,f-.6],[c+.4,10.8,f-.6],.5,{color:14211798})}},teil(i,t){let{x:e,z:n,rx:s,rz:r}=t,o=44,a=(u,d,p)=>{let x=u/o*Math.PI*2;return[e+Math.cos(x)*(s+d),p,n+Math.sin(x)*(r+d)]},l={color:15330278,rough:.22,metal:.05},c=(u,d,p,x,m)=>{for(let g=0;g<o;g++){let v=typeof m=="function"?m(g):m;i.quad(a(g+1,u,d),a(g,u,d),a(g,p,x),a(g+1,p,x),v)}};c(3,0,7,6,l),c(7,6,9.5,20,l),c(9.5,20,11.5,23,l),c(11.5,23,11,25,l),c(11,25,7.5,25,l),c(9.6,12,9.75,13.2,{color:3989759,glow:-1.1}),c(7.5,25,6,23,{color:13225160});for(let u=0;u<7;u++)c(6-u*2.1,23-u*3.1,6-(u+1)*2.1,23-(u+1)*3.1,d=>({color:(d+u)%2?14243131:15328470,rough:.8}));let h={color:4160826};for(let u=0;u<o;u++)i.tri([e,.16,n],a(u+1,-8.5,.16),a(u,-8.5,.16),h);for(let[u,d]of[[.6,1],[2.5,1],[3.75,1],[5.7,1]]){let p=Math.cos(u),x=Math.sin(u);i.ball(e+p*(s+9),2.4*d,n+x*(r+9),3,{color:13214266,metal:.8,rough:.3},.9,1)}let f={color:14014676,metal:.9,rough:.2};i.beam([e+s+8,24,n],[e+s+8,40,n],3.2,f),i.beam([e+s+9.6,39,n],[e+s-12,39,n],2.6,f),i.beam([e+s-11,39,n],[e+s-11,33,n],2.4,f);for(let u of[-1,1])i.beam([e+s+8,24,n+u*9],[e+s+8,29,n+u*9],1.6,f),i.beam([e+s+5,29.5,n+u*9],[e+s+11,29.5,n+u*9],1.1,f),i.beam([e+s+8,29.5,n+u*9-3],[e+s+8,29.5,n+u*9+3],1.1,f)},floodlight(i,t){i.beam([t.x,0,t.z],[t.x,34,t.z],.9,{color:9080723,metal:.4}),i.box(t.x,33,t.z,6,4,1.4,{color:3817282},Math.atan2(313-t.x,377-t.z));for(let e=-1;e<=1;e++)for(let n of[34,35.8])i.ball(t.x+e*1.7,n,t.z,.75,{color:15791871,glow:-3},1,0)},quayCrane(i,t){let{x:e,z:n}=t,s=t.twelve?{color:15906354,rough:.5}:{color:4165522,rough:.5},r={color:3356474};for(let o of[-1,1]){for(let a of[-1,1])i.beam([e+o*9,0,n+a*9],[e+o*8,30,n+a*9],1.5,s),i.box(e+o*9,0,n+a*9,2.4,1.6,4,r);i.beam([e+o*8.6,11,n-9],[e+o*8.6,11,n+9],1.1,s),i.beam([e+o*8,30,n-10],[e+o*8,30,n+10],1.3,s),i.beam([e+o*8.6,11,n-9],[e+o*8,30,n+9],.6,s),i.beam([e+o*2.2,31,n+ie.reach-2],[e+o*2.2,31,n+26],.8,s,1.7),i.beam([e+o*2.4,31,n-8],[e,52,n-4],.9,s),i.beam([e+o*2.2,32,n+ie.reach+6],[e,52,n-4],.25,s),i.beam([e+o*2.2,32,n-28],[e,52,n-4],.25,s),i.beam([e+o*2.2,32,n+24],[e,52,n-4],.3,s)}for(let o of[-9,9])i.beam([e-8,30,n+o],[e+8,30,n+o],1.3,s);for(let o=ie.reach;o<26;o+=6)i.beam([e-2.2,31.6,n+o],[e+2.2,31.6,n+o],.4,s);i.box(e,31.5,n+15,6,4.5,9,{color:t.twelve?15328470:2908002,fac:[2,4,.5,.4],seed:3});for(let o=.6;o<29;o+=.8)i.box(e+9,o,n+10,.9,.09,.09,{color:15328470});for(let o of[-1,1])for(let a of[ie.reach,-20,10])i.ball(e+o*2.6,30,n+a,.4,{color:16769712,glow:-4},1,0);i.ball(e,52.8,n-4,.6,{color:16722458,glow:-5},1,0)},houseboat(i,t){let{x:e,z:n,color:s,side:r}=t,o=Ee-.4;i.box(e,o,n,17,1.7,5.4,{color:2369579,top:6967862}),i.box(e-9.4,o+.3,n,2.4,1.5,3.4,{color:2369579,top:6967862}),i.box(e+9.2,o+.2,n,2,1.5,4,{color:2369579,top:6967862}),i.box(e+.6,o+1.7,n,12,2.5,4.2,{color:s,fac:[2.4,2.5,.55,.44],seed:4+Math.abs(e),top:3820095}),i.box(e-5.2,o+1.7,n,2.6,3.5,3,{color:15328470,fac:[1.4,3.5,.7,.4],seed:6}),i.beam([e+3,o+4,n],[e+3,o+5.6,n],.35,{color:2830129});for(let a=-2;a<3;a++)i.box(e+a*2.3,o+4.2,n+r*1.2,1.1,.4,.5,{color:10111535,top:5995066});i.beam([e,o+1.75,n+r*2.4],[e,.14,r*(an+.6)],1.4,{color:9071429},.12)},portal(i,t){let{x:e,z:n,side:s}=t;for(let r of[-1,1])i.box(e+r*6.6,0,n,1.2,8,16,{color:7829626});i.box(e,6.2,n,14.4,2,16,{color:9079688,top:5005623,under:!0}),i.box(e,0,n+s*7.8,13,7,.4,{color:329223}),i.box(e,6.6,n-s*8.1,9,1,.12,{color:15906354,glow:-.8})},gull(i,t){let{x:e,y:n,z:s}=t,r={color:16119280,rough:.6};i.ball(e,n+2,s,2,r,.86,2),i.ball(e,n+4.1,s-.9,1.15,r,1,2),i.cyl(e,n-.4,s,.25,.25,1,6,{color:15901242}),i.beam([e,n+4,s-1.8],[e,n+3.7,s-3.1],.55,{color:15901242},.35);for(let o of[-1,1])i.ball(e+o*.55,n+4.5,s-1.8,.2,{color:1118481,rough:.1},1,1),i.ball(e+o*1.75,n+2.2,s+.4,1.1,{color:10134440},1.1,1);for(let o=-2;o<3;o++)i.box(e+o*.22,n+3.1,s-3+Math.abs(o)*.1,.12,.75,.12,{color:16765786,glow:-.4})},brein(i,t){for(let[e,n]of[[0,3989759],[1,3989759]]){let s=e?1:-1;for(let r=0;r<24;r++){let o=r/24*6.283,a=(r+1)/24*6.283;i.beam([t.x+Math.cos(o)*6,t.y-8+Math.sin(o)*3.6,t.z-3+s*10.4],[t.x+Math.cos(a)*6,t.y-8+Math.sin(a)*3.6,t.z-3+s*10.4],.45,{color:n,glow:2})}i.ball(t.x,t.y-8,t.z-3+s*10.3,1.7,{color:16730682,glow:2.2},1,1)}}};function fv(i,t,e){let n=new En,s={color:8003362,rough:.6},r={color:1911347,rough:.6},o=(l,c,h,f)=>[l,[[-c*.7,h],[-c,h+3],[-c,f],[c,f],[c,h+3],[c*.7,h]]];n.loft([o(-52,7,-4,7),o(-46,9,-4,6),o(34,9,-4,6),o(48,4.5,-4,7),o(56,.4,-2,9)],r),n.box(0,5.9,-6,17.4,.2,80,{color:6967862}),n.box(0,6,-41,15,13,8,{color:15328470,fac:[2.2,3,.5,.4],seed:12}),n.box(0,19,-41,18,2.8,5,{color:15328470,fac:[1.4,2.8,.86,.5],seed:-4}),n.box(0,19,-47,3,6,4,s);for(let l=-28;l<34;l+=12.8)for(let c=-3;c<=3;c++){let h=e.int(1,4);for(let f=0;f<h;f++)Od(n,{x:c*2.5,z:l,y:6.1+f*2.62,yaw:0,color:e.pick([11879470,2976394,13666860,5012042,9146259,8009040,14735037])})}let a=new $t(n.build(),i);return a.position.set(-370,Ee,50),a.rotation.y=Math.PI/2,a.castShadow=a.receiveShadow=!0,t.add(a),a}function dv(i){let t=[...new Set(i.signs.map(x=>x.text))],e=2,n=1024,s=112,r=Math.ceil(t.length/e),o=document.createElement("canvas");o.width=n*e,o.height=s*r;let a=o.getContext("2d");a.fillStyle="#000",a.fillRect(0,0,o.width,o.height),a.textAlign="center",a.textBaseline="middle",a.fillStyle="#fff",t.forEach((x,m)=>{let g=m%e*n,v=Math.floor(m/e)*s;a.font='700 84px "Bahnschrift", "DIN Condensed", "Arial Narrow", Arial, sans-serif';let y=a.measureText(x).width;a.save(),a.translate(g+n/2,v+s/2+4),y>n-60&&a.scale((n-60)/y,1),a.fillText(x,0,0),a.restore(),t[m]={t:x,w:Math.min(y,n-60)+60}});let l=new Ks(o);l.anisotropy=8,l.colorSpace=hn;let c=[],h=[],f=[],u=new Ct;for(let x of i.signs){let m=t.findIndex(X=>X.t===x.text),g=t[m],v=x.h,y=Math.min(x.w,v*g.w/s*1.02),M=Math.cos(x.yaw),E=-Math.sin(x.yaw),b=[x.x-M*y/2,x.z-E*y/2],_=[x.x+M*y/2,x.z+E*y/2],S=x.y-v/2,P=x.y+v/2,A=(m%e*n+(n-g.w)/2)/o.width,F=A+g.w/o.width,D=1-Math.floor(m/e)*s/o.height,U=D-s/o.height,B=Math.sin(x.yaw)*.12,H=Math.cos(x.yaw)*.12,j=[[b[0]+B,S,b[1]+H,A,U],[_[0]+B,S,_[1]+H,F,U],[_[0]+B,P,_[1]+H,F,D],[b[0]+B,P,b[1]+H,A,D]];u.setHex(x.color);for(let X of[0,1,2,0,2,3])c.push(j[X][0],j[X][1],j[X][2]),h.push(j[X][3],j[X][4]),f.push(u.r,u.g,u.b)}let d=new ye;d.setAttribute("position",new Gt(c,3)),d.setAttribute("uv",new Gt(h,2)),d.setAttribute("color",new Gt(f,3));let p=new un({map:l,vertexColors:!0,side:sn});return p.onBeforeCompile=x=>{x.uniforms.uNight=ge.night,x.fragmentShader=x.fragmentShader.replace("#include <common>",`#include <common>
uniform float uNight;`).replace("#include <opaque_fragment>",`outgoingLight = outgoingLight * mix(.95, 2.1, uNight) + vec3(.012, .014, .016);
#include <opaque_fragment>`)},new $t(d,p)}var Bn={color:1120285,rough:.08,metal:.6},ze={color:1447962,rough:.8},qh={color:16773840,glow:-3.2,rough:.1},Yh={color:12850188,glow:-.9,rough:.2},Bd={color:15909424,rough:.5},ys={hatch:{hood:.92,belt:.95,roof:1.5,cab:[-.46,-.36,.06,.27]},sedan:{hood:.88,belt:.92,roof:1.42,cab:[-.33,-.17,.08,.26]},estate:{hood:.88,belt:.92,roof:1.46,cab:[-.47,-.4,.08,.26]},suv:{hood:1.1,belt:1.16,roof:1.84,cab:[-.47,-.41,.1,.24]},sport:{hood:.74,belt:.8,roof:1.18,cab:[-.36,-.12,.04,.27]},limo:{hood:.9,belt:.94,roof:1.44,cab:[-.38,-.27,.14,.27]}};ys.taxi=ys.sedan;ys.wacht=ys.estate;function mn(i,t,e,n,s=.93){return[i,[[-t*.9,e],[-t,e+.14],[-t,(e+n)*.56],[-t*s,n],[t*s,n],[t,(e+n)*.56],[t,e+.14],[t*.9,e]]]}function pv(i,t,e){let n=new En,s=t.w/2,r=t.l,o={color:e,rough:.28,metal:.35};if(t.bike)return mv(n,i,e).build();if(ys[i]){let a=ys[i],l=i==="suv"?.36:.24;n.loft([mn(-r*.5,s*.86,l+.12,a.belt-.12),mn(-r*.47,s*.96,l,a.belt-.02),mn(-r*.3,s,l,a.belt),mn(r*.24,s,l,a.belt-.01),mn(r*.42,s*.96,l,a.hood-.08),mn(r*.485,s*.9,l+.04,a.hood-.2),mn(r*.5,s*.82,l+.1,a.hood-.32)],o);let[c,h,f,u]=a.cab.map(M=>M*r),d=a.belt-.03,p=a.roof,x=s*.93,m=s*.74,g=[[-x,d,c],[x,d,c],[x,d,u],[-x,d,u]],v=[[-m,p,h],[m,p,h],[m,p,f],[-m,p,f]];n.quad(g[1],g[0],v[0],v[1],Bn),n.quad(g[3],g[2],v[2],v[3],Bn),n.quad(g[2],g[1],v[1],v[2],Bn),n.quad(g[0],g[3],v[3],v[0],Bn),n.quad([-m,p,f],[m,p,f],[m,p,h],[-m,p,h],o),n.quad([-m*.9,p+.05,f-.12],[m*.9,p+.05,f-.12],[m*.9,p+.05,h+.12],[-m*.9,p+.05,h+.12],o);for(let M of[0,1,2,3])n.beam(g[M],v[M],.09,o);let y=(c+u)/2-.05;for(let M of[-1,1])n.beam([M*x,d,y],[M*m,p,(h+f)/2],.09,o),n.beam([M*m,p,h],[M*m,p,f],.08,o),n.box(M*(s+.09),a.belt-.02,u-.35,.18,.15,.12,o);if(Gh(n,s,r,a.hood-.36,a.belt-.32),Vh(n,s,r,i==="suv"?.42:.37),i==="sport"){n.box(0,.98,-r*.45,s*1.8,.05,.32,ze);for(let M of[-1,1])n.box(M*.6,.76,-r*.45,.06,.24,.2,ze)}if(i==="taxi"&&n.box(0,p+.05,.1,.62,.18,.2,{color:3989759,glow:-2}),i==="hatch"&&e===15906354)for(let M of[-1,1])n.box(M*.32,a.hood-.02,r*.33,.16,.025,r*.26,{color:2369836});i==="wacht"&&(Wh(n,s,r,.5,.8),Xh(n,p+.05,-.1,s))}else if(i==="van"||i==="wachtbus"){let a=t.h;n.loft([mn(-r*.5,s*.97,.34,a-.05,.94),mn(r*.2,s,.34,a,.94)],o),n.loft([mn(r*.2,s,.34,1.25),mn(r*.44,s*.97,.34,1.12),mn(r*.5,s*.86,.42,.9)],o);let l=[r*.2,r*.37],c=s*.9;n.quad([-c,1.2,l[1]],[c,1.2,l[1]],[c,a-.1,l[0]],[-c,a-.1,l[0]],Bn);for(let h of[-1,1]){let f=[[h*c,1.2,l[1]],[h*c,1.2,l[0]-.1],[h*c,a-.1,l[0]]];h>0?n.tri(f[0],f[1],f[2],Bn):n.tri(f[1],f[0],f[2],Bn),n.box(h*(s+.005),1.35,r*.08,.02,.6,.95,Bn)}Gh(n,s,r,.72,1),Vh(n,s,r,.38),i==="wachtbus"&&(Wh(n,s,r,.75,1.15),Xh(n,a,r*.12,s))}else if(i==="truck"||i==="spuit"){let a=t.h,l=r*.5-2.1;n.box(0,.5,-.1,s*1.1,.25,r*.94,ze),n.loft([mn(l,s*.98,.5,2.55),mn(r*.47,s*.98,.5,2.5),mn(r*.5,s*.93,.6,1.5)],i==="truck"?{...o}:{color:15922419,rough:.3}),n.quad([-s*.88,1.5,r*.503],[s*.88,1.5,r*.503],[s*.86,2.42,r*.476],[-s*.86,2.42,r*.476],Bn);for(let c of[-1,1])n.box(c*(s*.985),1.5,r*.5-1.15,.03,.75,.9,Bn);i==="truck"?n.box(0,.75,(l-.15-r/2)/2,s*2,a-.75,r/2+l-.15,{color:14210506,rough:.6}):(n.box(0,.75,(l-.2-r/2)/2,s*1.9,1.9,r/2+l-.2,{color:2060171,rough:.3,metal:.3}),Wh(n,s,r,1,1.5),n.cyl(0,2.6,l-1,.5,.4,.35,10,ze),n.beam([0,3,l-1],[0,3.15,l+1],.26,ze),Xh(n,2.56,r*.36,s)),Gh(n,s,r,.75,.75),Vh(n,s,r,.5)}return n.build()}function Gh(i,t,e,n,s){for(let r of[-1,1])i.box(r*t*.66,n,e*.488,t*.4,.16,.09,qh),i.box(r*t*.72,s,-e*.492,t*.34,.16,.07,Yh);i.box(0,.42,e*.5,.5,.11,.03,Bd),i.box(0,.55,-e*.502,.5,.11,.03,Bd),i.box(0,.27,e*.48,t*1.7,.13,.14,ze),i.box(0,.27,-e*.49,t*1.75,.15,.1,ze)}function Vh(i,t,e,n){for(let s of[-1,1])for(let r of[e*.31,-e*.3])for(let o=0;o<9;o++){let a=Math.PI*(o/9),l=Math.PI*((o+1)/9),c=n+.07,h=s*(t+.006),f=[[h,.18,r],[h,.3+Math.sin(a)*c,r+Math.cos(a)*c],[h,.3+Math.sin(l)*c,r+Math.cos(l)*c]];s>0?i.tri(f[0],f[2],f[1],ze):i.tri(f[0],f[1],f[2],ze)}}function Wh(i,t,e,n,s){let r=Math.round(e/.55),o=(s-n)/2;for(let a=1;a<r-1;a++)for(let l of[0,1])for(let c of[-1,1])i.box(c*(t+.004),n+l*o,-e/2+(a+.5)*(e/r),.02,o,e/r,{color:(a+l)%2?1210223:15130698,rough:.35,glow:-.12})}function Xh(i,t,e,n){i.box(0,t,e,n*1.3,.13,.28,{color:1845845,rough:.1})}function mv(i,t,e){let n={color:e,rough:.35,metal:.4},s={color:12172735,metal:.8,rough:.3},r=-.55,o=t==="bakfiets"?1:.55,a=t==="bakfiets"?.3:.4;return i.beam([0,.36,0],[0,.92,-.28],.045,n),i.beam([0,.36,0],[0,.34,r],.03,n),i.beam([0,.85,-.25],[0,.34,r],.03,n),i.beam([0,.36,0],[0,.82,a],.05,n),i.beam([0,1.04,a-.05],[0,.34,t==="bakfiets"?a+.12:o],.045,n),i.beam([-.27,1.06,a-.14],[0,1.06,a-.02],.035,s),i.beam([.27,1.06,a-.14],[0,1.06,a-.02],.035,s),i.box(0,.93,-.32,.16,.07,.26,ze),i.box(0,.7,r-.02,.14,.03,.42,s),i.box(0,.62,o-.1,.06,.08,.05,qh),i.box(0,.62,r-.3,.06,.06,.04,Yh),t==="bakfiets"&&(i.box(0,.34,.72,.72,.5,.72,{color:10119996,rough:.8,top:3811868}),i.beam([0,.36,0],[0,.34,o],.05,n)),i}function Hd(i,t,e){let n=new En;if(e){for(let s=0;s<16;s++){let r=s/16*6.283,o=(s+1)/16*6.283;n.beam([0,Math.cos(r)*i,Math.sin(r)*i],[0,Math.cos(o)*i,Math.sin(o)*i],.045,ze),s%2&&n.beam([0,0,0],[0,Math.cos(r)*i,Math.sin(r)*i],.008,{color:11184810})}return n.build()}n.mat=new ee().makeRotationZ(Math.PI/2).setPosition(t/2,0,0),n.cyl(0,0,0,i,i,t,14,{...ze,under:!0},!1),n.mat=null;for(let s of[-1,1])for(let r=0;r<5;r++){let o=r/5*6.283;n.beam([s*(t/2+.006),0,0],[s*(t/2+.006),Math.cos(o)*i*.66,Math.sin(o)*i*.66],.1,{color:11843770,metal:.8,rough:.3},.03)}return n.build()}var vs=new ee,Gd=new ee,$i=new On,gn=new Cn,Ji=new k,cr=new k(1,1,1),Vd=new Ct,jl=class{constructor(t,e){this.scene=t,this.solid=e,this.cache=new Map,this.map=new Map,this.brake=new un({color:new Ct(5,.25,.12)}),this.blue=[new un({color:new Ct(.4,1.4,9)}),new un({color:660016})],this.wheels=this.inst(Hd(.33,.22),420),this.rims=this.inst(Hd(.33,.04,!0),260),this.trams=[]}inst(t,e){let n=new fi(t,this.solid,e);return n.frustumCulled=!1,n.count=0,n.castShadow=!0,this.scene.add(n),n}geometry(t){let e=`${t.type}:${t.color}`;return this.cache.has(e)||this.cache.set(e,pv(t.type,t.spec,t.color)),this.cache.get(e)}make(t){let e=new je;e.rotation.order="YXZ";let n=new $t(this.geometry(t),this.solid);n.castShadow=!0,n.receiveShadow=!0,e.add(n);let s={v:t,g:e,body:n,color:t.color,dents:0,lift:0};if(!t.spec.bike){let r=new En,o=t.spec.w/2,a=t.type==="truck"||t.type==="spuit"?.74:t.type==="van"||t.type==="wachtbus"?.99:(ys[t.type]?.belt??1)-.33;for(let l of[-1,1])r.box(l*o*.72,a,-t.spec.l*.497,o*.36,.18,.07,{});s.stop=new $t(r.build(),this.brake),s.stop.visible=!1,e.add(s.stop)}if(t.spec.police){let r=t.type==="wacht"?1.51:t.type==="wachtbus"?t.spec.h:2.56,o=t.type==="wacht"?-.1:t.type==="wachtbus"?t.spec.l*.12:t.spec.l*.36;s.bars=[-1,1].map(a=>{let l=new $t(new fn(.42,.15,.26),this.blue[1]);return l.position.set(a*t.spec.w*.22,r+.08,o),e.add(l),l})}return this.scene.add(e),s}dent(t){t.own||(t.body.geometry=t.body.geometry.clone(),t.own=!0);let e=t.body.geometry.attributes.position;for(;t.dents<t.v.dents.length;t.dents++){let n=t.v.dents[t.dents],s=-n.x,r=Math.hypot(s,n.z)||1;for(let o=0;o<e.count;o++){let a=e.getX(o),l=e.getY(o),c=e.getZ(o),h=Math.hypot(a-s,(l-.7)*.7,c-n.z);if(h>1.15)continue;let f=(1-h/1.15)*n.p,u=Math.sin(a*31+l*17+c*23)*.3+.8;e.setXYZ(o,a-s/r*f*u,l-f*.12*u,c-n.z/r*f*u)}}e.needsUpdate=!0,t.body.geometry.computeVertexNormals()}update(t,e,n){for(let[o,a]of this.map)(o.gone||!t.vehicles.includes(o))&&(this.scene.remove(a.g),a.own&&a.body.geometry.dispose(),this.map.delete(o));let s=0,r=0;for(let o of t.vehicles){let a=this.map.get(o);a||(a=this.make(o),this.map.set(o,a)),a.color!==o.color&&(a.color=o.color,a.own&&a.body.geometry.dispose(),a.own=!1,a.dents=o.dents.length,a.body.geometry=this.geometry(o)),o.dents.length>a.dents&&this.dent(a);let c=o.y<.02&&o.grounded&&!o.sunk?t.city.footHeight(o.x,o.z):0;a.lift+=(c-a.lift)*Math.min(1,16*e);let h=o.driver&&!o.spec.bike?Math.sin(n*40+o.id)*.003:0;a.g.position.set(o.x,o.y+a.lift+h,o.z);let f=o.spec.bike?o.driver?o.lean:o.wreck?1.3:o.asleep&&!o.driver?.16:o.lean:o.roll;if(a.g.rotation.set(o.pitch+(o.spec.bike?0:-o.throttle*.012+(o.brake>.3&&o.speed>2?.02:0)),o.yaw,f),a.stop&&(a.stop.visible=!!o.driver&&(o.brake>.05||o.hand&&o.driver!==null)&&!o.wreck),a.bars){let m=Math.floor(n*7)%2;a.bars[0].material=this.blue[o.siren&&m?0:1],a.bars[1].material=this.blue[o.siren&&!m?0:1]}a.g.updateMatrix();let u=o.spec,d=u.h>3?1.5:u.h>1.8?1.15:1,p=.33*d,x=u.bike?o.type==="bakfiets"?[[0,1,1,.75],[0,-.55,0,1]]:[[0,.55,1,1],[0,-.55,0,1]]:[[-1,.31,1,d],[1,.31,1,d],[-1,-.3,0,d],[1,-.3,0,d]];for(let[m,g,v,y]of x){let M=u.bike?this.rims:this.wheels;if((u.bike?r:s)>=M.instanceMatrix.count)break;gn.set(o.wheelSpin/(u.bike?1:d),v?-o.steerAngle:0,0,"YXZ"),Ji.set(m*(u.w/2-.1),p*(u.bike?y:1),u.bike?g:g*u.l),vs.compose(Ji,$i.setFromEuler(gn),cr.clone().multiplyScalar(y)),Gd.multiplyMatrices(a.g.matrix,vs),M.setMatrixAt(u.bike?r++:s++,Gd)}}this.wheels.count=s,this.rims.count=r,this.wheels.instanceMatrix.needsUpdate=!0,this.rims.instanceMatrix.needsUpdate=!0,this.updateTrams(t)}updateTrams(t){t.trams.forEach((e,n)=>{this.trams[n]??=e.cars.map((s,r)=>{let o=new $t(gv(r),this.solid);return o.castShadow=!0,o.rotation.order="YXZ",this.scene.add(o),o}),e.cars.forEach((s,r)=>{let o=this.trams[n][r];o.visible=!s.hidden,o.position.set(s.x,s.y,s.z),o.rotation.set(s.pitch,s.yaw,0)})})}};function gv(i){let t=new En,e={color:15328470,rough:.35,metal:.1},n={color:2060139,rough:.35,metal:.2},s=(o,a,l)=>mn(o,a,.3,l,.92),r=[[-5,1.22,3.2],[5,1.22,3.2]];i===0&&(r[1]=[3.6,1.22,3.2],r.push([4.7,1.1,2.9],[5.1,.95,1.7])),i===2&&(r[0]=[-3.6,1.22,3.2],r.unshift([-5.1,.95,1.7],[-4.7,1.1,2.9])),t.loft(r.map(o=>s(...o)),e);for(let o of[-1,1])t.box(o*1.225,.45,0,.03,.75,7,n),t.box(o*1.23,1.35,0,.03,1.2,7.2,{color:16769192,fac:[1.2,1.2,.9,.86],seed:-30,rough:.1}),t.box(o*1.235,2.7,0,.03,.14,7.4,{color:15906354});if(t.box(0,3.2,0,1.5,.3,5,{color:9080723}),i===0){t.quad([-.9,1.75,5.12],[.9,1.75,5.12],[1,2.85,4.76],[-1,2.85,4.76],Bn);for(let o of[-1,1])t.box(o*.7,.9,5.06,.26,.18,.1,qh)}if(i===2)for(let o of[-1,1])t.box(o*.7,.9,-5.08,.26,.2,.08,Yh);return i===1&&(t.beam([0,3.5,-.8],[0,4.6,.3],.08,ze),t.beam([0,4.6,.3],[0,5.4,-.5],.08,ze),t.box(0,5.4,-.5,1.4,.06,.1,ze)),t.build()}var _s=96,Mo=(i,t)=>new Br(i,t,3,8).translate(0,-t/2,0),Ql=class{constructor(t){this.scene=t;let e=new Oe({roughness:.75}),n=new Oe({roughness:.35,side:sn}),s=(a,l=e,c=_s)=>{let h=new fi(a,l,c);return h.frustumCulled=!1,h.castShadow=!0,h.count=0,h.setColorAt(0,Vd.setHex(16777215)),t.add(h),h},r=new dn(.2,.17,.5,10).scale(1,1,.68).translate(0,.27,0),o=new Ti(.72,.3,8,1,!0).translate(0,.15,0);this.p={torso:s(r),chest:s(new en(.205,10,6).scale(1,.55,.7).translate(0,.5,0)),skirt:s(new dn(.19,.29,.42,10,1,!0).scale(1,1,.78).translate(0,-.14,0),n),head:s(new en(.125,12,9).scale(.92,1.1,1).translate(0,.09,0)),nose:s(new en(.026,6,5).translate(0,.08,.125)),hair:s(new en(.138,10,7,0,6.3,0,1.75).scale(.95,1.12,1.02).translate(0,.1,-.02)),braid:s(Mo(.045,.34).translate(0,.06,-.13)),hood:s(new en(.17,10,8,0,6.3,0,1.9).scale(1,1.12,1.08).rotateX(-.42).translate(0,.08,-.03),n),beanie:s(new en(.146,10,6,0,6.3,0,1.35).scale(.95,1.2,1).translate(0,.1,-.01)),brim:s(new fn(.2,.02,.15).translate(0,.16,.16)),upper:s(Mo(.058,.24),e,_s*2),fore:s(Mo(.048,.22),e,_s*2),hand:s(new en(.052,7,6).translate(0,-.27,0),e,_s*2),thigh:s(Mo(.082,.34),e,_s*2),shin:s(Mo(.064,.34),e,_s*2),shoe:s(new fn(.11,.08,.27).translate(0,-.42,.06),e,_s*2),vest:s(new dn(.21,.185,.36,10,1,!0).scale(1,1,.72).translate(0,.32,0),n),brolly:s(o,n),stick:s(new dn(.012,.012,.95,5).translate(0,-.2,0)),rolled:s(new Ti(.05,.85,6).translate(0,.42,0)),pipe:s(new dn(.055,.055,1.15,8,1,!0).rotateX(Math.PI/2).translate(0,0,.2),n)}}put(t,e,n){let s=this.p[t];s.count>=s.instanceMatrix.count||(s.setMatrixAt(s.count,e),s.setColorAt(s.count,Vd.setHex(n)),s.count++)}begin(){for(let t in this.p)this.p[t].count=0}end(){for(let t in this.p){let e=this.p[t];e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)}}joint(t,e,n,s,r,o,a){return gn.set(r,o,a,"YXZ"),new ee().multiplyMatrices(t,vs.compose(Ji.set(e,n,s),$i.setFromEuler(gn),cr))}draw(t,e,n={}){let s=t.look,r=s.scale??1,o=.88,a=0,l=0,c=0,h=0,f=0,u=.06,d=.06,p=.2,x=.2,m=.07,g=.07,v=0,y=0,M=Math.min(1,Math.max(0,(t.gait-2)/3)),E=Math.min(1,t.gait/1.3)*(.5+M*.45),b=t.phase,_=t.act>0?t.actKind:null;if(n.sit==="bike"){o=.98,a=.32;let H=t.phase*.9;l=-1-Math.sin(H)*.42,c=-1+Math.sin(H)*.42,h=1.25+Math.cos(H)*.42,f=1.25-Math.cos(H)*.42,u=d=-1.05,p=x=.12,y=-.25}else if(t.down>0&&!t.swim)o=.2,l=.35,c=-.45,h=.5,f=.9,u=-2.4,d=-1.2,m=.7,g=.9;else if(t.swim)a=1.15,o=1.1,l=Math.sin(e*5)*.4,c=-l,u=-2.4+Math.sin(e*3)*.8,d=-2.4-Math.sin(e*3)*.8,y=-.9;else if(t.airborne&&t.y>.6)l=-.7,c=.25,h=1,f=.7,u=d=-.6,m=g=.7;else if(l=-Math.sin(b)*E,c=Math.sin(b)*E,h=Math.max(0,Math.sin(b-1.35+Math.PI))*E*1.5,f=Math.max(0,Math.sin(b-1.35))*E*1.5,u=Math.sin(b)*E*.9,d=-Math.sin(b)*E*.9,p=.25+M*1.1,x=p,a=.03+M*.17,o=.88-E*.035+Math.abs(Math.cos(b))*E*.045,v=Math.sin(b)*E*.05,E<.1){let H=Math.sin(e*1.8+(t.id??0))*.02;u+=H,d-=H,y=H*2}if(n.talk&&(d=-.7+Math.sin(e*6)*.25,x=1.2,y=Math.sin(e*5)*.06),_==="punch"){let H=Math.sin(Math.min(1,t.act/.36)*Math.PI);d=-1.5*H,x=1.5-1.4*H,u=-.7,p=1.7,a+=.12*H}if(_==="swing"&&(d=-2.7+(1-t.act/.5)*2.6,x=.2,a+=.1),_==="throw"){let H=t.act/.5;d=-2.9+(1-H)*2.4,x=.5*H}let S=n.item==="pijl"&&!n.sit;S&&(t.aiming||_==="shoot")?(d=-1.45,x=.5,u=-1.3,p=.6,m=-.35):_==="shoot"&&(d=u=-1.5,x=p=.05,m=g=-.15);let P=new ee;t.down>0&&!t.swim?(gn.set(t.airborne?-1.1-Math.sin(e*9)*.3:-Math.PI/2,t.fallYaw+Math.PI,0,"YXZ"),P.compose(Ji.set(t.x,t.y+.12,t.z),$i.setFromEuler(gn),new k(r,r,r)),P.multiply(vs.makeTranslation(0,-.7,0)),o=.88):(gn.set(n.pitch??0,t.yaw,n.lean??0,"YXZ"),P.compose(Ji.set(t.x,t.y+(n.sit,0),t.z),$i.setFromEuler(gn),new k(r,r,r)),n.sit==="bike"&&P.multiply(vs.makeTranslation(0,.02,-.3)));let A=this.joint(P,0,o,0,0,0,v),F=this.joint(A,0,0,0,a,0,-v);this.put("torso",F,s.coat),this.put("chest",F,s.coat),s.braid&&this.put("skirt",A,s.coat),s.vest&&this.put("vest",F,s.vest);let D=this.joint(F,0,.62,.02,y-a*.6,0,0);this.put("head",D,s.skin),this.put("nose",D,s.skin),this.put("hair",D,s.hair),s.braid&&this.put("braid",D,s.hair),s.hat==="hood"&&n.rain&&!t.brolly?this.put("hood",D,s.hatColor):(s.hat==="beanie"||s.hat==="cap"||s.hat==="helmet")&&(this.put("beanie",D,s.hatColor),s.hat!=="beanie"&&this.put("brim",D,s.hatColor));let B=n.umbrella;B&&(d=-.95,x=1.35,g=.05);for(let[H,j,X,st]of[[1,u,p,m],[-1,d,x,g]]){let K=this.joint(F,H*.212,.48,0,j-a,0,H*st);this.put("upper",K,s.coat);let tt=this.joint(K,0,-.26,0,-X,0,0);if(this.put("fore",tt,s.coat),this.put("hand",tt,s.skin),H<0){if(B){gn.set(0,t.yaw,0,"YXZ");let ht=new k(0,-.27,0).applyMatrix4(tt),Et=new ee().compose(Ji.set(ht.x,ht.y+.62,ht.z),$i.setFromEuler(gn),cr);this.put("brolly",Et,B),this.put("stick",Et,3355443)}else if(n.item==="brolly")this.put("rolled",this.joint(tt,0,-.27,0,_==="swing"?2.2:2.6,0,0),s.brolly);else if(S){gn.set(t.aiming?-Math.asin(Math.max(-.9,Math.min(.9,t.aim.y))):.6,t.yaw,0,"YXZ");let ht=new k(0,-.27,0).applyMatrix4(tt);this.put("pipe",new ee().compose(ht,$i.setFromEuler(gn),cr),12172735)}}}for(let[H,j,X]of[[1,l,h],[-1,c,f]]){let st=this.joint(A,H*.095,0,0,j,0,0);this.put("thigh",st,s.pants);let K=this.joint(st,0,-.42,0,X,0,0);this.put("shin",K,s.pants),this.put("shoe",K,1776670)}}update(t,e,n){this.begin();for(let o of t.peds)this.draw(o,e,{rain:n,umbrella:o.look.brolly&&n>.25&&o.down<=0&&o.state!=="flee"&&!o.swim&&o.role==="ped"&&!o.name?o.look.brolly:null,talk:o.name&&t.story.line?.who===o.name});for(let o of t.vehicles)!o.spec.bike||!o.driver||o.driver===t.player||this.draw({x:o.x,y:o.y,z:o.z,yaw:o.yaw,look:o.driver.look,phase:o.wheelSpin*.35,gait:0,act:0,down:0},e,{sit:"bike",lean:o.lean,pitch:o.pitch,rain:n});let s=t.player,r=s.vehicle;s.state==="crane"||(!r||r.spec.bike)&&this.draw(s,e,{rain:n,item:r?null:Ui[s.item].id,umbrella:s.brolly?s.look.brolly:null,sit:r?"bike":null,lean:r?.lean,pitch:r?.pitch,talk:t.story.line?.who==="Sjaan"&&t.cutscene}),this.end()}},xv={bin(i){i.cyl(0,0,0,.26,.3,.95,10,{color:3104080,top:1118481})},bollard(i){i.cyl(0,0,0,.13,.1,.8,8,{color:2369836}),i.cyl(0,.6,0,.125,.12,.09,8,{color:15328470})},bench(i){for(let t=0;t<3;t++)i.box(0,.45,-.18+t*.17,1.9,.05,.14,{color:9067060});for(let t=0;t<2;t++)i.box(0,.62+t*.2,-.3,1.9,.14,.05,{color:9067060});for(let t of[-1,1])i.box(t*.75,0,0,.08,.45,.5,{color:2369836})},rack(i){for(let t=-2;t<=2;t++)i.beam([t*.6,0,0],[t*.6,.7,0],.05,{color:12172735,metal:.8,rough:.3}),i.beam([t*.6,.7,0],[t*.6,.7,.5],.05,{color:12172735,metal:.8,rough:.3}),i.beam([t*.6,.7,.5],[t*.6,0,.5],.05,{color:12172735,metal:.8,rough:.3})},table(i){i.cyl(0,.72,0,.45,.45,.05,10,{color:15328470,under:!0}),i.cyl(0,0,0,.05,.05,.72,6,ze);for(let t of[-1,1])i.box(t*.8,.4,0,.42,.05,.42,{color:14243131}),i.box(t*1,.45,0,.05,.45,.42,{color:14243131}),i.box(t*.8,0,0,.3,.4,.3,ze);i.cyl(0,.77,0,.03,.03,1.5,5,ze),i.cyl(0,2.1,0,1.3,.05,.45,8,{color:15906354,under:!0})},stall(i){i.box(0,0,0,2.8,.95,1.5,{color:8017462,top:14267242});for(let t of[-1,1])for(let e of[-1,1])i.box(t*1.3,0,e*.7,.07,2.2,.07,ze);for(let t=0;t<6;t++)i.quad([-1.6+t*.533,2.1,1.3],[-1.6+(t+1)*.533,2.1,1.3],[-1.6+(t+1)*.533,2.6,-.9],[-1.6+t*.533,2.6,-.9],{color:t%2?15328470:14243131});for(let t=0;t<10;t++)i.ball(-1.2+t*.27,1.05,Math.sin(t*5)*.4,.14,{color:[14243131,15901242,5999162,15913546][t%4]},1,0)},lamp(i){i.cyl(0,0,0,.12,.07,6.6,6,{color:2830645,metal:.4}),i.beam([0,6.5,0],[0,6.9,1.5],.09,{color:2830645}),i.box(0,6.78,1.7,.34,.12,.7,{color:2830645}),i.box(0,6.74,1.7,.26,.05,.56,{color:16760440,glow:-6,under:!0})}},tc=class{constructor(t,e,n){this.sets={},this.grid=new Map,this.flying=[];let s={};for(let r of e.props)(s[r.kind]??=[]).push({x:r.x,z:r.z,y:ke,yaw:r.yaw,kind:r.kind,loose:r.kind!=="stall"});s.lamp=e.lamps.map(r=>({x:r.x,z:r.z,y:r.fixed?r.y:ke,yaw:r.yaw,kind:"lamp",loose:!r.fixed,tall:!0}));for(let r in s){let o=new En;xv[r](o);let a=new fi(o.build(),n,s[r].length);a.castShadow=!0,a.receiveShadow=!0,a.frustumCulled=!1,s[r].forEach((l,c)=>{if(l.i=c,l.m=a,gn.set(0,l.yaw,0,"YXZ"),a.setMatrixAt(c,vs.compose(Ji.set(l.x,l.y,l.z),$i.setFromEuler(gn),cr)),l.loose){let h=`${Math.floor(l.x/8)},${Math.floor(l.z/8)}`;this.grid.has(h)||this.grid.set(h,[]),this.grid.get(h).push(l)}}),t.add(a),this.sets[r]=a}this.lamps=s.lamp}update(t,e,n){for(let s of t.vehicles)if(!(s.speed<3||s.y>1||s.sunk||s.spec.bike))for(let r=-1;r<=1;r++)for(let o=-1;o<=1;o++)for(let a of this.grid.get(`${Math.floor(s.x/8)+r},${Math.floor(s.z/8)+o}`)??[]){if(a.hit)continue;let l=a.x-s.x,c=a.z-s.z,h=Math.abs(l*s.cos-c*s.sin),f=Math.abs(l*s.sin+c*s.cos);if(h>s.hx+.2||f>s.hz+.2)continue;a.hit=!0,a.p=[a.x,a.y,a.z],a.v=[s.vx*.75,a.tall?1.5:3+s.speed*.12,s.vz*.75],a.r=[0,0,0],a.w=[s.vz*.16,(Math.random()-.5)*5,-s.vx*.16],a.t=5,this.flying.push(a),n.sound(a.tall?"clunk":"dent",a.x,a.z,.6),n.burst("spark",a.x,.7,a.z,.4);let u=a.tall?.94:.985;s.vx*=u,s.vz*=u,s===t.player.vehicle&&n.shake(.12)}for(let s of this.flying){s.t-=e,s.v[1]-=16*e;for(let r=0;r<3;r++)s.p[r]+=s.v[r]*e,s.r[r]+=s.w[r]*e;if(s.p[1]<.15){s.p[1]=.15,s.v[1]*=-.3,s.v[0]*=.8,s.v[2]*=.8;for(let r=0;r<3;r++)s.w[r]*=.72;s.tall&&(s.r[0]+=(Math.sign(s.r[0]||1)*1.57-s.r[0])*.2)}gn.set(s.r[0],s.yaw+s.r[1],s.r[2],"YXZ"),s.m.setMatrixAt(s.i,vs.compose(Ji.set(...s.p),$i.setFromEuler(gn),cr)),s.m.instanceMatrix.needsUpdate=!0}this.flying=this.flying.filter(s=>s.t>0)}};function Wd(i){let t=new En,e={color:15922419,rough:.35};t.ball(0,0,.6,1.5,e,.85,2),t.ball(0,.15,1.35,1.1,Bn,.8,2),t.beam([0,.3,-.6],[0,.6,-6],.55,e,.6),t.beam([0,.4,-5.8],[0,1.9,-6.6],.2,{color:1210223},.9),t.box(0,1.2,0,.5,.5,.9,ze);for(let o of[-1,1]){t.beam([o*1,-1.6,-1.6],[o*1,-1.6,2.2],.1,ze);for(let a of[-.7,1.2])t.beam([o*.6,-.9,a],[o*1,-1.6,a],.08,ze);t.box(o*1.32,-.3,0,.04,.4,1.6,{color:15130698})}let n=new $t(t.build(),i);n.castShadow=!0;let s=new En;s.box(0,0,0,.28,.05,10.5,ze),s.box(0,0,0,10.5,.05,.28,ze);let r=new $t(s.build(),i);return r.position.y=1.8,n.add(r),n.userData.rotor=r,n}var ec=class{constructor(t,e=5200){let n=new Float32Array(e*6),s=new Float32Array(e*2);for(let o=0;o<e;o++){let a=Math.random(),l=Math.random(),c=Math.random();n.set([a,l,c,a,l,c],o*6),s.set([0,1],o*2)}let r=new ye;r.setAttribute("position",new Ue(n,3)),r.setAttribute("end",new Ue(s,1)),this.m=new Ce({transparent:!0,depthWrite:!1,uniforms:{uTime:ge.time,cam:{value:new k},wind:{value:new Ft(1.6,.7)},amount:{value:1},tint:{value:new Ct(.6,.7,.75)}},vertexShader:`attribute float end; uniform float uTime; uniform vec3 cam; uniform vec2 wind; varying float a;
        void main(){ vec3 box = vec3(34., 20., 34.); vec3 fall = vec3(wind.x, -17., wind.y); vec3 p = position * box + fall * uTime * (.85 + .3 * position.x);
          vec3 q = mod(p - cam + box * .5, box) - box * .5 + cam; q -= fall * .028 * end; vec4 v = viewMatrix * vec4(q, 1.);
          float d = length(v.xyz); a = (1. - end * .9) * smoothstep(17., 6., d) * smoothstep(.6, 2.5, d); gl_Position = projectionMatrix * v; }`,fragmentShader:"uniform float amount; uniform vec3 tint; varying float a; void main(){ gl_FragColor = vec4(tint, a * .34 * amount); }"}),this.o=new Ur(r,this.m),this.o.frustumCulled=!1,this.o.layers.set(1),t.add(this.o)}update(t,e){this.m.uniforms.cam.value.copy(t),this.m.uniforms.amount.value=e,this.o.visible=e>.02}},hr=2600,nc=class{constructor(t){this.p=new Float32Array(hr*3),this.c=new Float32Array(hr*4),this.s=new Float32Array(hr),this.d=Array.from({length:hr},()=>({t:0})),this.i=0;let e=new ye;e.setAttribute("position",new Ue(this.p,3)),e.setAttribute("col",new Ue(this.c,4)),e.setAttribute("size",new Ue(this.s,1));let n=new Ce({transparent:!0,depthWrite:!1,blending:$a,blendSrc:Ja,blendDst:jr,uniforms:{h:{value:900}},vertexShader:"attribute vec4 col; attribute float size; varying vec4 c; uniform float h; void main(){ c = col; vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(size * h / -v.z, 420.); }",fragmentShader:"varying vec4 c; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float f = 1. - r * r; float a = abs(c.a) * f; gl_FragColor = c.a < 0. ? vec4(c.rgb * a, 0.) : vec4(c.rgb * a, a); }"});this.m=n,this.o=new Zs(e,n),this.o.frustumCulled=!1,t.add(this.o)}add(t,e,n,s,r,o,a,l,c,h,f,u=0,d=.5,p=!1){let x=this.d[this.i];Object.assign(x,{x:t,y:e,z:n,vx:s,vy:r,vz:o,t:a,life:a,s0:l,s1:c,rgb:h,alpha:f,grav:u,drag:d,glow:p}),this.i=(this.i+1)%hr}burst(t,e,n,s,r=1){let o=a=>(Math.random()-.5)*2*a;if(t==="spark")for(let a=0;a<14*r;a++)this.add(e,n,s,o(6),Math.random()*5,o(6),.25+Math.random()*.4,.07,.02,[9,4.5,1.2],1,14,.5,!0);else if(t==="splash")for(let a=0;a<40*r;a++)this.add(e+o(1.4),n,s+o(1.4),o(3),3+Math.random()*6*Math.min(1.6,r),o(3),.6+Math.random()*.7,.16,.5,[.55,.66,.7],.4,12);else if(t==="grease")for(let a=0;a<16;a++)this.add(e+o(1),n,s+o(1),o(3),2+Math.random()*3,o(3),.9,.14,.2,[.75,.5,.08],.9,12);else if(t==="stars")for(let a=0;a<7;a++)this.add(e,n,s,o(2.4),1.5+Math.random()*2,o(2.4),.55,.13,.05,[5,4,1],1,4,1,!0);else if(t==="explosion"){for(let a=0;a<46*r;a++)this.add(e+o(1),n+Math.random(),s+o(1),o(6),2+Math.random()*7,o(6),.35+Math.random()*.4,1.2,3.2,[7,2.4,.5],.55,-2,2,!0);for(let a=0;a<40*r;a++)this.add(e+o(1.4),n+Math.random()*2,s+o(1.4),o(3),2+Math.random()*3,o(3),1.6+Math.random()*1.6,1.4,5,[.05,.05,.055],.5,-1.2,1.2)}else if(t==="firework"){let a=[[9,1.2,1],[1,6,2],[1.4,3,9],[9,6,1.4],[8,1.6,7]],l=a[Math.floor(Math.random()*a.length)],c=a[Math.floor(Math.random()*a.length)];for(let h=0;h<170*r;h++){let f=Math.random()*6.283,u=Math.acos(1-2*Math.random()),d=8+Math.random()*5;this.add(e,n+.4,s,Math.sin(u)*Math.cos(f)*d,Math.cos(u)*d+2.5,Math.sin(u)*Math.sin(f)*d,.8+Math.random()*.8,.22,.05,h%2?l:c,1,5,1.5,!0)}for(let h=0;h<14;h++)this.add(e+o(1),n+.5,s+o(1),o(2),1+Math.random()*2,o(2),1.8,1,3.6,[.2,.2,.22],.3,-.8,1)}}update(t,e){this.m.uniforms.h.value=e*1.1;for(let n=0;n<hr;n++){let s=this.d[n];if(s.t<=0){this.s[n]=0;continue}s.t-=t;let r=1-s.t/s.life,o=Math.exp(-s.drag*t);s.vx*=o,s.vz*=o,s.vy=s.vy*o-s.grav*t,s.x+=s.vx*t,s.y+=s.vy*t,s.z+=s.vz*t,s.y<.03&&s.vy<0&&s.y>-1&&(s.y=.03,s.vy*=-.3),this.p.set([s.x,s.y,s.z],n*3),this.s[n]=s.s0+(s.s1-s.s0)*r;let a=s.alpha*(1-r)*Math.min(1,r*12+(s.glow?1:0));this.c.set([s.rgb[0],s.rgb[1],s.rgb[2],s.glow?-a:a],n*4)}for(let n of["position","col","size"])this.o.geometry.attributes[n].needsUpdate=!0}},ic=class{constructor(t,e){this.tex=Hh([[0,"rgba(255,255,255,1)"],[.18,"rgba(255,255,255,.42)"],[.5,"rgba(255,255,255,.1)"],[1,"rgba(255,255,255,0)"]]);let n=new un({map:Hh([[0,"rgba(255,255,255,.95)"],[.45,"rgba(255,255,255,.4)"],[1,"rgba(255,255,255,0)"]]),transparent:!0,blending:qi,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,fog:!0}),s=new Ai(1,1).rotateX(-Math.PI/2);this.street=new fi(s,n,e.lamps.length),this.street.layers.set(1),this.street.frustumCulled=!1;let r=new Ge;e.lamps.forEach((a,l)=>{r.position.set(a.x+Math.sin(a.yaw)*1.7,a.fixed?a.y+.06:.14,a.z+Math.cos(a.yaw)*1.7),r.scale.set(17,1,17),r.updateMatrix(),this.street.setMatrixAt(l,r.matrix)}),t.add(this.street),this.pool=n,this.beams=new fi(s,n.clone(),140),this.beams.layers.set(1),this.beams.frustumCulled=!1,this.beams.count=0,this.beams.setColorAt(0,new Ct(1,1,1)),t.add(this.beams),this.max=1500,this.gp=new Float32Array(this.max*3),this.gc=new Float32Array(this.max*3),this.gs=new Float32Array(this.max);let o=new ye;o.setAttribute("position",new Ue(this.gp,3)),o.setAttribute("col",new Ue(this.gc,3)),o.setAttribute("size",new Ue(this.gs,1)),this.gm=new Ce({transparent:!0,depthWrite:!1,blending:qi,uniforms:{map:{value:this.tex},h:{value:900},fog:{value:.004}},vertexShader:"attribute vec3 col; attribute float size; varying vec3 c; uniform float h, fog; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); float d = -v.z; c = col * exp(-d * fog); gl_Position = projectionMatrix * v; gl_PointSize = clamp(size * h / d, 1.5, 300.); }",fragmentShader:"uniform sampler2D map; varying vec3 c; void main(){ gl_FragColor = vec4(c * texture2D(map, gl_PointCoord).a, 1.); }"}),this.glow=new Zs(o,this.gm),this.glow.frustumCulled=!1,t.add(this.glow),this.lamps=e.lamps,this.nodes=e.nodes.filter(a=>a.signal),this.o=r,this.city=e}add(t,e,n,s,r,o,a){let l=this.n;l>=this.max||(this.gp[l*3]=t,this.gp[l*3+1]=e,this.gp[l*3+2]=n,this.gc[l*3]=s,this.gc[l*3+1]=r,this.gc[l*3+2]=o,this.gs[l]=a,this.n++)}update(t,e,n,s,r,o){this.n=0;let a=Math.max(0,n-.15)/.85;this.gm.uniforms.h.value=o,this.pool.color.setRGB(.6*a,.33*a,.14*a),a>.01&&e.lamps.forEach(u=>{if(u.hit)return;Math.abs(u.x-s.x)+Math.abs(u.z-s.z)<420&&this.add(u.x+Math.sin(u.yaw)*1.7,u.y+6.7,u.z+Math.cos(u.yaw)*1.7,1.5*a,.8*a,.36*a,2.6)});for(let u of this.nodes)if(!(Math.abs(u.x-s.x)>170||Math.abs(u.z-s.z)>170))for(let[d,p,x,m]of[["n",-1,-1,"z"],["s",1,1,"z"],["w",-1,1,"x"],["e",1,-1,"x"]]){if(!u.legs[d])continue;let g=this.city.light(u,m,t.time),v=u.x+p*(u.hv+.8),y=u.z+x*(u.hh+.8);this.add(v,g==="r"?3.3:g==="y"?3:2.7,y,g==="g"?.1:2.4,g==="r"?.12:g==="y"?1.4:2.2,g==="g"?1.1:.05,.75)}let l=0,c=this.c??=new Ct,h=(u,d,p,x,m,g,v,y,M)=>{l>=140||(this.o.position.set(u,d,p),this.o.rotation.set(0,x,0),this.o.scale.set(m,1,g),this.o.updateMatrix(),this.beams.setMatrixAt(l,this.o.matrix),this.beams.setColorAt(l,c.setRGB(v,y,M)),l++)};for(let u of t.vehicles){if(!(u.driver&&u.alive)&&!u.siren||Math.abs(u.x-s.x)>230||Math.abs(u.z-s.z)>230)continue;let p=u.spec.l/2,x=u.spec.bike?0:u.spec.w*.33,m=a*(u.spec.bike?.4:1);if(m>.02){for(let g of u.spec.bike?[0]:[-1,1])this.add(u.x+u.sin*p+u.cos*g*x,u.y+.68,u.z+u.cos*p-u.sin*g*x,1.5*m,1.35*m,1.05*m,1.1),this.add(u.x-u.sin*p+u.cos*g*x,u.y+.72,u.z-u.cos*p-u.sin*g*x,1.1*m,.06*m,.03*m,u.brake>.05?1.3:.75);u.y<.4&&h(u.x+u.sin*(p+6.5),.15,u.z+u.cos*(p+6.5),u.yaw,u.spec.bike?2.4:6.5,15,.42*m,.38*m,.28*m)}if(u.siren){let g=Math.floor(r*7)%2?1:-1,v=u.y+u.spec.h+.2;this.add(u.x+u.cos*g*.4,v,u.z-u.sin*g*.4,.25,.7,4.5,3.4),u.y<.4&&h(u.x+u.cos*g*2,.16,u.z-u.sin*g*2,0,13,13,.02,.1,.75*(.35+a))}}let f=t.police.heli;if(f){let u=t.player;h(u.x+Math.sin(r)*.8,Math.max(0,u.y)+.17,u.z,0,13,13,.3,.35,.42),this.add(f.x,f.y-1.4,f.z,3,3.4,4,5)}for(let u of t.shots)u.kind==="pijl"?this.add(u.x,u.y,u.z,5,2.4,.7,2):u.kind==="pellet"?this.add(u.x,u.y,u.z,1,1.6,2.4,.4):Math.sin(r*40)>0&&this.add(u.x,u.y+.1,u.z,4,1.5,.3,.7);for(let u of this.city.umbrellas)!t.found.has(u.id)&&Math.abs(u.x-s.x)<150&&Math.abs(u.z-s.z)<150&&this.add(u.x,1.3,u.z,.9,.25,.5,1.9+Math.sin(r*3)*.3);this.beams.count=l,this.beams.instanceMatrix.needsUpdate=!0,this.beams.instanceColor&&(this.beams.instanceColor.needsUpdate=!0),this.glow.geometry.setDrawRange(0,this.n);for(let u of["position","col","size"])this.glow.geometry.attributes[u].needsUpdate=!0}},Zh=900,sc=class{constructor(t){let e=new ye;this.p=new Float32Array(Zh*18),this.a=new Float32Array(Zh*6),e.setAttribute("position",new Ue(this.p,3)),e.setAttribute("al",new Ue(this.a,1)),this.o=new $t(e,new Ce({transparent:!0,depthWrite:!1,side:sn,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:"attribute float al; varying float a; void main(){ a = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:"varying float a; void main(){ gl_FragColor = vec4(.01, .01, .012, a); }"})),this.o.layers.set(1),this.o.frustumCulled=!1,t.add(this.o),this.i=0,this.last=new Map}update(t){let e=!1;for(let n of t.vehicles){if(!(n.slip>1.4&&n.grounded&&!n.spec.bike&&!n.sunk&&n.speed>3)){this.last.delete(n);continue}let r=n.y+(n.y<.02?t.city.footHeight(n.x,n.z):0)+.025,o=[-1,1].map(l=>[n.x-n.sin*n.spec.l*.3+n.cos*l*n.hx*.82,r,n.z-n.cos*n.spec.l*.3-n.sin*l*n.hx*.82]),a=this.last.get(n);if(!(a&&Math.hypot(o[0][0]-a[0][0],o[0][2]-a[0][2])<.25)){if(a)for(let l=0;l<2;l++){let c=a[l],h=o[l],f=h[0]-c[0],u=h[2]-c[2],d=Math.hypot(f,u)||1;if(d>4)continue;let p=-u/d*.1,x=f/d*.1,m=[[c[0]-p,c[1],c[2]-x],[c[0]+p,c[1],c[2]+x],[h[0]+p,h[1],h[2]+x],[h[0]-p,h[1],h[2]-x]];[0,1,2,0,2,3].forEach((g,v)=>this.p.set(m[g],this.i*18+v*3)),this.a.fill(Math.min(.5,n.slip*.09),this.i*6,this.i*6+6),this.i=(this.i+1)%Zh,e=!0}this.last.set(n,o)}}e&&(this.o.geometry.attributes.position.needsUpdate=!0,this.o.geometry.attributes.al.needsUpdate=!0)}},rc=class{constructor(t,e){this.scene=t,this.pool=[],this.city=e;let n=new Wr(.42,.11,8,18,4.4);n.rotateZ(-2.3);let s=new dn(.09,.09,.9,8).translate(0,.85,0),r=new fn(.62,.5,.34).translate(0,1.4,0);this.geo={hook:n,stem:s,block:r,ring:new Vr(.86,1,48).rotateX(-Math.PI/2),arrow:new Ti(.42,.8,4).rotateX(Math.PI)},this.mat=o=>new un({color:new Ct(o).multiplyScalar(1.5),transparent:!0,opacity:.92,depthWrite:!1}),this.colors={story:15906354,job:3989759,goal:15906354,car:8257418,foe:16734780,plumb:16777215},this.umb=e.umbrellas.map(o=>{let a=new je,l=new $t(new Ti(.6,.28,8,1,!0),new Oe({color:[15029037,3989759,15906354,14711456][o.id%4],side:sn,emissive:15029037,emissiveIntensity:.25})),c=new $t(new dn(.02,.02,.8,5),new Oe({color:3355443}));return c.position.y=-.3,a.add(l,c),a.position.set(o.x,1.1,o.z),t.add(a),a}),this.masts=[],this.cash=[]}get(t){if(!this.pool[t]){let e=new je,n=this.mat(16777215),s=new je;for(let a of["hook","stem","block"])s.add(new $t(this.geo[a],n));let r=new $t(this.geo.arrow,n),o=[0,1,2].map(()=>{let a=new $t(this.geo.ring,this.mat(16777215));return a.layers.set(1),e.add(a),a});e.add(s,r),this.scene.add(e),this.pool[t]={g:e,m:n,top:s,arrow:r,rings:o}}return this.pool[t]}update(t,e){let n=t.crane,s=t.cutscene?[]:t.player.state==="crane"?[...t.markers,{x:n.x+n.sx,z:n.z+n.sz,kind:"plumb",r:1.5}]:t.markers;for(let r=0;r<Math.max(s.length,this.pool.length);r++){let o=this.get(r),a=s[r];if(o.g.visible=!!a,!a)continue;let l=t.player.vehicle;if(l&&a.kind==="car"&&l.x===a.x){o.g.visible=!1;continue}let c=this.colors[a.kind]??16777215;o.m.color.setHex(c).multiplyScalar(1.05);let h=t.city.isWater(a.x,a.z)?Ee:t.city.groundHeight(a.x,a.z)+ke+.04;o.g.position.set(a.x,h,a.z);let f=a.kind==="story"||a.kind==="job";o.top.visible=f,o.arrow.visible=!f&&a.kind!=="plumb",o.top.position.y=2.3+Math.sin(e*2)*.12,o.top.rotation.y=e*1.2,o.arrow.position.y=(a.high?a.high+1.6:3)+Math.sin(e*4)*.2,o.arrow.rotation.y=e*2;let u=Math.min(a.r&&a.r<20?a.r:1.6,7);o.rings.forEach((d,p)=>{let x=a.kind==="plumb"?.35+p*.3:(e*.45+p/3)%1;d.visible=a.kind!=="foe",d.scale.setScalar(u*(.25+x*.75)),d.material.color.setHex(c).multiplyScalar(1.3),d.material.opacity=(1-x)*.9})}for(t.city.umbrellas.forEach((r,o)=>{let a=this.umb[o];a.visible=!t.found.has(r.id),a.rotation.y=e*1.5,a.position.y=1.25+Math.sin(e*2+o)*.12});this.masts.length<t.targets.length;){let r=new je,o=new $t(new dn(.16,.24,9,8).translate(0,4.5,0),new Oe({color:2304302,roughness:.4})),a=new $t(new en(.62,14,10).translate(0,9.2,0),new Oe({color:3989759,emissive:3989759,emissiveIntensity:2.4})),l=new $t(new en(.26,10,8).translate(0,9.2,.5),new un({color:16724e3}));r.add(o,a,l),o.castShadow=!0,r.userData.eye=a,this.scene.add(r),this.masts.push(r)}for(this.masts.forEach((r,o)=>{let a=t.targets[o];r.visible=!!a,a&&(r.position.set(a.x,.1,a.z),a.hp<=0?(a.fall=Math.min(1.5,(a.fall??0)+.03),r.rotation.x=a.fall,r.userData.eye.material.emissiveIntensity=Math.random()<.2&&a.fall<1.4?2:0):(r.rotation.x=0,r.rotation.y=Math.atan2(t.player.x-a.x,t.player.z-a.z),r.userData.eye.material.emissiveIntensity=2.4))});this.cash.length<t.cash.length;){let r=new $t(new fn(.34,.03,.17),new Oe({color:5218426,emissive:2914896,emissiveIntensity:.8}));this.scene.add(r),this.cash.push(r)}this.cash.forEach((r,o)=>{let a=t.cash[o];r.visible=!!a,a&&(r.position.set(a.x,.4+Math.sin(e*3+o)*.06,a.z),r.rotation.y=e*2+o)})}};var oc=[[0,661542,2372159,10469600,.6,5930658,3814964,1.75,1,0,1517108],[5.4,859438,2767432,10469600,.6,5930658,3814964,1.75,1,0,1780538],[7,3493994,12160896,16759956,1.2,8427956,4867394,1.35,.55,9062952,7372942],[9,6257294,11583172,16773340,2.2,11847378,6973024,1.5,.02,3812380,10202035],[13,6587290,12437964,16774888,2.7,12636378,7367780,1.6,0,3155992,10925499],[15.8,5599882,12366756,16769722,2.4,11057867,6708820,1.5,.08,5913634,9740970],[17.4,2835806,12158068,16756344,1.45,7836594,4604484,1.4,.55,10111526,5926272],[18.6,1321020,6051942,12097704,.8,6061734,3880757,1.6,.93,3808280,2833486],[20,661542,2372159,10469600,.6,5930658,3814964,1.75,1,0,1517108],[24,661542,2372159,10469600,.6,5930658,3814964,1.75,1,0,1517108]],Xd={high:{ratio:1.5,samples:4,shadow:2048,mirror:.5,bloom:!0,rain:5200,lamps:3},medium:{ratio:1,samples:4,shadow:1536,mirror:.36,bloom:!0,rain:3200,lamps:2},low:{ratio:.8,samples:0,shadow:1024,mirror:0,bloom:!1,rain:1600,lamps:0}},ac=class{constructor(t,e,n){this.game=e,this.q=Xd[n]??Xd.high;let s=this.r=new Gl({canvas:t,antialias:!this.q.bloom,powerPreference:"high-performance"});s.shadowMap.enabled=!0,s.shadowMap.type=us,s.toneMapping=ds,s.toneMappingExposure=1.12,s.setPixelRatio(Math.min(window.devicePixelRatio||1,this.q.ratio)),s.info.autoReset=!1;let r=this.scene=new qs;r.fog=new Ir(8952224,.0042),this.cam=new Je(62,1,.12,2200),this.cam.layers.enable(1),this.mirrorCam=new Je,this.mirrorCam.layers.set(0),this.solid=Cd(),this.city=kd(e.city,this.solid),r.add(this.city.root),this.sky=new $t(new en(1500,32,20),zd()),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,r.add(this.sky),this.envScene=new qs,this.envSky=new $t(new en(50,24,16),this.sky.material),this.envScene.add(this.envSky),this.pmrem=new ir(s),this.envAt=-9,this.hemi=new qr(16777215,4473924,1),r.add(this.hemi);let o=this.sun=new $r(16777215,2);o.castShadow=!0,o.shadow.mapSize.set(this.q.shadow,this.q.shadow),Object.assign(o.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:420}),o.shadow.bias=-6e-4,o.shadow.normalBias=.06,r.add(o,o.target),this.lampLights=Array.from({length:this.q.lamps},()=>{let a=new Kr(16756832,0,20,1.6);return r.add(a),a}),this.head=new Zr(16773328,0,55,.62,.7,1.3),r.add(this.head,this.head.target),this.vehicles=new jl(r,this.solid),this.people=new Ql(r),this.props=new tc(r,e.city,this.solid),this.rain=new ec(r,this.q.rain),this.particles=new nc(r),this.lights=new ic(r,e.city),this.skids=new sc(r),this.markers=new rc(r,e.city),this.heli=Wd(this.solid),this.heli.visible=!1,r.add(this.heli),this.cable=this.makeCrane(),this.q.mirror&&(this.mirror=new Fe(8,8,{type:Ve,generateMipmaps:!1}),ge.mirror.value=this.mirror.texture),ge.mirrorOn.value=this.q.mirror?1:0,this.yaw=Math.PI*.75,this.pitch=.16,this.idle=9,this.dist=5,this.shake=0,this.fov=62,this.t=0,this.mode="title",this.pos=new k,this.look=new k,this.rainNow=.8,this.hurt=0,this.compose(),this.resize()}compose(){if(!this.q.bloom)return;let t=new Fe(8,8,{type:Ve,samples:this.q.samples}),e=this.composer=new ql(this.r,t);e.addPass(new Yl(this.scene,this.cam)),this.bloom=new lr(new Ft(256,256),.42,.7,1),e.addPass(this.bloom),e.addPass(new Zl),this.grade=new ar({uniforms:{tDiffuse:{value:null},time:ge.time,hurt:{value:0},grey:{value:0}},vertexShader:"varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`varying vec2 u; uniform sampler2D tDiffuse; uniform float time, hurt, grey;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
        void main(){ vec2 q = u - .5; vec3 c = texture2D(tDiffuse, u).rgb; float l = dot(c, vec3(.3, .59, .11));
          c = mix(vec3(l), c, 1.1); c = mix(c, c * vec3(.93, 1.0, 1.06), smoothstep(.5, .0, l) * .7); c = mix(c, c * vec3(1.05, 1.0, .94), smoothstep(.4, .9, l));
          c *= 1. - dot(q, q) * .62; c += (h(u * 900. + fract(time)) - .5) * .022;
          c = mix(c, vec3(.55, .08, .05), hurt * smoothstep(.18, .75, length(q)) * .7); c = mix(c, vec3(l) * vec3(.8, .92, 1.), grey);
          gl_FragColor = vec4(c, 1.); }`}),e.addPass(this.grade)}makeCrane(){let t=new Oe({color:2369836,roughness:.5}),e=new Oe({color:15906354,roughness:.5}),n=new je,s=new $t(new fn(5,.8,3),e),r=new $t(new fn(2.6,.3,1.8),e),o=[0,1,2,3].map(()=>new $t(new dn(.04,.04,1,5),t));n.add(s,r,...o);for(let a of n.children)a.castShadow=!0;return this.scene.add(n),{g:n,trolley:s,spreader:r,ropes:o}}resize(){let t=window.innerWidth,e=window.innerHeight;this.r.setSize(t,e,!1),this.cam.aspect=t/e,this.cam.updateProjectionMatrix();let n=this.r.getPixelRatio();this.composer?.setPixelRatio(n),this.composer?.setSize(t,e),this.mirror?.setSize(Math.max(2,Math.floor(t*n*this.q.mirror)),Math.max(2,Math.floor(e*n*this.q.mirror))),this.pxH=e*n}turn(t,e){!t&&!e||(this.yaw=Ln(this.yaw-t),this.pitch=zt(this.pitch+e,-.75,1.2),this.idle=0)}daylight(t){let e=this.game.clock,n=0;for(;n<oc.length-2&&oc[n+1][0]<e;)n++;let s=oc[n],r=oc[n+1],o=zt((e-s[0])/(r[0]-s[0]),0,1),a=(m,g)=>g.setHex(s[m]).lerp(this._c.setHex(r[m]),o);this._c??=new Ct;let l=m=>bn(s[m],r[m],o),c=this.sky.material.uniforms,h=Math.sin(this.game.time*.021+1.1)*.5+Math.sin(this.game.time*.0073)*.5,f=Ao(-.65,.35,h);this.rainNow=ve(this.rainNow,f,.2,t),ge.rain.value=this.rainNow,ge.wet.value=ve(ge.wet.value,.55+.45*Ao(.05,.5,this.rainNow),.05,t),a(1,c.top.value),a(2,c.horizon.value),a(9,c.glow.value),c.cover.value=.62+this.rainNow*.3;let u=ge.night.value=l(8);this.night=u,a(3,this.sun.color),this.sun.intensity=l(4)*(1-this.rainNow*.35),a(5,this.hemi.color),a(6,this.hemi.groundColor),this.hemi.intensity=l(7),a(10,this.scene.fog.color),this.scene.fog.density=.0022+this.rainNow*.0016+u*6e-4;let d=zt((e-6)/12,.03,.97)*Math.PI,p=Ao(.6,.95,u);if((this.dir??=new k).set(bn(Math.cos(d),-.45,p),bn(Math.sin(d)*.8+.16,.8,p),bn(.55,.42,p)).normalize(),c.sun.value.set(Math.cos(d),Math.sin(d)*.55+.03,.5).normalize(),Math.abs(e-this.envAt)>.3){this.envAt=e;let m=this.env;this.env=this.pmrem.fromScene(this.envScene,.02),this.scene.environment=this.env.texture,m?.dispose()}this.scene.environmentIntensity=.75}follow(t,e){let n=this.game,s=n.player,r=s.vehicle,o=this.cam;this.idle+=t,this.t+=t;let a=62,l=this._at??=new k,c=this._p??=new k;if(this.mode==="title"){let u=this.t*.035+.4;c.set(40+Math.sin(u)*118,15+Math.sin(u*1.7)*7,Math.cos(u)*86+6),l.set(34,21,-16),a=52,this.cut=!0}else if(n.cutscene){let u=n.cutscene;u.t+=t,c.set(u.x+u.dx*u.t*.35,u.y+u.dy*u.t*.35,u.z+u.dz*u.t*.35),l.set(u.tx,u.ty,u.tz),a=46,this.cut=!0,this.lastScene!==u&&(this.lastScene=u,this.pos.copy(c),this.look.copy(l))}else if(s.state==="crane"){let u=n.crane,d=u.x+u.sx,p=u.z+u.sz;(this.cut||this.was!=="crane")&&(this.yaw=Math.PI,this.pitch=.3,this.seat=null);let x=zt(Ln(this.yaw-Math.PI),-.7,.7);this.yaw=Math.PI+x,this.pitch=zt(this.pitch,-.1,.8);let m=[u.x+4.6-x*7,27-(.8-this.pitch)*7,u.z+14];this.seat??=m,this.seat=this.seat.map((g,v)=>ve(g,m[v],4,t)),c.set(...this.seat),l.set(bn(u.x,d,.6),Math.max(-1,u.hook-2.5),p),a=58,this.cut=!1}else{this.cut&&(this.yaw=s.yaw,this.pitch=.16,this.snap=!0),this.cut=!1;let u=s.aiming&&!r,d=4.3,p=1.62,x=.35;if(r){let A=r.spec;if(d=A.bike?4.6:4.6+A.l*.55+r.speed*.035,p=A.bike?1.5:A.h*.72+.55,x=0,a=62+zt(r.speed*.42,0,19),this.idle>1.1&&r.speed>2.5){let F=r.vf<-2?r.yaw+Math.PI:Math.atan2(r.vx,r.vz),D=r.vf<-2?r.yaw:F;this.yaw=xi(this.yaw,D,1.2+Math.min(3,r.speed*.14),t),this.pitch=ve(this.pitch,.17,1.6,t)}}u&&(d=1.75,x=.62,p=1.66,a=50),s.out&&(d=5+s.out.t,this.pitch=ve(this.pitch,.9,1,t),this.yaw+=t*.25);let m=e.behind?Math.PI:0,g=this.yaw+m,v=Math.cos(this.pitch),y=Math.sin(this.pitch),M=Math.sin(g),E=Math.cos(g),b=s.y+(r&&r.y<.02?.05:0);this.eyeY=this.snap?b:ve(this.eyeY??b,b,14,t),this.side=ve(this.side??x,x,10,t),this.reach=this.snap?d:ve(this.reach??d,d,u?12:5,t),this.high=ve(this.high??p,p,9,t),l.set(s.x-E*this.side,this.eyeY+this.high,s.z+M*this.side);let _=this.reach,S=this._n??=[];for(let A=.4;A<=this.reach+.3;A+=.35){let F=l.x-M*v*A,D=l.z-E*v*A,U=l.y+y*A;if(n.world.query(F,D,.4,S),S.some(B=>B.top>U-.3&&B.kind!=="rail"&&B.kind!=="fence"&&B.kind!=="tree"&&B.kind!=="ramp"&&_n(F,D,.28,B))){_=Math.max(.5,A-.5);break}}this.pull=_<(this.pull??_)||this.snap?_:ve(this.pull,_,4,t),c.set(l.x-M*v*this.pull,l.y+y*this.pull,l.z-E*v*this.pull);let P=n.city.isWater(c.x,c.z)?Ee+.4:n.city.groundHeight(c.x,c.z)+.35;s.y>-1||!n.city.isWater(s.x,s.z)?c.y=Math.max(c.y,P):c.y=Math.max(c.y,Ee+.4),l.set(l.x+M*v*10,l.y-y*10,l.z+E*v*10),this.snap=!1}this.was=s.state,this.shake=Math.max(0,this.shake-t*1.8);let h=this.shake*this.shake*.5,f=this.t*33;o.position.set(c.x+Math.sin(f*1.1)*h,c.y+Math.sin(f*1.7)*h,c.z+Math.cos(f*1.3)*h),o.up.set(0,1,0),o.lookAt(l),Math.abs(this.fov-a)>.05&&(this.fov=this.cut?a:ve(this.fov,a,6,t),o.fov=this.fov,o.updateProjectionMatrix()),o.updateMatrixWorld()}aimFor(){let t=this.game,e=t.player,n=this.cam,s=n.getWorldDirection(this._d??=new k),r=2.4,o=this._n??=[];for(;r<90;r+=.6){let f=n.position.x+s.x*r,u=n.position.y+s.y*r,d=n.position.z+s.z*r;if(u<t.city.groundHeight(f,d)||(t.world.query(f,d,.3,o),o.some(p=>p.top>u&&p.kind!=="edge"&&_n(f,d,.1,p)))||t.targets.some(p=>p.hp>0&&Math.hypot(p.x-f,p.z-d)<.9&&u<p.h+1.2)||t.vehicles.some(p=>Math.abs(p.x-f)<4&&Math.abs(p.z-d)<4&&u<p.y+p.spec.h&&_n(f,d,.1,{...p,r:void 0})))break}let a=n.position.x+s.x*r-e.x,l=n.position.y+s.y*r-e.y-1.45,c=n.position.z+s.z*r-e.z,h=Math.hypot(a,l,c)||1;return{x:a/h,y:l/h,z:c/h}}emit(t){let e=this.game,n=this.particles,s=this.cam.position,r=()=>Math.random()-.5;for(let o of e.vehicles){if(Math.abs(o.x-s.x)>120||Math.abs(o.z-s.z)>120)continue;let a=o.x-o.sin*o.spec.l*.42,l=o.z-o.cos*o.spec.l*.42;if(ge.wet.value>.6&&o.speed>9&&o.grounded&&!o.spec.bike&&Math.random()<.55)for(let h of[-1,1])n.add(a+o.cos*h*o.hx*.8,o.y+.25,l-o.sin*h*o.hx*.8,o.vx*.35+r(),.8+o.speed*.035,o.vz*.35+r(),.5,.3,1.3+o.speed*.03,[.5,.57,.6],.1,3);o.slip>2&&!o.spec.bike&&o.grounded&&n.add(a+r(),o.y+.2,l+r(),r(),.7,r(),.9,.5,2.2,[.5,.52,.54],.16,-.3);let c=o.hp/o.spec.hp;if(!o.sunk&&!o.spec.bike&&(c<.4||o.wreck)&&Math.random()<(o.wreck?.35:.5-c)){let h=o.spec.l*.36,f=o.x+o.sin*h,u=o.z+o.cos*h,d=o.wreck||c<.18?.05:.3;if(n.add(f,o.y+1,u,o.vx*.5+r(),1.6,o.vz*.5+r(),1.5,.4,2.3,[d,d,d],.35,-1),c<.18&&!o.wreck)for(let p=0;p<2;p++)n.add(f+r(),o.y+.9,u+r(),o.vx*.8,2,o.vz*.8,.4,.6,.15,[6,2,.4],.7,-2,1,!0)}if(o.sunk&&o.sunk<5&&Math.random()<.4&&n.add(o.x+r()*3,Ee,o.z+r()*3,0,.8,0,.7,.15,.5,[.6,.7,.72],.4,1),o.jet)for(let f=0;f<5;f++){let u=.42+Math.random()*.06,d=3.1;n.add(o.x+o.sin*2.6,o.y+d,o.z+o.cos*2.6,(o.jet.x-o.x-o.sin*2.6)/u*.9+r()*2,(o.jet.y-o.y-d)/u+5*u+r(),(o.jet.z-o.z-o.cos*2.6)/u*.9+r()*2,u,.2,.7,[.62,.74,.8],.55,10,.1)}}for(let o of e.shots)if(o.kind==="pijl"){for(let a=0;a<2;a++)n.add(o.x,o.y,o.z,r(),r(),r(),.7,.2,.8,[.3,.3,.32],.3,-.4);n.add(o.x,o.y,o.z,r()*2,r()*2,r()*2,.3,.14,.03,[9,4,1],1,3,1,!0)}}update(t,e){let n=this.game;ge.time.value+=t;let s=ge.time.value;this.daylight(t),this.follow(t,e);let r=this.cam,o=n.player,a=this.mode==="title"?{x:40,y:0,z:-40}:n.cutscene?{x:n.cutscene.tx,z:n.cutscene.tz}:o,l=150/this.q.shadow,c=Math.round((a.x+(this.mode==="title"?0:Math.sin(this.yaw)*28))/l)*l,h=Math.round((a.z+(this.mode==="title"?0:Math.cos(this.yaw)*28))/l)*l;if(this.sun.target.position.set(c,0,h),this.sun.position.set(c+this.dir.x*200,this.dir.y*200,h+this.dir.z*200),this.sky.position.copy(r.position),this.vehicles.update(n,t,s),this.people.update(n,s,this.rainNow>.2?this.rainNow:0),this.props.update(n,t,n.fx),this.emit(t),this.particles.update(t,this.pxH),this.lights.update(n,this.props,this.night,r.position,s,this.pxH),this.skids.update(n),this.markers.update(n,s),this.rain.update(r.position,this.rainNow),this.lampLights.length){let m=this.props.lamps.filter(g=>!g.hit&&Math.abs(g.x-a.x)<34&&Math.abs(g.z-a.z)<34).sort((g,v)=>Math.hypot(g.x-a.x,g.z-a.z)-Math.hypot(v.x-a.x,v.z-a.z));this.lampLights.forEach((g,v)=>{let y=m[v];g.intensity=y?46*Math.max(0,this.night-.2):0,y&&g.position.set(y.x+Math.sin(y.yaw)*1.7,y.y+6.4,y.z+Math.cos(y.yaw)*1.7)})}let f=o.vehicle;this.head.intensity=f?.alive?(f.spec.bike?25:130)*Math.max(0,this.night-.15):0,f&&(this.head.position.set(f.x+f.sin*f.spec.l*.4,f.y+.9,f.z+f.cos*f.spec.l*.4),this.head.target.position.set(f.x+f.sin*20,f.y-.3,f.z+f.cos*20));let u=n.police.heli;this.heli.visible=!!u,u&&(this.heli.position.set(u.x,u.y,u.z),this.heli.rotation.set(.12,u.yaw,0,"YXZ"),this.heli.userData.rotor.rotation.y=s*34);let d=this.cable,p=n.crane,x=30.4-p.hook;d.trolley.position.set(p.x,30.6,p.z),d.spreader.position.set(p.x+p.sx,p.hook+.15,p.z+p.sz),d.ropes.forEach((m,g)=>{let v=g%2?1:-1,y=g<2?.7:-.7;m.position.set(p.x+v+p.sx/2,p.hook+x/2+.2,p.z+y+p.sz/2),m.scale.y=x,m.rotation.set(-Math.atan2(p.sz,x),0,Math.atan2(p.sx,x))}),this.city.ship.position.y=Ee+Math.sin(s*.5)*.12,this.hurt=Math.max(0,this.hurt-t*1.4),this.grade&&(this.grade.uniforms.hurt.value=this.hurt,this.grade.uniforms.grey.value=ve(this.grade.uniforms.grey.value,o.out?.85:0,3,t),this.bloom.strength=.3+this.night*.3)}reflect(){let t=this.cam,e=this.mirrorCam,n=.06,s=t.getWorldDirection(this._d??=new k);e.position.set(t.position.x,2*n-t.position.y,t.position.z);let r=this._u??=new k;r.set(0,1,0).applyQuaternion(t.quaternion),r.y*=-1,e.up.copy(r),e.lookAt(e.position.x+s.x,e.position.y-s.y,e.position.z+s.z),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.near=t.near,e.far=t.far,e.updateMatrixWorld(),ge.mirrorMatrix.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(e.projectionMatrix).multiply(e.matrixWorldInverse);let o=this.r,a=o.shadowMap.autoUpdate;o.shadowMap.autoUpdate=!1,ge.mirrorOn.value=0,o.setRenderTarget(this.mirror),o.clear(),o.render(this.scene,e),o.setRenderTarget(null),ge.mirrorOn.value=1,o.shadowMap.autoUpdate=a}render(){this.r.info.reset(),this.mirror&&this.cam.position.y>-1&&this.reflect(),this.composer?this.composer.render():this.r.render(this.scene,this.cam)}};var Ms=[{name:"Regen FM",line:"Slow songs for wet windows",bpm:74},{name:"Havenbonk 170",line:"Harder. No, harder than that",bpm:170},{name:"Polderpop",line:"Cheerful, below sea level",bpm:114},{name:"Radio off",line:"Just the wipers"}],Me=i=>440*2**((i-69)/12),lc=class{constructor(){this.station=0,this.vol={master:.8,music:.6},this.last={}}start(){if(this.c){this.c.resume();return}let t=this.c=new(window.AudioContext||window.webkitAudioContext);this.out=t.createDynamicsCompressor(),this.out.threshold.value=-14,this.master=t.createGain(),this.master.gain.value=this.vol.master,this.out.connect(this.master).connect(t.destination),this.sfx=t.createGain(),this.sfx.connect(this.out),this.music=t.createGain(),this.music.gain.value=0,this.music.connect(this.out);let n=(this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate)).getChannelData(0);for(let r=0;r<n.length;r++)n[r]=Math.random()*2-1;this.shape=t.createWaveShaper();let s=new Float32Array(1024);for(let r=0;r<1024;r++)s[r]=Math.tanh((r/512-1)*7);this.shape.curve=s,this.shape.connect(this.music),this.rain=this.loop(900,.5,"bandpass"),this.rain2=this.loop(5200,.4,"highpass"),this.skid=this.loop(1500,5,"bandpass"),this.wind=this.loop(420,.7,"lowpass"),this.jet=this.loop(2400,.6,"bandpass"),this.eng=this.voice("sawtooth","square",520),this.siren=this.voice("triangle","square",1900),this.rotor=this.voice("sawtooth","triangle",160),this.next=t.currentTime+.1,this.step=0}loop(t,e,n){let s=this.c,r=s.createBufferSource();r.buffer=this.noise,r.loop=!0;let o=s.createBiquadFilter();o.type=n,o.frequency.value=t,o.Q.value=e;let a=s.createGain();return a.gain.value=0,r.connect(o).connect(a).connect(this.sfx),r.start(Math.random()),{g:a.gain,f:o.frequency}}voice(t,e,n){let s=this.c,r=s.createBiquadFilter();r.type="lowpass",r.frequency.value=n;let o=s.createGain();o.gain.value=0;let a=[t,e].map((l,c)=>{let h=s.createOscillator();h.type=l;let f=s.createGain();return f.gain.value=c?.35:.6,h.connect(f).connect(r),h.start(),h.frequency});return r.connect(o).connect(this.sfx),{o:a,g:o.gain,f:r.frequency}}tone(t,e,n,s,r,o=0,a=this.sfx){let l=this.c,c=l.currentTime+o,h=l.createOscillator(),f=l.createGain();h.type=t,h.frequency.setValueAtTime(e,c),h.frequency.exponentialRampToValueAtTime(Math.max(20,n),c+s),f.gain.setValueAtTime(r,c),f.gain.exponentialRampToValueAtTime(8e-4,c+s),h.connect(f).connect(a),h.start(c),h.stop(c+s+.02)}hiss(t,e,n,s,r=0,o="bandpass",a=this.sfx,l=t){let c=this.c,h=c.currentTime+r,f=c.createBufferSource();f.buffer=this.noise;let u=c.createBiquadFilter();u.type=o,u.frequency.setValueAtTime(t,h),u.frequency.exponentialRampToValueAtTime(l,h+n),u.Q.value=e;let d=c.createGain();d.gain.setValueAtTime(s,h),d.gain.exponentialRampToValueAtTime(8e-4,h+n),f.connect(u).connect(d).connect(a),f.start(h,Math.random()),f.stop(h+n+.02)}play(t,e=0,n=1){if(!this.c||this.c.state!=="running")return;let s=this.c.currentTime,r=n/(1+e*e*.0035);if(r<.015||s-(this.last[t]??0)<.045)return;this.last[t]=s;let o=(...l)=>{l[4]*=r,this.tone(...l)},a=(...l)=>{l[3]*=r,this.hiss(...l)};({thud:()=>{o("sine",130,50,.16,.5),a(500,1,.1,.25)},hit:()=>{a(1100,1.2,.09,.7),o("triangle",190,70,.11,.5)},whoosh:()=>a(900,1,.16,.25,0,"bandpass",this.sfx,2600),dent:()=>{a(700,2,.12,.5),o("square",150,70,.09,.16)},crash:()=>{a(420,.6,.5,1),a(3600,.8,.45,.5,.02),o("square",110,35,.3,.4)},clunk:()=>{o("square",210,85,.13,.35),o("triangle",640,300,.22,.25)},land:()=>{o("sine",95,38,.24,.8),a(300,1,.16,.4)},boom:()=>{o("sine",125,24,1,1.2),a(260,.5,1.2,1.3,0,"lowpass",this.sfx,60),a(2600,.6,.6,.35,.08);for(let l=0;l<6;l++)a(3800,3,.05,.25,.25+Math.random()*.7)},rocket:()=>a(700,1.5,.7,.7,0,"bandpass",this.sfx,4200),fuse:()=>a(6200,2,.9,.14),pop:()=>{a(1700,1,.09,.5),o("sine",420,120,.07,.3)},splash:()=>{a(900,.5,.9,.9,0,"lowpass",this.sfx,250),a(3e3,.7,.6,.3,.1)},door:()=>{o("square",120,60,.07,.25),a(900,2,.06,.3,.04)},start:()=>{for(let l=0;l<4;l++)o("sawtooth",70+l*9,55,.09,.16,l*.09)},horn:()=>{o("sawtooth",392,390,.32,.22),o("sawtooth",494,492,.32,.18)},bell:()=>{for(let l of[0,.13])o("sine",2350,2320,.35,.22,l),o("sine",3710,3690,.25,.1,l)},tram:()=>{for(let l of[0,.17,.34])o("sine",1180,1170,.5,.35,l),o("sine",2740,2730,.3,.15,l)},brolly:()=>a(500,1,.16,.4,0,"bandpass",this.sfx,1500),coin:()=>{o("square",880,880,.07,.1),o("square",1320,1320,.14,.1,.07)},collect:()=>[0,4,7,12].forEach((l,c)=>o("triangle",Me(72+l),Me(72+l),.3,.22,c*.07)),clear:()=>[12,7,3].forEach((l,c)=>o("triangle",Me(60+l),Me(60+l),.4,.2,c*.12)),heat:()=>{o("triangle",620,620,.16,.25),o("triangle",466,466,.22,.25,.17)},eat:()=>{for(let l=0;l<4;l++)a(1600,2,.06,.4,l*.16)},ui:()=>o("triangle",520,700,.06,.12),win:()=>[0,3,7,10,12,15,19].forEach((l,c)=>{o("triangle",Me(62+l),Me(62+l),.55,.2,c*.1),o("square",Me(50+l),Me(50+l),.3,.05,c*.1)}),lose:()=>[7,6,5,0].forEach((l,c)=>o("sawtooth",Me(45+l),Me(44+l),.5,.16,c*.28)),step:()=>a(1300,1,.045,.1),gull:()=>{for(let l=0;l<3;l++)o("sawtooth",1500-l*90,950,.17,.035,l*.22)}})[t]?.()}talk(t,e){if(!this.c)return;let n={S:205,R:118,F:262,K:320,W:150}[t]??180,s=Math.min(26,Math.ceil(e.length/4));for(let r=0;r<s;r++){let o=n*(.9+e.charCodeAt(r*3%e.length)*7%10/40);this.tone(t==="K"?"square":"triangle",o,o*.9,.055,t==="K"?.05:.12,.05+r*.074)}}setVolume(t,e){this.vol={master:t,music:e},this.c&&this.master.gain.setTargetAtTime(t,this.c.currentTime,.05)}update(t,e,n,s){if(!this.c||this.c.state!=="running")return;let o=this.c.currentTime,a=(v,y,M=.07)=>v.setTargetAtTime(y,o,M),l=t.player,c=l.vehicle,h=n?1:0;if(a(this.rain.g,e.rainNow*.1),a(this.rain2.g,e.rainNow*(c&&!c.spec.bike?.012:.03)+(l.brolly?e.rainNow*.03:0)),a(this.wind.g,.03+(c?zt(c.speed/60,0,1)*.16:0)),c&&!c.spec.bike&&c.alive){let v=1+Math.floor(Math.min(4,c.speed/9.5)),y=.28+(c.speed-(v-1)*9.5)/12+Math.abs(c.throttle)*.16,M=34+y*(c.type==="sport"?92:c.spec.mass>2e3?42:66);a(this.eng.o[0],M),a(this.eng.o[1],M*.502),a(this.eng.f,260+y*760+Math.abs(c.throttle)*700),a(this.eng.g,h*(.07+Math.abs(c.throttle)*.09)),a(this.skid.g,h*zt(c.slip*.022,0,.13),.04)}else a(this.eng.g,0),a(this.skid.g,0);let f=1e9,u=1e9;for(let v of t.vehicles){if(!v.siren&&!v.jet)continue;let y=Math.hypot(v.x-l.x,v.z-l.z);v.siren&&(f=Math.min(f,y)),v.jet&&(u=Math.min(u,y))}let d=o%1.1<.55?452:602;a(this.siren.o[0],d,.012),a(this.siren.o[1],d,.012),a(this.siren.g,h*.085/(1+f*f*9e-4)),a(this.jet.g,h*.3/(1+u*u*.004));let p=t.police.heli;if(p){let v=Math.hypot(p.x-l.x,p.y,p.z-l.z);a(this.rotor.o[0],24),a(this.rotor.o[1],48),a(this.rotor.g,h*.5/(1+v*v*4e-4))}else a(this.rotor.g,0);!c&&n&&l.gait>1&&!l.airborne&&!l.swim&&(this.foot=(this.foot??0)-l.gait*s,this.foot<0&&(this.foot=1.05+l.gait*.1,this.play("step"))),Math.random()<s*.05&&Math.abs(l.z)<190&&this.play("gull",10+Math.random()*25);let x=!n||c&&!c.spec.bike&&c.alive,m=n?this.station:0,g=Ms[m];if(this.music.gain.setTargetAtTime(x&&g.bpm?this.vol.music*(t.story?.line?.16:.34):0,o,.25),!g.bpm){this.next=o+.1;return}for(this.next<o-.3&&(this.next=o+.05);this.next<o+.14;)x&&this.compose(m,this.step,this.next-o),this.next+=60/g.bpm/4*(m===0&&this.step%2===0?1.14:m===0?.86:1),this.step++}compose(t,e,n){let s=this.music,r=e%16,o=Math.floor(e/16),a=Math.floor(o/8),l=h=>{let f=Math.sin((h+a*57)*127.1)*43758.5;return f-Math.floor(f)},c=Math.max(0,n);if(t===0){let h=[[50,57,60,65],[46,53,57,62],[53,57,60,67],[48,55,58,64]][o%4];if(r===0&&h.forEach((f,u)=>{this.tone("sine",Me(f+12),Me(f+12),3,.16,c+u*.02,s),this.tone("triangle",Me(f),Me(f),2.4,.07,c+u*.02,s)}),(r===0||r===10)&&this.tone("sine",95,42,.22,.7,c,s),(r===4||r===12)&&this.hiss(1800,.8,.13,.28,c,"bandpass",s),r%2===0&&this.hiss(8e3,1,.035,.07,c,"highpass",s),l(e%64)<.24){let f=[62,65,67,69,72,74][Math.floor(l(e%64+9)*6)];this.tone("triangle",Me(f+12),Me(f+12),.8,.12,c,s)}r%8===0&&this.tone("sine",Me(h[0]-12),Me(h[0]-12),.9,.35,c,s)}else if(t===1){let h=o%16>13;r%4===0&&!h&&(this.tone("sine",230,46,.24,1.1,c,this.shape),this.hiss(2200,1,.02,.4,c,"bandpass",s)),r%4===2&&this.hiss(9e3,1,.06,.32,c,"highpass",s);let f=[0,0,3,0,5,3,0,-2,0,0,7,0,6,3,1,-2];if(a%2===1||h){let u=52+f[(r+a%3*3)%16];if(l(r+40)<.7)for(let d of[-.09,0,.11])this.tone("sawtooth",Me(u+d),Me(u+d-.4),.13,.11,c,s)}else r%4===2&&this.tone("square",Me(40+(o%4===3?3:0)),Me(40),.1,.22,c,s)}else{let h=[48,55,57,53][o%4],f=o%4===2;r%4===0&&this.tone("sine",140,46,.18,.8,c,s),r%8===4&&this.hiss(1700,.7,.16,.45,c,"bandpass",s),r%2===0&&this.hiss(9500,1,.04,.12,c,"highpass",s),r%2===0&&this.tone("sawtooth",Me(h-12+(r%8===6?12:0)),Me(h-12),.15,.17,c,s);let u=[0,f?3:4,7,12,7,f?3:4,14,12];(a%2===0||r%4!==1)&&this.tone("square",Me(h+12+u[(r+o)%8]),Me(h+12+u[(r+o)%8]),.12,.05,c,s);let d=[76,74,72,74,79,76,72,69];if(r%4===0&&l(o%4*4+r/4)<.75){let p=d[Math.floor(l(o%4*7+r)*8)];this.tone("triangle",Me(p),Me(p),.34,.2,c,s)}}}};var Ie=i=>document.getElementById(i),_v={[ct.WATER]:[38,74,88],[ct.ROAD]:[214,209,196],[ct.BIKE]:[196,128,112],[ct.WALK]:[92,104,108],[ct.PLAZA]:[84,95,98],[ct.GRASS]:[52,78,62],[ct.YARD]:[74,82,84],[ct.BUILDING]:[42,52,57],[ct.BRIDGE]:[232,226,212],[ct.TRAM]:[242,200,100],[ct.PARKING]:[104,112,114]},cc=class{constructor(t){this.game=t,this.shown={},this.route=[],this.routeT=0;let e=this.base=document.createElement("canvas"),{W:n,H:s,raster:r}=t.city;e.width=n,e.height=s;let o=e.getContext("2d"),a=o.createImageData(n,s);for(let l=0;l<n*s;l++){let c=_v[r[l]];a.data.set([c[0],c[1],c[2],255],l*4)}o.putImageData(a,0,0),this.mini=Ie("mini").getContext("2d"),this.big=Ie("map").getContext("2d"),this.bub=[0,1,2,3].map(()=>{let l=document.createElement("div");return l.hidden=!0,Ie("bubbles").append(l),{b:l,t:0}}),this.v=new k}text(t,e){this.shown[t]!==e&&(this.shown[t]=e,Ie(t).textContent=e)}show(t,e){let n=Ie(t);n.hidden===e&&(n.hidden=!e)}section(t){for(let e of document.querySelectorAll("#menu section"))e.hidden=e.id!==t;Ie("menu").hidden=!t,t&&document.querySelector(`#${t} button:not([hidden])`)?.focus({preventScroll:!0})}toast(t,e){let n=Ie("toasts"),s=document.createElement("div");for(s.textContent=t,n.append(s);n.children.length>4;)n.firstChild.remove();let r=e==="long"?11e3:3400;setTimeout(()=>s.classList.add("bye"),r),setTimeout(()=>s.remove(),r+600)}say(t,e){let n=this.bub.find(s=>s.t<=0)??this.bub[0];n.p=t,n.t=2.4+e.length*.03,n.b.textContent=e}chapter(t,e){let n=Ie("chapter");n.hidden=!0,n.offsetWidth,n.querySelector("small").textContent=e,n.querySelector("h2").textContent=t,n.hidden=!1,clearTimeout(this.ct),this.ct=setTimeout(()=>{n.hidden=!0},4600)}banner(t,e,n){let s=Ie("big");s.className=n?"good":"bad",s.querySelector("h2").textContent=t,s.querySelector("p").textContent=e,s.hidden=!0,s.offsetWidth,s.hidden=!1,clearTimeout(this.bt),this.bt=setTimeout(()=>{s.hidden=!0},3700)}update(t,e,n,s){let r=this.game,o=r.player,a=o.vehicle,l=!!r.cutscene;this.show("hud",s&&!l),Ie("bars").classList.toggle("on",s&&l);let c=r.story.line;if(this.show("sub",s&&!!c),c&&this.shown.sub!==c&&(this.shown.sub=c,Ie("sub").querySelector("b").textContent=c.who,Ie("sub").querySelector("span").textContent=c.text),!s)return;this.text("taskText",r.objective??""),this.text("money",`\u20AC${Math.round(o.money).toLocaleString("nl-NL")}`);let h=(y,M,E,b)=>{if(this.show(y,!!M),!M)return;let _=Ie(y);_.children[0].textContent=M.label,_.children[1].textContent=b,_.style.setProperty("--v",`${Math.max(0,E*100).toFixed(1)}%`),_.classList.toggle("low",E<.25)};h("clockbar",r.timer,r.timer&&r.timer.t/r.timer.total,r.timer&&`${Math.max(0,Math.ceil(r.timer.t))} s`),h("meter",r.meter,r.meter?.v,r.meter&&`${Math.round(r.meter.v*100)}%`);let f=r.heat,u=Ie("lamps");this.shown.heat!==f.level&&(this.shown.heat=f.level,[...u.children].forEach((y,M)=>y.classList.toggle("lit",M<f.level)),u.classList.toggle("on",f.level>0));let d=f.level>0&&f.unseen>1.5;u.classList.toggle("search",d),this.show("search",d),d&&this.text("search",`Out of sight: ${Math.max(0,Math.ceil(f.need-f.unseen))} s`);let p=Ui[o.item],x=p.id in o.ammo?r.story.endless?"\u221E":o.ammo[p.id]:"",m=p.name+x;if(this.shown.item!==m){this.shown.item=m,Ie("item").innerHTML="",Ie("item").append(p.name+" ");let y=document.createElement("b");y.textContent=x,Ie("item").append(y)}let g=Math.max(0,o.hp);Ie("health").firstChild.style.width=`${g}%`,Ie("health").classList.toggle("low",g<30),this.show("dash",!!a),a&&(Ie("speed").firstChild.textContent=Math.round(a.speed*3.6),this.text("radio",a.spec.bike?a.spec.name:`${Ms[n.station].name} (R)`)),this.show("cross",o.aiming&&!a),this.show("arrest",o.arrest>.03&&!o.out),Ie("arrest").lastElementChild.style.setProperty("--v",`${o.arrest*100}%`);let v=r.prompt;this.show("prompt",!!v&&!o.out),v&&(Ie("prompt").firstChild.textContent=v.key,Ie("prompt").lastChild.textContent=v.text);for(let y of this.bub){y.t-=t;let M=y.p;if(y.t<=0||!M||M.gone){y.b.hidden=!0,y.t=Math.min(y.t,0);continue}this.v.set(M.x,M.y+(M.down>0?.8:2.05),M.z);let E=this.v.distanceTo(e.cam.position);this.v.project(e.cam);let b=this.v.z>1||E>32;y.b.hidden=b,b||(y.b.style.transform=`translate(${((this.v.x*.5+.5)*innerWidth).toFixed(1)}px, ${((-this.v.y*.5+.5)*innerHeight).toFixed(1)}px) translate(-12px, -100%)`)}if(this.routeT-=t,this.routeT<0){this.routeT=.6;let y=r.waypoint;this.route=y?[{x:o.x,z:o.z},...r.city.routePoints(o.x,o.z,y.x,y.z)]:[]}this.drawMini(e)}marks(t,e,n){let s=this.game,r={story:"#f2b632",job:"#3ce0ff",goal:"#f2b632",car:"#7dff8a",foe:"#ff5a3c"};this.route.length>1&&(t.beginPath(),this.route.forEach((l,c)=>c?t.lineTo(l.x,l.z):t.moveTo(l.x,l.z)),t.lineJoin=t.lineCap="round",t.lineWidth=7*e,t.strokeStyle="#10181d",t.stroke(),t.lineWidth=4.4*e,t.strokeStyle="#e2574a",t.stroke());let o=s.heat;o.level&&o.unseen>1.5&&(t.beginPath(),t.arc(o.last.x,o.last.z,70,0,7),t.fillStyle="#3b8cff44",t.fill());let a=(l,c,h,f)=>{t.beginPath(),t.arc(l,c,h*e,0,7),t.fillStyle=f,t.fill(),t.lineWidth=1.6*e,t.strokeStyle="#10181d",t.stroke()};if(o.level)for(let l of s.vehicles)l.spec.police&&l.driver&&l!==s.player.vehicle&&a(l.x,l.z,5,Math.floor(s.time*4+l.id)%2?"#3b8cff":"#e8f2ff");if(o.level||s.guardsActive)for(let l of s.peds)(l.role==="officer"||l.role==="guard")&&a(l.x,l.z,3,l.role==="guard"?"#ff5a3c":"#3b8cff");for(let l of s.markers)a(l.x,l.z,7,r[l.kind]??"#fff")}me(t,e){let n=this.game.player;t.save(),t.translate(n.x,n.z),t.rotate(Math.PI-n.yaw),t.beginPath(),t.moveTo(0,-11*e),t.lineTo(7.5*e,8*e),t.lineTo(0,4*e),t.lineTo(-7.5*e,8*e),t.closePath(),t.fillStyle="#fff",t.fill(),t.lineWidth=2*e,t.strokeStyle="#10181d",t.stroke(),t.restore()}drawMini(t){let e=this.mini,n=this.game.player,s=n.vehicle,r=this.zoom=(this.zoom??2)+((s?1.5-Math.min(.5,s.speed/80):2.2)-(this.zoom??2))*.05,o=440;e.setTransform(1,0,0,1,0,0),e.fillStyle="#344e3e",e.fillRect(0,0,o,o),e.translate(o/2,o*.6),e.rotate(t.yaw-Math.PI),e.scale(r,r),e.translate(-n.x,-n.z),e.imageSmoothingEnabled=!0,e.drawImage(this.base,ue.minX,ue.minZ),this.marks(e,2/r),this.me(e,2/r);let a=this.game.waypoint;if(a){let l=Math.atan2(a.x-n.x,a.z-n.z)-t.yaw;Math.hypot(a.x-n.x,a.z-n.z)*r>190&&(e.setTransform(1,0,0,1,o/2-Math.sin(l)*192,Math.min(o-24,o*.6-Math.cos(l)*230)),e.beginPath(),e.arc(0,0,13,0,7),e.fillStyle="#f2b632",e.fill(),e.lineWidth=4,e.strokeStyle="#10181d",e.stroke())}}drawMap(){let t=this.big,e=this.game;t.setTransform(1,0,0,1,0,0),t.drawImage(this.base,0,0),t.setTransform(1,0,0,1,-ue.minX,-ue.minZ),this.marks(t,1.5),this.me(t,1.7),t.font='600 21px Bahnschrift, "Arial Narrow", sans-serif',t.textAlign="center",t.lineWidth=5,t.strokeStyle="#10181d",t.fillStyle="#f4efe2";for(let[s,r,o]of[["De Vette Meeuw",100,238],["Fenna's workshop",-120,-128],["Terminal",-290,100],["HavenBrein",92,142],["Centraal",-22,-425],["De Teil",312,384],["Fireworks depot",360,130],["Houseboat",-100,52],["De Spriet",-255,-158],["The Dice",208,-132],["Sint-Druppel",208,-312],["Stadswacht",-142,-212]])t.strokeText(s,r,o),t.fillText(s,r,o);for(let s of e.city.umbrellas)e.found.has(s.id)&&(t.beginPath(),t.arc(s.x,s.z,5,Math.PI,0),t.fillStyle="#e07aa0",t.fill());let n=e.story;Ie("stats").textContent=`Chapters finished: ${n.chapter} of ${Ni.length}
Lost umbrellas: ${e.found.size} of ${e.city.umbrellas.length}
Distance driven: ${(e.stats.distance/1e3).toFixed(1)} km
Longest jump: ${e.stats.jump} m`,Ie("bRetry").hidden=!n.failed&&!n.active}};var hc=class{constructor(t,e){this.canvas=t,this.opts=e,this.keys=new Set,this.hits=new Set,this.dx=0,this.dy=0,this.buttons=0,this.wheel=0,this.pad={},this.active=!1,addEventListener("keydown",n=>{this.active&&(["Space","Tab","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(n.code)&&n.preventDefault(),n.repeat||this.hits.add(n.code),this.keys.add(n.code))}),addEventListener("keyup",n=>this.keys.delete(n.code)),addEventListener("blur",()=>{this.keys.clear(),this.buttons=0}),addEventListener("mousemove",n=>{this.locked&&(this.dx+=zt(n.movementX,-200,200),this.dy+=zt(n.movementY,-200,200))}),t.addEventListener("mousedown",n=>{if(this.active){if(!this.locked){this.lock();return}this.buttons|=1<<n.button,this.hits.add("m"+n.button)}}),addEventListener("mouseup",n=>{this.buttons&=~(1<<n.button)}),t.addEventListener("contextmenu",n=>n.preventDefault()),addEventListener("wheel",n=>{this.active&&(this.wheel+=Math.sign(n.deltaY))},{passive:!0})}get locked(){return document.pointerLockElement===this.canvas}lock(){try{this.canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}read(t){let e=l=>this.keys.has(l),n=l=>this.hits.has(l),s=this.opts,r=.0023*s.sens,o={mx:(e("KeyD")||e("ArrowRight")?1:0)-(e("KeyA")||e("ArrowLeft")?1:0),my:(e("KeyW")||e("ArrowUp")?1:0)-(e("KeyS")||e("ArrowDown")?1:0),run:e("ShiftLeft")||e("ShiftRight"),jump:n("Space"),hand:e("Space"),enter:n("KeyF")||n("Enter"),use:n("KeyE"),attack:n("m0"),aim:!!(this.buttons&4),brolly:n("KeyU"),horn:e("KeyH"),radio:n("KeyR"),pause:n("KeyP")||n("Escape")||n("KeyM"),behind:e("KeyQ"),skip:n("Space")||n("KeyE")||n("Enter")||n("m0"),item:null,lx:this.dx*r,ly:this.dy*r*(s.invert?-1:1)};["Digit1","Digit2","Digit3","Digit4"].forEach((l,c)=>{n(l)&&(o.item=c)}),this.wheel&&(o.item=this.wheel>0?"next":"prev");let a=navigator.getGamepads?.()[0];if(a){let l=p=>!!a.buttons[p]?.pressed,c=p=>l(p)&&!this.pad[p],h=p=>{let x=a.axes[p]??0;return Math.abs(x)<.16?0:x},f=this.driving,u=a.buttons[7]?.value??0,d=a.buttons[6]?.value??0;h(0)&&(o.mx=h(0)),f?(u>.05||d>.05)&&(o.my=u-d):(h(1)&&(o.my=-h(1)),o.attack||=u>.5&&!this.pad.rt,o.aim||=d>.4,this.pad.rt=u>.5),o.lx+=h(2)*t*2.9*s.sens,o.ly+=h(3)*t*1.9*s.sens*(s.invert?-1:1),o.run||=f?l(1):l(10)||l(1),o.jump||=c(0),o.hand||=l(0)||l(5),o.enter||=c(3),o.use||=c(2),o.brolly||=c(13),o.horn||=l(11),o.radio||=c(15),o.pause||=c(9),o.skip||=c(0)||c(2),c(4)&&(o.item="prev"),!f&&c(5)&&(o.item="next"),a.buttons.forEach((p,x)=>{this.pad[x]=p.pressed})}return this.hits.clear(),this.dx=this.dy=this.wheel=0,o}};var ti=i=>document.getElementById(i),Ss={get(i,t){try{return JSON.parse(localStorage.getItem(i))??t}catch{return t}},set(i,t){try{localStorage.setItem(i,JSON.stringify(t))}catch{}}},Hn={vol:.8,music:.6,sens:1,invert:!1,quality:"high",...Ss.get("nattestad.opts",{})},fc=new URLSearchParams(location.search);fc.has("q")&&(Hn.quality=fc.get("q"));var Qe=new lc;Qe.vol={master:Hn.vol,music:Hn.music};var te,Pe,Ke,ei,Tn="title",qd="title",Kh=0,bo=0,$h={sound:(i,t,e,n)=>Qe.play(i,t===void 0?0:Math.hypot(t-te.player.x,e-te.player.z),n),burst:(...i)=>Pe?.particles.burst(...i),shake:i=>{Pe&&(Pe.shake=Math.min(1,Pe.shake+i))},hurt:i=>{Pe&&(Pe.hurt=Math.min(1,Pe.hurt+i/30)),Qe.play("hit")},say:(i,t)=>Ke?.say(i,t),toast:(i,t)=>Ke?.toast(i,t),voice:(i,t)=>Qe.talk(i,t),title:(i,t)=>Ke?.chapter(i,t),moved:()=>{Pe&&(Pe.cut=!0)},done:(i,t)=>{Ke.banner("Job done",`${i} \xB7 \u20AC${t}`,!0),Qe.play("win")},failed:i=>{te.player.out||Ke.banner("Botched",i),Qe.play("lose"),setTimeout(()=>{Tn==="play"&&te.story.failed&&Ke.toast("Pause (P) to retry the chapter","long")},3e3)},out:i=>{Ke.banner(i==="ko"?"Soaked":"Nicked",i==="ko"?"Sjaan is taking a short lie-down":"You will need to fill in form 27b")},save:()=>Ss.set("nattestad.save",te.save()),credits:()=>setTimeout(()=>{Ke.section("credits"),Tn="pause",ei.active=!1,document.exitPointerLock?.()},3500)};function vv(){te=new mr({fx:$h,save:Ss.get("nattestad.save",null)}),te.story.intro=!1,Pe=new ac(ti("view"),te,Hn.quality),Ke=new cc(te),ei=new hc(ti("view"),Hn),ti("bContinue").hidden=!Ss.get("nattestad.save",null),ti("bContinue").hidden||(ti("bNew").textContent="New game"),addEventListener("resize",()=>Pe.resize()),Ke.section("title"),ti("load").classList.add("gone"),requestAnimationFrame(bs),fc.has("debug")&&(window.NS={game:te,view:Pe,ui:Ke,input:ei,audio:Qe,opts:Hn,act:Kd,get state(){return Tn}})}function Yd(i){let t=new mr({fx:$h,save:i}),e=te.city,n=te.world;for(let s of Object.keys(te))delete te[s];Object.assign(te,t);for(let s of[te.population,te.police,te.story])s.game=te;te.onHit=t.onHit,Pe.props.flying.length=0,Pe.lights.city=Pe.markers.city=te.city}function wo(){Tn="play",Pe.mode="play",Pe.cut=!0,ei.active=!0,ei.hits.clear(),Ke.section(null),Qe.start(),ei.lock(),Kh=performance.now()}function Jh(i="pause"){Tn="pause",ei.active=!1,ei.keys.clear(),ei.buttons=0,Ke.drawMap(),Ke.section(i),document.exitPointerLock?.(),Qe.play("ui")}function Kd(i){if(Qe.start(),Qe.play("ui"),i==="new")Ss.set("nattestad.save",null),Yd(null),wo();else if(i==="continue")Yd(Ss.get("nattestad.save",null)),wo();else if(i==="resume")wo();else if(i==="retry"){let t=te.story.failed?.ch??te.story.active;if(t){te.story.abort("Taking it from the top."),ti("big").hidden=!0,te.heat.clear(),te.police.heli=null;let e=te.player;e.out=null,e.down=0,e.hp=100;let n=te.city.poi[t.at??"snackbar"];te.teleport(n.x+.5,n.z,n.yaw),t===Ni[0]&&te.car.gone!==!0&&Object.assign(te.car,{x:-92,z:80,y:0,yaw:Math.PI/2,vx:0,vz:0,w:0,hp:100,asleep:!0}),te.story.start(t)}wo()}else i==="quit"?($h.save(),location.reload()):i==="controls"||i==="settings"?(qd=document.querySelector("#menu section:not([hidden])")?.id??"title",Ke.section(i)):i==="back"&&Ke.section(qd)}document.addEventListener("click",i=>{let t=i.target.closest("[data-do]");t&&Kd(t.dataset.do)});document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&Tn==="play"&&!fc.has("debug")&&Jh()});document.addEventListener("visibilitychange",()=>{document.hidden&&Tn==="play"&&Jh()});addEventListener("keydown",i=>{if(Tn==="pause"&&(i.code==="KeyP"||i.code==="KeyM")&&!ti("pause").hidden)i.stopPropagation(),wo();else if(Tn!=="play"&&(i.code==="ArrowDown"||i.code==="ArrowUp")){let t=[...document.querySelectorAll("#menu section:not([hidden]) button:not([hidden])")],e=t.indexOf(document.activeElement);t[(e+(i.code==="ArrowDown"?1:t.length-1))%t.length]?.focus()}});function yv(){let i=(t,e,n="value",s=!0)=>{let r=ti(t);r[n]=Hn[e],r.addEventListener("input",()=>{Hn[e]=s?Number(r.value):r[n],Ss.set("nattestad.opts",Hn),Qe.setVolume(Hn.vol,Hn.music),e==="quality"&&(ti("sNote").hidden=!1)})};i("sVol","vol"),i("sMus","music"),i("sSens","sens"),i("sInv","invert","checked",!1),i("sQ","quality","value",!1)}var So=1/60,uc=0,Zd=!1;function bs(i){requestAnimationFrame(bs);let t=Math.min(.1,(i-Kh)/1e3||So);if(Kh=i,Tn==="play"){ei.driving=!!te.player.vehicle;let e=ei.read(t);if(e.pause){Jh();return}e.radio&&te.player.vehicle&&!te.player.vehicle.spec.bike&&(Qe.station=(Qe.station+1)%Ms.length,Ke.toast(`${Ms[Qe.station].name}: ${Ms[Qe.station].line}`)),te.cutscene||Pe.turn(e.lx*(te.player.aiming?.55:1),e.ly*(te.player.aiming?.55:1)),e.yaw=Pe.yaw,(e.aim||e.attack)&&(e.aimDir=Pe.aimFor()),bo=Math.min(bo+t,.1);let n=!0;if(bo<So){for(let s of["jump","enter","use","attack","brolly","skip"])e[s]&&((bs.held??={})[s]=!0);e.item!==null&&((bs.held??={}).item=e.item)}else bs.held&&(Object.assign(e,bs.held),bs.held=null);for(;bo>=So;)te.step(So,n?e:{...e,jump:!1,enter:!1,use:!1,attack:!1,brolly:!1,skip:!1,item:null}),n=!1,bo-=So;Pe.update(t,e),uc=t>.034?uc+t:Math.max(0,uc-t*2),uc>6&&!Zd&&Hn.quality!=="low"&&(Zd=!0,Ke.toast("Running slowly? Settings has a lighter picture option.","long"))}else if(Tn==="title"){te.time+=t;for(let e of te.trams)e.update(t,te);Pe.update(t,{})}Qe.update(te,Pe,Tn==="play",t),Ke.update(t,Pe,Qe,Tn==="play"),Tn!=="pause"&&Pe.render()}yv();setTimeout(()=>{try{vv()}catch(i){console.error(i),ti("load").textContent="This browser could not start the 3D view. Try a recent Chrome, Edge or Firefox with hardware acceleration on."}},30);})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
