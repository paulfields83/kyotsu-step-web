import type { Changes } from './addGeometryCalculations'

// Index within the source exercise. id protects against source reordering.
// Each choice supplies a template, answer, two alternatives and an optional-use hint.
export const calculations: Changes = {
  'math-trig-practice-practice-238-1': {
    2: {"id":"trig-238-1-square","after":[["=□","289","225","529","直角をはさむ二辺をそれぞれ二乗してから足します。"]]},
    3: {"id":"trig-238-1-length","before":[["AB=□","\\sqrt{289}","289","\\sqrt{161}","辺の長さは正なので、平方の値の正の平方根を取ります。"]],"trim":["AB^2=289"],"formula":"=□"},
  },
  'math-trig-practice-practice-238-2': {
    2: {"id":"trig-238-2-square","after":[["=□","48","80","16","斜辺の平方から、長さが分かっている直角辺の平方を引きます。"]]},
    3: {"id":"trig-238-2-length","before":[["BC=□","\\sqrt{48}","48","\\sqrt{80}","式 (1) の右辺の正の平方根を選びます。"]],"trim":["BC^2=48"],"formula":"=□"},
    7: {"id":"trig-238-2-sine-value-denominator","after":[["=□","\\frac12","\\frac14","2","分子と分母を同じ数で割ります。"]]},
    8: {"id":"trig-238-2-cosine-side-numerator","trim":["=\\dfrac{1}"]},
    11: {"id":"trig-238-2-cosine-value-denominator","after":[["=□","\\frac{\\sqrt3}2","\\frac{\\sqrt3}4","\\frac12","分子の根号の外にある係数と分母を約分します。"]]},
    12: {"id":"trig-238-2-tangent-side-numerator","trim":["=\\dfrac"]},
    15: {"id":"trig-238-2-tangent-value-denominator","after":[["=□","\\frac1{\\sqrt3}","\\sqrt3","\\frac13","分子と分母の共通因数を消します。分母の根号は残ります。"],["=□","\\frac{\\sqrt3}3","\\frac{\\sqrt3}2","\\frac13","分子と分母に分母の根号を掛けて有理化します。"]]},
  },
  'math-trig-practice-practice-241-2': {
    10: {"id":"trig-241-2-total-expr","after":[["\\simeq □","7.1405+1.6","7.1405-1.6","7.1405+5","目の高さと、目の位置より上の高さを足します。"]]},
  },
  'math-trig-practice-practice-242-main': {
    7: {"id":"trig-242-ground-value","before":[["BC=□","15\\cdot 1","15\\cdot \\sqrt3","15\\cdot \\frac12","地面の三角形で、辺の長さと直前に求めた tan の値を代入します。"]],"formula":"=□\\,\\mathrm m"},
    14: {"id":"trig-242-height-value","before":[["AB=□","15\\cdot \\sqrt3","15\\cdot \\frac1{\\sqrt3}","15\\cdot 1","水平距離に仰角の tan を掛けます。"]],"formula":"=□\\,\\mathrm m"},
  },
  'math-trig-practice-practice-243-main': {
    1: {"id":"trig-243-west-right","trim":["真西と南北の方向"]},
    2: {"id":"trig-243-west-denominator","guide":"","formula":"\\tan45^\\circ=\\dfrac{x}{□}"},
    3: {"id":"trig-243-tan45-value","trim":["角 $A$ に対して"]},
    4: {"id":"trig-243-west-length","before":[["AQ=□","\\frac{x}{1}","\\frac{1}{x}","\\frac{x}{\\sqrt3}","直角三角形で、高さを仰角の tan で割ります。"]],"formula":"=□","guide":"$AQ$ を $x$ で表そう。"},
    6: {"id":"trig-243-south-denominator","guide":"$30^\\circ$ を基準に、高さ $PQ$ と水平な距離 $BQ$ の比を $\\tan$ で表そう。","formula":"\\tan30^\\circ=\\dfrac{x}{□}"},
    7: {"id":"trig-243-south-expression","trim":["両辺に","だけを左辺に"]},
    8: {"id":"trig-243-tan30-value","guide":"一辺が $2$ の正三角形を、頂点から対辺に下ろした垂線で二等分すると、$30^\\circ$ の対辺が $1$、斜辺が $2$ の直角三角形ができます。残りの辺の長さを $a$ として、$\\tan 30^\\circ$ を求めよう。","before":[["a^2=□","2^2-1^2","2^2+1^2","(2-1)^2","三平方の定理で、斜辺の長さを使う項を確かめよう。"],["=□","3","5","1","先にそれぞれの数を二乗しよう。"],["a=□","\\sqrt{3}","3","\\sqrt{5}","辺の長さは正なので、正の平方根を取ろう。"]]},
    9: {"id":"trig-243-south-length","before":[["BQ=□","\\frac{x}{1/\\sqrt3}","\\frac{x}{\\sqrt3}","\\frac{1/\\sqrt3}{x}","分母に直前に調べた tan の値を入れます。"]],"formula":"=□"},
    10: {"id":"trig-243-ground-right","guide":"今度は地面の上の三角形 $AQB$ に注目しよう。"},
    11: {"id":"trig-243-ground-equation","guide":"三平方の定理を使おう。"},
    12: {"id":"trig-243-ground-substitution","guide":"これまでに求めた長さと $AB=20$ を代入しよう。"},
    14: {"id":"trig-243-solve-square","guide":"","before":[["20^2=□","400","40","200","二乗は同じ数どうしの積です。"],["x^2+3x^2=□","4x^2","4x^4","3x^2","同類項の係数を足します。"]],"formula":"4x^2=400\\quad\\Longrightarrow\\quad x^2=□"},
    15: {"id":"trig-243-positive-height","before":[["x=□","\\sqrt{100}","100","\\sqrt{400}","長さなので正の平方根を取ります。"]],"formula":"=□","guide":"$x$ は建物の高さなので、$x>0$ です。"},
  },
  'math-trig-practice-practice-244-main': {
    5: {"id":"trig-244-near-distance","trim":["\\sqrt3="],"before":[["□","\\sqrt3=\\frac{x}{BH}","\\sqrt3=\\frac{BH}{x}","\\sqrt3=\\frac{x}{AH}","仰角 60° の直角三角形で、高さを水平距離で割ります。"]],"guide":"仰角が 60° のときの式に、先ほど求めた tan の値を入れます。"},
    8: {"id":"trig-244-substitute","trim":["PH=("],"before":[["PH=□","(AB+BH)\\tan45^\\circ","(AB-BH)\\tan45^\\circ","(AB+BH)\\tan60^\\circ","AH を二つの線分の和に置き換えます。"]]},
    12: {"id":"trig-244-rationalizing-factor","trim":["x=\\frac"]},
    13: {"id":"trig-244-simplified-denominator","trim":["x=\\dfrac"]},
    15: {"id":"trig-244-height-value","formula":"=□","before":[["x=□","\\frac{4(3+\\sqrt3)}2","\\frac{4(3+\\sqrt3)}4","\\frac{4(3-\\sqrt3)}2","有理化した分子と分母を使います。"]]},
  },
  'math-trig-practice-practice-246-main': {
    3: {"id":"trig-246-alpha-opposite","after":[["=□","\\frac{CH}{k}","\\frac{k}{CH}","\\frac{BC}{k}","斜辺 AC の長さを分母に代入します。"]]},
    8: {"id":"trig-246-same-height","after":[["□","k\\sin\\alpha=BC\\sin\\beta","k\\sin\\beta=BC\\sin\\alpha","k\\sin\\alpha=BC\\cos\\beta","同じ高さ CH を表す二つの式の右辺を等号で結びます。"]]},
    9: {"id":"trig-246-solve-bc","trim":["k\\sin\\alpha=BC"]},
  },
  'math-trig-practice-practice-247-main': {
    8: {"id":"trig-247-half-side-formula","after":[["=□","10\\sin\\theta","10\\cos\\theta","5\\sin\\theta","半径の長さを代入します。"]]},
    9: {"id":"trig-247-whole-side","trim":["AH=10"],"after":[["=□","2\\cdot 10\\sin\\theta","2\\cdot 10\\cos\\theta","10\\sin\\theta","弦の長さは半弦の長さの二倍です。"]]},
    10: {"id":"trig-247-side-result","trim":["AB=2"]},
  },
  'math-trig-practice-practice-245-1': {
    1: {"id":"trig-245-first-opposite","after":[["=□","\\frac{BC}k","\\frac{k}{BC}","\\frac{AC}k","斜辺 AB の長さを分母に入れます。"]]},
  },
  'math-trig-practice-practice-245-2': {
    1: {"id":"trig-245-second-length","guide":"角 $\\theta$ に接する直角辺は $AC$、斜辺は $AB$ です。斜辺の長さを代入しましょう。","before":[["\\cos\\theta=□","\\frac{AC}{AB}","\\frac{BC}{AB}","\\frac{AC}{BC}","cos は角に接する直角辺の長さを斜辺の長さで割った値です。"],["=□","\\frac{AC}{k}","\\frac{k}{AC}","\\frac{BC}{k}","斜辺の長さを分母に代入します。"]]},
  },
  'math-trig-practice-practice-245-3': {
    4: {"id":"trig-245-third-rearrange","after":[["=(□)\\cos\\theta","k\\cos\\theta","k\\sin\\theta","k\\tan\\theta","AC を求めた式を括弧の中に入れます。"]]},
    5: {"id":"trig-245-third-square","trim":["AD="]},
  },
  'math-trig-practice-practice-245-4': {
    2: {"id":"trig-245-fourth-substitute","before":[["CD=□","AC\\sin\\theta","AC\\cos\\theta","BC\\sin\\theta","直角三角形 ACD で、斜辺に角 A の sin を掛けます。"]],"guide":"直角三角形 $ACD$ に注目します。$CD$ を $AC$ で表し、（2）の結果を代入しましょう。"},
  },
  'math-trig-practice-practice-245-5': {
    4: {"id":"trig-245-fifth-substitute","before":[["BD=□","BC\\sin\\theta","BC\\cos\\theta","AC\\sin\\theta","直角三角形 BCD で、斜辺 BC と角 BCD を使います。"]],"trim":["BD="]},
    5: {"id":"trig-245-fifth-square","trim":["BD="]},
  },
  'math-trig-practice-practice-259-main': {
    2: {"id":"r07-p259-1-blank-2","after":[["=□","1-(\\frac13)^2","1-\\frac13","1+(\\frac13)^2","sin の値を代入し、分数全体を二乗します。"]]},
    3: {"id":"r07-p259-1-blank-3","guide":"分母をそろえて引きます。"},
    5: {"id":"r07-p259-1-blank-5","before":[["\\cos\\theta=□","-\\sqrt{\\frac89}","\\sqrt{\\frac89}","-\\frac89","鈍角の cos は負です。二乗の値から符号を戻します。"]]},
  },
  'math-trig-practice-practice-270-1': {
    2: {"id":"practice-set-up","after":[["=□","4\\frac{\\sqrt2/2}{\\sqrt3/2}","4\\frac{\\sqrt3/2}{\\sqrt2/2}","4\\frac{1/2}{\\sqrt3/2}","分子と分母の角を確かめて、sin の値を代入します。"]]},
  },
  'math-trig-practice-practice-270-2': {
    1: {"id":"bridge-92","after":[["=□","\\frac1{\\sqrt2}\\cdot \\frac{\\sqrt2}2","\\sqrt2\\cdot \\frac{\\sqrt2}2","\\frac1{\\sqrt2}\\cdot \\frac12","鈍角の sin は補角の sin と等しくなります。"]]},
    3: {"id":"c2-270-2-angle-selection","trim":["\\sin A=","=\\frac{1}","=\\dfrac","=\\tfrac"]},
  },
  'math-trig-practice-practice-270-3': {
    1: {"id":"bridge-93","after":[["=□","\\sqrt2\\cdot \\frac12","\\sqrt2\\cdot \\frac{\\sqrt3}2","\\frac1{\\sqrt2}\\cdot \\frac12","分子と分母を約分し、30° の sin を代入します。"]]},
    3: {"id":"c2-270-3-angle-selection","trim":["\\sin B=","=\\sqrt2","=\\dfrac","=\\tfrac"]},
  },
  'math-trig-practice-practice-271-1': {
    1: {"id":"c3-271-1-angle","before":[["A=□","180^\\circ-(70^\\circ+50^\\circ)","180^\\circ-(70^\\circ-50^\\circ)","70^\\circ+50^\\circ","内角の和から残りの二角を引きます。"]],"formula":"=□"},
    2: {"id":"c3-271-1-radius-equation","after":[["=□","\\frac{10}{2\\cdot \\frac{\\sqrt3}2}","\\frac{10}{2\\cdot \\frac12}","\\frac{10\\sqrt3}2","分母の sin に特殊角の値を入れます。"],["=□","\\frac{10}{\\sqrt3}","\\frac{10}3","\\frac{10\\sqrt3}2","分母の 2 と分数の分母を約分します。"]],"trim":["180"]},
  },
  'math-trig-practice-practice-271-2': {
    1: {"id":"c3-271-2-side-equation","before":[["2R=2\\cdot 8=□","16","4","8","正弦定理で使うのは直径です。"]]},
    2: {"id":"c3-271-2-sine-value","trim":["\\frac{a}"],"guide":"補角の sin を使います。","before":[["\\sin120^\\circ=□","\\sin60^\\circ","-\\sin60^\\circ","\\cos60^\\circ","二つの角を足すと 180° になります。"]],"formula":"=□"},
    3: {"id":"c3-271-2-side-value","before":[["a=□","16\\cdot \\frac{\\sqrt3}2","16\\cdot \\frac12","8\\cdot \\frac{\\sqrt3}2","直径に向かいの角の sin を掛けます。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-271-3': {
    1: {"id":"c3-271-3-sine-formula","after":[["=□","\\frac{5\\sqrt3}{2\\cdot 5}","\\frac{2\\cdot 5}{5\\sqrt3}","\\frac{5\\sqrt3}{5}","分母には半径の二倍を入れます。"]]},
  },
  'math-trig-practice-practice-272-1': {
    2: {"id":"c4-272-1-equation","after":[["=3^2+(2\\sqrt3)^2-2\\cdot 3\\cdot 2\\sqrt3\\cdot □","\\frac{\\sqrt3}2","\\frac12","-\\frac{\\sqrt3}2","30° の cos を代入します。"],["=□","9+12-18","9+6-18","9+12+18","根号を含む辺は係数も二乗します。最後の項の符号にも注意します。"]]},
    3: {"id":"c4-272-1-square","trim":["\\begin"]},
  },
  'math-trig-practice-practice-272-2': {
    6: {"id":"c4-272-2-square","before":[["c^2=□","2+25+10","2+25-10","4+25+10","二辺の平方の和に、直前に求めた項を加えます。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-273-1': {
    4: {"id":"c7-273-1-p05","before":[["□","2=4+a^2-2\\sqrt3a","2=4+a^2+2\\sqrt3a","4=2+a^2-2\\sqrt3a","余弦定理の左辺と右辺に、各辺の平方と積を入れます。"]],"formula":"□"},
    6: {"id":"c7-273-1-p07","before":[["a=□","\\frac{2\\sqrt3\\pm\\sqrt4}2","\\frac{-2\\sqrt3\\pm\\sqrt4}2","\\frac{2\\sqrt3\\pm4}2","解の公式で、一次の係数の符号を反転し、判別式の平方根を使います。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-273-2': {
    5: {"id":"c7-273-2-p06","before":[["□","24=16+c^2-4c","24=16+c^2+4c","16=24+c^2-4c","余弦定理に二辺の平方と積を代入します。"]],"formula":"□"},
    7: {"id":"c7-273-2-p08","before":[["\\sqrt{48}=□","\\sqrt{16\\cdot 3}","\\sqrt{8\\cdot 3}","\\sqrt{16\\cdot 6}","根号の中を平方数と残りの積に分けます。"]],"formula":"=□"},
    8: {"id":"c7-273-2-p09","before":[["c=□","\\frac{4\\pm4\\sqrt3}2","\\frac{-4\\pm4\\sqrt3}2","\\frac{4\\pm48}2","解の公式で、判別式の平方根と一次の係数の符号に注意します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-248-1': {
    6: {"id":"r07-p248-1-blank-6","after":[["=□","\\frac{1+\\sqrt5}2\\div 2","\\frac{1+\\sqrt5}2\\cdot 2","\\frac{1-\\sqrt5}2\\div 2","AF と AD の長さをこの順に代入します。"]]},
    7: {"id":"r07-p248-1-blank-7","guide":"$AF$ と $AD$ の長さを代入して分数を整理します。"},
  },
  'math-trig-practice-practice-250-1': {
    2: {"id":"trig-250-1-ratio","before":[["\\sin67^\\circ=□","\\sin(90^\\circ-23^\\circ)","\\sin(90^\\circ-67^\\circ)","\\cos(90^\\circ-23^\\circ)","67° を直前に求めた角の余角で表します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-250-2': {
    2: {"id":"trig-250-2-ratio","before":[["\\cos89^\\circ=□","\\cos(90^\\circ-1^\\circ)","\\cos(90^\\circ-89^\\circ)","\\sin(90^\\circ-1^\\circ)","89° を直前に求めた角の余角で表します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-252-2': {
    1: {"id":"trig-252-2-first-complement","trim":["55^"],"before":[["55^\\circ=90^\\circ-□","35^\\circ","45^\\circ","25^\\circ","直角から 55° を引きます。"]]},
    3: {"id":"trig-252-2-second-complement","trim":["75^"],"before":[["75^\\circ=90^\\circ-□","15^\\circ","25^\\circ","35^\\circ","直角から 75° を引きます。"]]},
  },
  'math-trig-practice-practice-252-3': {
    1: {"id":"trig-252-3-sine-complement","trim":["20^"],"before":[["20^\\circ=90^\\circ-□","70^\\circ","80^\\circ","60^\\circ","二つの角の和が直角になるようにします。"]]},
    5: {"id":"trig-252-3-expand","trim":["\\text{もとの式}"],"before":[["\\text{与式}=□","(s+c)^2-2sc","(s+c)^2+2sc","(s-c)^2-2sc","最初の平方から後半の積を引きます。"]]},
  },
  'math-trig-practice-practice-253-1': {
    3: {"id":"r07-p253-1-blank-3","after":[["=□","2","1","0","括弧の中は sin と cos の二乗の和です。外の係数を残します。"]]},
  },
  'math-trig-practice-practice-253-2': {
    2: {"id":"r07-p253-2-blank-2","before":[["\\frac1{1+\\tan^2\\theta}=□","\\frac1{\\frac1{\\cos^2\\theta}}","\\frac1{\\cos^2\\theta}","\\frac1{1+\\cos^2\\theta}","分母だけを三角比の相互関係で置き換えます。"]],"formula":"=□"},
    3: {"id":"r07-p253-2-blank-3","after":[["=□","0","1","2","括弧の中の二乗の和を 1 に置き換えて引きます。"]]},
  },
  'math-trig-practice-practice-254-main': {
    3: {"id":"r07-p254-1-blank-3","before":[["\\sin^2\\theta-\\cos^2\\theta=□","\\sin^2\\theta-(1-\\sin^2\\theta)","\\sin^2\\theta-1-\\sin^2\\theta","\\sin^2\\theta+(1-\\sin^2\\theta)","引かれる式全体を括弧に入れます。"]],"formula":"=□"},
    5: {"id":"r07-p254-1-blank-5","before":[["2\\sin^2\\theta-1=□","2(1-\\cos^2\\theta)-1","2-\\cos^2\\theta-1","2(1+\\cos^2\\theta)-1","係数 2 を括弧全体に掛けます。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-260-1': {
    4: {"id":"r07-p260-1-blank-4","before":[["\\lvert\\cos\\theta\\rvert=□","\\sqrt{\\frac{24}{49}}","\\frac{24}{49}","-\\sqrt{\\frac{24}{49}}","絶対値は負になりません。二乗から絶対値に戻します。"]],"guide":"まず cos の絶対値を求めます。"},
    5: {"id":"r07-p260-1-blank-5","before":[["\\lvert\\tan\\theta\\rvert=□","\\frac57\\div \\frac{2\\sqrt6}7","\\frac{2\\sqrt6}7\\div \\frac57","\\frac57\\cdot \\frac{2\\sqrt6}7","sin の絶対値を cos の絶対値で割ります。"]],"guide":"sin と cos の絶対値から tan の絶対値を求めます。"},
  },
  'math-trig-practice-practice-260-2': {
    1: {"id":"r07-p260-2-blank-1","before":[["\\sin^2\\theta=□","1-(\\frac25)^2","1+(\\frac25)^2","1-\\frac25","cos を二乗した値を 1 から引きます。"]],"guide":"sin と cos の二乗の和は 1 です。与えられた cos の値を代入します。"},
    2: {"id":"r07-p260-2-blank-2","before":[["\\sin\\theta=□","\\sqrt{\\frac{21}{25}}","-\\sqrt{\\frac{21}{25}}","\\frac{21}{25}","この範囲の sin は正です。"]]},
    3: {"id":"r07-p260-2-blank-3","before":[["\\tan\\theta=□","\\frac{\\sqrt{21}}5\\div \\frac25","\\frac25\\div \\frac{\\sqrt{21}}5","\\frac{\\sqrt{21}}5\\div(-\\frac25)","tan は sin を cos で割った値です。符号を確認します。"]],"guide":"sin を cos で割ります。"},
  },
  'math-trig-practice-practice-260-3': {
    2: {"id":"r07-p260-3-blank-2","before":[["\\frac1{\\cos^2\\theta}=□","1+(-\\frac12)^2","1-(-\\frac12)^2","1-\\frac12","tan の値を括弧に入れて二乗します。"]],"guide":"式に tan の値を代入します。"},
    5: {"id":"r07-p260-3-blank-5","before":[["\\cos\\theta=□","-\\sqrt{\\frac45}","\\sqrt{\\frac45}","-\\frac45","鈍角では cos は負です。"]]},
    6: {"id":"r07-p260-3-blank-6","after":[["=□","(-\\frac12)(-\\frac2{\\sqrt5})","(-\\frac12)\\frac2{\\sqrt5}","(-\\frac12)\\div(-\\frac2{\\sqrt5})","tan と cos の二つの負の値を掛けます。"]]},
    7: {"id":"r07-p260-3-blank-7","guide":"分子と分母の共通因数を消します。"},
  },
  'math-trig-practice-practice-275-main': {
    5: {"id":"c6-275-p06","before":[["b^2+c^2=□","25+64","16+64","16+25","角 A をはさむ二辺の平方を足します。"]],"formula":"=□"},
    8: {"id":"c6-275-p09","before":[["c^2+a^2=□","64+16","25+16","64+25","角 B をはさむ二辺の平方を足します。"]],"formula":"=□"},
    11: {"id":"c6-275-p12","before":[["a^2+b^2=□","16+25","64+25","16+64","角 C をはさむ二辺の平方を足します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-249-6': {
    2: {"id":"trig-249-6-tangent-square","after":[["=1+□","5","\\sqrt5","25","分子と分母をそれぞれ二乗します。"]]},
    3: {"id":"trig-249-6-reciprocal-value","guide":"整理して値を求めます。"},
    6: {"id":"trig-249-6-cos-value","before":[["\\cos\\theta=□","\\sqrt{\\frac{1}{6}}","-\\sqrt{\\frac{1}{6}}","\\frac{1}{6}","鋭角なので、二乗の値の正の平方根を取ります。"]],"formula":"=□"},
    8: {"id":"trig-249-6-sine-substitution","after":[["=□","\\frac{\\sqrt5}{\\sqrt6}","\\frac{\\sqrt6}{\\sqrt5}","\\frac{5}{6}","根号を残したまま分数の積を計算します。"],["=□","\\frac{\\sqrt5\\cdot \\sqrt6}6","\\frac{\\sqrt5\\cdot \\sqrt6}{\\sqrt6}","\\frac{\\sqrt5\\cdot 6}6","分母と分子に同じ平方根を掛けます。"]]},
    9: {"id":"trig-249-6-sine-value","trim":["\\sin\\theta="]},
  },
  'math-trig-practice-practice-249-1': {
    3: {"id":"trig-249-1-sin-square-substitution","after":[["=1-□","\\frac14","\\frac12","\\frac13","分子と分母をそれぞれ二乗します。"]]},
    4: {"id":"trig-249-1-cos-square","guide":"整理して値を求めます。"},
    6: {"id":"trig-249-1-cos-value","before":[["\\cos\\theta=□","\\sqrt{\\frac{3}{4}}","-\\sqrt{\\frac{3}{4}}","\\frac{3}{4}","鋭角なので、二乗の値の正の平方根を取ります。"]],"formula":"=□"},
    8: {"id":"trig-249-1-tangent-substitution","guide":"直前の式に、分かっている値を順に代入します。","before":[["=□","\\frac12","\\frac{\\sqrt3}2","\\frac32","割られる数は sin の値です。"]],"formula":"=□"},
    9: {"id":"trig-249-1-tangent-value","guide":"分数の計算をします。"},
  },
  'math-trig-practice-practice-249-2': {
    3: {"id":"trig-249-2-cos-square-substitution","after":[["=1-□","\\frac{25}{169}","\\frac{5}{169}","\\frac{25}{13}","分子と分母をそれぞれ二乗します。"]]},
    4: {"id":"trig-249-2-sin-square","guide":"整理して値を求めます。"},
    6: {"id":"trig-249-2-sin-value","before":[["\\sin\\theta=□","\\sqrt{\\frac{144}{169}}","-\\sqrt{\\frac{144}{169}}","\\frac{144}{169}","鋭角なので、二乗の値の正の平方根を取ります。"]],"formula":"=□"},
    8: {"id":"trig-249-2-tangent-substitution","guide":"直前の式に、分かっている値を順に代入します。","formula":"=□","after":[["\\div□","\\frac5{13}","\\frac{12}{13}","\\frac{13}5","割る数は cos の値です。"]]},
    9: {"id":"trig-249-2-tangent-value","guide":"分数の計算をします。"},
  },
  'math-trig-practice-practice-249-3': {
    2: {"id":"trig-249-3-tan-square-substitution","after":[["=1+□","\\frac19","\\frac13","\\frac16","分子と分母をそれぞれ二乗します。"]]},
    3: {"id":"trig-249-3-reciprocal-cos-square","guide":"整理して値を求めます。"},
    6: {"id":"trig-249-3-cos-value","before":[["\\cos\\theta=□","\\sqrt{\\frac{9}{10}}","-\\sqrt{\\frac{9}{10}}","\\frac{9}{10}","鋭角なので、二乗の値の正の平方根を取ります。"]],"formula":"=□"},
    8: {"id":"trig-249-3-sine-substitution","guide":"直前の式に、分かっている値を順に代入します。","before":[["=□","\\frac13","\\frac{\\sqrt3}3","3","積に使う tan の値を確認します。"]],"formula":"=□"},
    9: {"id":"trig-249-3-sine-value","guide":"分数の計算をします。"},
  },
  'math-trig-practice-practice-249-4': {
    2: {"id":"trig-249-4-square-substitution","after":[["=1-□","\\frac15","\\frac1{\\sqrt5}","\\frac1{25}","分子と分母をそれぞれ二乗します。"]]},
    3: {"id":"trig-249-4-cos-square","guide":"整理して値を求めます。"},
    5: {"id":"trig-249-4-cos-value","before":[["\\cos\\theta=□","\\sqrt{\\frac{4}{5}}","-\\sqrt{\\frac{4}{5}}","\\frac{4}{5}","鋭角なので、二乗の値の正の平方根を取ります。"]],"formula":"=□"},
    7: {"id":"trig-249-4-tangent-substitution","guide":"直前の式に、分かっている値を順に代入します。","before":[["=□","\\frac1{\\sqrt5}","\\frac{2}{\\sqrt5}","\\sqrt5","割られる数は sin の値です。"]],"formula":"=□"},
    8: {"id":"trig-249-4-tangent-value","guide":"分数の計算をします。"},
  },
  'math-trig-practice-practice-249-5': {
    2: {"id":"trig-249-5-square-substitution","after":[["=1-□","\\frac4{49}","\\frac2{49}","\\frac47","分子と分母をそれぞれ二乗します。"]]},
    3: {"id":"trig-249-5-sin-square","guide":"整理して値を求めます。"},
    5: {"id":"trig-249-5-sin-radical","before":[["\\sin\\theta=□","\\sqrt{\\frac{45}{49}}","-\\sqrt{\\frac{45}{49}}","\\frac{45}{49}","鋭角なので、二乗の値の正の平方根を取ります。"]],"formula":"=\\frac{□}7"},
    7: {"id":"trig-249-5-tangent-substitution","guide":"直前の式に、分かっている値を順に代入します。","formula":"=□","after":[["\\div□","\\frac27","\\frac{3\\sqrt5}7","\\frac72","割る数は cos の値です。"]]},
    8: {"id":"trig-249-5-tangent-value","guide":"分数の計算をします。"},
  },
  'math-trig-practice-practice-267-main': {
    2: {"id":"r07-p267-1-blank-2","after":[["2\\sin\\theta\\cos\\theta=□","\\frac34","\\frac14","\\frac54","二乗の和を 1 に置き換え、右辺から積の項を移します。"]]},
    3: {"id":"r07-p267-1-blank-3","guide":"積に掛かっている係数で割ります。"},
  },
  'math-trig-practice-practice-277-main': {
    2: {"id":"math-trig-practice-practice-277-main-step-2","guide":"二辺の長さは $3$ と $5$ です。対角線ごとに挟む角を変えて余弦定理を使います。","before":[["AC^2=□","9+25-30\\cos60^\\circ","9+25-30\\cos120^\\circ","9+25-15\\cos60^\\circ","AC の向かいの角は B です。"],["=□","19","49","4","60° の cos は正です。積の項を引きます。"],["BD^2=□","9+25-30\\cos120^\\circ","9+25-30\\cos60^\\circ","9+25-15\\cos120^\\circ","BD の向かいの角は A です。"],["=□","49","19","64","120° の cos は負です。負の数を引くと和になります。"],["BD=□","\\sqrt{49}","\\sqrt{19}","49","BD の平方の正の平方根を取ります。"]]},
  },
  'math-trig-practice-practice-279-main': {
    3: {"id":"c8-279-p04","before":[["\\cos C=□","\\frac{ab}{2ab}","\\frac{2ab}{ab}","\\frac{ab}2","分子 N に直前の値を代入します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-280-1': {
    1: {"id":"math-trig-practice-practice-280-1-step-1","after":[["a=□","\\sqrt{18}","18","\\sqrt{12}","長さなので正の平方根を選びます。"],["=□","3\\sqrt2","2\\sqrt3","9\\sqrt2","18 を平方数と残りの数の積に分けます。"]]},
    2: {"id":"bridge-111","guide":"正弦定理で、角 B の sin を求めます。","before":[["\\sin B=□","\\frac{2\\sqrt3\\sin120^\\circ}{3\\sqrt2}","\\frac{3\\sqrt2\\sin120^\\circ}{2\\sqrt3}","\\frac{2\\sqrt3\\cos120^\\circ}{3\\sqrt2}","辺 b に角 A の sin を掛け、辺 a で割ります。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-280-2': {
    4: {"id":"math-trig-practice-practice-280-2-step-3","guide":"辺の長さになる解を選び、三角形の辺と角をまとめます。","before":[["□","b^2-8b-32=0","b^2-8b+32=0","b^2+8b-32=0","定数と一次の項の符号に気をつけて移項します。"],["b=□","4\\pm4\\sqrt3","-4\\pm4\\sqrt3","4\\pm2\\sqrt3","解の公式で二つの候補を求めます。"]]},
  },
  'math-trig-practice-practice-280-4': {
    3: {"id":"math-trig-practice-practice-280-4-step-2","guide":"正弦定理を使い、角 B と内角の和から角 A を決めます。","before":[["\\sin A=□","\\frac12","\\frac{\\sqrt3}2","\\frac1{\\sqrt2}","既知の辺と角 B を正弦定理に入れます。"]],"prompt":"角 $A$ の候補のうち、内角の和を満たすのは【③】。"},
  },
  'math-trig-practice-practice-281-1': {
    1: {"id":"bridge-115","before":[["\\sin C=□","\\frac{\\sqrt3\\sin60^\\circ}3","\\frac{3\\sin60^\\circ}{\\sqrt3}","\\frac{\\sqrt3\\cos60^\\circ}3","辺 c に角 B の sin を掛け、辺 b で割ります。"]],"formula":"=□"},
    3: {"id":"math-trig-practice-practice-281-1-step-2","before":[["C=□","30^\\circ","60^\\circ","90^\\circ","sin の値に合う鋭角を選びます。"],["A=180^\\circ-B-C=□","90^\\circ","60^\\circ","120^\\circ","既知の B と求めた C を内角の和から引きます。"]],"guide":"残る二角を求め、正弦定理で辺 $a$ を表します。","prompt":"辺 $a$ を求める式は【③】。"},
  },
  'math-trig-practice-practice-284-1': {
    3: {"id":"c8-284-1-p05","after":[["=□","(5k)^2+(8k)^2-(7k)^2","(5k)^2+(7k)^2-(8k)^2","(5+8-7)k^2","各辺の係数も二乗して代入します。"]]},
    6: {"id":"c8-284-1-p08","before":[["\\cos C=□","\\frac{40k^2}{80k^2}","\\frac{80k^2}{40k^2}","\\frac{40k^2}{40k^2}","余弦定理の分子と分母を順に入れます。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-284-2': {
    2: {"id":"math-trig-practice-practice-284-2-step-2","prompt":"余弦定理で求めた角 $A$ は【②】。","guide":"同じ方法で三辺を求め、共通因数を取り除きます。","before":[["a:b:c=□","7:5:3","3:5:7","4:5:6","二辺の和を二つ足し、残りの和を引くと、求める辺の二倍になります。"],["\\cos A=□","\\frac{5^2+3^2-7^2}{2\\cdot 5\\cdot 3}","\\frac{7^2+3^2-5^2}{2\\cdot 7\\cdot 3}","\\frac{5^2+3^2-7^2}{5\\cdot 3}","角 A の向かいにある辺の平方を引きます。"],["=□","-\\frac12","\\frac12","-\\frac13","分子の符号を確認して約分します。"]]},
  },
  'math-trig-practice-practice-285-main': {
    3: {"id":"math-trig-practice-practice-285-main-step-2","after":[["k=□","\\frac1{\\sqrt2}","\\sqrt2","\\frac12","両辺を 6 で割ってから正の平方根を取ります。"]]},
  },
  'math-trig-practice-practice-286-2': {
    1: {"id":"math-trig-practice-practice-286-2-step-1","prompt":"角 $C$ の sin の符号を決める根拠は【①】。","before":[["\\cos C=□","\\frac{13^2+8^2-7^2}{2\\cdot 13\\cdot 8}","\\frac{8^2+7^2-13^2}{2\\cdot 8\\cdot 7}","\\frac{13^2+7^2-8^2}{2\\cdot 13\\cdot 7}","最小角の向かいの辺の比は 7 です。"],["=□","\\frac{23}{26}","\\frac{26}{23}","-\\frac{23}{26}","分子の平方の和から対辺の平方を引き、分母と約分します。"]]},
    2: {"id":"math-trig-practice-practice-286-2-step-2","guide":"角 C の sin を求めてから、cos で割ります。","prompt":"sin と cos の比から、【②】。","before":[["\\sin C=□","\\sqrt{1-(\\frac{23}{26})^2}","1-(\\frac{23}{26})^2","-\\sqrt{1-(\\frac{23}{26})^2}","二乗の和が 1 であることと符号を使います。"],["=□","\\frac{7\\sqrt3}{26}","\\frac{7}{26}","\\frac{\\sqrt3}{26}","分母をそろえ、分子の平方数を根号の外に出します。"]]},
  },
  'math-trig-practice-example-41-main': {
    2: {"id":"math-trig-practice-example-41-main-step-2","guide":"M は BC の中点です。三角形 ABM に余弦定理を使います。","prompt":"中線 $AM$ の長さは【②】。","before":[["BM=□","\\frac{\\sqrt7}2","\\sqrt7","\\frac72","中点 M は辺 BC を二等分します。"],["AM^2=□","9+\\frac74-6","9+\\frac74+6","9+\\frac72-6","三角形 ABM に余弦定理を使い、角 B の cos を代入します。"],["=□","\\frac{19}4","\\frac{13}4","\\frac{23}4","分母を 4 にそろえて足し引きします。"],["AM=□","\\sqrt{\\frac{19}4}","\\frac{19}4","\\sqrt{\\frac{19}2}","辺の長さには正の平方根を使います。"]]},
  },
  'math-trig-practice-practice-288-main': {
    3: {"id":"math-trig-practice-practice-288-main-step-3","guide":"三角形 $PBQ$ の二辺と挟角を余弦定理に入れます。","prompt":"$PQ$ の長さは【③】。","before":[["PQ^2=□","60000+80000-120000","60000+80000+120000","60000+80000-60000","余弦定理に二辺と 30° の cos を入れ、積の項の係数 2 に注意します。"],["=□","20000","80000","260000","二辺の平方の和から積の項を引きます。"],["PQ=□","\\sqrt{20000}","\\sqrt{80000}","20000","距離の平方から距離に戻します。"]]},
  },
  'math-trig-practice-practice-293-3': {
    2: {"id":"math-trig-practice-practice-293-3-step-1","after":[["S=□","\\frac12\\sqrt2(\\sqrt3-1)\\cdot \\frac{\\sqrt2}2","\\frac12\\sqrt2(\\sqrt3-1)\\cdot \\frac12","-\\frac12\\sqrt2(\\sqrt3-1)\\cdot \\frac{\\sqrt2}2","鈍角の sin は補角の sin と同じ正の値です。"]]},
  },
  'math-trig-practice-practice-293-4': {
    2: {"id":"math-trig-practice-practice-293-4-step-1","after":[["S=□","\\frac92\\cdot \\frac{\\sqrt3}2","\\frac92\\cdot \\frac12","9\\cdot \\frac{\\sqrt3}2","二辺の積の半分に 60° の sin を掛けます。"]]},
  },
  'math-trig-practice-practice-295-1': {
    1: {"id":"bridge-148","before":[["h=□","5\\sin60^\\circ","5\\cos60^\\circ","3\\sin60^\\circ","底辺に垂直な方向の長さを求めます。"]],"formula":"=□"},
    2: {"id":"math-trig-practice-practice-295-1-step-2","prompt":"平行四辺形の面積は【②】。","before":[["S=□","3\\cdot \\frac{5\\sqrt3}2","\\frac12\\cdot 3\\cdot \\frac{5\\sqrt3}2","5\\cdot \\frac{5\\sqrt3}2","底辺の長さに高さを掛けます。"]]},
  },
  'math-trig-practice-practice-295-2': {
    2: {"id":"bridge-149","before":[["h=□","6\\sin45^\\circ","4\\sin45^\\circ","6\\tan45^\\circ","高さは斜辺に挟角の sin を掛けて求めます。"]],"formula":"=□"},
    3: {"id":"math-trig-practice-practice-295-2-step-2","before":[["S=□","4\\cdot 3\\sqrt2","6\\cdot 3\\sqrt2","\\frac12\\cdot 4\\cdot 3\\sqrt2","高さに対応する底辺の長さを確認します。"]]},
  },
  'math-trig-practice-practice-297-1': {
    2: {"id":"math-trig-practice-practice-297-1-step-2","before":[["S_{ABD}=□","\\frac12","1","\\frac{\\sqrt2}2","二辺の積の半分に 135° の sin を掛けます。"],["S_{BCD}=□","\\frac32","3","\\frac{3\\sqrt2}2","二辺の積の半分に 45° の sin を掛けます。"]]},
  },
  'math-trig-practice-practice-297-2': {
    1: {"id":"math-trig-practice-practice-297-2-step-1","after":[["AC^2=□","49","19","64","120° の cos は負なので、積の項は正になります。"],["AC=□","\\sqrt{49}","\\sqrt{19}","49","対角線の長さは正です。"],["=□","7","14","24.5","二乗して直前の数になる正の数を選びます。"]]},
    2: {"id":"math-trig-practice-practice-297-2-step-2","after":[["\\sin D=□","\\sqrt{1-\\frac1{25}}","\\sqrt{1-\\frac15}","-\\sqrt{1-\\frac1{25}}","cos を二乗して 1 から引き、正の平方根を取ります。"],["=□","\\frac{2\\sqrt6}5","\\frac{\\sqrt6}5","\\frac{2\\sqrt6}{25}","分母と分子をそれぞれ根号から出します。"]]},
    3: {"id":"math-trig-practice-practice-297-2-step-3","after":[["S=□","\\frac{15\\sqrt3}4+4\\sqrt6","\\frac{15\\sqrt3}4+2\\sqrt6","\\frac{15\\sqrt3}2+4\\sqrt6","二つの三角形の面積を別々に計算して足します。"]]},
  },
  'math-trig-practice-practice-298-main': {
    1: {"id":"math-trig-practice-practice-298-main-step-1","after":[["AC^2=□","4^2+3^2-2\\cdot 4\\cdot 3\\cos60^\\circ","4^2+3^2-2\\cdot 4\\cdot 3\\cos120^\\circ","4^2+3^2","角 B をはさむ二辺に余弦定理を使います。"],["=□","13","37","25","60° の cos を代入して積の項を引きます。"]]},
    2: {"id":"math-trig-practice-practice-298-main-step-2","after":[["□","(x-3)(x+4)=0","(x+3)(x-4)=0","(x-2)(x+6)=0","定数項の積と一次の係数を確認します。"],["AD=□","3","4","-4","二つの解のうち長さになるものを選びます。"]]},
    3: {"id":"math-trig-practice-practice-298-main-step-3","after":[["S=□","\\frac{15\\sqrt3}4","\\frac{15\\sqrt3}2","\\frac{9\\sqrt3}4","括弧内の和を計算して、係数の分母を掛け合わせます。"]]},
  },
  'math-trig-practice-example-45-1': {
    1: {"id":"math-trig-practice-example-45-1-step-1","after":[["\\cos B=□","\\frac14","-\\frac14","\\frac34","cos B の項を同じ側に移して係数で割ります。"],["AC^2=□","20-16\\cdot \\frac14","20+16\\cdot \\frac14","13-12\\cdot \\frac14","三角形 ABC で求めた式に cos B の値を入れます。"],["=□","16","24","4","先に積を計算します。"],["AC=□","\\sqrt{16}","\\sqrt{20}","16","辺の長さなので正の平方根を取ります。"]]},
    2: {"id":"math-trig-practice-example-45-1-step-2","prompt":"対角線 $AC$ の長さは【②】。"},
  },
  'math-trig-practice-practice-299-1': {
    2: {"id":"math-trig-practice-practice-299-1-step-2","guide":"三角形 $ABC$ の余弦定理から $AC^2=25-24\\cos B$ です。二つの式の右辺を等しく置きます。","prompt":"対角線 $AC$ の長さは【②】。","before":[["\\cos B=□","\\frac57","-\\frac57","\\frac75","二つの対角線の式の右辺を等しく置き、cos B の項をまとめます。"],["AC^2=□","25-24\\cdot \\frac57","25+24\\cdot \\frac57","5-4\\cdot \\frac57","三角形 ABC で余弦定理に代入します。"],["=□","\\frac{55}7","\\frac{50}7","\\frac{65}7","整数を分母 7 の分数に直して引きます。"],["AC=□","\\sqrt{\\frac{55}7}","\\frac{55}7","\\sqrt{\\frac7{55}}","対角線の長さは正です。"]]},
  },
  'math-trig-practice-practice-299-2': {
    1: {"id":"math-trig-practice-practice-299-2-step-2","before":[["\\sin B=□","\\sqrt{1-\\frac{25}{49}}","\\sqrt{1-\\frac57}","-\\sqrt{1-\\frac{25}{49}}","前問の cos を二乗して 1 から引き、正の平方根を取ります。"],["=□","\\frac{2\\sqrt6}7","\\frac{\\sqrt6}7","\\frac{2\\sqrt6}{49}","根号内を通分し、分母も平方根に戻します。"]]},
  },
  'math-trig-practice-practice-300-circumscribed': {
    3: {"id":"math-trig-practice-practice-300-circumscribed-step-2","after":[["S=□","2\\sqrt3","\\sqrt3","4\\sqrt3","六つの三角形の面積の和を計算し、分母を有理化します。"]]},
  },
  'math-trig-practice-practice-304-1': {
    7: {"id":"c15-304-p07","after":[["S=□","\\frac{c^2\\sin A\\sin B}{2\\sin(A+B)}","\\frac{c^2\\sin(A+B)}{2\\sin A\\sin B}","\\frac{c\\sin A\\sin B}{2\\sin(A+B)}","分母をそのままに、分子の c の個数を確かめます。"]]},
  },
  'math-trig-practice-practice-307-1': {
    2: {"id":"math-trig-practice-practice-307-1-step-1","after":[["=□","7","13","4","60° の cos を使い、二辺の平方の和から積の項を引きます。"],["AQ^2=□","7","3","13","三角形 ACQ の二辺と挟角は三角形 ABP と同じです。"],["AP=AQ=□","\\sqrt7","7","\\sqrt3","等しい二辺の長さは、その平方の正の平方根です。"]]},
    3: {"id":"math-trig-practice-practice-307-1-step-2","after":[["=□","3","7","1","挟角の cos を掛ける項に係数 2 を忘れないようにします。"],["PQ=□","\\sqrt3","3","\\sqrt7","辺の長さに戻します。"]]},
  },
  'math-trig-practice-practice-307-3': {
    1: {"id":"math-trig-practice-practice-307-3-step-1","after":[["\\sin\\angle PAQ=□","\\frac{5\\sqrt3}{14}","\\frac{\\sqrt3}{14}","\\frac5{14}","二乗の差を計算してから、分子の平方数を取り出します。"]]},
    2: {"id":"math-trig-practice-practice-307-3-step-2","before":[["S=□","\\frac12\\cdot 7\\cdot \\frac{5\\sqrt3}{14}","7\\cdot \\frac{5\\sqrt3}{14}","\\frac12\\cdot \\sqrt7\\cdot \\frac{5\\sqrt3}{14}","AP と AQ の積を先に計算します。"]]},
  },
  'math-trig-practice-practice-308-1': {
    1: {"id":"math-trig-practice-practice-308-1-step-1","after":[["=□","9-1","9+1","6-1","二乗を先に計算します。"]]},
    2: {"id":"bridge-177","after":[["AD=□","\\sqrt8","\\sqrt{10}","8","AD の平方から正の平方根を取ります。"],["=□","2\\sqrt2","4\\sqrt2","4","平方数を根号の外に出します。"]],"formula":"=□"},
    3: {"id":"math-trig-practice-practice-308-1-step-2","after":[["=□","12","28","8","斜辺の平方から直角辺の平方を引きます。"],["CD=□","\\sqrt{12}","\\sqrt{28}","12","正の平方根を取ります。"],["=□","2\\sqrt3","3\\sqrt2","6","根号の中から平方数を取り出します。"]]},
  },
  'math-trig-practice-practice-308-2': {
    1: {"id":"math-trig-practice-practice-308-2-step-2","after":[["=□","-\\frac13","\\frac13","-\\frac23","分子で引く項が二辺の平方の和より大きいことを確認します。"],["\\sin\\angle DBC=□","\\sqrt{1-\\frac19}","\\sqrt{1-\\frac13}","-\\sqrt{1-\\frac19}","三角形の内角の sin は正です。"],["=□","\\frac{2\\sqrt2}3","\\frac{\\sqrt2}3","\\frac{2\\sqrt2}9","分母と分子の正の平方根を取ります。"],["S_{BCD}=□","\\frac12\\cdot 1\\cdot 3\\cdot \\frac{2\\sqrt2}3","3\\cdot \\frac{2\\sqrt2}3","\\frac12\\cdot 1\\cdot 3\\cdot \\frac13","二辺とその挟角の sin を使います。"],["=□","\\sqrt2","2\\sqrt2","\\frac{\\sqrt2}2","積の分子と分母を約分します。"]]},
    2: {"id":"math-trig-practice-practice-308-2-step-3","after":[["V=□","\\frac43","4","\\frac23","底面積と高さの積を 3 で割ります。"]]},
  },
  'math-trig-practice-practice-308-3': {
    2: {"id":"bridge-179","after":[["h=□","\\sqrt4","4","\\sqrt5","長さなので正の平方根を取ります。"],["=□","2","4","1","二乗して 4 になる正の数です。"]]},
    3: {"id":"math-trig-practice-practice-308-3-step-2","prompt":"三角形 $ABC$ の面積は【③】。","before":[["S_{ABC}=□","\\frac12\\cdot 2\\sqrt5\\cdot 2","2\\sqrt5\\cdot 2","\\frac12\\cdot \\sqrt5\\cdot 2","底辺 AC の全体の長さと高さを使います。"]]},
  },
  'math-trig-practice-practice-308-4': {
    1: {"id":"math-trig-practice-practice-308-4-step-1","after":[["h=□","\\frac{3\\cdot \\frac43}{2\\sqrt5}","\\frac{\\frac43}{2\\sqrt5}","\\frac{2\\sqrt5}{3\\cdot \\frac43}","V と底面積をそれぞれ代入します。"],["=□","\\frac2{\\sqrt5}","\\frac4{\\sqrt5}","\\frac2{3\\sqrt5}","分子の積を計算して約分します。"],["=□","\\frac{2\\sqrt5}5","\\frac{\\sqrt5}5","2\\sqrt5","分母と分子に同じ根号を掛けて有理化します。"]]},
  },
  'math-trig-practice-practice-309-main': {
    2: {"id":"math-trig-practice-practice-309-main-step-2","after":[["S=□","2a^2\\sin^2\\theta","2a^2\\cos^2\\theta","a^2\\sin^2\\theta","AH の式を代入し、積全体を二乗します。"],["V=□","\\frac23 a^3\\sin^2\\theta\\cos\\theta","2a^3\\sin^2\\theta\\cos\\theta","\\frac23 a^3\\cos^2\\theta\\sin\\theta","底面積に高さ PH を掛けて 3 で割ります。"]]},
  },
  'math-trig-practice-practice-310-main': {
    3: {"id":"c12-310-p03","trim":["1-"],"before":[["\\sin^2 A=□","1-(\\frac{11}{16})^2","1-\\frac{11}{16}","1+(\\frac{11}{16})^2","cos の値を二乗してから 1 から引きます。"]],"formula":"=□"},
    5: {"id":"c12-310-p05","before":[["\\sin A=□","\\sqrt{\\frac{135}{256}}","-\\sqrt{\\frac{135}{256}}","\\frac{135}{256}","直前に決めた符号に合わせて平方根を選びます。"]],"formula":"=□"},
    6: {"id":"c12-310-p06","after":[["=□","\\frac12\\cdot 2\\cdot 4\\cdot \\frac{3\\sqrt{15}}{16}","2\\cdot 4\\cdot \\frac{3\\sqrt{15}}{16}","\\frac12\\cdot 2\\cdot 4\\cdot \\frac{11}{16}","二辺と挟角の sin を代入します。"]]},
    7: {"id":"c12-310-p07","trim":["\\frac","\\dfrac"]},
    13: {"id":"c12-310-p14","trim":["\\frac","\\dfrac"],"before":[["AH=□","\\frac32\\div \\frac{3\\sqrt{15}}{16}","3\\div \\frac{3\\sqrt{15}}{16}","\\frac32\\cdot \\frac{3\\sqrt{15}}{16}","直径を半分にし、sin で割ります。"]],"formula":"=□"},
    16: {"id":"c12-310-p17","before":[["PH^2=□","5-\\frac{64}{15}","5+\\frac{64}{15}","25-\\frac{64}{15}","斜辺 PA の平方から AH の平方を引きます。"]],"formula":"=□"},
    18: {"id":"c12-310-p19","after":[["=□","\\frac13\\cdot \\frac{3\\sqrt{15}}4\\cdot \\sqrt{\\frac{11}{15}}","\\frac12\\cdot \\frac{3\\sqrt{15}}4\\cdot \\sqrt{\\frac{11}{15}}","\\frac13\\cdot \\frac{3\\sqrt{15}}4\\cdot \\frac{11}{15}","底面積と、平方から戻した高さを代入します。"]]},
    19: {"id":"c12-310-p20","trim":["\\frac","\\dfrac"]},
  },
  'math-trig-practice-practice-311-1': {
    1: {"id":"math-trig-practice-practice-311-1-step-2","after":[["AG=□","\\sqrt6","\\sqrt{12}","6","斜辺の平方から BG の平方を引き、根号を残します。"],["S_{BCD}=□","\\frac{9\\sqrt3}4","\\frac{3\\sqrt3}4","\\frac92","正三角形の面積は一辺の平方に √3/4 を掛けた値です。"],["V_{ABCD}=□","\\frac{9\\sqrt2}4","\\frac{9\\sqrt6}4","\\frac{27\\sqrt2}4","底面積と高さを掛けて 3 で割ります。"],["V_{OBCD}=□","\\frac{9\\sqrt2}{16}","\\frac{9\\sqrt2}8","\\frac{3\\sqrt2}4","合同な四つの三角錐に分かれます。"]]},
  },
  'math-trig-practice-practice-311-2': {
    1: {"id":"math-trig-practice-practice-311-2-step-1","after":[["r=□","\\frac{\\sqrt6}4","\\frac{\\sqrt6}2","\\frac{\\sqrt2}4","分数の割り算を逆数の積に直し、分母を有理化します。"]]},
    2: {"id":"math-trig-practice-practice-311-2-step-2","after":[["S=□","\\frac{3\\pi}2","3\\pi","\\frac{3\\pi}8","半径を二乗し、球の表面積の係数を掛けます。"],["V=□","\\frac{\\sqrt6\\pi}8","\\frac{\\sqrt6\\pi}4","\\frac{3\\sqrt6\\pi}8","半径を三乗して球の体積の公式に入れます。"]]},
  },
  'math-trig-practice-practice-312-1': {
    2: {"id":"math-trig-practice-practice-312-1-step-1","after":[["\\Delta=□","6\\sqrt6","3\\sqrt6","6\\sqrt3","平方数を根号の外に出します。"],["r=□","\\frac{6\\sqrt6}9","\\frac9{6\\sqrt6}","\\frac{6\\sqrt6}{18}","底面積を半周長で割ります。"],["=□","\\frac{2\\sqrt6}3","\\frac{\\sqrt6}3","2\\sqrt6","分子と分母を同じ数で割ります。"]]},
    3: {"id":"math-trig-practice-practice-312-1-step-2","after":[["S=□","\\frac{32\\pi}3","\\frac{16\\pi}3","\\frac{8\\pi}3","球の表面積は大円の面積の 4 倍です。"],["V=□","\\frac{64\\sqrt6\\pi}{27}","\\frac{64\\sqrt6\\pi}9","\\frac{32\\sqrt6\\pi}{27}","表面積に半径を掛け、3 で割ります。"]]},
  },
  'math-trig-practice-practice-312-2': {
    2: {"id":"math-trig-practice-practice-312-2-step-2","after":[["S=□","36\\sqrt6","18\\sqrt6","24\\sqrt6","二つの底面と側面を合わせます。"],["V=□","48","16","96","柱の体積は底面積と高さの積です。"]]},
  },
  'math-trig-practice-practice-313-main': {
    5: {"id":"c15-313-p05","before":[["AH=□","50\\div \\frac1{\\sqrt3}","50\\cdot \\frac1{\\sqrt3}","\\frac1{\\sqrt3}\\div50","高さを仰角の tan で割ります。"]],"formula":"=□"},
    9: {"id":"c15-313-p09","before":[["AB^2=□","10000-7500","10000+7500","7500-10000","余弦定理の二辺の平方の和から積の項を引きます。"]],"formula":"=□"},
    10: {"id":"c15-313-p10","before":[["AB=□","\\sqrt{2500}","\\sqrt{10000}","2500","平方の値から正の長さに戻します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-314-main': {
    3: {"id":"math-trig-practice-practice-314-main-step-3","after":[["2h^2=□","20000","60000","40000","両辺に分母を掛け、同類項をまとめます。"],["h^2=□","10000","20000","40000","両辺を平方の係数で割ります。"],["h=□","\\sqrt{10000}","10000","\\sqrt{20000}","高さは正です。"],["=□\\,\\mathrm m","100","1000","10","二乗して直前の値になる数を選びます。"]]},
  },
  'math-trig-practice-practice-315-main': {
    1: {"id":"math-trig-practice-practice-315-main-step-1","after":[["OB=□","6","\\sqrt{24}","36","直角辺の平方の和を求めてから平方根を取ります。"],["OP=□","3","6","12","中点までの長さは母線の半分です。"]]},
    2: {"id":"math-trig-practice-practice-315-main-step-2","after":[["\\angle AOP=□","120^\\circ","240^\\circ","60^\\circ","底面の円周の半分に対応する中心角を求めます。"]]},
    3: {"id":"math-trig-practice-practice-315-main-step-3","after":[["=□","36+9+18","36+9-18","36+9+36","120° の cos は負で、係数 2 と分母の 2 が消えます。"],["=□","63","27","81","三つの項を足します。"],["AP=□","\\sqrt{63}","\\sqrt{27}","63","長さに戻すために正の平方根を取ります。"],["=□","3\\sqrt7","7\\sqrt3","9\\sqrt7","63 を平方数と残りの数の積に分けます。"]]},
  },
  'math-trig-practice-example-48-main': {
    3: {"id":"math-trig-practice-example-48-main-step-2","after":[["(AA')^2=□","27","9","18","120° の cos の符号に注意します。"],["AA'=□","\\sqrt{27}","27","\\sqrt{18}","長さなので正の平方根を選びます。"],["=□","3\\sqrt3","9\\sqrt3","3\\sqrt2","平方数を根号の外に出します。"]]},
  },
  'math-geo-practice-practice-151-1': {
    1: {"id":"math-geo-practice-practice-151-1-step-1","after":[["6x=□","20","30","24","比例式の外側の積と内側の積を等しくします。"],["x=□","\\frac{10}3","\\frac{20}3","\\frac32","両辺を 6 で割って約分します。"]]},
    3: {"id":"math-geo-practice-practice-151-1-step-3","guide":"$AD:AB=DE:BC$ に三辺の長さを代入します。","before":[["□","6:10=y:7","6:4=y:7","10:6=y:7","AD と AB はそれぞれ DE と BC に対応します。"],["10y=□","42","70","24","比例式で向かい合う項を掛けます。"]]},
  },
  'math-geo-practice-practice-151-2': {
    2: {"id":"math-geo-practice-practice-151-2-step-2","guide":"右辺の差を計算してから比例式を解きます。","before":[["2:(2+x)=□","1:3","3:1","3:5","右辺の両方から同じ長さを引きます。"],["2+x=□","6","3","\\frac23","内項の積と外項の積を等しくします。"]]},
  },
  'math-geo-practice-practice-152-main': {
    3: {"id":"properties-practice-ec-length","guide":"$AE=3$、$BA=9$、$BC=6$ を直前の比に代入し、$EC$ を求めます。","before":[["3:EC=□","9:6","6:9","9:3","AE に対応するのは BA です。"],["9\\cdot  EC=□","3\\cdot 6","3\\cdot 9","6\\cdot 9","比例式の内項の積と外項の積は等しくなります。"]],"after":[["AC=AE+EC=□","3+2","3-2","9+2","点 E は線分 AC 上にあります。"],["=□","5","1","11","二つの線分の長さを足します。"]]},
    6: {"id":"properties-practice-cd-length","guide":"$DC=x$ とし、外角の二等分線で得た比に、$BD$ と $AC$ の値を入れます。","before":[["(6+x):x=□","9:5","5:9","9:3","BD に対応するのは AB、DC に対応するのは AC です。"],["5(6+x)=□","9x","5x","9(6+x)","比例式の外側の積と内側の積を等しくします。"],["4x=□","30","6","54","括弧を外し、x の項を右辺に集めます。"]],"after":[["BD=□","6+\\frac{15}2","\\frac{15}2-6","6+\\frac{27}2","点 C は B と D の間にあります。"],["=□","\\frac{27}2","\\frac{21}2","\\frac32","6 を分母 2 の分数に直して足します。"]]},
    8: {"id":"properties-practice-af-fd-ratio","guide":"三角形 $ABD$ で $BF$ は角 B の二等分線です。前に求めた $BD$ を使います。","before":[["AF:FD=□","BA:BD","BD:BA","BA:BC","分けられる辺の端点に対応する二辺を選びます。"],["=□","9:\\frac{27}2","9:\\frac{15}2","\\frac{27}2:9","二辺の長さを同じ順に入れます。"],["=□","18:27","9:27","18:15","両方に 2 を掛けて分母を消します。"]],"formula":"=□"},
    10: {"id":"properties-practice-bf-fe-ratio","after":[["=□","9:3","3:9","9:5","AB と AE の長さを順に代入します。"],["=□","3:1","1:3","2:1","両項を最大公約数で割ります。"]]},
  },
  'math-geo-practice-practice-153-1': {
    5: {"id":"properties-practice-153-half-angle-sum","after":[["=□","\\frac12\\cdot 180^\\circ","\\frac12\\cdot 90^\\circ","180^\\circ","点 A、O、C は一直線上にあります。"],["=□","90^\\circ","45^\\circ","180^\\circ","平角の半分です。"]]},
  },
  'math-geo-practice-practice-154-1': {
    1: {"id":"properties-practice-154-1-alpha-sum","after":[["\\alpha =□","25^\\circ+35^\\circ","35^\\circ-25^\\circ","180^\\circ-25^\\circ-35^\\circ","点 O に向かう半直線で分けられた二角を足します。"],["=□","60^\\circ","10^\\circ","120^\\circ","二つの角の大きさを足します。"]]},
    2: {"id":"properties-practice-154-1-beta-equation","trim":["\\alpha=25"],"after":[["2\\beta =□","60^\\circ","120^\\circ","30^\\circ","内角の和から既知の三つの角を引きます。"],["\\beta =□","30^\\circ","60^\\circ","15^\\circ","同じ角が二つあるので 2 で割ります。"]]},
    3: {"id":"properties-practice-154-2-alpha-equation","after":[["2\\alpha =□","60^\\circ","120^\\circ","30^\\circ","20° と 40° はそれぞれ二つずつあります。"],["\\alpha =□","30^\\circ","60^\\circ","15^\\circ","残った角の和を二等分します。"]]},
    4: {"id":"properties-practice-154-2-beta-equation","trim":["2\\alpha="],"after":[["\\beta =□","100^\\circ","140^\\circ","80^\\circ","底角二つの和を 180° から引きます。"]]},
  },
  'math-geo-practice-practice-155-1': {
    1: {"id":"properties-practice-155-1-alpha-equation","after":[["=□","125^\\circ","55^\\circ","135^\\circ","三角形 IBC の内角の和から二つの角を引きます。"]]},
    2: {"id":"properties-practice-155-1-beta-equation","trim":["\\alpha=125"],"after":[["\\beta =□","70^\\circ","125^\\circ","110^\\circ","角 B と角 C は与えられた角のそれぞれ二倍です。"]]},
    3: {"id":"properties-practice-155-2-exterior-angle","after":[["=□","80^\\circ+20^\\circ","80^\\circ+40^\\circ","80^\\circ-20^\\circ","三角形 ABD で外角に隣り合わない二角を足します。"],["=□","100^\\circ","120^\\circ","60^\\circ","二つの内角の大きさを足します。"]]},
    4: {"id":"properties-practice-155-2-beta-equation","trim":["\\alpha=80"],"after":[["2\\beta =□","60^\\circ","120^\\circ","30^\\circ","内角の和から 80° と 40° を引きます。"],["\\beta =□","30^\\circ","60^\\circ","15^\\circ","角 C は二等分されています。"]]},
  },
  'math-geo-practice-practice-162-1': {
    1: {"id":"properties-practice-162-1-alpha","after":[["\\alpha =□","30^\\circ","60^\\circ","120^\\circ","直角三角形の二つの鋭角の和は 90° です。"]]},
    2: {"id":"properties-practice-162-1-beta","after":[["=□","90^\\circ+30^\\circ","90^\\circ-30^\\circ","180^\\circ-30^\\circ","外角を離れた二つの内角の和で表します。"],["=□","120^\\circ","60^\\circ","150^\\circ","二角を足します。"]]},
    3: {"id":"properties-practice-162-2-alpha","after":[["\\alpha =□","50^\\circ","40^\\circ","130^\\circ","直角三角形の残りの鋭角を求めます。"]]},
    4: {"id":"properties-practice-162-2-beta","after":[["=□","180^\\circ-50^\\circ-90^\\circ","90^\\circ+50^\\circ","180^\\circ-50^\\circ","三角形 BHE の内角の和を使います。"],["=□","40^\\circ","50^\\circ","140^\\circ","直角以外の二角の和は 90° です。"]]},
  },
  'math-geo-practice-practice-156-1': {
    1: {"id":"properties-practice-156-bd-dc-ratio","after":[["=□","4:6","6:4","4:8","角 A をはさむ二辺の長さを入れます。"],["=□","2:3","3:2","1:2","両項を同じ数で割ります。"]]},
    2: {"id":"properties-practice-156-bd-length","guide":"$BC=8$ を直前の比に分けます。","after":[["BD=□","\\frac{16}5","\\frac{24}5","\\frac{16}3","BD が全体の何割にあたるかを確かめます。"]]},
    4: {"id":"properties-practice-156-ai-id-ratio","after":[["=□","4:\\frac{16}5","4:8","\\frac{16}5:4","三角形 ABD の二辺を使います。"],["=□","5:4","4:5","1:2","両項を 5 倍してから簡単にします。"]]},
  },
  'math-geo-practice-practice-157-main': {
    1: {"id":"properties-practice-157-corresponding-ratio","after":[["=□","2:(2+1)","2:1","1:(2+1)","AD には AG と GD の両方が含まれます。"],["=□","2:3","1:3","2:1","全体の長さに対する比です。"]]},
  },
  'math-geo-practice-practice-158-1': {
    3: {"id":"properties-practice-158-ag3-length","after":[["AG_3=□","\\frac23\\cdot \\frac12 AC","\\frac13\\cdot \\frac12 AC","\\frac23 AC","点 O は対角線 AC の中点です。"],["=□","\\frac13 AC","\\frac16 AC","\\frac23 AC","係数の積を約分します。"]]},
  },
  'math-geo-practice-practice-161-main': {
    1: {"id":"properties-practice-161-ai-ih","guide":"$H$ を $BC$ の中点とします。二等辺三角形なので $AH$ は高さであり、頂角の二等分線でもあります。重心 $G$ と内心 $I$ はともに $AH$ 上です。$BI$ は角 $ABH$ を二等分します。","before":[["BH=□","1","2","3","底辺 BC の半分です。"],["AH^2=□","3^2-1^2","3^2+1^2","3-1","斜辺 AB の平方から BH の平方を引きます。"],["=□","8","10","4","二辺をそれぞれ二乗して引きます。"],["AH=□","\\sqrt8","8","\\sqrt{10}","正の平方根を取ります。"],["=□","2\\sqrt2","4\\sqrt2","4","8 に含まれる平方数を根号から出します。"]],"after":[["=□","3:1","1:3","3:2","三角形 ABH の辺 BA と BH の長さを使います。"]]},
    2: {"id":"properties-practice-161-gi-difference","guide":"$AG$ は中線の $2/3$ です。$AI$ が $AH$ のどれだけに当たるか求め、$AI$ から $AG$ を引きます。","before":[["AI=□","\\frac34 AH","\\frac13 AH","\\frac14 AH","AI と IH の比の合計が AH に対応します。"]],"after":[["=□","\\frac1{12}AH","\\frac1{6}AH","\\frac5{12}AH","分母を 12 にそろえて係数を引きます。"],["=□","\\frac{\\sqrt2}6","\\frac{\\sqrt2}{12}","\\frac{\\sqrt2}3","AH の値を代入して約分します。"]]},
  },
  'math-geo-practice-practice-164-1': {
    1: {"id":"properties-practice-164-right-angle","after":[["=□","90^\\circ","45^\\circ","180^\\circ","一直線になる二角の和の半分です。"]]},
  },
  'math-geo-practice-practice-166-1': {
    1: {"id":"properties-practice-166-1-base-ratio","after":[["=□","\\frac3{3+4}","\\frac4{3+4}","\\frac34","分母は BC 全体です。"],["=□","\\frac37","\\frac47","\\frac34","底辺全体の長さを先に求めます。"]]},
    2: {"id":"properties-practice-166-1-link-areas","guide":"三角形 $ABP$ と $ABD$ では、底辺を $AP$ と $AD$ にとると頂点 $B$ からの高さが共通です。","before":[["\\frac{[ABP]}{[ABD]}=□","\\frac2{2+3}","\\frac3{2+3}","\\frac23","AP と AD の長さを比べます。"],["=□","\\frac25","\\frac35","\\frac23","分母の長さを足します。"]],"after":[["=□","\\frac6{35}","\\frac5{12}","\\frac{15}{14}","二つの面積比を掛けます。"]]},
    3: {"id":"properties-practice-166-2-ap-base","after":[["=□","1","2","\\frac12","点 E は BC を二等分します。"]]},
    4: {"id":"properties-practice-166-2-cp-base","after":[["=□","2","1","\\frac12","BD と AD の順に比べます。"],["\\frac{[ABC]}{[PAC]}=□","1+2+1","1+2","1+1","三角形 PAC 自身の分も足します。"],["=□","4","3","2","三つの面積比を足します。"]]},
  },
  'math-geo-practice-practice-167-1': {
    1: {"id":"properties-practice-167-1-ceva","after":[["u=□","\\frac38","\\frac83","\\frac34","u に掛かっている二つの分数の積の逆数を取ります。"],["BP:PC=□","3:8","8:3","3:4","分子が BP に対応します。"]]},
    2: {"id":"properties-practice-167-2-ceva","guide":"直線 $AP$、$BQ$、$CR$ は三角形の外の点 $O$ で交わります。$Q$ は $C$ 側、$R$ は $B$ 側の延長上にあります。","before":[["QA=QC+CA=□","5","3","4","延長部分と元の辺の長さを足します。"],["AR=AB+BR=□","7","3","5","B が A と R の間にあります。"]],"after":[["u=□","\\frac{10}7","\\frac7{10}","\\frac5{14}","u の係数の逆数を取ります。"],["BP:PC=□","10:7","7:10","5:7","分数の分子と分母の順に並べます。"]]},
  },
  'math-geo-practice-practice-168-1': {
    1: {"id":"properties-practice-168-1-menelaus","after":[["\\frac{x}y=□","\\frac94","\\frac49","\\frac59","式で使った分数は y を x で割った値です。逆数を取ります。"],["x:y=□","9:4","4:9","5:4","分子が x に対応します。"]]},
    3: {"id":"properties-practice-168-2-menelaus","after":[["\\frac{x}y=□","2","\\frac12","3","積が 1 になるように係数の逆数を取ります。"],["x:y=□","2:1","1:2","3:1","y を 1 として比を表します。"]]},
  },
  'math-geo-practice-practice-169-1': {
    2: {"id":"properties-p169-corner","before":[["\\frac{[AFE]}{[ABC]}=□","\\frac13\\cdot \\frac14","\\frac23\\cdot \\frac14","\\frac13+\\frac14","頂点 A を共有する二辺の比を掛けます。"]]},
    3: {"id":"properties-p169-central","guide":"（イ）頂点 $B$ と頂点 $C$ でも（1）を使います。三つの角の三角形を全体から取り除きましょう。","before":[["\\frac{[BDF]}{[ABC]}=\\frac25\\cdot \\frac23=□","\\frac4{15}","\\frac2{15}","\\frac4{8}","頂点 B を共有する二辺の比の積です。"],["\\frac{[CED]}{[ABC]}=\\frac34\\cdot \\frac35=□","\\frac9{20}","\\frac6{20}","\\frac9{10}","頂点 C を共有する二辺の比の積です。"],["\\frac{[DEF]}{[ABC]}=□","1-\\frac1{12}-\\frac4{15}-\\frac9{20}","1-\\frac4{15}-\\frac9{20}","\\frac1{12}+\\frac4{15}+\\frac9{20}","全体を 1 として外側の三つの三角形を引きます。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-170-1': {
    3: {"id":"properties-p170-height","guide":"直線 $RC$ と三角形 $ABP$ について、三辺の比の積を 1 とおきます。","before":[["BC:CP=□","9:4","5:4","4:9","BC は BP と PC の和です。"],["\\frac94\\cdot  \\frac{PO}{OA}\\cdot □=1","\\frac23","\\frac32","\\frac25","頂点 A から B に向かって AR と RB を比べます。"],["PO:OA=□","2:3","3:2","2:5","両側の分数の積の逆数を取ります。"]]},
  },
  'math-geo-practice-practice-171-1': {
    2: {"id":"properties-p171-new-triangle","after":[["\\frac{DP}{PE}\\cdot □=1","\\frac14\\cdot 3","\\frac13\\cdot 3","\\frac14\\cdot \\frac13","EC と CA、AB と BD をこの順に比べます。"],["DP:PE=□","4:3","3:4","1:1","DP と PE の比に掛かる係数の逆数を取ります。"]]},
  },
  'math-geo-practice-practice-181-main': {
    2: {"id":"properties-p181-minimum","guide":"このとき $\\triangle ACP\\sim\\triangle B'DP$ です。縦の距離は $AC+DB'$、横の距離は $CD$ です。","before":[["CP:PD=□","3:2","2:3","3:5","相似な三角形の対応する辺を同じ順に並べます。"],["(AB')^2=□","12^2+(3+2)^2","12^2+(3-2)^2","12^2+3^2+2^2","反射した二点の縦の距離は高さの和です。"],["=□","169","145","157","縦と横の平方を足します。"],["AB'=□","\\sqrt{169}","169","\\sqrt{145}","距離なので正の平方根を取ります。"]]},
  },
  'math-geo-practice-practice-175-1': {
    3: {"id":"properties-p175-right","trim":["AC=\\sqrt"],"before":[["AC^2=□","4^2-2^2","4^2+2^2","4-2","直角三角形で、斜辺の平方からもう一方の直角辺の平方を引きます。"],["=□","12","20","2","二つの平方を引きます。"],["AC=□","\\sqrt{12}","12","\\sqrt{20}","長さなので正の平方根を取ります。"],["=□","2\\sqrt3","3\\sqrt2","6","根号の中の平方数を取り出します。"]]},
  },
  'math-geo-practice-practice-176-1': {
    1: {"id":"properties-p176-known","trim":["\\angle C=180"],"before":[["\\angle C=180^\\circ-50^\\circ-60^\\circ=□","70^\\circ","80^\\circ","110^\\circ","三角形の内角の和から既知の角を引きます。"]]},
  },
  'math-geo-practice-practice-182-2': {
    1: {"id":"math-geo-practice-practice-182-2-step-1","after":[["\\alpha =□","35^\\circ","55^\\circ","125^\\circ","直角から 55° を引きます。"]]},
    3: {"id":"bridge-251","before":[["\\beta =□","180^\\circ-90^\\circ-55^\\circ","90^\\circ+55^\\circ","180^\\circ-55^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-183-1': {
    1: {"id":"math-geo-practice-practice-183-1-step-1","after":[["=□","100^\\circ","25^\\circ","130^\\circ","中心角は同じ弧に対する円周角の二倍です。"]]},
    3: {"id":"bridge-252","guide":"二つの中心角の和から、既知の中心角を引きます。","before":[["2\\theta=□","50^\\circ","250^\\circ","25^\\circ","和から既知の角を引きます。まだ二等分しません。"],["\\theta=□","\\frac{50^\\circ}2","2\\cdot 50^\\circ","\\frac{100^\\circ}2","角の係数 2 で両辺を割ります。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-183-2': {
    2: {"id":"math-geo-practice-practice-183-2-step-2","guide":"三角形 $BCD$ と三角形 $AOD$ の外角をそれぞれ考えます。","before":[["\\angle ADB=50^\\circ+30^\\circ=□","80^\\circ","20^\\circ","100^\\circ","外角は、それと隣り合わない二つの内角の和です。"]]},
    3: {"id":"bridge-253","before":[["\\theta=□","80^\\circ-60^\\circ","80^\\circ+60^\\circ","180^\\circ-80^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-183-3': {
    1: {"id":"math-geo-practice-practice-183-3-step-1","after":[["\\angle BAC=□","25^\\circ","35^\\circ","115^\\circ","直角三角形の二つの鋭角の和は 90° です。"]]},
    2: {"id":"math-geo-practice-practice-183-3-step-2","after":[["\\theta=□","25^\\circ","65^\\circ","50^\\circ","同じ弧に対する円周角を使います。"]]},
  },
  'math-geo-practice-practice-185-1': {
    1: {"id":"math-geo-practice-practice-185-1-step-1","after":[["\\alpha =□","100^\\circ","80^\\circ","10^\\circ","向かい合う二角の和から既知の角を引きます。"]]},
  },
  'math-geo-practice-practice-185-2': {
    1: {"id":"math-geo-practice-practice-185-2-step-1","after":[["\\alpha =□","80^\\circ","100^\\circ","90^\\circ","三角形の内角の和を使います。"]]},
    3: {"id":"bridge-258","before":[["\\beta =□","180^\\circ-80^\\circ","90^\\circ-80^\\circ","80^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-185-3': {
    1: {"id":"math-geo-practice-practice-185-3-step-1","after":[["\\alpha =□","60^\\circ","120^\\circ","40^\\circ","三角形の内角の和から既知の二角を引きます。"]]},
    3: {"id":"bridge-259","before":[["\\beta =□","90^\\circ-60^\\circ","180^\\circ-60^\\circ","60^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-186-1': {
    1: {"id":"math-geo-practice-practice-186-1-step-1","after":[["=□","75^\\circ","85^\\circ","105^\\circ","向かい合う内角の和は 180° です。"]]},
    3: {"id":"bridge-260","before":[["\\theta=□","120^\\circ-75^\\circ","120^\\circ+75^\\circ","180^\\circ-120^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-186-3': {
    2: {"id":"math-geo-practice-practice-186-3-step-2","guide":"三角形 $QAD$ の外角を求め、三角形 $PCD$ の内角の和を使います。","before":[["\\angle CDP=52^\\circ+40^\\circ=□","92^\\circ","12^\\circ","88^\\circ","外角は離れた二つの内角の和です。"]]},
    3: {"id":"bridge-262","before":[["\\theta=□","180^\\circ-52^\\circ-92^\\circ","180^\\circ-52^\\circ","92^\\circ-52^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-190-1': {
    1: {"id":"math-geo-practice-practice-190-1-step-1","after":[["=□","60^\\circ","120^\\circ","30^\\circ","内接四角形の向かい合う角の和を使います。"]]},
    3: {"id":"bridge-263","before":[["\\theta=□","60^\\circ+70^\\circ","70^\\circ-60^\\circ","180^\\circ-60^\\circ-70^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-190-2': {
    2: {"id":"math-geo-practice-practice-190-2-step-2","guide":"内接四角形 $BCDE$ で角 $CDE$ を求め、そこから角 $BDC$ を引きます。次に四角形 $ABDE$ を見ます。","before":[["\\angle CDE=180^\\circ-(30^\\circ+40^\\circ)=□","110^\\circ","70^\\circ","150^\\circ","向かい合う内角の和から既知の角を引きます。"],["\\angle BDE=□","110^\\circ-40^\\circ","110^\\circ+40^\\circ","110^\\circ-30^\\circ","角 CDE のうち BDC を除いた部分です。"],["=□","70^\\circ","80^\\circ","150^\\circ","二角の差を求めます。"]]},
    3: {"id":"bridge-264","before":[["\\theta=□","180^\\circ-70^\\circ","90^\\circ-70^\\circ","70^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-194-1': {
    1: {"id":"math-geo-practice-practice-194-1-step-1","after":[["\\angle AOB=□","140^\\circ","220^\\circ","40^\\circ","四角形の内角の和から二つの直角と残りの角を引きます。"]]},
    3: {"id":"bridge-265","before":[["\\theta=□","\\frac{140^\\circ}2","2\\cdot 140^\\circ","180^\\circ-140^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-194-2': {
    1: {"id":"math-geo-practice-practice-194-2-step-1","after":[["\\angle AOB=□","150^\\circ","210^\\circ","75^\\circ","円一周から、円周角の二倍に当たる部分を引きます。"]]},
    3: {"id":"bridge-266","before":[["\\theta=□","360^\\circ-150^\\circ-90^\\circ-90^\\circ","360^\\circ-150^\\circ-90^\\circ","150^\\circ-90^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-197-3': {
    1: {"id":"math-geo-practice-practice-197-3-step-1","after":[["\\angle ADC=□","40^\\circ+40^\\circ","180^\\circ-40^\\circ","\\frac{40^\\circ}2","同じ大きさの二つの角を足します。"],["=□","80^\\circ","40^\\circ","140^\\circ","二つの角を合わせます。"]]},
    3: {"id":"bridge-269","before":[["\\theta=□","180^\\circ-80^\\circ","90^\\circ-80^\\circ","80^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-195-1': {
    2: {"id":"math-geo-practice-practice-195-1-step-2","guide":"同じ点から引いた接線の長さは等しいので、$CQ=3$、$BR=4$ です。$AB$ から $BR$ を引いて $AQ$ を求めます。","before":[["AQ=AR=10-4=□","6","14","7","AB から BR の部分を除きます。"],["AC=□","6+3","6+4","10+3","AQ と CQ を足します。"]]},
  },
  'math-geo-practice-practice-195-2': {
    3: {"id":"math-geo-practice-practice-195-2-step-2","guide":"文字を含む項を一方に、定数を他方に移します。","before":[["2x=□","7","15","3","右辺の定数から左辺の定数を引きます。"]]},
  },
  'math-geo-practice-practice-198-3': {
    2: {"id":"math-geo-practice-practice-198-3-step-2","guide":"直角をはさむ二辺を底辺と高さにし、前問の面積の式と比べます。","before":[["S=\\frac{3\\cdot 4}2=□","6","12","7","直角をはさむ二辺の積の半分です。"]],"after":[["6r=□","6","12","3","三辺の和を 2 で割ると r の係数になります。右辺には三角形の面積を置きます。"],["r=□","1","2","\\frac12","両辺を r の係数で割ります。"]]},
  },
  'math-geo-practice-practice-200-3': {
    1: {"id":"math-geo-practice-practice-200-3-step-1","trim":["OA=OB"],"before":[["OP=6-2=□","4","8","2","半径から PB を引きます。"],["PA=□","6+4","6-4","6+2","P から中心までの距離と半径を足します。"],["=□","10","2","8","二つの長さの和です。"]]},
  },
  'math-geo-practice-practice-201-2': {
    2: {"id":"bridge-287","guide":"直前の積を展開し、両辺から定数を引きます。","before":[["7(7+9)=□","112","63","98","括弧の中の和を先に求めます。"],["8(8+x)=□","64+8x","64+x","16+8x","括弧の中の両方に 8 を掛けます。"],["8x=□","112-64","112+64","64-112","定数項を移項します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-201-3': {
    3: {"id":"math-geo-practice-practice-201-3-step-2","before":[["x=□","\\sqrt{18}","18","\\sqrt{36}","辺の長さは正なので正の平方根を取ります。"]]},
  },
  'math-geo-practice-practice-203-2': {
    3: {"id":"math-geo-practice-practice-203-2-step-2","before":[["x=□","\\sqrt{16}","16","\\sqrt8","長さなので正の平方根を取ります。"]]},
  },
  'math-geo-practice-practice-202-main': {
    1: {"id":"math-geo-practice-practice-202-main-step-1","after":[["=□","64-x^2","64+x^2","16-x^2","和と差の積は平方の差です。"]]},
    2: {"id":"math-geo-practice-practice-202-main-step-2","guide":"方べきの定理より、もとの弦での積は $28$ です。直前の式を使って $x$ を求めます。","before":[["x^2=□","64-28","64+28","28-64","積を等しく置いてから移項します。"],["=□","36","92","46","半径の平方から積を引きます。"],["OP=□","\\sqrt{36}","36","\\sqrt{92}","長さに戻すために平方根を取ります。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-204-main': {
    1: {"id":"math-geo-practice-practice-204-main-step-1","after":[["CT^2=□","24","12","36","方べきの定理で得た二つの長さの積を計算します。"],["CT=□","\\sqrt{24}","24","\\sqrt{12}","接線の長さは正です。"],["=□","2\\sqrt6","4\\sqrt6","2\\sqrt3","24 を平方数と残りの数の積に分けます。"]]},
    3: {"id":"math-geo-practice-practice-204-main-step-3","guide":"相似な三角形の対応する辺から $AT:BT=TC:BC$ です。比を簡単にして比例定数を $k$ とし、直径に対する円周角が直角であることを使います。","before":[["AT:BT=□","\\sqrt6:2","2:\\sqrt6","\\sqrt6:4","TC と BC の値を入れて両方を 2 で割ります。"],["(\\sqrt6k)^2+(2k)^2=□","4","2","16","斜辺 AB の長さを二乗します。"],["k^2=□","\\frac25","\\frac15","\\frac52","左辺をまとめて平方の係数で割ります。"],["k=□","\\frac{\\sqrt{10}}5","\\frac25","\\frac{\\sqrt2}5","正の平方根を取って分母を有理化します。"]]},
  },
  'math-geo-practice-example-28-main': {
    3: {"id":"math-geo-practice-example-28-main-step-2","before":[["AB=□","\\sqrt{45}","45","\\sqrt{49}","長さなので正の平方根を取ります。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-209-1': {
    3: {"id":"math-geo-practice-practice-209-1-step-2","before":[["AB=□","\\sqrt{384}","384","\\sqrt{144}","接点間の距離は正です。直前の平方の値を根号に入れます。"]]},
  },
  'math-geo-practice-practice-209-2': {
    3: {"id":"math-geo-practice-practice-209-2-step-2","before":[["CD=□","\\sqrt{144}","144","\\sqrt{384}","内接線の場合に求めた平方の値を使います。"]]},
  },
  'math-geo-practice-practice-210-3': {
    2: {"id":"math-geo-practice-practice-210-3-step-2","guide":"$AO=6$ です。求めた比から $AP$ を出し、点 $A$ の左右の両方を考えます。","before":[["AP=6\\cdot \\frac23=□","4","9","3","AO に対する AP の割合を掛けます。"]]},
  },
  'math-geo-practice-practice-211-main': {
    2: {"id":"math-geo-practice-practice-211-main-step-2","guide":"$AB$ の中点を $H$ とすると、対称性から $C,O,H$ は一直線上にあります。$AH=3$、$OA=5$ です。","before":[["OH^2=5^2-3^2=□","16","34","4","直角三角形 OAH の斜辺は OA です。"],["OH=□","\\sqrt{16}","16","\\sqrt{34}","正の平方根を使います。"],["=□","4","8","2","二乗して 16 になる正の数です。"],["CH=CO+OH=□","12-r","4-r","12+r","CO に先ほどの長さを加えます。"]]},
    3: {"id":"math-geo-practice-practice-211-main-step-3","prompt":"求める半径は【③】。","before":[["6r+9=□","153-24r","153+24r","144-24r","両辺の平方を展開し、共通な二次項を消します。"],["30r=□","144","162","153","文字の項を左辺に、定数を右辺に集めます。"]]},
  },
  'math-geo-practice-practice-212-main': {
    2: {"id":"math-geo-practice-practice-212-main-step-2","after":[["\\angle BOY=□","30^\\circ","60^\\circ","120^\\circ","直角から正三角形の内角を引きます。"]]},
  },
  'math-geo-practice-practice-217-1': {
    3: {"id":"math-geo-practice-practice-217-1-step-3","after":[["BD=□","\\sqrt5","5","\\sqrt6","平方から長さに戻します。"]]},
  },
  'math-geo-practice-practice-217-2': {
    3: {"id":"math-geo-practice-practice-217-2-step-3","after":[["BD=□","\\sqrt7","7","\\sqrt8","平方から長さに戻します。"]]},
  },
  'math-geo-practice-practice-230-2': {
    1: {"id":"math-geo-practice-practice-230-2-step-1","after":[["EK=□","\\frac{ab}{\\sqrt{a^2+b^2}}","\\frac{\\sqrt{a^2+b^2}}{ab}","\\frac{ab}{a^2+b^2}","EK の係数で両辺を割ります。"]]},
    2: {"id":"math-geo-practice-practice-230-2-step-2","prompt":"$AE$ は底面に垂直です。$AE$ と $EK$ を直角辺とする三角形は【②】です。"},
    3: {"id":"math-geo-practice-practice-230-2-step-3","guide":"この直角三角形で、$EK$ の式を三平方の定理に代入します。","before":[["AK^2=□","c^2+\\frac{a^2b^2}{a^2+b^2}","c^2-\\frac{a^2b^2}{a^2+b^2}","c^2+\\frac{ab}{a^2+b^2}","分子と分母の両方を二乗します。AK が斜辺です。"]]},
  },
  'math-geo-practice-practice-231-1': {
    2: {"id":"bridge-346","before":[["e=□","\\frac{4\\cdot 3}2","4\\cdot 3","\\frac{4\\cdot 4}2","三角形の面ごとに数えた辺は二重に数えています。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-231-2': {
    2: {"id":"bridge-347","before":[["e=□","3\\cdot 2+3","3\\cdot 2+2","3\\cdot 3+3","上下の三角形の辺と、対応する頂点を結ぶ辺を合わせます。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-231-3': {
    2: {"id":"bridge-348","before":[["e=□","\\frac{6\\cdot 4}2","6\\cdot 4","\\frac{6\\cdot 3}2","一辺を共有する二面で二回数えた分を調整します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-231-4': {
    2: {"id":"bridge-349","before":[["e=□","6+6","6+1","6+5","六角形の辺に、頂点と底面を結ぶ辺を足します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-233-1': {
    1: {"id":"bridge-353","before":[["S=□","\\frac{10^2}2","10^2","\\frac{10^2}4","中央の正方形の面積は、二本の対角線の積の半分です。"]],"formula":"=□"},
    2: {"id":"math-geo-practice-practice-233-1-step-2","before":[["h=□","5","10","5\\sqrt2","上下の頂点を結ぶ対角線の半分が、片方の錐の高さです。"],["V=□","2\\cdot \\frac13\\cdot 50\\cdot 5","\\frac13\\cdot 50\\cdot 5","2\\cdot 50\\cdot 5","上下の二つの錐の体積を足します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-233-2': {
    1: {"id":"math-geo-practice-practice-233-2-step-1","prompt":"中央の正方形を境にした分け方は【①】です。","before":[["S=6^2=□","36","12","18","正方形の一辺を二乗します。"],["d=□","6\\sqrt2","12","3\\sqrt2","中央の正方形の対角線 d は、一辺の √2 倍です。"]],"answerLabel":"合同な二つの四角錐","guide":"中央の正方形を底面として、その面積 $S$ と対角線の長さ $d$ を求めます。"},
    2: {"id":"bridge-354","before":[["h=□","\\frac{6\\sqrt2}2","6\\sqrt2","\\frac62","高さは底面の対角線の半分です。"]],"formula":"=□"},
    3: {"id":"math-geo-practice-practice-233-2-step-2","before":[["V=□","2\\cdot \\frac13\\cdot 36\\cdot 3\\sqrt2","\\frac13\\cdot 36\\cdot 3\\sqrt2","2\\cdot 36\\cdot 3\\sqrt2","底面積と高さを使い、上下の錐の体積を足します。"]],"formula":"=□"},
  },
  'math-geo-practice-example-30-1': {
    1: {"id":"bridge-355","before":[["V_1=□","\\frac13\\cdot 32\\cdot 8","\\frac13\\cdot 64\\cdot 8","32\\cdot 8","一つの三角錐の底面は立方体の一つの面の半分です。"]],"formula":"=□"},
    2: {"id":"math-geo-practice-example-30-1-step-2","guide":"立方体から合同な四つの三角錐を取り除きます。","before":[["V=□","8^3-4\\cdot \\frac{256}3","8^3-\\frac{256}3","8^3-2\\cdot \\frac{256}3","立方体の体積から、切り取る四つ分の体積を引きます。"]]},
  },
  'math-geo-practice-example-30-2': {
    1: {"id":"bridge-356","before":[["S=□","4\\cdot \\frac{\\sqrt3}4(8\\sqrt2)^2","4\\cdot \\frac{\\sqrt3}4\\cdot 8^2","\\frac{\\sqrt3}4(8\\sqrt2)^2","各面の一辺は立方体の面の対角線です。正三角形は四つあります。"]],"formula":"=□"},
    2: {"id":"math-geo-practice-example-30-2-step-2","before":[["r=□","\\frac{3\\cdot \\frac{512}3}{128\\sqrt3}","\\frac{\\frac{512}3}{128\\sqrt3}","\\frac{128\\sqrt3}{512}","両辺を 3 倍し、表面積で割ります。"]]},
  },
  'math-geo-practice-practice-234-1': {
    1: {"id":"bridge-357","before":[["h^2=□","5^2-(\\frac{5\\sqrt2}2)^2","5^2+(\\frac{5\\sqrt2}2)^2","5^2-(\\frac52)^2","斜辺は側辺、もう一つの直角辺は底面の対角線の半分です。"]],"formula":"=□"},
    2: {"id":"math-geo-practice-practice-234-1-step-2","guide":"高さは正です。中央の正方形を底面とする二つの四角錐の体積を足しましょう。","before":[["h=□","\\sqrt{\\frac{25}2}","\\frac{25}2","\\sqrt{25}","高さの平方の正の平方根を取ります。"],["=□","\\frac{5\\sqrt2}2","\\frac52","5\\sqrt2","分母の平方根を有理化します。"],["V=□","2\\cdot \\frac13\\cdot 25\\cdot \\frac{5\\sqrt2}2","\\frac13\\cdot 25\\cdot \\frac{5\\sqrt2}2","2\\cdot 25\\cdot \\frac{5\\sqrt2}2","正方形の面積と高さを使います。上下の二つ分を求めます。"]]},
  },
  'math-geo-practice-practice-234-2': {
    1: {"id":"bridge-358","before":[["S=□","8\\cdot \\frac{\\sqrt3}4\\cdot 5^2","4\\cdot \\frac{\\sqrt3}4\\cdot 5^2","8\\cdot \\frac{\\sqrt3}4\\cdot 5","正三角形一枚の面積を八倍します。"]],"formula":"=□"},
    2: {"id":"math-geo-practice-practice-234-2-step-2","before":[["r=□","\\frac{3\\cdot \\frac{125\\sqrt2}3}{50\\sqrt3}","\\frac{125\\sqrt2}{150\\sqrt3}","\\frac{50\\sqrt3}{125\\sqrt2}","体積を 3 倍して表面積で割ります。"]]},
  },
  'math-geo-practice-exercise-12-1': {
    2: {"id":"math-geo-practice-exercise-12-1-step-2","guide":"直前の等式を展開して左辺にまとめ、因数分解します。$x$ は長さです。","before":[["x^2+5x-24=□","(x-3)(x+8)","(x+3)(x-8)","(x-4)(x+6)","積が −24、和が 5 になる二数を選びます。"]]},
  },
  'math-geo-practice-exercise-12-2': {
    1: {"id":"math-geo-practice-exercise-12-2-step-1","guide":"$PC=3$ を使い、三角形 $APD$ にチェバの定理を使います。","before":[["\\frac35\\cdot  \\frac{DR}{RA}\\cdot □=1","\\frac24","\\frac42","\\frac26","最後の比は AB と BP の順です。"]]},
    3: {"id":"math-geo-practice-exercise-12-2-step-3","guide":"メネラウスの定理から $(AB/BP)(PQ/QR)(RD/DA)=1$ です。先ほど求めた比を代入します。","before":[["\\frac24\\cdot  \\frac{PQ}{QR}\\cdot □=1","\\frac{10}{13}","\\frac{13}{10}","\\frac{10}3","最後の分母は RA ではなく DA 全体です。"]]},
  },
  'math-geo-practice-exercise-14-main': {
    2: {"id":"math-geo-practice-exercise-14-main-step-2","after":[["ED=□","\\frac{3\\cdot 6}9","\\frac9{3\\cdot 6}","\\frac{3\\cdot 9}6","両辺を EA の長さで割ります。"],["=□","2","3","6","分子を先に掛けて約分します。"]]},
    3: {"id":"math-geo-practice-exercise-14-main-step-3","before":[["AD=AE-ED=□","9-2","9+2","6-2","点 D は E と A の間にあります。"]],"formula":"=□"},
  },
  'math-geo-practice-exercise-18-1': {
    1: {"id":"math-geo-practice-exercise-18-1-step-1","before":[["MN=□","\\frac{5\\sqrt2}2","5\\sqrt2","\\frac52","MN は正方形の対角線の半分です。"],["PQ=□","\\frac23\\cdot \\frac{5\\sqrt2}2","\\frac13\\cdot \\frac{5\\sqrt2}2","\\frac23\\cdot 5\\sqrt2","MN に重心の比を掛けます。"]],"guide":"正方形の対角線の半分が $MN$ です。重心の性質から $PQ$ は $MN$ の $2/3$ になります。","formula":"=□"},
  },
  'math-geo-practice-exercise-19-1': {
    1: {"id":"math-geo-practice-exercise-19-1-step-1","after":[["e=□","\\frac{3f}2","\\frac{2f}3","3f","辺を二重に数えた分を除きます。"]]},
    2: {"id":"math-geo-practice-exercise-19-1-step-2","guide":"オイラーの式 $v-e+f=2$ に代入し、$v$ を残します。","before":[["v=□","2+\\frac{3f}2-f","2-\\frac{3f}2+f","2+\\frac{3f}2+f","辺の数と面の数を移項するときに符号を変えます。"]]},
  },
  'math-geo-practice-exercise-19-2': {
    2: {"id":"math-geo-practice-exercise-19-2-step-2","prompt":"$f>0$、$n\\ge3$ を満たす整数 $n$ は【②】です。","before":[["v=□","\\frac{3f}n","\\frac{3n}f","\\frac{2f}n","辺の総数の二倍を面の数で表し、n で割ります。"],["(6-n)f=□","4n","2n","4","二つの v の式を等しく置き、両辺を 2n 倍します。"]]},
  },
  'math-trig-practice-practice-294-1': {
    4: {"id":"c11-294-1-p04","before":[["\\cos A=□","\\frac{76}{84}","\\frac{84}{76}","-\\frac{76}{84}","分子と分母に直前の計算結果を入れます。"]],"formula":"=□"},
    9: {"id":"c11-294-1-p09","before":[["\\sin A=□","\\sqrt{\\frac{80}{441}}","-\\sqrt{\\frac{80}{441}}","\\frac{80}{441}","内角の sin は正です。"]],"formula":"=□"},
    12: {"id":"c11-294-1-p12","guide":"角 $A$ の sin を使って面積を求めます。","before":[["S=□","21\\cdot \\frac{4\\sqrt5}{21}","21\\cdot \\frac{19}{21}","21\\cdot \\frac{80}{441}","直前に求めた係数に sin の値を掛けます。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-294-2': {
    4: {"id":"c11-294-2-p04","before":[["\\cos A=□","-\\frac{12}{48}","\\frac{12}{48}","-\\frac{48}{12}","分子と分母を取り違えないようにします。"]],"formula":"=□"},
    10: {"id":"c11-294-2-p10","before":[["\\sin A=□","\\sqrt{\\frac{15}{16}}","-\\sqrt{\\frac{15}{16}}","\\frac{15}{16}","鈍角でも sin は正です。"]],"formula":"=□"},
    13: {"id":"c11-294-2-p13","guide":"角 $A$ の sin を使って面積を求めます。","before":[["S=□","12\\cdot \\frac{\\sqrt{15}}4","12\\cdot \\frac{15}{16}","12\\cdot \\frac14","面積の式に sin の値を代入します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-302-1': {
    3: {"id":"c13-302-1-p03","guide":"求めた分子と二辺の長さを使います。","before":[["\\cos A=□","\\frac{45}{2\\cdot 5\\cdot 6}","\\frac{45}{2\\cdot 4\\cdot 5}","\\frac{45}{5\\cdot 6}","分母は角 A をはさむ二辺の積の二倍です。"]],"formula":"=□"},
    4: {"id":"c13-302-1-p04","before":[["\\sin^2 A=□","1-(\\frac34)^2","1-\\frac34","1+(\\frac34)^2","cos の値を二乗して引きます。"]],"formula":"=□"},
    6: {"id":"c13-302-1-p06","before":[["\\sin A=□","\\sqrt{\\frac{7}{16}}","-\\sqrt{\\frac{7}{16}}","\\frac{7}{16}","内角の sin は正です。"]],"formula":"=□"},
    7: {"id":"c13-302-1-p07","after":[["=□","\\frac12\\cdot 5\\cdot 6\\cdot \\frac{\\sqrt7}4","\\frac12\\cdot 5\\cdot 6\\cdot \\frac34","5\\cdot 6\\cdot \\frac{\\sqrt7}4","二辺の長さとその間の角の sin を入れます。"]]},
    8: {"id":"c13-302-1-p08","guide":""},
    9: {"id":"c13-302-1-p09","before":[["s=□","\\frac{4+5+6}2","4+5+6","\\frac{4+5+6}3","周の長さの半分が半周長です。"]],"formula":"=□"},
    10: {"id":"c13-302-1-p10","after":[["=□","\\frac{15\\sqrt7}4\\div \\frac{15}2","\\frac{15}2\\div \\frac{15\\sqrt7}4","\\frac{15\\sqrt7}4\\div15","面積を半周長で割ります。"]]},
    11: {"id":"c13-302-1-p11","guide":""},
  },
  'math-trig-practice-practice-302-2': {
    5: {"id":"c13-302-2-p05","before":[["a=□","\\sqrt{169}","-\\sqrt{169}","169","長さなので正の平方根を選びます。"]],"formula":"=□"},
    8: {"id":"c13-302-2-p08","guide":"二辺の長さとその間の角の sin から面積を求めます。","before":[["S=□","\\frac12\\cdot 7\\cdot 8\\cdot \\frac{\\sqrt3}2","\\frac12\\cdot 7\\cdot 8\\cdot \\frac12","7\\cdot 8\\cdot \\frac{\\sqrt3}2","三角形の面積の公式を使います。"]],"formula":"=□"},
    9: {"id":"c13-302-2-p09","before":[["s=□","\\frac{13+7+8}2","13+7+8","\\frac{13+7+8}3","三辺の長さの和を二で割ります。"]],"formula":"=□"},
    10: {"id":"c13-302-2-p10","after":[["=□","14\\sqrt3\\div14","14\\div(14\\sqrt3)","14\\sqrt3\\div28","面積を半周長で割ります。"]]},
    11: {"id":"c13-302-2-p11","guide":""},
  },
  'math-trig-practice-practice-305-1': {
    8: {"id":"c14-305-1-p08","before":[["S=□","\\sqrt{56}","56","\\sqrt{14}","面積の二乗から正の平方根を取ります。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-305-2': {
    8: {"id":"c14-305-2-p08","before":[["S=□","\\sqrt{\\frac{135}{16}}","\\sqrt{\\frac{135}4}","\\frac{135}{16}","分数全体の正の平方根を取ります。"]],"formula":"=□"},
  },
  'math-trig-practice-exercise-26-1': {
    3: {"id":"math-trig-practice-exercise-26-1-step-2","prompt":"$\\sin\\theta$ の符号から、【③】。","before":[["□","8s^2-4s-3=0","8s^2+4s-3=0","8s^2-4s+1=0","二乗を展開し、両辺を 4 倍して整理します。"],["s=□","\\frac{1\\pm\\sqrt7}4","\\frac{-1\\pm\\sqrt7}4","\\frac{1\\pm\\sqrt7}2","解の公式を使い、分子と分母を約分します。"]],"after":[["\\sin\\theta=□","\\frac{1+\\sqrt7}4","\\frac{1-\\sqrt7}4","\\frac{\\sqrt7-1}4","条件を満たす方の解を残します。"]]},
  },
  'math-trig-practice-exercise-29-2': {
    1: {"id":"bridge-200","before":[["\\sin B=□","\\sqrt{1-(\\frac35)^2}","\\sqrt{1-\\frac35}","\\sqrt{1+(\\frac35)^2}","sin と cos の二乗の和を使います。"]],"formula":"=□"},
    2: {"id":"math-trig-practice-exercise-29-2-step-2","guide":"外接円の半径と $\\sin B$ を正弦定理に代入します。","before":[["AC=□","2\\cdot 15\\cdot \\frac45","15\\cdot \\frac45","2\\cdot 15\\cdot \\frac35","角 B の対辺は直径に sin B を掛けた長さです。"]]},
    3: {"id":"math-trig-practice-exercise-29-2-step-3","guide":"$AB=x$ とおき、角 $B$ に余弦定理を使います。","before":[["24^2=□","x^2+100-20x\\cdot \\frac35","x^2+100+20x\\cdot \\frac35","x^2+100-20x\\cdot \\frac45","角 B をはさむ二辺は x と 10 です。"],["□","x^2-12x-476=0","x^2+12x-476=0","x^2-12x-576=0","左辺の平方を計算し、右辺に移項します。"],["x=□","6\\pm16\\sqrt2","-6\\pm16\\sqrt2","6\\pm8\\sqrt2","平方完成し、正負の平方根を考えます。"]]},
  },
  'math-trig-practice-exercise-29-4': {
    2: {"id":"math-trig-practice-exercise-29-4-step-2","prompt":"面積を半周長で割り、分母を有理化すると、$r=$【②】です。","before":[["r=□","\\frac{24+64\\sqrt2}{20+8\\sqrt2}","\\frac{20+8\\sqrt2}{24+64\\sqrt2}","\\frac{24+64\\sqrt2}{40+16\\sqrt2}","半周長に半径を掛けると面積になります。"]]},
  },
  'math-trig-practice-exercise-34-1': {
    5: {"id":"c17-exercise-34-p05","before":[["BP=□","6\\cdot \\frac12","6\\cdot 2","8\\cdot \\frac12","相似比を対応する辺の長さに掛けます。"]],"formula":"=□"},
    6: {"id":"c17-exercise-34-p06","before":[["S_{ABP}=□","\\frac12\\cdot 4\\cdot 3\\cdot \\sin60^\\circ","4\\cdot 3\\cdot \\sin60^\\circ","\\frac12\\cdot 4\\cdot 3\\cdot \\cos60^\\circ","二辺とその間の角の sin を使います。"]],"formula":"=□"},
    8: {"id":"c17-exercise-34-p08","before":[["A_2M^2=□","8^2+6^2-2\\cdot 8\\cdot 6\\cdot \\cos60^\\circ","8^2+6^2+2\\cdot 8\\cdot 6\\cdot \\cos60^\\circ","8^2+6^2-2\\cdot 8\\cdot 6\\cdot \\sin60^\\circ","角をはさむ二辺とその間の角の cos を使います。"]],"formula":"=□"},
    9: {"id":"c17-exercise-34-p09","before":[["A_2M=□","\\sqrt{52}","52","\\sqrt{28}","展開図での長さは正の平方根です。"]]},
  },
  'math-trig-practice-practice-265-1': {
    9: {"id":"p265-1-first-product","before":[["\\sin10^\\circ\\cos80^\\circ=□","\\sin10^\\circ\\cdot \\sin10^\\circ","\\sin10^\\circ\\cdot \\cos10^\\circ","-\\sin10^\\circ\\cdot \\sin10^\\circ","直前までに求めた cos の値を代入します。"]],"formula":"=□"},
    10: {"id":"p265-1-second-product","before":[["\\sin100^\\circ\\cos170^\\circ=□","\\cos10^\\circ(-\\cos10^\\circ)","\\cos10^\\circ\\cdot \\cos10^\\circ","\\sin10^\\circ(-\\cos10^\\circ)","鈍角の cos の符号に注意します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-276-1': {
    4: {"id":"c6-276-1-p25","before":[["b^2+c^2=□","4^2+3^2","6^2+3^2","(4+3)^2","最も長い辺を除いた二辺をそれぞれ二乗します。"]],"formula":"=□"},
    5: {"id":"c6-276-1-p26","before":[["a^2=□","6^2","4^2","3^2","最も長い辺の長さを二乗します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-276-2': {
    4: {"id":"c6-276-2-p34","before":[["a^2+b^2=□","5^2+12^2","5^2+13^2","(5+12)^2","最も長い辺以外の二辺の平方を足します。"]],"formula":"=□"},
    5: {"id":"c6-276-2-p35","before":[["c^2=□","13^2","12^2","5^2","最も長い辺の長さを二乗します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-276-3': {
    1: {"id":"c6-276-3-p42","before":[["a^2=□","(\\sqrt6)^2","6^2","(3\\sqrt2)^2","辺 a の長さ全体を二乗します。"]],"formula":"=□"},
    2: {"id":"c6-276-3-p43","before":[["b^2=□","(3\\sqrt2)^2","3(\\sqrt2)^2","3^2\\sqrt2","根号の外の係数も二乗します。"]],"formula":"=□"},
    3: {"id":"c6-276-3-p44","before":[["c^2=□","4^2","2\\cdot 4","\\sqrt4","辺 c の長さを二乗します。"]],"formula":"=□"},
    7: {"id":"c6-276-3-p48","before":[["a^2+c^2=□","6+16","6+18","18+16","辺 a と辺 c について求めた値を使います。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-280-3': {
    2: {"id":"bridge-113","before":[["\\sin A=□","\\frac{a}{c}","\\frac{b}{c}","\\frac{a}{b}","角 A の対辺の長さを斜辺の長さで割ります。"],["=□","\\frac24","\\frac42","\\frac{2\\sqrt3}4","対辺と斜辺の長さを代入します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-286-1': {
    2: {"id":"bridge-124","before":[["\\cos A=□","\\frac{8^2+7^2-13^2}{2\\cdot 8\\cdot 7}","\\frac{8^2+13^2-7^2}{2\\cdot 8\\cdot 13}","\\frac{13^2-8^2-7^2}{2\\cdot 8\\cdot 7}","分子では角 A の対辺の平方を引きます。"],["=□","\\frac{-56}{112}","\\frac{56}{112}","\\frac{-56}{56}","分子と分母を別々に計算します。"]],"formula":"=□"},
  },
  'math-trig-practice-practice-296-1': {
    3: {"id":"bridge-150","before":[["S_{ABC}=□","\\frac12\\cdot 4\\cdot 3\\sin120^\\circ","4\\cdot 3\\sin120^\\circ","\\frac12\\cdot 4\\cdot 3\\cos120^\\circ","二辺とその間の角を使います。"],["=□","6\\cdot \\frac{\\sqrt3}2","6\\cdot \\frac12","12\\cdot \\frac{\\sqrt3}2","鈍角の sin の値を代入します。"]],"formula":"=□"},
    4: {"id":"math-trig-practice-practice-296-1-step-3","guide":"角を二等分した二つの三角形の面積の和は、今求めた面積に等しくなります。","before":[["3\\sqrt3=□","\\frac12(4+3)AD\\cdot \\frac{\\sqrt3}2","\\frac12(4+3)AD\\cdot \\frac12","(4+3)AD\\cdot \\frac{\\sqrt3}2","二等分した角の sin を使います。"]]},
  },
  'math-trig-practice-practice-296-2': {
    3: {"id":"bridge-151","before":[["S_{ABC}=□","\\frac12\\cdot 10\\cdot 15\\sin60^\\circ","10\\cdot 15\\sin60^\\circ","\\frac12\\cdot 10\\cdot 15\\sin30^\\circ","二辺とその間の角を使います。"],["=□","75\\cdot \\frac{\\sqrt3}2","75\\cdot \\frac12","150\\cdot \\frac{\\sqrt3}2","角 A の sin の値を代入します。"]],"formula":"=□"},
    4: {"id":"math-trig-practice-practice-296-2-step-3","guide":"二つの三角形の面積の和と、今求めた面積を等しく置きます。","before":[["\\frac{75\\sqrt3}2=□","\\frac12(10+15)AD\\cdot \\frac12","\\frac12(10+15)AD\\cdot \\frac{\\sqrt3}2","(10+15)AD\\cdot \\frac12","二等分した角の sin を使います。"]]},
  },
  'math-trig-practice-example-46-main': {
    2: {"id":"bridge-159","before":[["s=□","\\frac12\\cdot 1^2\\sin30^\\circ","\\frac12\\cdot 1^2\\sin60^\\circ","1^2\\sin30^\\circ","半径と中心角から一つの三角形の面積を求めます。"]],"formula":"=□"},
    3: {"id":"math-trig-practice-example-46-main-step-2","prompt":"一つ分の面積に三角形の個数を掛けると、全体の面積は【③】です。","before":[["S=□","12\\cdot \\frac14","6\\cdot \\frac14","12\\cdot \\frac12","同じ三角形が一周に何個あるかを考えます。"]]},
  },
  'math-trig-practice-practice-300-inscribed': {
    2: {"id":"bridge-160","before":[["s=□","\\frac12\\cdot 1^2\\sin60^\\circ","\\frac12\\cdot 1^2\\sin30^\\circ","1^2\\sin60^\\circ","中心角が 60° の三角形の面積を求めます。"]],"formula":"=□"},
    3: {"id":"math-trig-practice-practice-300-inscribed-step-2","before":[["S=□","6\\cdot \\frac{\\sqrt3}4","3\\cdot \\frac{\\sqrt3}4","6\\cdot \\frac14","中心を頂点とする正三角形の数を掛けます。"]],"prompt":"よって正六角形の面積は【③】です。"},
  },
  'math-trig-practice-practice-307-2': {
    2: {"id":"bridge-172","before":[["AP^2+AQ^2-PQ^2=□","7+7-3","7+7+3","7+3-7","対辺 PQ の平方を引きます。"]],"formula":"=□"},
    3: {"id":"math-trig-practice-practice-307-2-step-2","before":[["\\cos\\angle  PAQ=□","\\frac{11}{2\\sqrt7\\sqrt7}","\\frac{11}{\\sqrt7\\sqrt7}","\\frac{11}{2\\sqrt7\\sqrt3}","分母は角をはさむ二辺の積の二倍です。"]],"prompt":"分母を計算すると、$\\cos\\angle PAQ=$【③】です。"},
  },
  'math-trig-practice-exercise-28-1': {
    1: {"id":"c16-exercise-28-p01","before":[["AB=□","10\\cdot 10","10+10","10\\div10","速さに移動時間を掛けます。"]],"formula":"=□"},
    3: {"id":"c16-exercise-28-p03","before":[["\\angle  APB=□","180^\\circ-120^\\circ-30^\\circ","180^\\circ-60^\\circ-30^\\circ","120^\\circ-30^\\circ","三角形の内角の和から二角を引きます。"]],"formula":"=□"},
    7: {"id":"c16-exercise-28-p07","before":[["PQ=□","100\\cdot \\tan45^\\circ","100\\cdot \\sin45^\\circ","100\\cdot \\cos45^\\circ","対辺は隣辺に tan を掛けた長さです。"]],"formula":"=□"},
    10: {"id":"c16-exercise-28-p10","before":[["BC=□","100\\cdot \\cos60^\\circ","100\\cdot \\sin60^\\circ","100\\div \\cos60^\\circ","斜辺の長さに cos の値を掛けます。"]],"formula":"=□"},
    11: {"id":"c16-exercise-28-p11","before":[["\\text{秒数}=□","50\\div10","50\\cdot 10","10\\div50","距離を速さで割ると時間になります。"]],"formula":"=□"},
    14: {"id":"c16-exercise-28-p14","before":[["BQ=□","100\\div \\cos45^\\circ","100\\cdot \\cos45^\\circ","100\\div \\tan45^\\circ","cos の式を斜辺について解きます。"]],"formula":"=□"},
    15: {"id":"c16-exercise-28-p15","after":[["=□","\\frac{50}{100\\sqrt2}","\\frac{100\\sqrt2}{50}","\\frac{50}{100}","辺 BC と斜辺 BQ の長さを代入します。"],["=□","\\frac1{2\\sqrt2}","\\frac1{\\sqrt2}","\\frac12","分子と分母を 50 で割ります。"]]},
    16: {"id":"c16-exercise-28-p16","guide":"分母を有理化します。"},
  },
  'math-trig-practice-exercise-30-main': {
    2: {"id":"bridge-203","before":[["S_{ABC}=□","\\frac{6\\cdot 6}2","6\\cdot 6","\\frac{6\\cdot 6}3","底面は直角三角形です。"],["=□","18","36","12","二辺の積を二で割ります。"],["V=□","\\frac13\\cdot 18\\cdot 6","\\frac12\\cdot 18\\cdot 6","18\\cdot 6","底面積と高さを三角錐の体積の公式に入れます。"]],"formula":"=□"},
    3: {"id":"math-trig-practice-exercise-30-main-step-2","guide":"残る面 $BCD$ は一辺 $6\\sqrt2$ の正三角形です。四つの面の面積を足します。","before":[["S_{BCD}=□","\\frac{\\sqrt3}4(6\\sqrt2)^2","\\frac{\\sqrt3}4\\cdot 6^2","\\frac12(6\\sqrt2)^2","一辺の長さを二乗し、正三角形の面積を求めます。"],["=□","18\\sqrt3","9\\sqrt3","36\\sqrt3","根号の部分も二乗します。"],["S=□","3\\cdot 18+18\\sqrt3","2\\cdot 18+18\\sqrt3","4\\cdot 18","三つの直角三角形と一つの正三角形があります。"]]},
    4: {"id":"math-trig-practice-exercise-30-main-step-3","prompt":"分母を有理化すると、$r=$【④】です。","before":[["r=□","\\frac{3V}{S}","\\frac{V}{3S}","\\frac{S}{3V}","体積と表面積の関係を r について解きます。"],["=□","\\frac{108}{18(3+\\sqrt3)}","\\frac{36}{18(3+\\sqrt3)}","\\frac{108}{18\\sqrt3}","表面積には四つの面をすべて含めます。"]]},
  },
  'math-trig-practice-exercise-31-main': {
    2: {"id":"bridge-204","guide":"$t=\\cos\\theta$ とおき、二乗の和の公式で $\\sin^2\\theta$ も $t$ で表します。","before":[["\\sin^2\\theta=□","1-t^2","1-t","t^2-1","二乗の和は 1 です。"],["y=□","4(1-t^2)+4t+3","4(1-t^2)-4t+3","4t^2+4t+3","元の式の sin と cos を置き換えます。"]],"formula":"=□"},
    3: {"id":"math-trig-practice-exercise-31-main-step-2","guide":"二次式を平方完成して頂点を求めます。"},
    4: {"id":"math-trig-practice-exercise-31-main-step-3","guide":"頂点と区間の両端で値を比べます。頂点から遠い方の端点で最小になります。","before":[["y(\\frac12)=□","8","7","9","平方の部分が 0 になる値を代入します。"],["y(1)=□","7","8","-1","右端の値を代入します。"],["y(-1)=□","-1","1","7","負の数を代入するときは一次の項の符号を確認します。"]]},
  },
  'math-geo-practice-exercise-18-2': {
    2: {"id":"bridge-370","before":[["S=□","(\\frac{5\\sqrt2}3)^2","\\frac{(5\\sqrt2)^2}3","(\\frac53)^2","一辺の長さを分数全体で二乗します。"]],"formula":"=□"},
    3: {"id":"math-geo-practice-exercise-18-2-step-2","before":[["V=□","\\frac{50}9\\cdot \\frac{5\\sqrt2}3","\\frac{50}9\\cdot 5\\sqrt2","\\frac{50}9\\cdot \\frac53","底面積に立方体の高さを掛けます。"]],"prompt":"よって体積は【③】です。"},
  },
  'math-geo-practice-practice-200-2': {
    2: {"id":"bridge-284","before":[["x-4=□","\\frac{7\\cdot 6}4","\\frac{7\\cdot 4}6","7\\cdot 6-4","両辺を 4 で割ります。"]],"formula":"=□"},
    3: {"id":"math-geo-practice-practice-200-2-step-2","before":[["x=□","\\frac{21}2+4","\\frac{21}2-4","\\frac{21+4}2","左辺の負の定数を消します。"]]},
  },
  'math-geo-practice-practice-201-1': {
    3: {"id":"math-geo-practice-practice-201-1-step-2","before":[["x=□","60\\div10","10\\div60","60-10","両辺を x の係数で割ります。"]]},
  },
  'math-geo-practice-practice-203-1': {
    3: {"id":"math-geo-practice-practice-203-1-step-2","before":[["x=□","36\\div9","9\\div36","36-9","両辺を x の係数で割ります。"]]},
  },
  'math-geo-practice-practice-150-1': {
    1: {"id":"bridge-212","before":[["AB=□","3u+5u","5u-3u","3u\\cdot 5u","内分点の両側の長さを足します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-150-2': {
    1: {"id":"bridge-213","before":[["AB=□","5u-3u","3u+5u","3u\\cdot 5u","外分点から両端までの距離の差を取ります。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-150-3': {
    1: {"id":"bridge-214","before":[["AB=□","3u+5u","5u-3u","3u\\cdot 5u","内分点の両側の長さを足します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-150-4': {
    1: {"id":"bridge-215","before":[["AB=□","5u-3u","3u+5u","3u\\cdot 5u","外分点から両端までの距離の差を取ります。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-182-1': {
    3: {"id":"bridge-250","before":[["\\beta =□","2\\cdot 50^\\circ","\\frac{50^\\circ}2","180^\\circ-50^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-184-2': {
    3: {"id":"bridge-256","before":[["\\theta=□","55^\\circ-25^\\circ","55^\\circ+25^\\circ","180^\\circ-55^\\circ-25^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-186-2': {
    3: {"id":"bridge-261","before":[["\\theta=□","360^\\circ-122^\\circ-54^\\circ-116^\\circ","360^\\circ-122^\\circ-116^\\circ","360^\\circ-122^\\circ-54^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-197-1': {
    3: {"id":"bridge-267","before":[["\\theta=□","180^\\circ-32^\\circ-90^\\circ","180^\\circ-32^\\circ","90^\\circ+32^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
  'math-geo-practice-practice-197-2': {
    3: {"id":"bridge-268","before":[["\\theta=□","180^\\circ-41^\\circ-103^\\circ","103^\\circ-41^\\circ","180^\\circ-103^\\circ","直前の角の関係を使い、求める角だけを左辺に残します。"]],"formula":"=□"},
  },
}
