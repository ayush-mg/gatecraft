"use strict";
document.addEventListener("DOMContentLoaded",()=>{
const storagekey="gatecraftcircuit";
const gridstep=24;
const scattercanvas=document.getElementById("scattercanvas");
const sctx=scattercanvas.getContext("2d");
const traillayer=document.getElementById("traillayer");
const roadfill=document.getElementById("roadfill");
const parallaxhero=document.getElementById("parallaxhero");
const tunnelrings=document.getElementById("tunnelrings").querySelectorAll("span");
const flavorspin=document.getElementById("flavorspin");
const letterportal=document.getElementById("letterportal");
const zoomframe=document.getElementById("zoomframe");
const workbench=document.getElementById("workbench");
const jellytarget=document.getElementById("jellytarget");
const unveilveil=document.getElementById("unveilveil");
const tickdot=document.getElementById("tickdot");
const tickcounter=document.getElementById("tickcounter");
const btnplay=document.getElementById("btnplay");
const btnstep=document.getElementById("btnstep");
const speedslider=document.getElementById("speedslider");
const speedval=document.getElementById("speedval");
const btnundo=document.getElementById("btnundo");
const btnredo=document.getElementById("btnredo");
const gatecount=document.getElementById("gatecount");
const wirecount=document.getElementById("wirecount");
const highcount=document.getElementById("highcount");
const compbtns=document.querySelectorAll(".compbtn");
const presetsr=document.getElementById("presetsr");
const presetha=document.getElementById("presetha");
const presetosc=document.getElementById("presetosc");
const btntruthtable=document.getElementById("btntruthtable");
const btndup=document.getElementById("btndup");
const btndelete=document.getElementById("btndelete");
const btnclear=document.getElementById("btnclear");
const btnexport=document.getElementById("btnexport");
const fileimport=document.getElementById("fileimport");
const statusline=document.getElementById("statusline");
const boardstage=document.getElementById("boardstage");
const emptyboard=document.getElementById("emptyboard");
const wiresvg=document.getElementById("wiresvg");
const nodelayer=document.getElementById("nodelayer");
const timingcanvas=document.getElementById("timingcanvas");
const tctx=timingcanvas.getContext("2d");
const truthpanel=document.getElementById("truthpanel");
const truthwrap=document.getElementById("truthwrap");
const btnclosetruth=document.getElementById("btnclosetruth");
let gates=[];
let wires=[];
let nextgateid=1;
let nextwireid=1;
let selectedgateid=null;
let selectedwireid=null;
let placertype=null;
let wiringfrom=null;
let dragstate=null;
let running=true;
let tickcount=0;
let speedhz=8;
let ticktimer=null;
let undostack=[];
let redostack=[];
let wavehistory=[];
let lastghost=0;
let flavorangle=0;
let lastscrolly=0;
let jellytimer=null;
let scatterloopon=false;
const scatterpts=[];
const dommap=new Map();
function gatesymbolsvg(type){
if(type==="AND")return '<svg viewBox="0 0 60 32"><path d="M10 4 H30 A12 12 0 0 1 30 28 H10 Z"/><line x1="2" y1="10" x2="10" y2="10"/><line x1="2" y1="22" x2="10" y2="22"/><line x1="42" y1="16" x2="58" y2="16"/></svg>';
if(type==="NAND")return '<svg viewBox="0 0 60 32"><path d="M10 4 H28 A12 12 0 0 1 28 28 H10 Z"/><circle cx="44" cy="16" r="3.5"/><line x1="2" y1="10" x2="10" y2="10"/><line x1="2" y1="22" x2="10" y2="22"/><line x1="47.5" y1="16" x2="58" y2="16"/></svg>';
if(type==="OR")return '<svg viewBox="0 0 60 32"><path d="M10 4 Q18 16 10 28 Q32 28 44 16 Q32 4 10 4 Z"/><line x1="2" y1="10" x2="13" y2="10"/><line x1="2" y1="22" x2="13" y2="22"/><line x1="44" y1="16" x2="58" y2="16"/></svg>';
if(type==="NOR")return '<svg viewBox="0 0 60 32"><path d="M10 4 Q18 16 10 28 Q30 28 41 16 Q30 4 10 4 Z"/><circle cx="45" cy="16" r="3.5"/><line x1="2" y1="10" x2="13" y2="10"/><line x1="2" y1="22" x2="13" y2="22"/><line x1="48.5" y1="16" x2="58" y2="16"/></svg>';
if(type==="XOR")return '<svg viewBox="0 0 60 32"><path d="M6 4 Q14 16 6 28" fill="none"/><path d="M12 4 Q20 16 12 28 Q34 28 46 16 Q34 4 12 4 Z"/><line x1="2" y1="10" x2="8" y2="10"/><line x1="2" y1="22" x2="8" y2="22"/><line x1="46" y1="16" x2="58" y2="16"/></svg>';
if(type==="NOT")return '<svg viewBox="0 0 60 32"><polygon points="12,4 40,16 12,28"/><circle cx="44" cy="16" r="3.5"/><line x1="2" y1="16" x2="12" y2="16"/><line x1="47.5" y1="16" x2="58" y2="16"/></svg>';
if(type==="CLOCK")return '<svg viewBox="0 0 60 32"><polyline points="6,22 14,22 14,10 26,10 26,22 38,22 38,10 50,10 50,22 56,22" fill="none"/></svg>';
if(type==="INPUT")return '<svg viewBox="0 0 60 32"><rect x="10" y="7" width="32" height="18" rx="9"/><circle cx="20" cy="16" r="5"/><line x1="42" y1="16" x2="56" y2="16"/></svg>';
return '<svg viewBox="0 0 60 32"><line x1="4" y1="16" x2="18" y2="16"/><circle cx="32" cy="16" r="10"/><line x1="46" y1="10" x2="52" y2="6"/><line x1="46" y1="22" x2="52" y2="26"/></svg>';
}
document.querySelectorAll(".symmini").forEach((el)=>{
el.innerHTML=gatesymbolsvg(el.dataset.sym);
});
function resizecanvas(){
scattercanvas.width=window.innerWidth;
scattercanvas.height=window.innerHeight;
}
function spawnscatter(x,y,count){
const cols=["#c84423","#1b1916","#265c47","#8c8476"];
for(let i=0;i<(count||18);i++){
const ang=Math.random()*Math.PI*2;
const spd=1.5+Math.random()*4.5;
scatterpts.push({
x,y,
vx:Math.cos(ang)*spd,
vy:Math.sin(ang)*spd,
r:1.8+Math.random()*2.5,
a:0.9,
c:cols[i%cols.length]
});
}
if(!scatterloopon){
scatterloopon=true;
requestAnimationFrame(drawscatter);
}
}
function drawscatter(){
sctx.clearRect(0,0,scattercanvas.width,scattercanvas.height);
for(let i=scatterpts.length-1;i>=0;i--){
const p=scatterpts[i];
p.x+=p.vx;
p.y+=p.vy;
p.vx*=0.95;
p.vy*=0.95;
p.a*=0.93;
if(p.a<0.03){
scatterpts.splice(i,1);
continue;
}
sctx.globalAlpha=p.a;
sctx.fillStyle=p.c;
sctx.fillRect(p.x,p.y,p.r,p.r);
}
sctx.globalAlpha=1;
if(scatterpts.length>0){
requestAnimationFrame(drawscatter);
}else{
scatterloopon=false;
}
}
function runletterportal(text){
letterportal.textContent="";
for(let i=0;i<text.length;i++){
const sp=document.createElement("span");
sp.className="portalchar";
sp.style.animationDelay=(i*36)+"ms";
sp.textContent=text[i]===" "?"\u00a0":text[i];
letterportal.appendChild(sp);
}
}
function triggerunveil(){
unveilveil.classList.remove("active");
void unveilveil.offsetWidth;
unveilveil.classList.add("active");
}
function spawnghost(rect){
const now=performance.now();
if(now-lastghost<45)return;
lastghost=now;
const g=document.createElement("span");
g.className="ghostnode";
g.style.left=rect.left+"px";
g.style.top=rect.top+"px";
traillayer.appendChild(g);
setTimeout(()=>g.remove(),460);
}
function initscrollreveal(){
const items=document.querySelectorAll(".reveal");
if(!("IntersectionObserver" in window)){
items.forEach((el)=>el.classList.add("visible"));
return;
}
const obs=new IntersectionObserver((entries)=>{
entries.forEach((en)=>{
if(en.isIntersecting){
en.target.classList.add("visible");
obs.unobserve(en.target);
}
});
},{threshold:0.05});
items.forEach((el)=>obs.observe(el));
}
function snap(v){
return Math.round(v/gridstep)*gridstep;
}
function inputcountfor(type){
if(type==="INPUT"||type==="CLOCK")return 0;
if(type==="NOT"||type==="LED")return 1;
return 2;
}
function hasoutput(type){
return type!=="LED";
}
function setstatus(msg){
statusline.textContent=msg;
}
function pushhistory(){
undostack.push(JSON.stringify({gates,wires,nextgateid,nextwireid}));
if(undostack.length>40)undostack.shift();
redostack=[];
updatehistorybtns();
}
function updatehistorybtns(){
btnundo.disabled=undostack.length===0;
btnredo.disabled=redostack.length===0;
}
function savecircuit(){
try{
localStorage.setItem(storagekey,JSON.stringify({gates,wires,nextgateid,nextwireid}));
}catch{
setstatus("Local storage save failed.");
}
}
function loadcircuitfromstorage(){
try{
const raw=localStorage.getItem(storagekey);
if(!raw)return false;
const data=JSON.parse(raw);
if(!Array.isArray(data.gates)||!Array.isArray(data.wires))return false;
applycircuitdata(data);
return true;
}catch{
return false;
}
}
function applycircuitdata(data){
gates=data.gates.map((g)=>({
id:Number(g.id),
type:String(g.type),
x:Number(g.x),
y:Number(g.y),
inputs:Array.isArray(g.inputs)?g.inputs.map(Number):new Array(inputcountfor(g.type)).fill(0),
output:Number(g.output||0),
label:String(g.label||g.type)
}));
wires=data.wires.map((w)=>({
id:Number(w.id),
fromgate:Number(w.fromgate),
togate:Number(w.togate),
toport:Number(w.toport),
value:Number(w.value||0)
}));
let maxg=0;
for(let i=0;i<gates.length;i++){
if(gates[i].id>maxg)maxg=gates[i].id;
}
let maxw=0;
for(let i=0;i<wires.length;i++){
if(wires[i].id>maxw)maxw=wires[i].id;
}
nextgateid=Math.max(Number(data.nextgateid||1),maxg+1);
nextwireid=Math.max(Number(data.nextwireid||1),maxw+1);
selectedgateid=null;
selectedwireid=null;
wiringfrom=null;
wavehistory=[];
renderall();
}
function evaluategate(type,inputs){
const a=inputs[0]||0;
const b=inputs[1]||0;
if(type==="AND")return(a&&b)?1:0;
if(type==="OR")return(a||b)?1:0;
if(type==="NOT")return a?0:1;
if(type==="XOR")return(a!==b)?1:0;
if(type==="NAND")return(a&&b)?0:1;
if(type==="NOR")return(a||b)?0:1;
if(type==="LED")return a?1:0;
return 0;
}
function stepsimulation(){
tickcount++;
const gatemap=new Map();
for(let i=0;i<gates.length;i++){
gatemap.set(gates[i].id,gates[i]);
}
const nextoutputs=new Map();
for(let i=0;i<gates.length;i++){
const g=gates[i];
if(g.type==="INPUT"){
nextoutputs.set(g.id,g.output);
}else if(g.type==="CLOCK"){
nextoutputs.set(g.id,tickcount%4===0?(g.output?0:1):g.output);
}else{
nextoutputs.set(g.id,evaluategate(g.type,g.inputs));
}
}
for(let i=0;i<gates.length;i++){
const g=gates[i];
g.output=nextoutputs.get(g.id)||0;
for(let p=0;p<g.inputs.length;p++){
g.inputs[p]=0;
}
}
for(let i=0;i<wires.length;i++){
const w=wires[i];
const src=gatemap.get(w.fromgate);
const dst=gatemap.get(w.togate);
w.value=src?src.output:0;
if(dst&&w.toport>=0&&w.toport<dst.inputs.length){
dst.inputs[w.toport]=dst.inputs[w.toport]|w.value;
}
}
for(let i=0;i<gates.length;i++){
const g=gates[i];
if(g.type==="LED"){
g.output=g.inputs[0]||0;
}
}
recordwave();
tickcounter.textContent="TICK "+tickcount;
tickdot.classList.toggle("pulse",tickcount%2===0);
updatestates();
drawscope();
}
function recordwave(){
const tracked=gates.filter((g)=>g.type==="INPUT"||g.type==="CLOCK"||g.type==="LED").slice(0,5);
const snapvals=tracked.map((g)=>({label:g.label,val:g.output}));
wavehistory.push(snapvals);
if(wavehistory.length>48)wavehistory.shift();
}
function drawscope(){
const w=timingcanvas.width;
const h=timingcanvas.height;
tctx.clearRect(0,0,w,h);
if(!wavehistory.length||!wavehistory[0].length)return;
const channels=wavehistory[0].length;
const rowh=h/channels;
const colors=["#c84423","#265c47","#2c4a6b","#b45309","#1b1916"];
for(let c=0;c<channels;c++){
const top=c*rowh;
const base=top+rowh-8;
const hi=top+10;
tctx.fillStyle="#6d665c";
tctx.font='700 10px "Cascadia Code",monospace';
tctx.fillText(wavehistory[wavehistory.length-1][c].label,8,top+14);
tctx.beginPath();
for(let i=0;i<wavehistory.length;i++){
const entry=wavehistory[i][c];
if(!entry)continue;
const x=72+i*((w-84)/47);
const y=entry.val?hi:base;
if(i===0){
tctx.moveTo(x,y);
}else{
const prev=wavehistory[i-1][c];
const py=prev&&prev.val?hi:base;
if(py!==y)tctx.lineTo(x,py);
tctx.lineTo(x,y);
}
}
tctx.strokeStyle=colors[c%colors.length];
tctx.lineWidth=2;
tctx.stroke();
}
}
function getpinpos(gateid,kind,portidx){
const g=gates.find((x)=>x.id===gateid);
if(!g)return{x:0,y:0};
const el=dommap.get(gateid);
const gw=el?el.offsetWidth:118;
const gh=el?el.offsetHeight:64;
if(kind==="out"){
return{x:g.x+gw,y:g.y+gh*0.5};
}
const inc=inputcountfor(g.type);
const frac=inc===1?0.5:(portidx===0?0.3:0.7);
return{x:g.x,y:g.y+gh*frac};
}
function wirecurve(p1,p2){
const dx=Math.max(40,Math.abs(p2.x-p1.x)*0.5);
return "M "+p1.x+" "+p1.y+" C "+(p1.x+dx)+" "+p1.y+", "+(p2.x-dx)+" "+p2.y+", "+p2.x+" "+p2.y;
}
function updatepreviewwire(clientx,clienty){
let prev=wiresvg.querySelector(".wirepreview");
if(!wiringfrom){
if(prev)prev.remove();
return;
}
if(!prev){
prev=document.createElementNS("http://www.w3.org/2000/svg","path");
prev.setAttribute("class","wirepreview");
wiresvg.appendChild(prev);
}
const p1=getpinpos(wiringfrom.gateid,"out",0);
const r=boardstage.getBoundingClientRect();
const p2={x:clientx-r.left,y:clienty-r.top};
prev.setAttribute("d",wirecurve(p1,p2));
}
function connectwire(fromid,toid,toport){
if(fromid===toid)return;
pushhistory();
wires=wires.filter((w)=>!(w.togate===toid&&w.toport===toport));
wires.push({id:nextwireid++,fromgate:fromid,togate:toid,toport,value:0});
renderwires();
updatestates();
savecircuit();
const dst=gates.find((x)=>x.id===toid);
setstatus("Connected wire"+(dst?" to "+dst.label:"")+".");
}
function renderwires(){
while(wiresvg.firstChild){
wiresvg.removeChild(wiresvg.firstChild);
}
for(let i=0;i<wires.length;i++){
const w=wires[i];
const p1=getpinpos(w.fromgate,"out",0);
const p2=getpinpos(w.togate,"in",w.toport);
const path=document.createElementNS("http://www.w3.org/2000/svg","path");
path.setAttribute("d",wirecurve(p1,p2));
path.setAttribute("class","wirepath"+(w.value?" high":"")+(w.id===selectedwireid?" selected":""));
path.dataset.wireid=String(w.id);
path.addEventListener("click",(e)=>{
e.stopPropagation();
selectedwireid=w.id;
selectedgateid=null;
wiringfrom=null;
renderwires();
updatestates();
setstatus("Wire #"+w.id+" selected. Press Delete to remove.");
});
wiresvg.appendChild(path);
}
}
function updatestates(){
let highs=0;
for(let i=0;i<gates.length;i++){
const g=gates[i];
if(g.output)highs++;
const el=dommap.get(g.id);
if(!el)continue;
el.classList.toggle("highstate",Boolean(g.output));
el.classList.toggle("selected",g.id===selectedgateid);
const outpin=el.querySelector(".outpin");
if(outpin){
outpin.classList.toggle("high",Boolean(g.output));
outpin.classList.toggle("armed",Boolean(wiringfrom&&wiringfrom.gateid===g.id));
}
const inpins=el.querySelectorAll(".inpin");
inpins.forEach((pin,idx)=>{
pin.classList.toggle("high",Boolean(g.inputs[idx]));
});
if(g.type==="INPUT"){
const tb=el.querySelector(".togglebtn");
if(tb){
tb.textContent=g.output?"1":"0";
tb.classList.toggle("high",Boolean(g.output));
}
}
if(g.type==="LED"){
const bulb=el.querySelector(".ledbulb");
if(bulb){
bulb.classList.toggle("high",Boolean(g.output));
}
}
}
const paths=wiresvg.querySelectorAll(".wirepath");
paths.forEach((p)=>{
const wid=Number(p.dataset.wireid);
const w=wires.find((x)=>x.id===wid);
if(w)p.classList.toggle("high",Boolean(w.value));
});
updatestats(highs);
}
function updatestats(highs){
let h=highs;
if(h===undefined){
h=0;
for(let i=0;i<gates.length;i++){
if(gates[i].output)h++;
}
}
gatecount.textContent="GATES: "+gates.length;
wirecount.textContent="WIRES: "+wires.length;
highcount.textContent="HIGH: "+h;
emptyboard.hidden=gates.length>0;
}
function creategateel(g){
const el=document.createElement("div");
el.className="gate";
el.style.left=g.x+"px";
el.style.top=g.y+"px";
el.dataset.id=String(g.id);
if(g.type==="INPUT"){
const head=document.createElement("span");
head.className="gatehead";
head.textContent=g.label;
el.appendChild(head);
const tb=document.createElement("button");
tb.type="button";
tb.className="togglebtn";
tb.textContent=g.output?"1":"0";
tb.addEventListener("pointerdown",(e)=>e.stopPropagation());
tb.addEventListener("click",(e)=>{
e.stopPropagation();
pushhistory();
g.output=g.output?0:1;
const r=tb.getBoundingClientRect();
spawnscatter(r.left+r.width*0.5,r.top+r.height*0.5,18);
updatestates();
savecircuit();
});
el.appendChild(tb);
}else if(g.type==="LED"){
const head=document.createElement("span");
head.className="gatehead";
head.textContent=g.label;
el.appendChild(head);
const bulb=document.createElement("div");
bulb.className="ledbulb";
el.appendChild(bulb);
}else{
const sym=document.createElement("div");
sym.className="gatesym";
sym.innerHTML=gatesymbolsvg(g.type);
el.appendChild(sym);
const head=document.createElement("span");
head.className="gatehead";
head.textContent=g.label;
el.appendChild(head);
}
const inc=inputcountfor(g.type);
for(let p=0;p<inc;p++){
const pin=document.createElement("span");
pin.className="pin inpin";
pin.style.top=(inc===1?"50%":(p===0?"30%":"70%"));
pin.style.marginTop="-7px";
pin.dataset.gateid=String(g.id);
pin.dataset.port=String(p);
pin.addEventListener("pointerdown",(e)=>e.stopPropagation());
pin.addEventListener("pointerup",(e)=>{
e.stopPropagation();
if(wiringfrom&&wiringfrom.dragging){
const fromid=wiringfrom.gateid;
wiringfrom=null;
updatepreviewwire(0,0);
connectwire(fromid,g.id,p);
}
});
pin.addEventListener("click",(e)=>{
e.stopPropagation();
if(!wiringfrom)return;
const fromid=wiringfrom.gateid;
wiringfrom=null;
updatepreviewwire(0,0);
if(fromid===g.id){
updatestates();
return;
}
connectwire(fromid,g.id,p);
});
el.appendChild(pin);
}
if(hasoutput(g.type)){
const outpin=document.createElement("span");
outpin.className="pin outpin";
outpin.addEventListener("pointerdown",(e)=>{
e.stopPropagation();
wiringfrom={gateid:g.id,dragging:true,sx:e.clientX,sy:e.clientY};
selectedgateid=null;
selectedwireid=null;
updatestates();
updatepreviewwire(e.clientX,e.clientY);
setstatus("Drag to an input pin to wire from "+g.label+".");
});
outpin.addEventListener("click",(e)=>{
e.stopPropagation();
});
el.appendChild(outpin);
}
el.addEventListener("pointerdown",(e)=>{
if(e.button!==0)return;
e.stopPropagation();
selectedgateid=g.id;
selectedwireid=null;
dragstate={gate:g,sx:e.clientX,sy:e.clientY,gx:g.x,gy:g.y,moved:false};
renderwires();
updatestates();
});
el.addEventListener("click",(e)=>e.stopPropagation());
return el;
}
function renderall(){
while(nodelayer.firstChild){
nodelayer.removeChild(nodelayer.firstChild);
}
dommap.clear();
for(let i=0;i<gates.length;i++){
const g=gates[i];
const el=creategateel(g);
nodelayer.appendChild(el);
dommap.set(g.id,el);
}
renderwires();
updatestates();
drawscope();
}
function addgate(type,x,y,label){
pushhistory();
const g={
id:nextgateid++,
type,
x:Math.max(12,Math.min(820,snap(x))),
y:Math.max(12,Math.min(456,snap(y))),
inputs:new Array(inputcountfor(type)).fill(0),
output:0,
label:label||type
};
gates.push(g);
const el=creategateel(g);
nodelayer.appendChild(el);
dommap.set(g.id,el);
selectedgateid=g.id;
const r=el.getBoundingClientRect();
spawnscatter(r.left+r.width*0.5,r.top+r.height*0.5,20);
updatestates();
savecircuit();
return g;
}
function deletewire(wireid){
if(wireid===null||wireid===undefined)return;
pushhistory();
wires=wires.filter((w)=>w.id!==wireid);
if(selectedwireid===wireid)selectedwireid=null;
renderwires();
updatestates();
savecircuit();
setstatus("Deleted selected wire.");
}
function deletegate(gateid){
if(gateid===null||gateid===undefined)return;
const el=dommap.get(gateid);
if(el){
const r=el.getBoundingClientRect();
spawnscatter(r.left+r.width*0.5,r.top+r.height*0.5,24);
el.remove();
dommap.delete(gateid);
}
pushhistory();
gates=gates.filter((g)=>g.id!==gateid);
wires=wires.filter((w)=>w.fromgate!==gateid&&w.togate!==gateid);
if(wiringfrom&&wiringfrom.gateid===gateid)wiringfrom=null;
if(selectedgateid===gateid)selectedgateid=null;
renderwires();
updatestates();
savecircuit();
setstatus("Deleted gate and all attached wires.");
}
function loadpreset(name){
pushhistory();
triggerunveil();
flavorangle+=120;
flavorspin.style.transform="rotate("+flavorangle+"deg)";
if(name==="sr"){
runletterportal("GATECRAFT · SR-LATCH");
applycircuitdata({
gates:[
{id:1,type:"INPUT",x:72,y:120,inputs:[],output:1,label:"SET"},
{id:2,type:"INPUT",x:72,y:312,inputs:[],output:0,label:"RESET"},
{id:3,type:"NOR",x:312,y:120,inputs:[0,0],output:0,label:"NOR 1"},
{id:4,type:"NOR",x:312,y:312,inputs:[0,0],output:0,label:"NOR 2"},
{id:5,type:"LED",x:576,y:120,inputs:[0],output:0,label:"Q"},
{id:6,type:"LED",x:576,y:312,inputs:[0],output:0,label:"!Q"}
],
wires:[
{id:1,fromgate:2,togate:3,toport:0,value:0},
{id:2,fromgate:4,togate:3,toport:1,value:0},
{id:3,fromgate:3,togate:4,toport:0,value:0},
{id:4,fromgate:1,togate:4,toport:1,value:0},
{id:5,fromgate:3,togate:5,toport:0,value:0},
{id:6,fromgate:4,togate:6,toport:0,value:0}
]
});
setstatus("SR-Latch preset loaded.");
}else if(name==="ha"){
runletterportal("GATECRAFT · HALF ADDER");
applycircuitdata({
gates:[
{id:1,type:"INPUT",x:72,y:120,inputs:[],output:1,label:"A"},
{id:2,type:"INPUT",x:72,y:288,inputs:[],output:1,label:"B"},
{id:3,type:"XOR",x:336,y:120,inputs:[0,0],output:0,label:"XOR"},
{id:4,type:"AND",x:336,y:288,inputs:[0,0],output:0,label:"AND"},
{id:5,type:"LED",x:600,y:120,inputs:[0],output:0,label:"SUM"},
{id:6,type:"LED",x:600,y:288,inputs:[0],output:0,label:"CARRY"}
],
wires:[
{id:1,fromgate:1,togate:3,toport:0,value:0},
{id:2,fromgate:2,togate:3,toport:1,value:0},
{id:3,fromgate:1,togate:4,toport:0,value:0},
{id:4,fromgate:2,togate:4,toport:1,value:0},
{id:5,fromgate:3,togate:5,toport:0,value:0},
{id:6,fromgate:4,togate:6,toport:0,value:0}
]
});
setstatus("Half Adder preset loaded.");
}else{
runletterportal("GATECRAFT · OSCILLATOR");
applycircuitdata({
gates:[
{id:1,type:"CLOCK",x:72,y:192,inputs:[],output:0,label:"CLK"},
{id:2,type:"NOT",x:312,y:120,inputs:[0],output:0,label:"INV"},
{id:3,type:"XOR",x:312,y:288,inputs:[0,0],output:0,label:"XOR"},
{id:4,type:"LED",x:576,y:120,inputs:[0],output:0,label:"PHASE"},
{id:5,type:"LED",x:576,y:288,inputs:[0],output:0,label:"OSC"}
],
wires:[
{id:1,fromgate:1,togate:2,toport:0,value:0},
{id:2,fromgate:1,togate:3,toport:0,value:0},
{id:3,fromgate:2,togate:3,toport:1,value:0},
{id:4,fromgate:2,togate:4,toport:0,value:0},
{id:5,fromgate:3,togate:5,toport:0,value:0}
]
});
setstatus("Clocked Oscillator preset loaded.");
}
savecircuit();
}
function buildtruthtable(){
const inputs=gates.filter((g)=>g.type==="INPUT");
const leds=gates.filter((g)=>g.type==="LED");
if(inputs.length===0||leds.length===0){
truthwrap.innerHTML='<p class="hint">Place at least 1 INPUT and 1 LED gate to generate a truth table.</p>';
truthpanel.hidden=false;
return;
}
if(inputs.length>4){
truthwrap.innerHTML='<p class="hint">Truth table supports up to 4 INPUT gates.</p>';
truthpanel.hidden=false;
return;
}
const rows=1<<inputs.length;
let html='<table class="truthtable"><thead><tr>';
inputs.forEach((inp)=>{
html+='<th>'+escapehtml(inp.label)+'</th>';
});
leds.forEach((led)=>{
html+='<th>'+escapehtml(led.label)+'</th>';
});
html+='</tr></thead><tbody>';
for(let mask=0;mask<rows;mask++){
const simgates=gates.map((g)=>({...g,inputs:new Array(g.inputs.length).fill(0),output:0}));
const simmap=new Map();
simgates.forEach((g)=>simmap.set(g.id,g));
inputs.forEach((inp,idx)=>{
const val=(mask>>(inputs.length-1-idx))&1;
simmap.get(inp.id).output=val;
});
for(let step=0;step<6;step++){
const next=new Map();
simgates.forEach((g)=>{
next.set(g.id,g.type==="INPUT"?g.output:evaluategate(g.type,g.inputs));
});
simgates.forEach((g)=>{
g.output=next.get(g.id);
g.inputs.fill(0);
});
wires.forEach((w)=>{
const s=simmap.get(w.fromgate);
const d=simmap.get(w.togate);
if(d&&s)d.inputs[w.toport]|=s.output;
});
simgates.forEach((g)=>{
if(g.type==="LED")g.output=g.inputs[0]||0;
});
}
html+='<tr>';
inputs.forEach((inp,idx)=>{
const v=(mask>>(inputs.length-1-idx))&1;
html+='<td class="'+(v?"hi":"")+'">'+v+'</td>';
});
leds.forEach((led)=>{
const v=simmap.get(led.id).output;
html+='<td class="'+(v?"hi":"")+'">'+v+'</td>';
});
html+='</tr>';
}
html+='</tbody></table>';
truthwrap.innerHTML=html;
truthpanel.hidden=false;
truthpanel.classList.add("visible");
truthpanel.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function escapehtml(str){
return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
function startloop(){
clearInterval(ticktimer);
if(!running)return;
ticktimer=setInterval(stepsimulation,Math.round(1000/speedhz));
}
function undo(){
if(!undostack.length)return;
redostack.push(JSON.stringify({gates,wires,nextgateid,nextwireid}));
const prev=JSON.parse(undostack.pop());
applycircuitdata(prev);
updatehistorybtns();
savecircuit();
setstatus("Undid last action.");
}
function redo(){
if(!redostack.length)return;
undostack.push(JSON.stringify({gates,wires,nextgateid,nextwireid}));
const next=JSON.parse(redostack.pop());
applycircuitdata(next);
updatehistorybtns();
savecircuit();
setstatus("Redid action.");
}
window.addEventListener("pointermove",(e)=>{
const px=(e.clientX/window.innerWidth-0.5)*10;
const py=(e.clientY/window.innerHeight-0.5)*6;
parallaxhero.style.transform="translate3d("+(-px).toFixed(1)+"px,0,0)";
tunnelrings.forEach((ring,idx)=>{
const depth=(idx+1)*0.5;
ring.style.transform="translate3d("+(px*depth).toFixed(1)+"px,"+(py*depth).toFixed(1)+"px,0) scale("+(1+idx*0.015)+")";
});
if(wiringfrom){
updatepreviewwire(e.clientX,e.clientY);
}
if(dragstate){
dragstate.moved=true;
const dx=e.clientX-dragstate.sx;
const dy=e.clientY-dragstate.sy;
dragstate.gate.x=Math.max(12,Math.min(820,snap(dragstate.gx+dx)));
dragstate.gate.y=Math.max(12,Math.min(456,snap(dragstate.gy+dy)));
const el=dommap.get(dragstate.gate.id);
if(el){
el.style.left=dragstate.gate.x+"px";
el.style.top=dragstate.gate.y+"px";
spawnghost(el.getBoundingClientRect());
}
renderwires();
updatestates();
}
});
window.addEventListener("pointerup",(e)=>{
if(wiringfrom&&wiringfrom.dragging){
const el=document.elementFromPoint(e.clientX,e.clientY);
const inpin=el&&el.closest(".pin.inpin");
if(inpin){
const fromid=wiringfrom.gateid;
const toid=Number(inpin.dataset.gateid);
const toport=Number(inpin.dataset.port);
wiringfrom=null;
updatepreviewwire(0,0);
connectwire(fromid,toid,toport);
}else if(Math.hypot(e.clientX-wiringfrom.sx,e.clientY-wiringfrom.sy)>10){
wiringfrom=null;
updatepreviewwire(0,0);
updatestates();
}else{
wiringfrom.dragging=false;
}
}
if(dragstate){
if(dragstate.moved){
savecircuit();
}
dragstate=null;
}
});
resizecanvas();
runletterportal("GATECRAFT");
initscrollreveal();
window.addEventListener("scroll",()=>{
const maxscroll=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
const pct=Math.min(100,Math.max(0,Math.round((window.scrollY/maxscroll)*100)));
roadfill.style.width=pct+"%";
const z=Math.min(1,Math.max(0,window.scrollY/260));
zoomframe.style.transform="scale("+(1+z*1.75).toFixed(3)+")";
zoomframe.style.opacity=String((1-z*0.9).toFixed(2));
const dy=window.scrollY-lastscrolly;
lastscrolly=window.scrollY;
const skew=Math.max(-3.2,Math.min(3.2,dy*0.18));
jellytarget.style.transform="skewY("+skew.toFixed(2)+"deg)";
clearTimeout(jellytimer);
jellytimer=setTimeout(()=>{
jellytarget.style.transform="skewY(0deg)";
},120);
});
window.addEventListener("resize",resizecanvas);
compbtns.forEach((btn)=>{
btn.addEventListener("click",()=>{
const t=btn.dataset.type;
placertype=placertype===t?null:t;
compbtns.forEach((b)=>b.classList.toggle("active",b.dataset.type===placertype));
setstatus(placertype?"Click anywhere on the blueprint grid to place "+placertype+".":"Placement cancelled.");
});
});
boardstage.addEventListener("click",(e)=>{
if(placertype){
const r=boardstage.getBoundingClientRect();
const g=addgate(placertype,e.clientX-r.left-59,e.clientY-r.top-32);
placertype=null;
compbtns.forEach((b)=>b.classList.remove("active"));
setstatus("Placed "+g.type+" #"+g.id+".");
return;
}
selectedgateid=null;
selectedwireid=null;
wiringfrom=null;
updatepreviewwire(0,0);
renderwires();
updatestates();
});
btnplay.addEventListener("click",()=>{
running=!running;
btnplay.setAttribute("aria-pressed",String(running));
btnplay.textContent=running?"Pause":"Play";
startloop();
});
btnstep.addEventListener("click",()=>{
if(running){
running=false;
btnplay.setAttribute("aria-pressed","false");
btnplay.textContent="Play";
startloop();
}
stepsimulation();
});
speedslider.addEventListener("input",(e)=>{
speedhz=Number(e.target.value);
speedval.textContent=speedhz+" Hz";
if(running)startloop();
});
btnundo.addEventListener("click",undo);
btnredo.addEventListener("click",redo);
presetsr.addEventListener("click",()=>loadpreset("sr"));
presetha.addEventListener("click",()=>loadpreset("ha"));
presetosc.addEventListener("click",()=>loadpreset("osc"));
btntruthtable.addEventListener("click",buildtruthtable);
btnclosetruth.addEventListener("click",()=>{
truthpanel.hidden=true;
});
btndup.addEventListener("click",()=>{
if(selectedgateid===null)return;
const src=gates.find((g)=>g.id===selectedgateid);
if(!src)return;
addgate(src.type,src.x+24,src.y+24,src.label);
setstatus("Duplicated "+src.label+".");
});
btndelete.addEventListener("click",()=>{
if(selectedgateid!==null)deletegate(selectedgateid);
else if(selectedwireid!==null)deletewire(selectedwireid);
});
btnclear.addEventListener("click",()=>{
pushhistory();
triggerunveil();
applycircuitdata({gates:[],wires:[],nextgateid:1,nextwireid:1});
savecircuit();
setstatus("Cleared board.");
});
btnexport.addEventListener("click",()=>{
const payload=JSON.stringify({gates,wires,nextgateid,nextwireid},null,2);
const blob=new Blob([payload],{type:"application/json"});
const url=URL.createObjectURL(blob);
const a=document.createElement("a");
a.href=url;
a.download="gatecraft-circuit.json";
a.click();
URL.revokeObjectURL(url);
setstatus("Exported gatecraft-circuit.json.");
});
fileimport.addEventListener("change",(e)=>{
const file=e.target.files&&e.target.files[0];
if(!file)return;
const reader=new FileReader();
reader.onload=()=>{
try{
const data=JSON.parse(String(reader.result));
if(!Array.isArray(data.gates)||!Array.isArray(data.wires)){
setstatus("Invalid circuit JSON schema.");
return;
}
pushhistory();
triggerunveil();
applycircuitdata(data);
savecircuit();
setstatus("Imported circuit ("+gates.length+" gates, "+wires.length+" wires).");
}catch{
setstatus("Failed to parse JSON file.");
}
};
reader.readAsText(file);
fileimport.value="";
});
window.addEventListener("keydown",(e)=>{
if((e.ctrlKey||e.metaKey)&&!e.altKey){
const k=e.key.toLowerCase();
if(k==="z"&&!e.shiftKey){
e.preventDefault();
undo();
return;
}
if(k==="y"||(k==="z"&&e.shiftKey)){
e.preventDefault();
redo();
return;
}
}
if(e.code==="Space"){
e.preventDefault();
btnplay.click();
}else if(e.key==="Delete"||e.key==="Backspace"){
if(selectedgateid!==null){
e.preventDefault();
deletegate(selectedgateid);
}else if(selectedwireid!==null){
e.preventDefault();
deletewire(selectedwireid);
}
}else if(e.key.toLowerCase()==="s"){
btnstep.click();
}else if(e.key.toLowerCase()==="t"){
buildtruthtable();
}else if(e.key.toLowerCase()==="d"){
btndup.click();
}else if(e.key>="1"&&e.key<="9"){
const idx=Number(e.key)-1;
if(compbtns[idx])compbtns[idx].click();
}
});
resizecanvas();
runletterportal("GATECRAFT");
initscrollreveal();
if(!loadcircuitfromstorage()){
applycircuitdata({gates:[],wires:[],nextgateid:1,nextwireid:1});
setstatus("Blank board ready. Place symbols or load a preset.");
}
triggerunveil();
updatehistorybtns();
startloop();
});
