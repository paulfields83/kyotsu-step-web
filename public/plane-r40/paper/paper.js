const id=location.hash.slice(1),key='r40:paper:'+id+':1',app=document.querySelector('#app')
const sets={
52:['角の二等分線と四つの主張','△ABC で AB＞AC とする。∠BAC の二等分線が辺 BC と交わる点を P とする。各主張が必ず成り立つかを紙に書き、それぞれに理由を添えよう。',['① BP＝PC','② AB＞AP','③ AC＞AP','④ AC＞CP'],['四つの判断と、各判断の理由を紙に書いた','③を検討するために、AB＝12、AC＝6 の三角形を自分で描いた。A、B、C は一直線上にない','辺 BC の内部に P を取り、∠BAP＝∠PAC を確かめた。AP と AC の大小を根拠とともに記した'],[
'① 常には成り立たない。角の二等分線の定理から BP：PC＝AB：AC。AB＞AC だから BP＞PC である。',
'② 常に成り立つ。AB＞AC より ∠ACB＞∠ABC。△APC の外角から ∠APB＝∠PAC＋∠ACB＞∠ABP。△ABP で向かい合う辺を比べると AB＞AP。',
'③ 反例を自分の図と比べよう。一例として AB＝12、AC＝6、BC＝8 とすれば、6＋8＞12 なので退化しない。12²＞6²＋8² より ∠ACB は鈍角。A の内角の二等分線を引けば P は辺 BC の内部にあり、BP：PC＝2：1。△ACP の ∠ACP は鈍角なので ∠ACP＞∠APC、よって AP＞AC。したがって③は常には成り立たない。',
'④ 常に成り立つ。比から CP＝BC×AC／(AB＋AC)。三角不等式 BC＜AB＋AC を使うと CP＜AC。'],['①と②で、比と角の大小の理由を区別できた','自分の反例で AB＝12、AC＝6、非退化、P の位置、角の二等分、AP＞AC のすべてを確かめた','④で等号が成立しない理由を示せた']],
111:['単位線分から長さ a² を作る','長さ 1 の線分 AB と長さ a（a＞0）の線分がある。目盛りのない定規とコンパスを実際に使い、長さ a² の線分を紙の上に作ろう。補助線と円弧を残し、手順と理由を書こう。',['単位 1 を図に示し、同じ長さ a を二度写す。','相似を使って、得た線分の長さを説明する。','a＝1 のときも別に調べる。'],['定規とコンパスで作図し、単位と二度写した a を図に記した','相似の根拠と対応する辺の比を書いた','a＝1 の場合を紙に示した'],[
'作図例。A から 直線 AB 上にない方向に半直線を引く。AB＝1 を基準に、半直線 AB 上に AC＝a、もう一方に AD＝a を同じコンパスの開きで写す。0＜a＜1 なら C は A と B の間にある。',
'a≠1 のとき、B と D を結ぶ。C を中心とする十分大きい円で直線 BD を二点で切る。その二点の垂直二等分線 ℓ を作ると C を通り BD に垂直になる。ℓ 上で C の両側に C から等距離の二点を取り、その垂直二等分線を作る。これが C を通る BD の平行線である。各垂直二等分線は両端を中心に同じ半径で描いた円弧の二交点を結んで作れる。',
'平行線と半直線 AD の交点を E とする。共通の角と平行線の同位角より △ACE∽△ABD。AE／AD＝AC／AB＝a／1、AD＝a だから AE＝a²。0＜a＜1 では E は A と D の間にある。',
'a＝1 なら C＝B で、求める長さは 1。線分 AB をそのまま使える。'],['単位 1 と同じ a の二つの写しを区別できた','平行線の尺規作図を再現し、相似の根拠と AE＝a² を説明できた','a＝1 の場合に AB を使える理由を確認した']]}
const [title,prompt,items,pre,notes,post]=sets[id]
let state=JSON.parse(localStorage.getItem(key)||'{}')
function draw(){
 app.replaceChildren()
 function el(tag,text,parent=app){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
 function action(t,fn){let e=el('button',t);e.onclick=()=>{fn();save();draw()};return e}
 function save(){localStorage.setItem(key,JSON.stringify(state))}
 function checks(name,list,b){
 const box=el('section','');const arr=state[name]??=[];list.forEach((t,i)=>{let l=el('label','',box),c=el('input','',l);c.type='checkbox';c.checked=!!arr[i];l.append(t);c.onchange=()=>{arr[i]=c.checked;save();b.disabled=!list.every((_,j)=>arr[j])}})
 b.disabled=!list.every((_,j)=>arr[j]);app.append(b)}
 el('p','紙上演習　／　自己点検のみ');el('h1',title);el('p','自動採点や先生の確認はありません。記録はこのブラウザだけに残ります。');el('p',prompt);items.forEach(t=>el('p',t))
 if(!state.open){el('h2','紙に取り組んでから確認');checks('pre',pre,action('自分の答案と解説を照合する',()=>state.open=true))}
 else{
 el('h2','照合のための解説');notes.forEach(t=>el('p',t))
 if(!state.done)checks('post',post,action('自己点検を記録する',()=>state.done=true))
 else el('h2','自己点検を記録しました（未採点）')}
 action('この活動だけやり直す',()=>{state={}}).className='linkButton'
}
draw()