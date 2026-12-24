'use strict';
function drawTangentTable(parent,state,persist){
  const panel=el('details',parent,undefined,'experiment model-table');
  panel.id='tangentTable';
  panel.open=state.modelOpen;
  el('summary',panel,'三頂点の接線長を入力して検算する');
  el('p',panel,'A、B、C からの接線長を同じ単位で入力する。周長と面積は三辺から計算し、有効数字8桁まで表示する。');
  const fields=el('div',panel,undefined,'tangent-inputs');
  const inputs=['A','B','C'].map((point,i)=>{
    const label=el('label',fields,point+' からの長さ');
    const input=el('input',label);
    input.type='text';
    input.inputMode='decimal';
    input.id='tangent-'+point;
    input.placeholder=String([6,7,8][i]);
    input.value=state.modelLengths[i]??'';
    input.addEventListener('input',()=>{state.modelLengths=inputs.map(n=>n.value);update();persist()});
    return input;
  });
  const out=el('output',panel);
  out.setAttribute('for','tangent-A tangent-B tangent-C');
  out.setAttribute('aria-live','polite');
  const format=n=>Number(n.toPrecision(8)).toLocaleString('ja-JP',{useGrouping:false,maximumSignificantDigits:8});
  function update(){
    const values=inputs.map(input=>input.value.normalize('NFKC').trim());
    if(values.some(v=>v==='')){out.textContent='三つの長さをそろえてください。';out.dataset.status='incomplete';return}
    const numbers=values.map(Number);
    if(values.some(v=>!/^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v))||numbers.some(n=>!Number.isFinite(n)||n<=0)){
      out.textContent='各頂点の長さには、0 より大きい数を入れてください。';out.dataset.status='invalid';return
    }
    const [x,y,z]=numbers,half=x+y+z;
    const area=Math.sqrt(x)*Math.sqrt(y)*Math.sqrt(z)*Math.sqrt(half);
    if(!Number.isFinite(2*half)||!Number.isFinite(area)||area===0){
      out.textContent='この大きさは表示できません。単位をそろえて数値を換算してください。';out.dataset.status='range';return
    }
    out.dataset.status='ready';
    out.textContent='AB = '+format(x+y)+'、BC = '+format(y+z)+'、CA = '+format(z+x)+'。周長 = '+format(2*half)+'、面積 ≈ '+format(area)+'。';
  }
  panel.addEventListener('toggle',()=>{if(panel.isConnected&&state.modelOpen!==panel.open){state.modelOpen=panel.open;persist()}});
  update();
}
