'use strict';
const units = window.geometryBatch;
const app = document.getElementById('app');
const zoom = document.getElementById('zoom');
const zoomFrame = document.getElementById('zoomFrame');
const zoomImg = document.getElementById('zoomImg');
const storagePrefix = 'r40-extra-r12:';
function el(tag,parent,value,cls) {
  const node=document.createElement(tag);
  if(value!==undefined)node.textContent=value;
  if(cls)node.className=cls;
  parent.append(node);
  return node;
}
function button(parent,label,handler,cls) {
  const b=el('button',parent,label,cls);b.type='button';b.addEventListener('click',handler);return b;
}
function stateKey(u){return storagePrefix+u.id+':'+u.revision}
const ram=new Map();
function loadState(u) {
  let raw=ram.get(stateKey(u));
  try{raw=JSON.parse(localStorage.getItem(stateKey(u)))||raw}catch{}
  const count=Number.isInteger(raw?.count)&&raw.count>=0&&raw.count<=u.steps.length?raw.count:0;
  const proofDraft=typeof raw?.proofDraft==='string'?raw.proofDraft:'';
  const reviewOpen=count===u.steps.length&&Boolean(proofDraft.trim())&&raw?.reviewOpen===true;
  const checks=u.proof.criteria.map((_,i)=>reviewOpen&&raw?.checks?.[i]===true);
  const confirmed=reviewOpen&&checks.every(Boolean)&&raw?.confirmed===true;
  return {count,modelOpen:raw?.modelOpen===true,modelLengths:Array.isArray(raw?.modelLengths)?raw.modelLengths.slice(0,3).map(v=>typeof v==='string'?v:''):[],experimentTemplate:typeof raw?.experimentTemplate==='string'?raw.experimentTemplate:'',experimentOpen:raw?.experimentOpen===true,experimentValue:Number.isFinite(raw?.experimentValue)?raw.experimentValue:null,wrong:count<u.steps.length&&u.steps[count].choices.includes(raw?.wrong)&&raw.wrong!==u.steps[count].answer?raw.wrong:'',note:typeof raw?.note==='string'?raw.note:'',proofDraft,reviewOpen,checks,confirmed,solution:confirmed&&raw?.solution===true};
}
function saveState(u,s){ram.set(stateKey(u),{...s});try{localStorage.setItem(stateKey(u),JSON.stringify(s))}catch{}}
function setZoom(n){zoomFrame.classList.toggle('twice',n===2);document.getElementById('zoomScale').textContent=n===2?'標準に戻す':'2倍に拡大'}
function openZoom(image){zoomImg.src=image.src;zoomImg.alt=image.alt;setZoom(1);zoom.showModal()}
document.getElementById('zoomClose').onclick=()=>zoom.close();
document.getElementById('zoomScale').onclick=()=>setZoom(zoomFrame.classList.contains('twice')?1:2);
function render(focus='') {
  app.replaceChildren();
  const id=location.hash.slice(1),u=units.find(x=>x.id===id);
  if(!u){
    document.title='平面図形の探究｜数学 A';el('h1',app,'平面図形の探究');
    const ul=el('ul',app,undefined,'catalog');
    for(const item of units){const li=el('li',ul),link=el('a',li,item.title);link.href='#'+item.id}
    return;
  }
  document.title=u.title+'｜数学 A';
  const state=loadState(u),update=(id='')=>{saveState(u,state);render(id)};
  const over=state.count===u.steps.length;
  el('p',app,'独立した補充練習　／　元の問題の採点対象外');const heading=el('h1',app,u.title);
  heading.id='heading';heading.tabIndex=-1;
  el('p',app,u.prompt,'prompt');
  let shown=u.initial;
  for(const s of u.steps.slice(0,state.count))if(s.after)shown=s.after;
  const figure=el('figure',app),surface=el('div',figure,undefined,'surface');
  const im=el('img',surface);im.src=shown.src;im.alt=shown.alt;
  if(u.views && state.count>=u.views.afterStep){
    const group=el('div',figure,undefined,'views');group.setAttribute('role','group');group.setAttribute('aria-label',u.views.groupLabel||'図の配置');
    const options=[{label:u.views.baseLabel||'初めの図',...shown},...u.views.options];
    const buttons=options.map((opt,i)=>{
      const b=button(group,opt.label,()=>{
        im.src=opt.src;im.alt=opt.alt;
        buttons.forEach((item,j)=>item.setAttribute('aria-pressed',String(i===j)));
      });
      b.setAttribute('aria-pressed',String(i===0));return b;
    });
  }
  const cap=el('figcaption',figure);
  button(cap,'図を拡大',()=>openZoom(im),'linkButton');
  if(u.experiment && state.count>=(u.experimentAfterStep||0))drawGeometryExperiment(app,u.experiment,state,()=>saveState(u,state));
  if(u.modelCheckAfterStep && state.count>=u.modelCheckAfterStep)drawTangentTable(app,state,()=>saveState(u,state));
  const progress=el('p',app,state.count+' / '+u.steps.length+' 段階を完了','progress');
  progress.id='progress';
  if(state.count){
    const prev=el('details',app);el('summary',prev,'ここまでの判断');
    const ol=el('ol',prev);
    for(const s of u.steps.slice(0,state.count)){const row=el('li',ol);el('span',row,s.q);el('strong',row,s.answer)}
  }
  if(!over){
    const step=u.steps[state.count],area=el('section',app,undefined,'task');
    const question=el('h2',area,step.q);question.id='question';question.tabIndex=-1;
    const group=el('div',area,undefined,'choices');
    const feedback=el('p',area,state.wrong?step.wrong[state.wrong]:'','feedback');feedback.setAttribute('aria-live','polite');
    const attempt=(choice)=>{
      if(choice===step.answer){state.count++;state.wrong='';update(state.count===u.steps.length?'end':'question');return}
      state.wrong=choice;saveState(u,state);feedback.textContent=step.wrong[choice];
      for(const b of group.children)b.dataset.wrong=String(b.textContent===choice);
    };
    for(const choice of step.choices){const b=button(group,choice,()=>attempt(choice));b.dataset.wrong=String(state.wrong===choice)}
    for(const point of step.hotspots||[]){
      const hit=button(surface,'',()=>attempt(point.choice),'hit');hit.dataset.point=point.choice;hit.setAttribute('aria-label','図で '+point.choice+' を選ぶ');hit.style.left=100*point.x+'%';hit.style.top=100*point.y+'%';
    }
  }else {
    const end=el('section',app,undefined,'finished');
    const summary=el('h2',end,'自分の説明');summary.id='end';summary.tabIndex=-1;
    const label=el('label',end,u.proof.prompt);label.htmlFor='proofDraft';
    const draft=el('textarea',end);draft.id='proofDraft';draft.value=state.proofDraft;draft.readOnly=state.reviewOpen;
    if(!state.reviewOpen){
      const see=button(end,'書いた説明を照合する',()=>{if(!draft.value.trim())return;state.reviewOpen=true;update('rubric')});see.id='openCriteria';see.disabled=!draft.value.trim();
      draft.oninput=()=>{state.proofDraft=draft.value;saveState(u,state);see.disabled=!draft.value.trim()};
    }else{
      const rubric=el('fieldset',end);rubric.id='rubric';rubric.tabIndex=-1;
      el('legend',rubric,'自分の説明と照合した箇所');
      const done=button(end,'照合を記録する',()=>{if(!state.checks.every(Boolean))return;state.confirmed=true;update('solutionButton')});done.id='confirmProof';done.hidden=state.confirmed;done.disabled=!state.checks.every(Boolean);
      u.proof.criteria.forEach((criterion,i)=>{
        const item=el('label',rubric),check=el('input',item);check.type='checkbox';check.checked=state.checks[i];check.disabled=state.confirmed;
        item.append(document.createTextNode(' '+criterion));
        check.onchange=()=>{state.checks[i]=check.checked;done.disabled=!state.checks.every(Boolean);saveState(u,state)};
      });
      button(end,'説明を書き直す',()=>{state.reviewOpen=false;state.confirmed=false;state.solution=false;state.checks=u.proof.criteria.map(()=>false);update('proofDraft')});
      if(state.confirmed){
        el('p',end,'照合済み（自己確認）');
        const solutionButton=button(end,state.solution?'解法を閉じる':'解法を開く',()=>{state.solution=!state.solution;update('solutionButton')});
        solutionButton.id='solutionButton';solutionButton.setAttribute('aria-expanded',String(state.solution));
        if(state.solution){const sol=el('p',end,u.solution,'solution');sol.id='solution'}
      }
    }
  }
  const notebook=el('details',app);el('summary',notebook,'考え方をメモする');
  const label=el('label',notebook,'自分の式や理由');const note=el('textarea',label);note.id='note';note.value=state.note;note.oninput=()=>{state.note=note.value;saveState(u,state)};
  const redo=el('details',app);redo.id='redo';el('summary',redo,'この一題をやり直す');
  button(redo,'記録を消して初めから',()=>{Object.assign(state,{modelOpen:false,modelLengths:[],experimentOpen:false,experimentValue:null,experimentTemplate:'',count:0,wrong:'',note:'',proofDraft:'',reviewOpen:false,checks:[],confirmed:false,solution:false});update('heading')});
  if(focus){const target=document.getElementById(focus);target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest'})}
}
window.addEventListener('hashchange',()=>render());
render();
