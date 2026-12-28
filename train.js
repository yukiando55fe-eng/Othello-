(()=>{
const W=(()=>{const R=[[120,-20,20,5],[-20,-40,-5,-5],[20,-5,15,3],[5,-5,3,3]];return Array.from({length:64},(_,i)=>R[Math.min(i>>3,7-(i>>3))][Math.min(i%8,7-i%8)])})();
const ev=(b,p)=>b.reduce((t,v,i)=>t+v*W[i],0)*p+10*(moves(b,p).length-moves(b,-p).length);
function nega(b,p,d,al,be,passed){
  const m=moves(b,p);
  if(!b.includes(0)||(!m.length&&passed))return b.reduce((a,v)=>a+v,0)*p*10000;
  if(!m.length)return -nega(b,-p,d,-be,-al,true);
  if(d<=0)return ev(b,p);
  for(const[i,f]of m){const v=-nega(play(b,i,f,p),-p,d-1,-be,-al,false);if(v>al)al=v;if(al>=be)break}
  return al;
}
// 各手の評価と、特上・上・並・悪の判定(対戦と同じ考え方)
function rate(b,p){
  const m=moves(b,p),end=b.filter(v=>!v).length<=8,big=end?40000:40;
  const vals=m.map(([i,f])=>-nega(play(b,i,f,p),-p,end?99:3,-Infinity,Infinity,false));
  const max=Math.max(...vals),min=Math.min(...vals),base=end?max:ev(b,p);
  return m.map(([i,f],k)=>{const v=vals[k];let mark='';
    if(m.length>1){
      if(v===max&&max>min)mark='🐆';
      else if(max-v<=big/2&&v>min)mark='🐱';
      else if(max<base?v===min&&max-v>=big:base-v>=big)mark='💀';
    }
    return{i,f,v,max,mark}});
}
let b,turn,good,total,marks,gen=0,busy,hint=-1;
const box=document.createElement('div');
box.hidden=true;
box.style.cssText='position:fixed;inset:0;z-index:20;background:var(--bg);overflow:auto;padding-top:env(safe-area-inset-top,0px)';
box.innerHTML='<style>#tb{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;background:var(--line);border:4px solid var(--line)}#tb button{aspect-ratio:1;background:var(--felt);border:0;padding:0;display:grid;place-items:center;font-size:min(7vw,32px)}</style><main><h1>鍛錬モード</h1><div class="bar"><span id="tsc"></span><span><button class="btn" id="tnew">最初から</button><button class="btn" id="tback">対戦に戻る</button></span></div><div id="tb"></div><p id="tmsg"></p></main>';
document.body.appendChild(box);
const q=s=>box.querySelector(s);
const cells=Array.from({length:64},(_,i)=>{const c=document.createElement('button');c.onclick=()=>tap(i);q('#tb').appendChild(c);return c});
function draw(){
  const legal=turn===1&&!busy?moves(b,1).map(m=>m[0]):[];
  cells.forEach((c,i)=>{
    const k=b[i]?'s '+(b[i]>0?'b':'w'):legal.includes(i)?(i===hint?'g':'d'):'';
    c.innerHTML=k?'<i class="'+k+'"></i>':'';
    if(marks[i]){c.textContent=marks[i]}
  });
  const n=v=>b.filter(x=>x===v).length,d=n(1)-n(-1);
  q('#tsc').textContent='黒 '+n(1)+'　白 '+n(-1);
  q('#tmsg').textContent=turn===0?(d>0?'あなたの勝ちです':d<0?'AIの勝ちです':'引き分けです'):turn===1?'あなた(黒)の番です':'AI(白)が考えています';
}
// AI:相手の好手率に合わせて特上を選ぶ。それ以外は悪手を避け、相手の打てる場所を減らす
function choose(){
  const r=rate(b,-1),max=r[0].max,best=r.find(x=>x.v===max);
  const level=Math.min(.8,Math.max(.2,(good+1)/(total+2)));
  if(Math.random()<level)return best;
  const ok=r.filter(x=>x.mark!=='💀'&&x!==best);
  if(!ok.length)return best;
  const corner=x=>moves(play(b,x.i,x.f,-1),1).some(m=>[0,7,56,63].includes(m[0]))?100:0;
  const cost=x=>moves(play(b,x.i,x.f,-1),1).length+corner(x);
  return ok.sort((x,y)=>cost(x)-cost(y)||y.v-x.v)[0];
}
function move(x){
  const g=++gen;
  marks={[x.i]:x.mark};b=play(b,x.i,x.f,turn);
  turn=moves(b,-turn).length?-turn:moves(b,turn).length?turn:0;
  busy=true;hint=-1;draw();
  setTimeout(()=>{if(g!==gen)return;marks={};next()},800);
}
function next(){
  const g=gen;busy=turn!==1;hint=-1;draw();
  if(turn===-1)setTimeout(()=>{if(g===gen)move(choose())},100);
  // ガイドは部屋主のページにだけ存在する
  else if(turn===1&&typeof best==='function'&&guide)setTimeout(()=>{if(g===gen){hint=(close?mild:best)(b,1);draw()}},50);
}
function tap(i){
  if(turn!==1||busy)return;
  const x=rate(b,1).find(x=>x.i===i);if(!x)return;
  if(moves(b,1).length>1){total++;if(x.mark==='🐆'||x.mark==='🐱')good++}
  move(x);
}
function reset(){
  gen++;b=Array(64).fill(0);b[27]=b[36]=-1;b[28]=b[35]=1;turn=1;good=0;total=0;marks={};next();
}
const open=document.createElement('button');open.className='btn';open.textContent='鍛錬モード';
open.onclick=()=>{box.hidden=false;if(!b)reset()};
document.getElementById('ctl').prepend(open);
q('#tnew').onclick=reset;
q('#tback').onclick=()=>box.hidden=true;
})();
