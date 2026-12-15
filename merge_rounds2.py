# 化学ラウンド（W-378/379/380）＋確率統計ラウンド（W-381/382/383）突き合わせ取り込み
# 裁定の記録は RECONCILIATION.md §28
import csv

EPOCHS = {
 'DALTON_ATOMIC': '1803年、ドルトンは目に見えない原子に「重さの比」という数字を与えた。化合物を作る元素の質量比が簡単な整数になる事実から、原子の存在と結合の規則が一気に定量的な科学へ引き上げられた。',
 'VANT_HOFF': '1884年、ファントホッフは平衡定数が温度でどうずれるかを一本の式で決めた。化学に熱力学を持ち込んだ業績で、1901年、第1回のノーベル化学賞を受けている。',
 'THIRD_LAW': '1906年、ネルンストは「熱を測るだけで化学反応の行き先を計算したい」と考えた。そのために絶対零度のエントロピーを0と定め、熱力学第三法則が生まれた。',
 'EINSTEIN_AB': '1916年、アインシュタインは光について3つの過程を並べた。光を吸う、自然に光を出す、光に促されて出す。この釣り合いからプランクの放射則が導かれ、後のレーザーの種もここに現れた。',
 'MOSELEY': '1913年、元素の順番は原子量の大小だけでは決まらなかった。モーズリーは特性X線の規則的な系列が原子番号を測る物差しになることを示し、周期表に物理的な順序を与えた。',
 'BAYES_THEOREM': '1763年、「結果から原因の確率を逆算する」道が開かれた。ベイズの死後にプライスが公表したこの定理が、現代の統計・AI・科学的推論を支える逆確率の原点になった。',
 'LLN': '1713年、ヤコブ・ベルヌーイは『推測術』で、試行を増やせば経験の頻度は真の確率へ近づくことを示した。偶然のばらつきの中から法則を取り出す、統計学の出発点である。',
 'NORMAL_DIST': '1733年、ド・モアブルは二項分布の組合せ計算の中から釣鐘形の曲線を得た。後にラプラスが一般化し、ガウスが観測誤差の理論へ結びつけて、正規分布は「ありふれた分布」の王座につく。',
 'BROWNIAN': '1905年、花粉の中の粒がふらふらと動くのは、水の分子がぶつかっているからだ。アインシュタインの式を手にペランが粒の動きを追い、原子は仮説から測れる事実になった。',
 'PROB_AXIOMS': '1933年、コルモゴロフは事象と確率を集合と測度の公理で書き直した。賭けの有限な計算から連続分布や確率過程まで、確率のすべてが共通の数学で扱えるようになった。',
}
NOBEL = {
 'VANT_HOFF': 'ノーベル賞: 1901年 化学賞 ヤコブス・ヘンリクス・ファントホッフ（化学熱力学の法則と溶液の浸透圧の発見。第1回の化学賞）',
 'THIRD_LAW': 'ノーベル賞: 1920年 化学賞 ヴァルター・ネルンスト（熱化学への貢献）',
 'DEBYE_HUCKEL': 'ノーベル賞: 1936年 化学賞 ペーター・デバイ（双極子モーメントと、気体におけるX線・電子線回折の研究。デバイ・ヒュッケル理論そのものへの授賞ではない）',
}

# (id, 名前, 分野, 一言, 発見年, 年確度, wiki, name_en, desc_en, wiki_en, 出所)
NODES = [
 # W-378 みお 化学1
 ('DALTON_ATOMIC','ドルトンの原子説（倍数比例の法則）','物理化学','元素は固有質量を持つ不可分の原子からなり、化合物は簡単な整数比で結合する','1803','確実','倍数比例の法則',"Dalton's atomic theory (law of multiple proportions)",'Matter consists of indivisible atoms with characteristic masses combining in simple integer ratios','Law of multiple proportions','W-378'),
 ('AVOGADRO_LAW','アボガドロの法則','物理化学','同温・同圧・同体積のあらゆる気体は、同じ数の分子を含む','1811','確実','アボガドロの法則',"Avogadro's law",'Equal volumes of all gases at the same temperature and pressure contain equal numbers of molecules',"Avogadro's law",'W-378'),
 ('IDEAL_GAS_LAW','理想気体の状態方程式','物理化学','ボイル・シャルル・アボガドロの法則を統合した気体の状態方程式 PV = nRT','1834','確実','理想気体の状態方程式','Ideal gas law',"Equation of state PV = nRT unifying Boyle's, Charles's, and Avogadro's laws",'Ideal gas law','W-378'),
 ('FARADAY_LAWS','ファラデーの電気分解の法則','物理化学','電気分解で析出する物質量は、通過した電気量と化学当量に比例する','1834','確実','ファラデーの電気分解の法則',"Faraday's laws of electrolysis",'The amount of substance altered at an electrode is proportional to the total electric charge and the equivalent weight',"Faraday's laws of electrolysis",'W-378'),
 ('ATOMIC_MASS','原子量（統一原子質量単位）','物理化学','炭素12を12として測る原子の相対質量と、統一原子質量単位 u','1961','確実','原子量','Atomic mass','Relative atomic mass scaled to carbon-12 = 12, and the unified atomic mass unit u','Atomic mass','W-378'),
 ('AVOGADRO_NA','アボガドロ定数 N_A','基本定数','物質1モルあたりの粒子数（6.02214076×10²³ mol⁻¹）。ミクロとマクロを結ぶ橋','1909','確実','アボガドロ定数','Avogadro constant N_A','Number of constituent particles per mole (6.02214076×10²³ mol⁻¹), bridging micro and macro scales','Avogadro constant','W-378'),
 ('GAS_CONSTANT_R','気体定数 R','基本定数','1モルの理想気体が担う、エネルギーと温度の換算定数 R = N_A k_B','1834','確実','気体定数','Gas constant R','Molar proportionality constant in PV = nRT, equal to N_A k_B','Gas constant','W-378'),
 ('FARADAY_F','ファラデー定数 F','基本定数','電子1モルあたりの総電荷量 F = N_A e。電気化学と素電荷の橋','1834','確実','ファラデー定数','Faraday constant F','Electric charge carried by one mole of electrons, F = N_A e','Faraday constant','W-378'),
 ('MOLE','物質量・モル（SI基本単位）','物理化学','アボガドロ定数 N_A の固定値によって定義される、粒子の個数を基準とした物質量の単位','1971','確実','モル','Mole (SI base unit)','SI base unit of amount of substance, defined since 2019 by fixing the numerical value of N_A','Mole (unit)','W-378'),
 ('MOLAR_MASS','モル質量','物理化学','物質1モルあたりの質量 M = N_A m_a = A_r M_u。原子量と巨視的質量の換算','1865','推定','モル質量','Molar mass','Mass per mole of a substance, M = N_A m_a = A_r M_u, converting atomic mass to macroscopic mass','Molar mass','W-378'),
 # W-379 なぎ 化学2
 ('MOSELEY','モーズリーの法則','原子物理','特性X線の √ν が原子番号 Z にほぼ比例し、元素の順序を確立した','1913','確実','モーズリーの法則',"Moseley's law",'The square root of characteristic X-ray frequency is approximately linear in atomic number',"Moseley's law",'W-379'),
 ('E_CONFIG','電子配置','量子化学','軌道の占有数と電子間相互作用から、原子の基底状態を記述する','1925','推定','電子配置','Electron configuration','Ground-state orbital occupation subject to electron interactions and exclusion','Electron configuration','W-379'),
 ('ION_ENERGY','イオン化エネルギー','原子物理','基底状態の気相原子から電子を取り去るためのエネルギー','1913','推定','イオン化エネルギー','Ionization energy','Energy needed to remove an electron from a ground-state gas-phase atom','Ionization energy','W-379'),
 ('ELEC_AFF','電子親和力','原子物理','気相の中性原子へ電子を付けたときに放出されるエネルギー','1934','推定','電子親和力','Electron affinity','Energy released on adding an electron to a gas-phase neutral atom','Electron affinity','W-379'),
 ('COVALENT','共有結合','化学結合','電子の共有・非局在化により生じる結合','1916','確実','共有結合','Covalent bond','Bonding through shared or delocalized electrons','Covalent bond','W-379'),
 ('IONIC','イオン結合','化学結合','陽イオンと陰イオンの間の静電引力を主体とする結合','1916','確実','イオン結合','Ionic bond','Bonding dominated by electrostatic attraction between oppositely charged ions','Ionic bonding','W-379'),
 ('OCTET','オクテット則','化学結合','主族元素の多くで、価電子殻の8電子配置を目安とする経験則','1916','確実','オクテット則','Octet rule','Empirical tendency of many main-group atoms to attain eight valence electrons','Octet rule','W-379'),
 ('BOND_ORDER','結合次数（MO）','量子化学','独立軌道模型で (結合性電子数 − 反結合性電子数)/2','1932','推定','結合次数','Molecular-orbital bond order','Half the difference between bonding and antibonding electron populations in the simple MO model','Bond order','W-379'),
 ('EN_PAULING','電気陰性度（ポーリング尺度）','化学結合','結合解離エネルギーの余剰安定化から、相対的な電子吸引性を数値化したもの','1932','確実','電気陰性度','Pauling electronegativity','Relative electron-attracting ability inferred from excess bond dissociation energy','Electronegativity','W-379'),
 ('BOND_DISS_EN','結合解離エネルギー','物理化学','気相分子の指定された結合を解離させるエネルギー','1932','推定','結合解離エネルギー','Bond dissociation energy','Energy for a specified gas-phase bond dissociation; distinguish electronic D_e from zero-point-corrected D_0','Bond-dissociation energy','W-379'),
 ('EN_MULLIKEN','電気陰性度（マリケン尺度）','量子化学','イオン化エネルギーと電子親和力の平均 χ = (I + EA)/2 と定義される電気陰性度','1934','確実','電気陰性度','Mulliken electronegativity','Electronegativity defined as the mean of ionization energy and electron affinity, χ = (I + EA)/2','Electronegativity','W-379'),
 ('BORN_HABER','ボルン–ハーバーサイクル','物理化学','生成熱と昇華・解離・イオン化・電子付加を、ヘスの法則で結ぶ熱化学サイクル','1919','推定','ボルン–ハーバーサイクル','Born–Haber cycle','Thermochemical cycle relating formation enthalpy to atomization, ionization, electron attachment and lattice enthalpy','Born–Haber cycle','W-379'),
 ('BAND_METAL','バンド理論','固体物理','周期ポテンシャル中の電子状態がバンドを作り、その占有状態から伝導を説明する','1928','確実','バンド理論','Electronic band theory','Electronic states in a periodic potential form bands; their occupancy helps explain conduction','Electronic band structure','W-379'),
 ('METALLIC_BOND','金属結合','化学結合','多数の原子に非局在化した価電子とイオン芯による凝集','1900','推定','金属結合','Metallic bonding','Cohesion associated with valence electrons delocalized over many atomic cores','Metallic bonding','W-379'),
 # W-380 かなめ 化学3
 ('VANT_HOFF','ファントホッフの式','物理化学','平衡定数の温度依存 d ln K/dT = ΔH°/(RT²)。発熱反応は高温で K が下がる','1884','確実','ファントホッフの式',"van 't Hoff equation",'Temperature dependence of the equilibrium constant: d ln K/dT = ΔH°/(RT²)',"Van 't Hoff equation",'W-380'),
 ('MASS_ACTION','質量作用の法則','反応速度論','正反応と逆反応の速さが釣り合うとき、濃度の積の比が一定になる（グルベル・ヴォーゲ）','1864','確実','質量作用の法則','Law of mass action','At equilibrium, forward and reverse rates balance, fixing a ratio of concentration products (Guldberg–Waage)','Law of mass action','W-380'),
 ('THIRD_LAW','熱力学第三法則（ネルンストの熱定理）','熱力学','絶対零度に近づくと完全結晶のエントロピーは0に近づく。熱測定だけで平衡定数を計算できるようにした','1906','確実','熱力学第三法則','Third law of thermodynamics (Nernst heat theorem)','As T → 0 the entropy of a perfect crystal approaches zero; lets equilibrium constants be computed from calorimetric data alone','Third law of thermodynamics','W-380'),
 ('KW','水のイオン積 K_w','溶液化学','H₂O ⇌ H⁺ + OH⁻ の平衡定数。25 °C で約 1.0×10⁻¹⁴ なので、中性は pH 7','1894','推定','水のイオン積','Ion product of water K_w','Equilibrium constant of water autoionization; about 1.0×10⁻¹⁴ at 25 °C, which puts neutrality at pH 7','Self-ionization of water','W-380'),
 ('DEBYE_HUCKEL','デバイ・ヒュッケル理論','物理化学','イオンのまわりの電荷雲をボルツマン分布とポアソン方程式で求め、活量係数を出す理論','1923','確実','デバイ・ヒュッケルの式','Debye–Hückel theory','Computes activity coefficients from the ionic atmosphere obtained by combining the Boltzmann distribution with Poisson’s equation','Debye–Hückel theory','W-380'),
 ('BUTLER_VOLMER','バトラー・ボルマー式','物理化学','電極反応の電流が過電圧に指数関数的に依存する式。反応速度論と電気化学の合流点','1930','推定','バトラー・ボルマー式','Butler–Volmer equation','Electrode current depends exponentially on overpotential; where reaction kinetics meets electrochemistry','Butler–Volmer equation','W-380'),
 ('BEER_LAMBERT','ランベルト・ベールの法則','構造分光','吸光度は濃度と光路長に比例し、透過光は指数関数的に減る','1852','確実','ランベルト・ベールの法則','Beer–Lambert law','Absorbance is proportional to concentration and path length; transmitted light decays exponentially','Beer–Lambert law','W-380'),
 ('EINSTEIN_AB','アインシュタイン係数 A・B','原子物理','自然放出・誘導放出・吸収の係数。分光の強度と熱放射を結ぶ','1916','確実','アインシュタイン係数','Einstein coefficients A and B','Coefficients of spontaneous emission, stimulated emission and absorption; tie spectral intensities to thermal radiation','Einstein coefficients','W-380'),
 ('FRANCK_CONDON','フランク・コンドンの原理','量子化学','電子遷移の間、原子核はほぼ動かない。振動バンドの強度は振動波動関数の重なりで決まる','1926','確実','フランク＝コンドンの原理','Franck–Condon principle','Nuclei barely move during an electronic transition; vibronic band intensities follow vibrational wavefunction overlaps','Franck–Condon principle','W-380'),
 # W-381 なぎ 確率1
 ('PROB_AXIOMS','確率の公理（コルモゴロフ）','確率論','確率空間 (Ω, ℱ, P)。非負性・全確率1・可算加法性','1933','確実','確率の公理','Kolmogorov probability axioms','A probability space has a nonnegative countably additive measure of total mass one','Probability axioms','W-381'),
 ('EXPECTATION','期待値','確率論','可積分な確率変数の、確率で重み付けた平均 E[X]','1657','確実','期待値','Expected value','Probability-weighted mean of an integrable random variable','Expected value','W-381'),
 ('VARIANCE','分散','確率論','Var(X) = E[(X−E[X])²]。ばらつきの二次の尺度','1918','確実','分散 (確率論)','Variance','Second central moment E[(X−E[X])²], when finite','Variance','W-381'),
 ('BERNOULLI_DIST','ベルヌーイ分布','確率論','1回の成否を P(X=1)=p、P(X=0)=1−p で表す分布','1713','推定','ベルヌーイ分布','Bernoulli distribution','A binary outcome with probabilities p and 1−p','Bernoulli distribution','W-381'),
 ('BINOMIAL_DIST','二項分布','確率論','独立な n 回の成否試行における、成功回数の分布','1713','推定','二項分布','Binomial distribution','Number of successes in n independent Bernoulli trials','Binomial distribution','W-381'),
 ('POISSON_DIST','ポアソン分布','確率論','非負整数 k に確率 e^(−λ) λ^k/k! を与える計数分布','1837','確実','ポアソン分布','Poisson distribution','Count distribution with mass e^(−λ) λ^k/k!','Poisson distribution','W-381'),
 ('GAUSS_INTEGRAL','ガウス積分','解析','∫ exp(−x²/2) dx = √(2π)（実数全体）','1812','推定','ガウス積分','Gaussian integral','Integral of exp(−x²/2) over the real line equals √(2π)','Gaussian integral','W-381'),
 ('NORMAL_DIST','正規分布（ガウス分布）','確率論','平均 μ・分散 σ² の、釣鐘形の連続分布','1733','確実','正規分布','Normal distribution','Bell-shaped continuous distribution with mean μ and variance σ²','Normal distribution','W-381'),
 ('LLN','大数の法則','確率論','独立同分布の試行を重ねると、標本平均が期待値へ近づく極限定理','1713','確実','大数の法則','Law of large numbers','Sample means converge to the expectation under suitable iid integrability assumptions','Law of large numbers','W-381'),
 ('CLT','中心極限定理','確率論','独立同分布・有限の正の分散の下で、標準化した和が標準正規分布へ分布収束する','1810','確実','中心極限定理','Central limit theorem','Standardized iid sums converge in distribution to a standard normal law under finite positive variance','Central limit theorem','W-381'),
 ('ZETA_DIST','ゼータ分布','確率論／数論','s>1 で P(N=n) = n^(−s)/ζ(s) を与える、正の整数上の分布','1970','推定','ゼータ分布','Zeta distribution','A distribution on positive integers with mass n^(−s)/ζ(s), s>1','Zeta distribution','W-381'),
 ('COPRIME_PROB','互いに素な整数対の密度','確率論／数論','ランダムな整数対が互いに素である確率の極限は 6/π²','1881','確実','互いに素 (整数論)','Coprime pair density','Limiting probability 6/π² for two independent uniform integers to be coprime','Coprime integers','W-381'),
 # W-382 かなめ 確率2（CLT は W-381 と重複のため W-381 側を採用）
 ('LEAST_SQUARES','誤差論と最小二乗法','統計学','観測誤差の二乗和を最小にする推定。ルジャンドル（1805）が発表し、ガウス（1809）が誤差の確率論で裏づけた','1805','確実','最小二乗法','Theory of errors and least squares','Estimation by minimising the sum of squared observational errors; published by Legendre (1805) and grounded in probability by Gauss (1809)','Least squares','W-382'),
 ('MLE','尤度関数と最尤推定','統計学','観測データを固定してパラメータの関数とみなす尤度 L(θ) と、その最大化による推定原理（フィッシャー）','1922','確実','最尤推定','Likelihood function and maximum likelihood estimation','Estimation principle maximising the likelihood L(θ) = p(x|θ) over model parameters (Fisher)','Maximum likelihood estimation','W-382'),
 ('MARKOV_CHAIN','マルコフ連鎖','確率論','次の状態が今の状態だけで決まる確率過程。独立でない変数にも大数の法則が成り立つことを示すために作られた','1906','確実','マルコフ連鎖','Markov chain','A random process whose next state depends only on the current one; introduced to show the law of large numbers holds for dependent variables','Markov chain','W-382'),
 ('RANDOM_WALK','ランダムウォーク','確率論','毎回ランダムな一歩を足していく過程。n 歩後の広がりは √n に比例する','1905','確実','ランダム・ウォーク','Random walk','A process that adds an independent random step each time; after n steps the spread grows like √n','Random walk','W-382'),
 ('BROWNIAN','ブラウン運動の理論（アインシュタインの関係式）','統計力学','微粒子の平均二乗変位は時間に比例し、拡散係数は D = k_B T/(6πηa)。原子の実在を測れる形にした','1905','確実','ブラウン運動','Brownian motion theory (Einstein relation)',"A particle's mean squared displacement grows linearly in time with D = k_B T/(6πηa); made the reality of atoms measurable",'Brownian motion','W-382'),
 ('MAXWELL_DIST','マクスウェル分布','統計力学','気体分子の速度分布。各成分が正規分布になる、物理で最初の統計法則','1860','確実','マクスウェル分布','Maxwell distribution','Velocity distribution of gas molecules, each component normally distributed; the first statistical law in physics','Maxwell–Boltzmann distribution','W-382'),
 ('MAXENT','最大エントロピー原理','情報理論','分かっている制約だけを満たし、それ以外は最も偏りのない分布を選ぶ原理（ジェインズ）','1957','確実','最大エントロピー原理','Principle of maximum entropy','Choose the least biased distribution consistent with the known constraints (Jaynes)','Principle of maximum entropy','W-382'),
 # W-383 みお 確率3（大数の法則は W-381 の LLN を採用）
 ('CONDITIONAL_PROB','条件付き確率','確率論','事象 B が起きたもとでの A の確率 P(A|B) = P(A∩B)/P(B) の定義','1933','確実','条件付き確率','Conditional probability','Probability of event A given B has occurred, defined as P(A|B) = P(A∩B)/P(B)','Conditional probability','W-383'),
 ('BAYES_THEOREM','ベイズの定理','確率論','条件付き確率の対称性から、事前確率と事後確率を結ぶ等式 P(A|B) = P(B|A)P(A)/P(B)','1763','確実','ベイズの定理',"Bayes' theorem",'Identity relating conditional and marginal probabilities, P(A|B) = P(B|A)P(A)/P(B)',"Bayes' theorem",'W-383'),
 ('BAYESIAN_INFERENCE','ベイズ推定（事後分布の更新）','統計学','事前分布と尤度から、データ観測後の事後分布へと信念を更新する統計推論の枠組み','1774','確実','ベイズ推定','Bayesian inference','Statistical inference framework updating prior beliefs to a posterior distribution via Bayes’ theorem','Bayesian inference','W-383'),
 ('FISHER_INFO','フィッシャー情報量','統計学','対数尤度の勾配（スコア）の分散として測る、データが含むパラメータの情報量 I(θ)','1925','確実','フィッシャー情報量','Fisher information','Variance of the score function, measuring the information data carries about a parameter θ','Fisher information','W-383'),
 ('KL_DIVERGENCE','カルバック・ライブラー情報量','情報理論','二つの確率分布 P, Q の非対称な差異を測る相対エントロピー D_KL(P||Q)','1951','確実','カルバック・ライブラー情報量','Kullback–Leibler divergence','Relative entropy D_KL(P||Q) measuring the directed information divergence between two distributions','Kullback–Leibler divergence','W-383'),
 ('CRAMER_RAO','クラメール・ラオの限界','統計学','任意の不偏推定量の分散が、フィッシャー情報量の逆数 1/I(θ) 未満にはなれないという情報限界','1945','確実','クラメール・ラオの限界','Cramér–Rao bound','Fundamental lower bound: any unbiased estimator has variance at least 1/I(θ)','Cramér–Rao bound','W-383'),
 ('MCMC','マルコフ連鎖モンテカルロ法（MCMC）','計算物理','目標分布を定常分布に持つマルコフ連鎖を構成し、高次元分布から標本を抽出する手法','1953','確実','マルコフ連鎖モンテカルロ法','Markov chain Monte Carlo (MCMC)','Sampling method constructing a Markov chain whose stationary distribution matches a target distribution','Markov chain Monte Carlo','W-383'),
]

# (始点, 終点, 種別, 根拠, 年, 年確度, basis_en, 出所)
EDGES = [
 # W-378 (15: C10→IDEAL_GAS_LAW は不採用)
 ('DALTON_ATOMIC','ATOMIC_MASS','定義','原子ごとに固有の相対質量があるという原子説に基づき、基準原子に対する相対原子量の尺度が定義された','1803','確実','Atomic theory established a relative atomic mass scale by assigning characteristic masses to atoms of each element','W-378'),
 ('DALTON_ATOMIC','AVOGADRO_LAW','導出','整数比結合の原子説とゲー＝リュサックの気体反応の法則を両立させるため、二原子分子の概念と等体積・等分子数が導かれた','1811','確実',"Reconciling Dalton's integer-ratio atoms with Gay-Lussac's gas volume ratios led Avogadro to diatomic molecules and equal numbers in equal volumes",'W-378'),
 ('ATOMIC_MASS','C04','近似','メンデレーエフは原子量の昇順と性質の周期性から周期表を構築した（厳密な配列基準は後に原子番号へ更新）','1869','確実','Mendeleev arranged the periodic table approximately by increasing atomic weight before atomic number became the exact ordering parameter','W-378'),
 ('AVOGADRO_LAW','IDEAL_GAS_LAW','導出','ボイルの法則・シャルルの法則にアボガドロの物質量比例則を統合し、状態方程式 PV = nRT が導出された','1834','確実',"Clapeyron combined Boyle's and Charles's laws with Avogadro's molar proportionality to derive the ideal gas law PV = nRT",'W-378'),
 ('IDEAL_GAS_LAW','GAS_CONSTANT_R','定義','理想気体の状態方程式 PV = nRT における普遍的な比例定数として、気体定数 R が定義された','1834','確実','The gas constant R is defined as the universal proportionality constant in the ideal gas equation of state PV = nRT','W-378'),
 ('AVOGADRO_LAW','AVOGADRO_NA','定義','基準状態における1モルの気体の分子数を実体化する定数として、アボガドロ定数 N_A の概念が定義された（ペランが命名・精密測定）','1909','確実',"Avogadro's hypothesis of equal particle counts per molar volume motivated defining and measuring Avogadro's constant N_A (named by Perrin)",'W-378'),
 ('AVOGADRO_NA','GAS_CONSTANT_R','導出','1粒子あたりのエネルギー換算 k_B に1モルあたりの粒子数 N_A を掛けることで、巨視的な気体定数 R = N_A k_B が導出される','1900','確実',"Multiplying the single-particle Boltzmann constant k_B by Avogadro's constant N_A derives the macroscopic gas constant R = N_A k_B",'W-378'),
 ('kB','GAS_CONSTANT_R','導出','統計力学のボルツマン定数 k_B から、1モルあたりの換算定数 R = N_A k_B が導出される（2019年のSI定義では両者は厳密に結合）','1900','確実',"The macroscopic gas constant R = N_A k_B is derived from the microscopic Boltzmann constant k_B scaled by N_A (exactly linked in the 2019 SI)",'W-378'),
 ('FARADAY_LAWS','FARADAY_F','定義','1モルの1価イオンを電気分解するのに必要な電気量（96485 C/mol）として、ファラデー定数 F が定義された','1834','確実',"Faraday's laws of electrolysis define the Faraday constant F as the charge required per mole of univalent ions",'W-378'),
 ('AVOGADRO_NA','FARADAY_F','導出','1モルの電子数 N_A と素電荷 e の積として、ファラデー定数 F = N_A e が導出される','1913','確実',"Multiplying Avogadro's constant N_A by the elementary charge e derives the Faraday constant F = N_A e",'W-378'),
 ('e','FARADAY_F','導出','素電荷 e を1モル分（N_A 倍）集めた巨視的な電荷定数として、F = N_A e が導出される','1913','確実','The Faraday constant F = N_A e is derived as the molar sum of the elementary charge e','W-378'),
 ('AVOGADRO_NA','MOLE','定義','2019年のSI再定義により、1モルは厳密に N_A = 6.02214076×10²³ 個の要素粒子を含む物質量として定義された','2019','確実','The 2019 SI redefinition defines the mole by fixing the exact numerical value of the Avogadro constant N_A','W-378'),
 ('ATOMIC_MASS','MOLAR_MASS','導出','相対原子量 A_r にモル質量定数 M_u を掛けることで、秤量できるモル質量 M = A_r M_u が導出される','1961','推定','Multiplying relative atomic mass A_r by the molar mass constant M_u yields the weighable molar mass M = A_r M_u','W-378'),
 ('AVOGADRO_NA','MOLAR_MASS','導出','原子1個の質量 m_a にアボガドロ定数 N_A を掛けることで、1モルあたりの質量 M = N_A m_a が導出される','1909','推定',"Molar mass M = N_A m_a is derived by scaling a single atom's mass by Avogadro's constant N_A",'W-378'),
 ('C09','IDEAL_GAS_LAW','導出','相互作用のない古典理想気体の分配関数 Z から F = −k_B T ln Z を経て、PV = N k_B T = nRT が導出される','1902','確実','Evaluating the classical ideal-gas partition function Z yields F = −k_B T ln Z, from which PV = nRT follows','W-378'),
 # W-379 (22)
 ('Rinf','MOSELEY','近似','水素様準位から ν ≈ cR∞(Z−σ)²(1/n_f² − 1/n_i²)。内殻遮蔽 σ を近似として、√ν と Z の直線関係が説明される','1913','確実','Hydrogenic levels give ν ≈ cR∞(Z−σ)²(1/n_f² − 1/n_i²); approximate core screening explains the linear relation of √ν to Z','W-379'),
 ('MOSELEY','C04','導出','特性X線系列の順序から元素の原子番号を実験的に確定し、原子量順の逆転（Co/Ni 等）を解消した。現代の並び順の根拠','1913','確実','Characteristic X-ray sequences establish atomic-number ordering, resolving mass-order inversions such as Co/Ni','W-379'),
 ('C03','E_CONFIG','導出','各スピン軌道の占有数は0または1で、同じ空間軌道には逆スピンの2個まで。占有の許される集合を制限する','1925','確実','Each spin orbital has occupation 0 or 1; a spatial orbital accommodates at most two opposite-spin electrons','W-379'),
 ('C01','E_CONFIG','近似','多電子ハミルトニアンの固有状態を、中心場・独立電子近似で軌道の占有として表す（相関による配置の混合がある）','1928','推定','Central-field and independent-electron approximations represent many-electron states by orbital occupations; correlation mixes configurations','W-379'),
 ('E_CONFIG','C04','近似','価電子配置の反復が主族元素の周期性を説明する（ブロックの理想的な充填順には Cr/Cu 等の例外がある）','1925','推定','Recurring valence configurations explain main-group periodicity, subject to filling-order exceptions such as Cr and Cu','W-379'),
 ('E_CONFIG','OCTET','近似','主族元素の閉じた ns²np⁶ 配置が、8電子則の背景にある（2電子・電子不足・超原子価などの例外は残る）','1925','推定','Closed ns²np⁶ valence shells motivate the octet heuristic; duet, electron-deficient and hypervalent exceptions remain','W-379'),
 ('C01','ION_ENERGY','導出','同じ核電荷 Z での基底状態のエネルギー差 I = E_Z(N−1) − E_Z(N)。水素では hcR_H になる','1926','推定','I = E_Z(N−1) − E_Z(N) for ground states at fixed nuclear charge; hydrogen gives hcR_H','W-379'),
 ('C01','ELEC_AFF','導出','EA = E_Z(N) − E_Z(N+1)。安定な負イオンの全エネルギーの差であり、単一軌道の固有値とは一般に一致しない','1926','推定','EA = E_Z(N) − E_Z(N+1); a total-energy difference, not generally a single orbital eigenvalue','W-379'),
 ('E_CONFIG','ION_ENERGY','近似','遮蔽・有効核電荷・占有殻からイオン化エネルギーの周期傾向を説明する（Be/B、N/O の逆転は副殻と対電子反発を要する）','1925','推定','Screening, effective nuclear charge and shell occupation explain ionization trends; subshell and pairing effects account for exceptions','W-379'),
 ('E_CONFIG','ELEC_AFF','近似','空いた価電子軌道への電子付加で安定化するが、閉殻・半閉殻や反発で例外が出る（Cl の電子親和力が F より大きい）','1934','推定','Attachment to available valence orbitals can stabilize atoms, with shell and repulsion exceptions such as Cl versus F','W-379'),
 ('C01','BOND_DISS_EN','導出','指定した解離チャネルについて D_e = E_フラグメント − E_分子。零点振動の補正で D_0、熱補正で結合解離エンタルピーになる','1926','推定','For a specified dissociation channel, D_e = E_fragments − E_molecule; zero-point and thermal corrections give D_0 and the dissociation enthalpy','W-379'),
 ('BOND_DISS_EN','EN_PAULING','定義','ポーリングの相対尺度は、異核結合 AB の解離エネルギーから同核 AA/BB の基準値を引いた余剰安定化の平方根を用いる','1932','確実',"Pauling's relative scale uses the square root of the excess heteronuclear dissociation energy above a homonuclear reference",'W-379'),
 ('ION_ENERGY','EN_MULLIKEN','定義','マリケン尺度 χ = (I + EA)/2 で、イオン化エネルギー I が定義量の半分を担う','1934','確実','Ionization energy supplies one half of χ = (I + EA)/2, using consistent states and units','W-379'),
 ('ELEC_AFF','EN_MULLIKEN','定義','放出を正とする電子親和力 EA を I と平均する。ポーリングの無次元尺度とは別の尺度','1934','確実','Positive-release EA is averaged with I; the resulting energy scale differs from the dimensionless Pauling scale','W-379'),
 ('C06','COVALENT','導出','H₂ の二中心 LCAO で結合性・反結合性の組合せができ、結合性軌道の占有と全エネルギー曲線の極小が結合の根拠になる','1932','推定','For H₂, two-center LCAO gives bonding and antibonding combinations; occupation and the total-energy minimum explain bonding','W-379'),
 ('C06','BOND_ORDER','定義','単純な MO 占有から結合次数 BO = (N_b − N_a)/2 が定義される（H₂ は1、He₂ の単純模型は0）','1932','推定','Simple MO occupancy defines BO = (N_b − N_a)/2, giving 1 for H₂ and 0 for He₂ in this model','W-379'),
 ('coulomb','IONIC','近似','点イオンの引力 U = q₁q₂/(4πε₀r) がイオン結合の模型。格子ではマーデルング和と短距離反発が要る','1916','推定','Point-ion Coulomb attraction models ionic binding; lattices require a Madelung sum and short-range repulsion','W-379'),
 ('ION_ENERGY','BORN_HABER','導出','NaCl なら生成エンタルピーは、昇華 + ½D(Cl₂) + I(Na) − EA(Cl) + 格子生成エンタルピー。I は気相で陽イオンを作る熱化学ステップ','1919','推定','For NaCl, the formation enthalpy is sublimation plus half the Cl₂ dissociation plus I(Na) minus EA(Cl) plus lattice formation enthalpy','W-379'),
 ('ELEC_AFF','BORN_HABER','導出','同じ閉路で電子付加は −EA（放出を正とする規約）。気相付加の代償と格子の安定化を分けて数える','1919','推定','Electron attachment contributes −EA in the positive-release convention, separate from lattice stabilization','W-379'),
 ('C06','BAND_METAL','近似','有限個の等価軌道の LCAO／タイトバインディングを周期鎖へ拡張すると E(k) = ε₀ − 2t cos(ka)。無限の極限でバンドになる','1928','推定','Periodic tight binding extends LCAO: E(k) = ε₀ − 2t cos(ka), becoming a band in the large-N limit','W-379'),
 ('C07','BAND_METAL','導出','格子の並進群の指標 exp(ik·R) でブロッホ状態を分類し、周期ハミルトニアンを k ごとにブロック化する','1928','確実','Translation-group characters exp(ik·R) classify Bloch states and block-diagonalize a periodic Hamiltonian by k','W-379'),
 ('BAND_METAL','METALLIC_BOND','近似','部分的に充填されたバンドと非局在電子のエネルギー低下から、金属の凝集をモデル化する（イオン芯の反発なども必要）','1928','推定','Delocalized band states model metallic cohesion; partial filling alone does not determine cohesion without ionic and interaction terms','W-379'),
 # W-380 (20: ENTROPY_INFO→THIRD_LAW は ENTROPY→THIRD_LAW へ付け替え)
 ('ENTROPY','C10','導出','孤立系でエントロピーが減らない（第二法則）ことを、定温定圧の系と熱浴に当てはめると、ΔG = ΔH − TΔS ≤ 0 が自発変化の条件になる（ギブズ）','1876','確実','Applying the second law to a system plus heat bath at constant T and P gives ΔG = ΔH − TΔS ≤ 0 as the criterion for spontaneity (Gibbs)','W-380'),
 ('C10','VANT_HOFF','導出','ギブズ・ヘルムホルツの式 ∂(G/T)/∂T = −H/T² を ΔG° = −RT ln K に当てはめると、d ln K/dT = ΔH°/(RT²) が出る','1884','確実','Applying the Gibbs–Helmholtz relation to ΔG° = −RT ln K gives d ln K/dT = ΔH°/(RT²)','W-380'),
 ('C11','VANT_HOFF','導出','平衡定数 K の対数を温度で微分したものが、ファントホッフの式そのもの（K の温度依存の法則）','1884','確実',"The van 't Hoff equation is the temperature derivative of ln K: the law governing how K changes with temperature",'W-380'),
 ('VANT_HOFF','C13','類比','アレニウス（1889）は、速度定数の温度依存をファントホッフの平衡定数の式になぞらえて k = A exp(−E_a/RT) と置いた','1889','確実',"Arrhenius (1889) modelled the temperature dependence of the rate constant on van 't Hoff's equation for the equilibrium constant",'W-380'),
 ('VANT_HOFF','KW','導出','水の電離は吸熱なので K_w は高温ほど大きい。100 °C では中性の pH が約 6.1 になる','1894','推定','Water autoionization is endothermic, so K_w grows with temperature; at 100 °C neutral water has pH about 6.1','W-380'),
 ('VANT_HOFF','HABER_BOSCH','導出','アンモニア合成は発熱反応で、平衡定数 K は高温ほど下がる。速さのための高温と収率が両立しないため、高圧と触媒で中温運転する設計になった','1909','推定','Ammonia synthesis is exothermic, so K falls at high temperature; because speed and yield conflict, the process was designed for moderate temperature with high pressure and a catalyst','W-380'),
 ('MASS_ACTION','C11','導出','正反応と逆反応の速さが等しいという条件から、平衡定数が速度定数の比 K = k_f/k_b として出る（グルベル・ヴォーゲ、1864）','1864','確実','Setting forward and reverse rates equal yields the equilibrium constant as a ratio of rate constants, K = k_f/k_b (Guldberg and Waage, 1864)','W-380'),
 ('ENTROPY','THIRD_LAW','導出','S = k_B ln W と書けば、基底状態が縮退していない（W = 1）とき、絶対零度で S = 0 になる（プランクによる第三法則の言い換え、1911）','1911','確実',"With S = k_B ln W, a non-degenerate ground state (W = 1) gives S = 0 at absolute zero (Planck's 1911 form of the third law)",'W-380'),
 ('THIRD_LAW','C11','導出','絶対エントロピーが熱測定から決まるので、ΔG° = ΔH° − TΔS° を通じて平衡定数を熱データだけで計算できる（ネルンストの動機）','1906','確実',"Because absolute entropies follow from calorimetry, equilibrium constants can be computed from thermal data alone via ΔG° = ΔH° − TΔS° (Nernst's motivation)",'W-380'),
 ('C11','KW','定義','K_w は水の自己電離 H₂O ⇌ H⁺ + OH⁻ に対する平衡定数として定義される','1894','推定',"K_w is defined as the equilibrium constant of water's self-ionization H₂O ⇌ H⁺ + OH⁻",'W-380'),
 ('KW','C14','導出','[H⁺] = [OH⁻] と置くと、中性の pH = −½ log₁₀ K_w。25 °C で 7.00','1909','確実','Setting [H⁺] = [OH⁻] gives the neutral pH = −½ log₁₀ K_w, which is 7.00 at 25 °C','W-380'),
 ('C09','DEBYE_HUCKEL','近似','イオンの分布をボルツマン因子で与え、ポアソン方程式と組み合わせて線形化すると、遮蔽長と活量係数 ln γ ∝ −√I が出る','1923','確実','Giving the ion distribution by Boltzmann factors, combining with Poisson’s equation and linearising yields the screening length and activity coefficients ln γ ∝ −√I','W-380'),
 ('coulomb','DEBYE_HUCKEL','導出','イオン間のクーロン相互作用が、遮蔽された電位 e^{−κr}/r に変わることが理論の中身','1923','確実',"The theory's content is that the Coulomb interaction between ions becomes the screened potential e^{−κr}/r",'W-380'),
 ('DEBYE_HUCKEL','C14','近似','pH は濃度でなく活量で定義されるため、薄い溶液ではデバイ・ヒュッケルの活量係数で pH と [H⁺] が結ばれる','1923','推定','Because pH is defined by activity rather than concentration, Debye–Hückel activity coefficients link pH to [H⁺] in dilute solutions','W-380'),
 ('C13','BUTLER_VOLMER','導出','活性化障壁の高さが電極電位で ±αnFη だけずれるとして遷移状態理論の速度式に入れると、電流と過電圧の指数関係が出る','1930','推定','Shifting the activation barrier by ±αnFη with the electrode potential in the transition-state rate expression gives the exponential current–overpotential relation','W-380'),
 ('C12','BEER_LAMBERT','導出','薄い層ごとに一定割合が吸収される dI/dx = −εcI を解くと指数減衰になり、対数を取ると吸光度が濃度に比例する','1852','確実','Solving dI/dx = −εcI gives exponential decay; taking the logarithm makes absorbance proportional to concentration','W-380'),
 ('EINSTEIN_AB','planck_law','導出','吸収・誘導放出・自然放出の釣り合いと、熱平衡の占有数を組み合わせると、プランクの放射則が出る（アインシュタイン、1916）','1916','確実',"Balancing absorption, stimulated emission and spontaneous emission against thermal-equilibrium populations reproduces Planck's radiation law (Einstein, 1916)",'W-380'),
 ('C01','EINSTEIN_AB','導出','量子力学の時間依存摂動から B 係数は遷移双極子モーメントの二乗で書け、A 係数も放射の量子論から出る（ディラック、1927）','1927','確実','Time-dependent perturbation theory writes the B coefficient as the squared transition dipole moment, and the quantum theory of radiation gives the A coefficient (Dirac, 1927)','W-380'),
 ('EINSTEIN_AB','BEER_LAMBERT','導出','モル吸光係数 ε は、吸収の B 係数（吸収断面積）と分子数密度の積として微視的に与えられる','1927','推定','The molar absorption coefficient ε follows microscopically from the absorption B coefficient (cross-section) times the number density','W-380'),
 ('C05','FRANCK_CONDON','導出','核と電子の運動の分離のもとで、電子遷移の強度は振動波動関数の重なり積分の二乗（フランク・コンドン因子）に比例する（コンドン、1928）','1928','確実','Under the separation of nuclear and electronic motion, electronic transition intensities scale with the squared overlap of vibrational wavefunctions, the Franck–Condon factor (Condon, 1928)','W-380'),
 # W-381 (22)
 ('PROB_AXIOMS','EXPECTATION','定義','測度 P から E[X] = ∫ X dP を定義する。離散なら ΣxP(X=x)、密度なら ∫xf(x)dx が特別な場合','1933','確実','Define E[X] = ∫ X dP for integrable X; sums and density integrals are special cases','W-381'),
 ('EXPECTATION','VARIANCE','定義','Var(X) = E[X²] − E[X]²。中心化した確率変数の二次モーメントとして定義される','1918','推定','Variance is the second central moment, E[X²] − E[X]², when finite','W-381'),
 ('BERNOULLI_DIST','BINOMIAL_DIST','導出','独立なベルヌーイ試行の和 S_n について、k 個の成功位置が C(n,k) 通りあるので P(S_n=k) = C(n,k) p^k (1−p)^(n−k)','1713','推定','Independence gives the probability of each success pattern, and C(n,k) such patterns yield the binomial mass','W-381'),
 ('BERNOULLI_DIST','EXPECTATION','導出','この具体例では E[X] = 0(1−p) + 1·p = p。一般の期待値の起源を意味するものではない','1713','推定','For a Bernoulli variable, E[X] = p by the weighted sum; not a claim about the historical origin of expectation','W-381'),
 ('BERNOULLI_DIST','VARIANCE','導出','X² = X なので Var(X) = p − p² = p(1−p)','1918','推定','Since X² = X, Var(X) = p(1−p)','W-381'),
 ('BINOMIAL_DIST','POISSON_DIST','近似','n→∞、p=λ/n、k 固定で、二項分布の確率は e^(−λ) λ^k/k! へ収束する。分布の極限がポアソン分布','1837','確実','For n→∞ and p=λ/n, the binomial mass converges to e^(−λ) λ^k/k! at each fixed k','W-381'),
 ('BINOMIAL_DIST','NORMAL_DIST','近似','固定した 0<p<1、n→∞ で、標準化した成功回数は N(0,1) へ収束する（ド・モアブル 1733 は p=1/2、ラプラスが一般化）','1733','確実','Standardized binomial counts converge to N(0,1); de Moivre treated p=1/2 in 1733, later generalized by Laplace','W-381'),
 ('C12','POISSON_DIST','導出','指数関数のテイラー級数 Σ λ^k/k! = exp(λ) から、正規化定数 exp(−λ) が一意に決まる。単に e が現れる関係ではない','1837','推定','The exponential series sums to exp(λ), fixing the unique normalizing factor exp(−λ)','W-381'),
 ('C12','GAUSS_INTEGRAL','導出','I² を極座標に変換すると、半径方向の積分は exp(−r²/2) の微分から1になる','1812','推定','After squaring and changing to polar coordinates, the radial integral is one by the derivative of exp(−r²/2)','W-381'),
 ('PI','GAUSS_INTEGRAL','導出','I² = ∫₀^{2π} dθ ∫₀^∞ r exp(−r²/2) dr = 2π。角度積分の全周 2π が値を決め、I>0 から I = √(2π)','1812','推定','Squaring the integral and integrating over the full angle 2π gives I² = 2π, so I = √(2π)','W-381'),
 ('GAUSS_INTEGRAL','NORMAL_DIST','導出','x = μ + σz と置くと密度の積分は σ√(2π)。したがって正規化係数 1/(σ√(2π)) が決まる','1812','推定','The Gaussian integral with x = μ + σz fixes the density normalization 1/(σ√(2π))','W-381'),
 ('VARIANCE','LLN','導出','独立同分布で有限の分散 σ² なら Var(平均) = σ²/n で、チェビシェフの不等式から標本平均の期待値への確率収束が出る（弱法則の十分条件）','1867','推定',"For iid finite-variance variables, Chebyshev's inequality bounds deviations of the sample mean by σ²/(nε²), proving the weak law",'W-381'),
 ('BINOMIAL_DIST','LLN','導出','ベルヌーイ試行の相対度数 S_n/n が p へ確率収束する。1713年のベルヌーイの定理はこの特殊形','1713','確実','The Bernoulli frequency S_n/n converges in probability to p, the historical special case of the weak law','W-381'),
 ('CLT','NORMAL_DIST','導出','独立同分布の和の特性関数は原点まわりで展開でき、標準化した和の特性関数は exp(−t²/2) へ収束する。これは標準正規分布の特性関数','1810','推定','The characteristic function of a standardized iid sum tends to exp(−t²/2), identifying the standard normal limiting law','W-381'),
 ('LLN','MONTE_CARLO','導出','独立同分布の標本で積分を標本平均で推定すると、大数の法則が一致性を保証する。有限の分散なら標準誤差は σ/√n','1949','推定','The law of large numbers guarantees consistency of iid Monte Carlo sample-mean estimates','W-381'),
 ('BINOMIAL_DIST','BUFFON','導出','独立に同条件で針を n 回投げると、交差回数 K は二項分布 Bin(n, 2l/(πd)) に従う','1812','推定','For n independent short-needle throws, the crossing count is binomial with p = 2l/(πd)','W-381'),
 ('LLN','BUFFON','導出','交差の頻度 K/n → 2l/(πd) なら、逆数の連続性から π の推定量 2ln/(dK) が π へ収束する','1812','推定','The crossing frequency converges to p>0; the reciprocal estimator 2ln/(dK) is then consistent for π','W-381'),
 ('ZETA','ZETA_DIST','定義','実数 s>1 で Σ n^(−s) = ζ(s) が有限で正なので、確率質量を ζ(s) で割って正規化する（解析接続の値は使わない）','1970','推定','For real s>1, the positive convergent zeta series provides the normalizer of n^(−s)','W-381'),
 ('ZETA2','COPRIME_PROB','導出','メビウス反転で、互いに素な整数対の割合は Σ μ(d)/d² = 1/ζ(2) = 6/π² へ収束する','1881','確実','Möbius inversion and dominated convergence give the limiting coprime density 1/ζ(2) = 6/π²','W-381'),
 ('PRIMES','COPRIME_PROB','導出','有限個の素数については中国式剰余定理から密度が Π(1 − p^(−2)) となり、残りの素数の寄与は Σ 1/p² で抑えられて、極限はオイラー積の逆数になる','1881','推定','The CRT gives a finite product over primes; the summable tail bound justifies the infinite product','W-381'),
 ('ZETA_DIST','EXPECTATION','導出','N がゼータ分布なら、s>2 で E[N] = ζ(s−1)/ζ(s)。1<s≤2 では発散する','1970','推定','The mean of a zeta-distributed integer is ζ(s−1)/ζ(s) for s>2 and diverges otherwise','W-381'),
 ('ZETA_DIST','VARIANCE','導出','s>3 で Var(N) = ζ(s−2)/ζ(s) − [ζ(s−1)/ζ(s)]²。2<s≤3 では平均は有限・分散は無限','1970','推定','For s>3 the variance is ζ(s−2)/ζ(s) − [ζ(s−1)/ζ(s)]²; the second moment diverges for s≤3','W-381'),
 # W-382 (15: CLT→NORMAL_DIST は W-381 と重複のため W-381 側を採用)
 ('LLN','CLT','近似','大数の法則が平均の収束先を述べ、中心極限定理はそのまわりの揺らぎ（1/√n の大きさと釣鐘の形）を述べる、一段細かい近似','1810','推定','The law of large numbers gives where the mean converges; the CLT refines it by describing the fluctuations around that limit','W-382'),
 ('NORMAL_DIST','LEAST_SQUARES','導出','誤差が正規分布に従うと仮定すると、最も確からしい推定値は誤差の二乗和を最小にするものになる（ガウス、1809）','1809','確実','If errors are normally distributed, the most probable estimate is the one minimising the sum of squared errors (Gauss, 1809)','W-382'),
 ('CLT','LEAST_SQUARES','導出','誤差が多数の小さな原因の和なら、中心極限定理で正規分布に近づくので、標本が大きいとき最小二乗法が正当化される（ラプラス、1810〜1812）','1811','推定','If each error is the sum of many small causes, the CLT makes it nearly normal, which justifies least squares for large samples (Laplace, 1810–1812)','W-382'),
 ('MLE','LEAST_SQUARES','導出','正規誤差のもとで尤度を最大化することは、二乗和を最小化することと同じ。ガウスの1809年の論法は最尤原理の先駆','1809','推定',"Under normal errors, maximising the likelihood is the same as minimising the sum of squares; Gauss's 1809 argument anticipated maximum likelihood",'W-382'),
 ('CLT','MLE','導出','スコア（対数尤度の微分）の和に中心極限定理を当てると、最尤推定量は標本が大きいとき正規分布に近づく（漸近正規性）','1925','推定','Applying the CLT to the sum of scores shows that the maximum-likelihood estimator is asymptotically normal','W-382'),
 ('MARKOV_CHAIN','RANDOM_WALK','定義','ランダムウォークは、増分が独立で今の位置だけで次が決まる、マルコフ連鎖の代表例として位置づけられる','1906','推定','A random walk is the standard example of a Markov chain: independent increments, next position fixed by the current one','W-382'),
 ('CLT','RANDOM_WALK','導出','n 歩後の位置は独立な歩幅の和なので、中心極限定理により平均0・分散 nσ² の正規分布に近づく','1905','推定','The position after n steps is a sum of independent steps, so by the CLT it approaches a normal distribution with mean 0 and variance nσ²','W-382'),
 ('RANDOM_WALK','BROWNIAN','近似','歩幅と時間刻みを小さくする連続極限で、ランダムウォークは拡散方程式に従い、平均二乗変位が 2Dt になる','1905','確実','In the continuum limit of small steps and short times, the random walk obeys the diffusion equation with mean squared displacement 2Dt','W-382'),
 ('C09','BROWNIAN','導出','浸透圧（ボルツマン分布にもとづく）の勾配とストークス抵抗の釣り合いから、拡散係数 D = k_B T/(6πηa) が出る（アインシュタイン、1905）','1905','確実','Balancing the osmotic-pressure gradient (from the Boltzmann distribution) against Stokes drag gives D = k_B T/(6πηa) (Einstein, 1905)','W-382'),
 ('BROWNIAN','AVOGADRO_NA','導出','アインシュタインの関係式に測った D・η・a・T を入れると N_A = RT/(6πηaD) が決まる。ペラン（1908〜1909）がこれで原子の実在を示した','1908','確実','Inserting measured D, η, a and T into the Einstein relation fixes N_A = RT/(6πηaD); Perrin (1908–1909) used this to establish the reality of atoms','W-382'),
 ('C09','MAXWELL_DIST','導出','運動エネルギー mv²/2 にボルツマン因子を当てると、速度の各成分が分散 k_B T/m の正規分布になる（ボルツマン、1868・1877）','1868','確実','Applying the Boltzmann factor to the kinetic energy mv²/2 makes each velocity component normally distributed with variance k_B T/m (Boltzmann, 1868 and 1877)','W-382'),
 ('NORMAL_DIST','MAXWELL_DIST','類比','マクスウェル（1860）は、ハーシェルが誤差の法則を導いた論法（等方性と成分の独立性）を、分子の速度にそのまま借りた','1860','確実',"Maxwell (1860) borrowed Herschel's derivation of the error law (isotropy plus independence of components) and applied it to molecular velocities",'W-382'),
 ('ENTROPY_INFO','MAXENT','定義','最大エントロピー原理は、シャノンのエントロピー −Σ p log p を制約のもとで最大化する手続きとして定義される','1957','確実','The maximum-entropy principle is defined as maximising Shannon entropy −Σ p log p subject to constraints','W-382'),
 ('MAXENT','C09','導出','エネルギーの平均だけを制約としてエントロピーを最大化すると、ボルツマン分布と分配関数 Z が出る（ジェインズ、1957）','1957','確実','Maximising entropy with only the mean energy fixed yields the Boltzmann distribution and the partition function Z (Jaynes, 1957)','W-382'),
 ('MAXENT','NORMAL_DIST','導出','平均と分散だけを固定して実数上でエントロピーを最大化すると、正規分布が出る','1957','推定','Maximising entropy on the real line with only mean and variance fixed yields the normal distribution','W-382'),
 # W-383 (12: LLN への重複2件は W-381 側を採用、LIKELIHOOD_MLE は MLE へ統合)
 ('CONDITIONAL_PROB','BAYES_THEOREM','導出','条件付き確率の定義 P(A∩B) = P(A|B)P(B) = P(B|A)P(A) の対称性から、ベイズの定理が代数的に導出される','1763','確実',"Bayes' theorem follows algebraically from the symmetry of the definition of conditional probability",'W-383'),
 ('BAYES_THEOREM','BAYESIAN_INFERENCE','定義','ベイズの定理を、固定された数式から「事前分布→尤度→事後分布」という信念更新の推論規則として位置づけ定義した','1774','確実',"Bayesian inference defines statistical belief updating by applying Bayes' theorem to transform a prior and likelihood into a posterior",'W-383'),
 ('BAYESIAN_INFERENCE','MLE','近似','一様な事前分布のもとでの事後確率の最大化（MAP推定）や大標本の極限において、最尤推定がベイズ推定の極限・近似として一致する','1922','推定','Maximum likelihood estimation coincides with the mode of the Bayesian posterior under a flat prior, and in the large-sample limit','W-383'),
 ('MLE','FISHER_INFO','定義','対数尤度のパラメータ微分（スコア関数）の分散として、フィッシャー情報量 I(θ) が定義される','1925','確実','Fisher information I(θ) is defined as the variance of the score function (derivative of the log-likelihood)','W-383'),
 ('ENTROPY_INFO','KL_DIVERGENCE','定義','シャノン情報量 −log q(x) と −log p(x) の期待値の差（相対エントロピー）として、KL情報量 D_KL(P||Q) が定義される','1951','確実','Kullback–Leibler divergence is defined as the expected excess Shannon information (relative entropy) between distributions P and Q','W-383'),
 ('KL_DIVERGENCE','FISHER_INFO','導出','確率分布族の微小な変位 θ → θ+dθ に対し D_KL を2次まで展開すると、その係数行列としてフィッシャー情報計量が導出される','1951','推定','Expanding the KL divergence D_KL(p_θ || p_{θ+dθ}) to second order derives the Fisher information matrix as the local metric','W-383'),
 ('KL_DIVERGENCE','BAYESIAN_INFERENCE','導出','事前分布からの情報理論的な最小交差エントロピー（KL最小化）にデータの制約を課す変分原理から、ベイズの事後更新則が導出される','1988','確実','Minimizing KL divergence relative to a prior subject to observed data constraints derives the Bayesian posterior update rule','W-383'),
 ('FISHER_INFO','CRAMER_RAO','導出','不偏推定量とスコア関数の共分散にコーシー・シュワルツの不等式を適用すると、分散の下限 Var ≥ 1/I(θ) が導出される','1945','確実','Applying the Cauchy–Schwarz inequality to an unbiased estimator and the score function derives the Cramér–Rao variance lower bound 1/I(θ)','W-383'),
 ('MONTE_CARLO','MCMC','導出','独立サンプリングのモンテカルロ法を、定常分布が目標分布に一致するマルコフ連鎖の遷移核（メトロポリス法）へ拡張した','1953','確実','MCMC generalizes Monte Carlo sampling by constructing a Markov chain transition kernel whose stationary distribution equals the target distribution','W-383'),
 ('BAYESIAN_INFERENCE','MCMC','近似','解析的に積分できない多次元のベイズ事後分布の期待値・周辺分布を、マルコフ連鎖サンプリングで数値的に近似する','1990','確実','MCMC numerically approximates intractable high-dimensional Bayesian posterior integrals via Markov chain sampling','W-383'),
 ('ENTROPY_INFO','BAYESIAN_INFERENCE','導出','コックスの定理と最大エントロピー原理のもとで、不確実性の整合的な表現から確率的な推論と事前分布の選択が導かれる','1957','確実',"Jaynes's maximum entropy principle and Cox's consistency axioms derive Bayesian probability assignments from information-theoretic constraints",'W-383'),
 ('KL_DIVERGENCE','MLE','導出','経験分布とモデル分布の間の KL情報量 D_KL(P_emp || Q_θ) を最小化することが、対数尤度の最大化（最尤推定）と等価であることが導かれる','1951','推定','Minimizing the KL divergence from the empirical distribution to the model is algebraically equivalent to maximizing log-likelihood','W-383'),
]

rows = list(csv.reader(open('nodes_merged.csv', newline='', encoding='utf-8')))
header, body = rows[0], rows[1:]
existing = {r[0] for r in body}
def mk(d):
    r = [''] * len(header)
    for k, v in d.items(): r[header.index(k)] = v
    return r
for (nid, name, field, desc, year, yconf, wiki, name_en, desc_en, wiki_en, src) in NODES:
    assert nid not in existing, nid
    body.append(mk({'id': nid, '名前': name, '分野': field, '一言': desc, '発見年': year,
                    '年確度': yconf, '出所W番号': src, 'wiki': wiki, 'name_en': name_en,
                    'desc_en': desc_en, 'epoch': EPOCHS.get(nid, ''), 'nobel': NOBEL.get(nid, ''),
                    'wiki_en': wiki_en}))
with open('nodes_merged.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(header); w.writerows(body)

rows = list(csv.reader(open('edges_merged.csv', newline='', encoding='utf-8')))
header, body = rows[0], rows[1:]
pairs = {(r[0], r[1]) for r in body}
# MAXENT→C09 の追加に伴い、C12→C09 の根拠を指数関数の側へ絞る（W-382 の提案、§28）
for r in body:
    if r[0] == 'C12' and r[1] == 'C09':
        r[3] = '指数関数 exp の級数形が、Boltzmann 因子 exp(−βE) の形と分配関数の正規化を与える'
        r[7] = 'The series form of the exponential gives the Boltzmann factor exp(−βE) and normalizes the partition function Z'
for (s, t, typ, basis, year, yconf, basis_en, src) in EDGES:
    assert (s, t) not in pairs, (s, t)
    body.append([s, t, typ, basis, src, year, yconf, basis_en])
with open('edges_merged.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(header); w.writerows(body)
print('nodes added:', len(NODES), 'edges added:', len(EDGES))
