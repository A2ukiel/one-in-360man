import type { GameEvent } from '../../types/game';

/**
 * Genre-specific events (5 per genre = 20 rich, authentic events).
 * Combined with 19 universal + 16 macro = 55 unique events!
 */
export const GENRE_EVENTS: GameEvent[] = [
  // =========================================================
  // FOOD & SERVICE (飲食・店舗系: 5本)
  // =========================================================
  {
    id: 'food_rent_hike',
    title: '大家からの家賃値上げ通告',
    description:
      '契約更新のタイミングで、物件オーナーから「周辺相場の上昇に伴い家賃を18%上げたい」と通知が来た。',
    category: 'food_service',
    minYear: 2,
    weight: 9,
    choices: [
      {
        id: 'negotiate_rent',
        label: '近隣相場を調べて粘り強く減額交渉',
        hint: '信用が高いほど交渉有利',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 70,
            statScaling: { trust: 0.7 },
            logTitle: '5%アップの折衷案で合意',
            logBody:
              'これまでの家賃滞納ゼロの実績を武器に交渉し、大幅値上げを食い止めた。',
            statDelta: { cash: -4, health: -2, trust: 2 },
          },
          {
            weight: 30,
            logTitle: '交渉決裂、やむなく新家賃を飲む',
            logBody:
              '移転費用の高さを考えると出ていくわけにもいかず、固定費が上がった。',
            statDelta: { cash: -6, health: -3 },
            activeModifier: {
              label: '家賃上昇の負担',
              tone: 'negative',
              remainingQuarters: 4,
              perQuarterDelta: { cash: -2 },
            },
          },
        ],
      },
      {
        id: 'relocate_shop',
        label: '好条件の居抜き物件へ思い切って移転',
        hint: '今期は移転費が重いが、2四半期後に新立地で勝負',
        riskTag: '勝負',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '移転工事と引っ越しで出費が嵩む',
            logBody:
              '資金は大きく減ったが、人通りの多い好立地で再スタートを切った。客足が定着するのは半年後だ。',
            statDelta: { cash: -12, health: -5 },
            delayedEffect: {
              label: '移転後の客足',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 55,
                  statScaling: { edge: 0.8, trust: 0.5 },
                  logTitle: '移転が大当たり！新規客が倍増',
                  logBody:
                    '新立地での評判が口コミで広がり、移転前を上回る売上に到達した！',
                  statDelta: { cash: 14, trust: 8, edge: 6 },
                  revenueMultiplier: 1.24,
                },
                {
                  weight: 45,
                  logTitle: '常連客が離れ、新立地での集客に苦戦',
                  logBody:
                    '移転費用の回収が重くのしかかり、厳しい立ち上がりとなった。',
                  statDelta: { cash: -5, trust: -5 },
                  revenueMultiplier: 0.9,
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'food_menu_renewal',
    title: '看板メニュー・サービスの抜本刷新',
    description:
      '売上がマンネリ化してきた。試作費と時間をかけて新看板メニューを開発するか、定番を守り抜くか。',
    category: 'food_service',
    minYear: 1,
    weight: 9,
    choices: [
      {
        id: 'develop_new',
        label: '試作費を投じて渾身の新看板メニューを開発',
        hint: '今期は試作コスト減・2四半期後に話題化判定',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '深夜まで試作を重ね、新メニューを投入',
            logBody:
              '食材ロスと試作費は痛かったが、納得の一品が完成した。評判が広まるのを待とう。',
            statDelta: { cash: -6, health: -3 },
            delayedEffect: {
              label: '新看板メニューの評判',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 68,
                  statScaling: { edge: 0.9 },
                  logTitle: '新メニューが看板商品に！行列ができる店へ',
                  logBody:
                    'SNSやグルメサイトで話題になり、客単価と来店数が大きく伸びた！',
                  statDelta: { cash: 11, trust: 8, edge: 10 },
                  revenueMultiplier: 1.15,
                },
                {
                  weight: 32,
                  logTitle: '新メニューは常連の好みに合わず空振り',
                  logBody:
                    '意気込んで出したものの注文はまばら。定番の偉大さを思い知った。',
                  statDelta: { cash: -3, edge: 2 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'keep_classic',
        label: '定番の仕込みと接客の丁寧さに集中する',
        hint: '安定維持・固定客の満足度アップ',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '変わらぬ味と居心地が常連を繋ぎ止める',
            logBody:
              '派手さはないが、「いつ来ても安心」という評価が着実に積み上がった。',
            statDelta: { trust: 5, health: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'food_parttime_ghost',
    title: 'バイトの連続バックレ・週末シフト崩壊',
    description:
      '書き入れ時の週末直前に主力スタッフ2人が音信不通に。このままでは店を回せない！',
    category: 'food_service',
    minYear: 1,
    weight: 8,
    choices: [
      {
        id: 'one_operation',
        label: 'ワンオペとメニュー絞り込みでしのぐ',
        hint: 'コスト減・体力消耗',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '満身創痍で店を開け続けた',
            logBody:
              'メニューを絞ってワンオペで乗り切った。常連客からは応援の声をかけられた。',
            statDelta: { cash: -1, health: -9, trust: 2 },
            revenueMultiplier: 0.95,
          },
        ],
      },
      {
        id: 'high_wage_recruit',
        label: '時給を大幅アップして即戦力を緊急募集',
        hint: '資金負担増・体制を素早く立て直す',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 80,
            logTitle: '優秀なスタッフが入り店が活気づく',
            logBody:
              '人件費は上がったが、接客レベルが向上し客単価も少し上がった。',
            statDelta: { cash: -8, health: 8, trust: 5 },
            revenueMultiplier: 1.05,
          },
          {
            weight: 20,
            logTitle: '時給を上げても応募が来ない…',
            logBody: '求人広告費だけが消え、人手不足の現実を思い知った。',
            statDelta: { cash: -9, health: -6 },
          },
        ],
      },
    ],
  },
  {
    id: 'food_delivery',
    title: 'デリバリー・冷凍通販チャネルの開拓',
    description:
      '店頭売上だけに頼る危うさを感じている。プラットフォーム手数料は高いがデリバリーや通販を始めるべきか。',
    category: 'food_service',
    minYear: 1,
    weight: 8,
    choices: [
      {
        id: 'start_delivery',
        label: 'デリバリー＆通販を立ち上げる',
        hint: '今期は準備と手間増・2四半期後に第2の収益柱へ',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '梱包資材とシステムを整えてデリバリー開始',
            logBody:
              '店内客と配達員の同時対応に最初はバタバタ。軌道に乗るまで半年は辛抱だ。',
            statDelta: { cash: -5, health: -4 },
            delayedEffect: {
              label: 'デリバリー・通販の定着',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 70,
                  statScaling: { edge: 0.7 },
                  logTitle: '雨の日や閑散期の売上が大きく底上げ！',
                  logBody:
                    '天候や外出自粛に左右されにくい第2の収益源が育った。',
                  statDelta: { cash: 10, edge: 6 },
                  revenueMultiplier: 1.14,
                },
                {
                  weight: 30,
                  logTitle: '手数料負け＆現場疲弊で縮小へ',
                  logBody:
                    'プラットフォーム手数料が重く、労力の割に利益が残らなかった。',
                  statDelta: { cash: -3, health: -4 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'dine_in_only',
        label: '出来立ての店頭体験にこだわり抜く',
        hint: 'ブランド力と味を極める',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '「店でしか味わえない」が武器に',
            logBody:
              'ぶれないこだわりがグルメ層の心を掴み、口コミ評価がじわじわ上昇した。',
            statDelta: { trust: 6, edge: 5 },
          },
        ],
      },
    ],
  },
  {
    id: 'food_equipment_break',
    title: '業務用冷蔵庫・空調の突然の故障',
    description:
      '繁忙期を前に店内の主力設備から異音が発生。修理で騙し騙し使うか、新品に入れ替えるか。',
    category: 'food_service',
    minYear: 2,
    weight: 7,
    choices: [
      {
        id: 'buy_new_eq',
        label: '思い切って省エネ新品へ入れ替える',
        hint: '今期は痛い出費・以後しばらく光熱費とトラブル減',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '新品設備を導入、光熱費が毎月下がる見込み',
            logBody:
              'まとまった現金は出たが、故障の不安が消え省エネ効果も期待できる。',
            statDelta: { cash: -9, health: 4 },
            activeModifier: {
              label: '省エネ新設備の効果',
              tone: 'positive',
              remainingQuarters: 5,
              perQuarterDelta: { cash: 2 },
            },
          },
        ],
      },
      {
        id: 'patch_repair',
        label: '応急修理でキャッシュを温存する',
        hint: '今期は安上がり・2四半期後に再故障リスク',
        riskTag: 'ハイリスク',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 100,
            logTitle: '応急修理でなんとか稼働を再開',
            logBody: '大きな出費は避けられたが、いつまた止まるか気が気でない。',
            statDelta: { cash: -2 },
            delayedEffect: {
              label: '老朽設備の耐久性',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 55,
                  logTitle: '真夏（繁忙期）に完全故障！臨時休業の痛手',
                  logBody:
                    '結局緊急交換する羽目になり、休業損と割高な工事費が直撃した。',
                  statDelta: { cash: -13, trust: -5, health: -5 },
                },
                {
                  weight: 45,
                  logTitle: '意外にも元気に稼働を継続',
                  logBody: '丁寧なメンテナンスが効いて大きなトラブルなく乗り切った。',
                  statDelta: { cash: 2 },
                },
              ],
            },
          },
        ],
      },
    ],
  },

  // =========================================================
  // IT & STARTUP (IT・スタートアップ系: 5本)
  // =========================================================
  {
    id: 'it_series_a',
    title: 'VCからの大型資金調達（シリーズA）',
    description:
      '成長性を評価したベンチャーキャピタルから「数億円を出資したい。その代わり3年で年商10倍を目指そう」と打診があった。',
    category: 'it_startup',
    minYear: 2,
    excludesFlag: 'vc_series_a',
    weight: 10,
    citation: {
      source: '経済産業省スタートアップ調査（2026年）・CB Insights（2021年）',
      fact: '外部出資スタートアップは22.9%がExitへ到達する一方、海外スタートアップ分析では失敗理由1位が「資金枯渇・調達失敗（38%）」となっている。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'raise_vc',
        label: '大型調達を受け入れJカーブ成長へ！',
        hint: '資金大幅増・以後6四半期は高バーンレートと売上急伸',
        riskTag: '勝負',
        horizonTag: '短期↑ 長期勝負',
        outcomes: [
          {
            weight: 75,
            statScaling: { edge: 0.7 },
            logTitle: 'シリーズA調達完了！採用と開発が一気に加速',
            logBody:
              '潤沢な軍資金を獲得しメディアにも注目された。ただし赤字先行のアクセルを踏むことになる。',
            statDelta: { cash: 26, trust: 8, edge: 10 },
            revenueMultiplier: 1.38,
            employeesDelta: 6,
            addFlags: ['vc_series_a'],
            activeModifier: {
              label: '急拡大バーンレート',
              tone: 'negative',
              remainingQuarters: 6,
              perQuarterDelta: { cash: -2, health: -1 },
              revenueDrift: 0.04,
            },
          },
          {
            weight: 25,
            logTitle: '調達はできたが採用ミスマッチで組織が軋む',
            logBody:
              '急拡大の歪みで現場のコミュニケーションが悪化。投資家のプレッシャーも重い。',
            statDelta: { cash: 18, health: -8, edge: 5 },
            revenueMultiplier: 1.12,
            employeesDelta: 4,
            addFlags: ['vc_series_a'],
          },
        ],
      },
      {
        id: 'stay_bootstrap',
        label: '株式を薄めず黒字経営（ブートストラップ）を貫く',
        hint: '経営の自由度維持・堅実成長',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '外部株主に縛られない堅実路線を選択',
            logBody:
              '顧客に向き合う経営を維持し、利益率の高い筋肉質な体制を保った。',
            statDelta: { cash: 5, health: 6, trust: 4 },
            revenueMultiplier: 1.06,
          },
        ],
      },
    ],
  },
  {
    id: 'it_pivot',
    title: 'プロダクトが刺さらない…ピボットの決断',
    description:
      '渾身のサービスをリリースしたが解約率が高く伸び悩んでいる。今ある資金が尽きる前に大胆に方向転換すべきか。',
    category: 'it_startup',
    minYear: 1,
    maxYear: 4,
    weight: 9,
    choices: [
      {
        id: 'bold_pivot',
        label: '顧客ヒアリングをもとに大胆ピボット！',
        hint: '今期は開発費で資金減・3四半期後にPMF判定（競争力が高いほど有利）',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '既存機能を捨てて新プロダクト開発へ舵を切る',
            logBody:
              '売上は一時的に足踏みしキャッシュが減るが、顧客の本当の課題に狙いを定めた。',
            statDelta: { cash: -10, health: -4 },
            delayedEffect: {
              label: 'ピボットの市場反応',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 60,
                  statScaling: { edge: 0.9, trust: 0.5 },
                  logTitle: 'ピボットが大ヒット！ついにPMF達成',
                  logBody:
                    '新プロダクトが市場にドンピシャで刺さり、問い合わせと導入社数が急増！',
                  statDelta: { cash: 14, trust: 12, edge: 16 },
                  revenueMultiplier: 1.55,
                },
                {
                  weight: 40,
                  logTitle: '方向転換も空振り、ランウェイが縮む',
                  logBody:
                    '開発コストだけが先行し、市場の反応は依然として鈍い。',
                  statDelta: { cash: -6, health: -4 },
                  revenueMultiplier: 0.92,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'grind_current',
        label: '受託開発で日銭を稼ぎながら粘る',
        hint: 'キャッシュ延命・自社プロダクトの成長は鈍化',
        riskTag: '安全',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 100,
            logTitle: '受託案件でキャッシュを確保',
            logBody:
              '理想と現実の狭間で揺れつつも、受託の利益で会社を存続させた。',
            statDelta: { cash: 11, health: -3, edge: -4 },
            revenueMultiplier: 1.04,
          },
        ],
      },
    ],
  },
  {
    id: 'it_tech_debt',
    title: '技術的負債の解消か、新機能リリース優先か',
    description:
      '初期に突貫で作ったコードが限界に近づいている。今期リファクタリングに専念するか、営業要望の新機能を優先するか。',
    category: 'it_startup',
    minYear: 2,
    weight: 8,
    choices: [
      {
        id: 'pay_debt',
        label: '今期は新機能を止め、リファクタリングに専念',
        hint: '今期の売上は横ばい・3四半期後に開発速度と安定性が向上',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '開発チーム総出で基盤を刷新',
            logBody:
              '営業側からは不満も出たが、将来の障害リスクを潰すため土台を固めた。',
            statDelta: { cash: -5, health: 4 },
            delayedEffect: {
              label: '技術基盤刷新の成果',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 100,
                  logTitle: '開発スピードが2倍に！障害ゼロで信頼獲得',
                  logBody:
                    '基盤を綺麗にしたことで新機能投入が劇的に速くなり、エンジニアの定着率も上がった。',
                  statDelta: { edge: 12, trust: 6, health: 6 },
                  revenueMultiplier: 1.1,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'ship_features',
        label: '大口顧客要望の新機能を突貫でリリース！',
        hint: '今期の売上アップ・3四半期後に大規模障害リスク',
        riskTag: '勝負',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 100,
            logTitle: '突貫リリースで大口契約を獲得！',
            logBody:
              '今期の売上目標は見事に達成。だがコードベースはさらに複雑化した。',
            statDelta: { cash: 11, trust: 4, health: -4 },
            revenueMultiplier: 1.12,
            delayedEffect: {
              label: '技術的負債の爆発リスク',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 72,
                  logTitle: '深夜の大規模システム障害が発生！',
                  logBody:
                    '積み上がった技術的負債がついに爆発。徹夜の復旧と謝罪対応で信用と体力を大きく削った。',
                  statDelta: { cash: -8, trust: -10, health: -8, edge: -4 },
                },
                {
                  weight: 28,
                  statScaling: { edge: 0.6 },
                  logTitle: '危うい場面はあったが障害を未然に防いだ',
                  logBody:
                    'エンジニアの機転で致命的なバグを早期発見し、大事に至らず済んだ。',
                  statDelta: { health: -3 },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'it_platform_change',
    title: '巨大プラットフォーマーの規約変更・API値上げ',
    description:
      '自社の主力機能が依存している大手プラットフォームが、突如API利用料の大幅値上げと仕様変更を通告してきた！',
    category: 'it_startup',
    minYear: 2,
    weight: 8,
    choices: [
      {
        id: 'migrate_own',
        label: '脱依存のため独自基盤へ移行開発する',
        hint: '今期は開発費と体力減・3四半期後に利益率改善',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '独自基盤への移行プロジェクトを開始',
            logBody:
              'しばらく開発リソースが奪われるが、他社の気まぐれに振り回されない体質を作る。',
            statDelta: { cash: -8, health: -5 },
            delayedEffect: {
              label: '脱プラットフォーム移行の完了',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 78,
                  statScaling: { edge: 0.8 },
                  logTitle: '独自基盤が完成！粗利率が劇的に改善',
                  logBody:
                    '外部依存から解放され、独自の強みを持ったプロダクトへ進化した。',
                  statDelta: { cash: 10, edge: 12, trust: 4 },
                },
                {
                  weight: 22,
                  logTitle: '移行が遅延し開発費が想定を超過',
                  logBody:
                    '想定以上の技術的ハードルにぶつかり、キャッシュを余計に消費した。',
                  statDelta: { cash: -6, health: -4, edge: 4 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'absorb_fee',
        label: '値上げを受け入れ、新機能開発を止めない',
        hint: 'スピード維持・毎期の粗利圧迫',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '高い利用料を飲みつつスピード重視で走る',
            logBody:
              '開発の手は止めなかったが、原価率上昇がじわじわ効いてくる。',
            statDelta: { cash: -5, edge: 4 },
            activeModifier: {
              label: 'API利用料高騰',
              tone: 'negative',
              remainingQuarters: 4,
              perQuarterDelta: { cash: -2 },
            },
          },
        ],
      },
    ],
  },
  {
    id: 'it_ipo_chance',
    title: '証券会社からIPO（株式上場）の推薦',
    description:
      '圧倒的な成長と内部管理体制が認められ、主幹事証券から「東証グロース市場への上場準備に入りましょう」と正式オファーが届いた！',
    category: 'it_startup',
    minYear: 6,
    minCash: 70,
    minTrust: 78,
    minEdge: 78,
    minRevenue: 12000,
    unique: true,
    weight: 3,
    citation: {
      source: '経済産業省「スタートアップエコシステム調査」（2026年3月）',
      fact: '東証グロース新規上場は直近年間80件前後、シリーズAから上場まで標準8〜12年を要する。全法人ベースの上場比率は約0.1%。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'go_ipo',
        label: '監査法人とタッグを組みIPO上場に挑む！',
        hint: '信用・競争力が高いほど上場審査を突破',
        riskTag: '勝負',
        horizonTag: '完結',
        outcomes: [
          {
            weight: 55,
            statScaling: { trust: 0.8, edge: 0.8 },
            logTitle: '東証の鐘を鳴らす！念願のIPO達成',
            logBody:
              '過酷な上場審査を突破し、ついに株式上場を果たした！創業時の小さな夢が社会インフラへと結実した。',
            statDelta: { cash: 35, trust: 25, edge: 10 },
            revenueMultiplier: 1.5,
            triggerEnding: {
              type: 'ipo_listed',
              summary:
                '日本のスタートアップの中でも1%未満と言われる「IPO（株式上場）」を達成。幾多の死の谷を越え、名実ともに日本を代表する成長企業となった。',
            },
          },
          {
            weight: 45,
            logTitle: '市況悪化で上場延期…だが地力はついた',
            logBody:
              '審査は順調だったが株式市場の冷え込みで一旦延期。監査コストは痛いが企業体質は磨かれた。',
            statDelta: { cash: -16, trust: 8, health: -6 },
          },
        ],
      },
      {
        id: 'stay_private',
        label: '上場コストを避け、非上場オーナー企業を貫く',
        hint: '経営続行・自由な経営',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: 'あえて非上場を選択',
            logBody:
              '四半期決算に縛られず長期目線でプロダクトを育てる道を選んだ。',
            statDelta: { health: 8, edge: 5 },
          },
        ],
      },
    ],
  },

  // =========================================================
  // BtoB & CRAFT (BtoB・ものづくり系: 5本)
  // =========================================================
  {
    id: 'btob_price_cut',
    title: '最大手元請けからの15%単価引き下げ要求',
    description:
      '売上の半分を握る大口元請けから「来期からコスト削減で単価を15%下げてほしい。無理なら他社に振る」と通告された。',
    category: 'btob_craft',
    minYear: 2,
    weight: 10,
    citation: {
      source: '2020年版中小企業白書（25,249社分析）',
      fact: '取引継続10年超の元請け依存企業は売上成長率が劣後する。アンカー顧客（依存30〜50%）を保ちつつ販売先数を増やす戦略が最高成長を示す。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'accept_cut',
        label: '涙を飲んで受け入れ、稼働を維持する',
        hint: '受注維持・利益圧迫',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '苦しい値下げだが受注は死守',
            logBody:
              '利益率は下がったが現場の稼働を維持。脱下請けの必要性を痛感した。',
            statDelta: { cash: -7, trust: 3, health: -3 },
            revenueMultiplier: 0.94,
          },
        ],
      },
      {
        id: 'refuse_and_diversify',
        label: '品質を盾に拒否し、直接取引の新規顧客を開拓',
        hint: '競争力が高いほど成功（3四半期後に結果）',
        riskTag: '勝負',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '値下げを拒否し、展示会・直販営業へ打って出る',
            logBody:
              '元請けからの発注は一時減ったが、技術力を武器に新たな販路を探り始めた。',
            statDelta: { cash: -6, edge: 3 },
            delayedEffect: {
              label: '脱下請け営業の成果',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 58,
                  statScaling: { edge: 0.9, trust: 0.6 },
                  logTitle: '技術力が認められ好条件の直接取引を複数獲得！',
                  logBody:
                    '元請け依存から脱却し、利益率の高い直接取引が売上の柱に育った！',
                  statDelta: { cash: 14, trust: 10, edge: 8 },
                  revenueMultiplier: 1.2,
                },
                {
                  weight: 42,
                  logTitle: '元請けが海外業者へ切替…売上の穴が響く',
                  logBody:
                    '新規開拓が追いつかず、ぽっかり空いた売上の穴を埋めるのに苦労した。',
                  statDelta: { cash: -8, health: -5 },
                  revenueMultiplier: 0.85,
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'btob_own_brand',
    title: '脱下請け！自社ブランド製品・独自サービスの挑戦',
    description:
      '長年培った技術やノウハウを活かし、下請けではなく自社ブランドの製品・サービスを売り出すアイデアが生まれた。',
    category: 'btob_craft',
    minYear: 2,
    weight: 8,
    choices: [
      {
        id: 'launch_brand',
        label: '試作とクラファンに投資して自社ブランド立ち上げ',
        hint: '今期は出費増・3四半期後に高利益の柱になるか',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '自社ブランド開発をスタート、試作費が先行',
            logBody:
              '本業の合間を縫って開発と販促準備を進めた。市場の反応が出るのは3四半期後だ。',
            statDelta: { cash: -9, health: -3 },
            delayedEffect: {
              label: '自社ブランドの売れ行き',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 60,
                  statScaling: { edge: 0.9 },
                  logTitle: 'クラファン目標500%達成！自社ブランドが大成功',
                  logBody:
                    '「本物のプロが作った逸品」と話題になり、高収益の第2の柱が誕生した！',
                  statDelta: { cash: 16, trust: 10, edge: 12 },
                  revenueMultiplier: 1.22,
                },
                {
                  weight: 40,
                  logTitle: '自社ブランドを発売したが販売は伸び悩み',
                  logBody:
                    '品質は高かったがマーケティングの壁は厚く、開発費の回収に苦戦した。',
                  statDelta: { cash: -4, edge: 4 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'focus_btob',
        label: '既存顧客の品質と納期対応に集中する',
        hint: '堅実に信用とキャッシュを積む',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '本業の信頼がさらに盤石に',
            logBody:
              '派手な冒険を避け、既存取引先からの厚い信頼と安定稼働を守った。',
            statDelta: { cash: 5, trust: 6, edge: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'btob_big_order',
    title: '年商に匹敵する超大型スポット案件',
    description:
      '大手ゼネコン・メーカーから破格の大型案件の打診！ただし材料費と外注費は先払い、入金は2四半期後だ。',
    category: 'btob_craft',
    minYear: 2,
    weight: 8,
    choices: [
      {
        id: 'take_big_order',
        label: '先行投資を飲んで勝負の受注！',
        hint: '今期はキャッシュ大幅減・2四半期後に大型入金',
        riskTag: 'ハイリスク',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '大型案件を受注！材料費・外注費の先払いが重い',
            logBody:
              '入金までの半年間、キャッシュが尽きずに耐えきれるかが勝負だ。',
            statDelta: { cash: -14, health: -6 },
            delayedEffect: {
              label: '大型案件の納品・入金',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 75,
                  statScaling: { health: 0.6, edge: 0.6 },
                  logTitle: '大型案件を納期厳守で完遂！多額の入金＆信用爆増',
                  logBody:
                    '資金繰りはヒヤヒヤだったが、見事にやり切り業界内での評価が一変した！',
                  statDelta: { cash: 24, trust: 12, edge: 6 },
                  revenueMultiplier: 1.3,
                },
                {
                  weight: 25,
                  logTitle: '仕様変更と手戻りで赤字案件に転落',
                  logBody:
                    '想定外の追加工事が発生し、苦労した割に利益が吹き飛んでしまった。',
                  statDelta: { cash: 4, health: -6 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'pass_big_order',
        label: 'キャッシュ先行負担が重すぎるため辞退',
        hint: '安全第一・身の丈維持',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '黒字倒産リスクを避け、既存顧客を優先',
            logBody:
              '無理な受注を見送り、いつもの取引先への納期と品質を完璧に守り抜いた。',
            statDelta: { trust: 4, health: 4 },
          },
        ],
      },
    ],
  },
  {
    id: 'btob_machine_upgrade',
    title: '老朽化した主力設備・車両の更新時期',
    description:
      '長年稼働してきた設備・車両が限界を迎えつつある。補助金を活用して最新鋭へ入れ替えるか、修理で延命するか。',
    category: 'btob_craft',
    minYear: 3,
    weight: 8,
    choices: [
      {
        id: 'upgrade_machine',
        label: '補助金と借入を組み合わせて最新設備へ更新',
        hint: '負債+1・競争力と生産性が大幅アップ',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '最新設備を導入！高精度・省力化を実現',
            logBody:
              '借入は増えたが、他社にできない高精度案件を受けられるようになり競争力が跳ね上がった。',
            statDelta: { cash: -6, edge: 14, trust: 6, health: 4 },
            debtDelta: 1,
            revenueMultiplier: 1.12,
          },
        ],
      },
      {
        id: 'repair_machine',
        label: 'オーバーホール修理で数年間延命する',
        hint: '負債を増やさず現金を守る',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '熟練の整備で既存設備を延命',
            logBody:
              '借金を増やさずに済んだが、最新機種との生産性差は少しずつ広がっている。',
            statDelta: { cash: -3, edge: -3 },
          },
        ],
      },
    ],
  },
  {
    id: 'btob_craftsman_retire',
    title: '現場の要・ベテラン職人の引退予告',
    description:
      '「あと1年で現場を退きたい」と一番の熟練者から告げられた。暗黙知の技術をどう残すか。',
    category: 'btob_craft',
    minYear: 3,
    weight: 7,
    choices: [
      {
        id: 'apprentice_program',
        label: '若手を専任でつけ、1年かけて技術継承する',
        hint: '今期は人件費増・3四半期後に技術と組織が次世代へ',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: 'ベテラン×若手のマンツーマン技術継承を開始',
            logBody:
              '一時的に生産性は落ちるが、会社の魂である技術を次の世代へ繋ぐ投資だ。',
            statDelta: { cash: -7, health: 3 },
            employeesDelta: 1,
            delayedEffect: {
              label: '技術継承の完了',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 82,
                  statScaling: { health: 0.7 },
                  logTitle: '若手が一人前に成長！技術継承が大成功',
                  logBody:
                    'ベテランも安心して勇退し、若い力で現場が一段と活気づいた。',
                  statDelta: { edge: 10, health: 10, trust: 5 },
                },
                {
                  weight: 18,
                  logTitle: '若手が厳しさに耐えきれず離脱…',
                  logBody:
                    '継承は道半ばに終わり、ベテランに嘱託延長をお願いする羽目になった。',
                  statDelta: { cash: -3, health: -5 },
                  employeesDelta: -1,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'rehire_senior',
        label: '待遇を上げてベテランに嘱託で残ってもらう',
        hint: '当面の品質維持・抜本解決は先送り',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: 'ベテランが週4勤務で残留を承諾',
            logBody: '品質は守れたが、高齢化という本質課題は先送りとなった。',
            statDelta: { cash: -4, trust: 3, health: -2 },
          },
        ],
      },
    ],
  },

  // =========================================================
  // RETAIL & SMALL BUSINESS (小売・スモールビジネス系: 5本)
  // =========================================================
  {
    id: 'retail_cpa_spike',
    title: 'Web広告費（CPA）の急騰',
    description:
      '頼りにしていたSNS・リスティング広告の単価が2倍近くまで高騰。広告を出せば出すほど利益が削られる状態だ。',
    category: 'retail_small',
    minYear: 1,
    weight: 10,
    citation: {
      source: 'TSR「休廃業・解散企業動向調査」（2025年）※広告vsリピーター直接比較は出典不明',
      fact: '無店舗小売業の休廃業は2025年408件（前年比+56.3%増）と急増。ただし広告依存とリピーター施策の生存率差を直接比較した公的統計は未確認。',
      evidenceLevel: 'calibrated',
    },
    choices: [
      {
        id: 'shift_organic',
        label: '広告を絞り、SNS発信・リピーター育成へ転換',
        hint: '今期は新規減・3四半期後に広告費ゼロで売れる基盤へ',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '広告費を削減し、地道なファン作りへシフト',
            logBody:
              '一時的に新規流入は減ったが、既存客への丁寧なフォローと発信を始めた。',
            statDelta: { cash: -4, trust: 4 },
            revenueMultiplier: 0.94,
            delayedEffect: {
              label: 'オーガニック集客の定着',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 70,
                  statScaling: { trust: 0.8, edge: 0.6 },
                  logTitle: '広告依存からの脱却に成功！利益率が劇的改善',
                  logBody:
                    '口コミとリピーターだけで安定して売れる強い導線が完成した！',
                  statDelta: { cash: 13, trust: 10, edge: 8 },
                  revenueMultiplier: 1.15,
                },
                {
                  weight: 30,
                  logTitle: 'オーガニック集客が育たず売上が細る',
                  logBody: 'SNS運用は一朝一夕には伸びず、厳しい売上が続いた。',
                  statDelta: { cash: -5, health: -3 },
                  revenueMultiplier: 0.92,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'keep_ads',
        label: '広告費を積み増して売上規模を強引に維持',
        hint: '競争力が高いほど勝ちクリエイティブを発見',
        riskTag: '勝負',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 45,
            statScaling: { edge: 0.8 },
            logTitle: '勝ちクリエイティブを発見！売上急拡大',
            logBody:
              '新しい訴求が刺さりCPAが改善。過去最高の売上を更新した。',
            statDelta: { cash: 10, edge: 5 },
            revenueMultiplier: 1.18,
          },
          {
            weight: 55,
            logTitle: '広告費が溶けてキャッシュが減少',
            logBody:
              '売上は立ったものの利益はプラットフォームに吸い取られ、資金繰りが悪化した。',
            statDelta: { cash: -12, health: -4 },
          },
        ],
      },
    ],
  },
  {
    id: 'retail_dead_stock',
    title: '見込み違いの在庫・キャパ過剰',
    description:
      '強気で仕入れた主力商品・プランが想定ほど動かず、倉庫と資金繰りを圧迫している。',
    category: 'retail_small',
    minYear: 1,
    weight: 8,
    choices: [
      {
        id: 'clearance_sale',
        label: '赤字覚悟の処分セールで即座に現金化',
        hint: '資金回収・ブランドやや低下',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '損切りを徹底しキャッシュを守った',
            logBody:
              '利益は吹き飛んだが、現金を手元に戻せたことで次の打ち手を打てる余力が残った。',
            statDelta: { cash: 8, trust: -3, edge: 2 },
          },
        ],
      },
      {
        id: 'hold_price',
        label: 'ブランド価値を守るため定価販売を粘る',
        hint: '信用が高いほど定価で捌き切れる',
        riskTag: 'ハイリスク',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 42,
            statScaling: { trust: 0.8 },
            logTitle: '季節の変わり目にじわじわ完売',
            logBody:
              '安売りをしなかったことでブランドイメージを守りつつ捌き切った。',
            statDelta: { cash: 3, trust: 6 },
          },
          {
            weight: 58,
            logTitle: '不良在庫が資金繰りの重荷に',
            logBody:
              '結局ほとんど売れず、保管コストと仕入れ代金の支払いが重くのしかかった。',
            statDelta: { cash: -13, health: -4 },
          },
        ],
      },
    ],
  },
  {
    id: 'retail_influencer',
    title: '人気クリエイターからのコラボ企画打診',
    description:
      '感度の高いファンを抱えるクリエイターから「一緒に限定商品・特別企画をやりませんか」と声がかかった。',
    category: 'retail_small',
    minYear: 2,
    weight: 8,
    choices: [
      {
        id: 'do_collab',
        label: 'レベニューシェアでコラボ企画を実施',
        hint: '今期は準備コスト・2四半期後に新規層開拓',
        riskTag: '勝負',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: 'コラボ企画の制作・仕込みをスタート',
            logBody:
              '打ち合わせとサンプル制作にコストをかけた。発売は半年後だ。',
            statDelta: { cash: -5, health: -2 },
            delayedEffect: {
              label: 'コラボ企画の反響',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 70,
                  statScaling: { edge: 0.7 },
                  logTitle: 'コラボ企画が即日完売の大成功！',
                  logBody:
                    'これまで届かなかった若い顧客層が一気に流入。ブランドの認知度が跳ね上がった。',
                  statDelta: { cash: 14, trust: 10, edge: 8 },
                  revenueMultiplier: 1.22,
                },
                {
                  weight: 30,
                  logTitle: 'ファン層が合わず期待外れの結果に',
                  logBody:
                    '話題にはなったが購入まで至らず、準備コストの回収に留まった。',
                  statDelta: { cash: -2, trust: 2 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'decline_collab',
        label: '自社独自の世界観を守るため見送る',
        hint: '堅実・既存ファン重視',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: 'ブレない姿勢を貫く',
            logBody: '既存顧客の信頼を最優先し、落ち着いたペースで事業を育てた。',
            statDelta: { trust: 5, health: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'retail_mall_fee',
    title: '大手ECモール・仲介サイトの手数料改定',
    description:
      '売上の大半を依存している大手プラットフォームが、決済・販売手数料の引き上げを発表した。',
    category: 'retail_small',
    minYear: 2,
    weight: 8,
    choices: [
      {
        id: 'build_direct',
        label: '自社直販サイト・LINE公式へ顧客を誘導する',
        hint: '今期は構築費減・3四半期後に利益率改善',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '自社直販チャネルの構築をスタート',
            logBody:
              '同梱チラシやメルマガで少しずつ自社ファン化を進め始めた。',
            statDelta: { cash: -6, health: -2 },
            delayedEffect: {
              label: '自社直販シフトの成果',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 72,
                  statScaling: { trust: 0.8 },
                  logTitle: 'リピーターの半数が自社直販へ移行！粗利大幅増',
                  logBody:
                    'モール手数料から解放され、顧客データも自社で握れる強い事業になった。',
                  statDelta: { cash: 11, trust: 6, edge: 6 },
                },
                {
                  weight: 28,
                  logTitle: 'モールの集客力には敵わず移行は小幅',
                  logBody:
                    '直販サイトはできたものの、結局モール経由の注文が大半を占めている。',
                  statDelta: { cash: -2, edge: 2 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'stay_mall',
        label: 'モールの集客力を優先し手数料増を受け入れる',
        hint: '売上維持・利益やや圧迫',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: 'モールの看板を活かして売上規模を維持',
            logBody:
              '手数料は痛いが、集客の手間を買っていると割り切って本業に集中した。',
            statDelta: { cash: -5, health: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'retail_popup',
    title: '百貨店・大型商業施設からのポップアップ出店依頼',
    description:
      'バイヤーから「1ヶ月間の期間限定ショップを出さないか」と声がかかった。ブランド箔付けの大チャンスだが準備が大変だ。',
    category: 'retail_small',
    minYear: 2,
    weight: 7,
    choices: [
      {
        id: 'join_popup',
        label: '出店してリアル顧客との接点を作る！',
        hint: '信用と新規ファン獲得・体力消耗',
        riskTag: '勝負',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 75,
            statScaling: { edge: 0.6, trust: 0.6 },
            logTitle: 'ポップアップ大盛況！ブランドに確かな箔がつく',
            logBody:
              'リアルで直接顧客の声を聞けたうえ、百貨店出店実績が大きな信用になった。',
            statDelta: { cash: 6, trust: 10, edge: 5, health: -6 },
            revenueMultiplier: 1.12,
          },
          {
            weight: 25,
            logTitle: '出店料と什器費が嵩み収支はトントン',
            logBody:
              '経験としては良かったが、利益面ではほとんど残らなかった。',
            statDelta: { cash: -4, trust: 4, health: -6 },
          },
        ],
      },
      {
        id: 'skip_popup',
        label: 'コストと労力が見合わないため丁重に辞退',
        hint: '手元資金と体力を守る',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '身の丈を守り既存チャネルを磨く',
            logBody:
              '華やかな誘いを断り、確実に利益が出る既存事業の改善に時間を使った。',
            statDelta: { cash: 3, health: 3 },
          },
        ],
      },
    ],
  },
];
