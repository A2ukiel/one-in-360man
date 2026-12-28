import type { GameEvent } from '../../types/game';

/**
 * Universal business events + peer-interaction events.
 * Uses statScaling so high trust/edge/health genuinely improves odds,
 * and no-spoiler delayedEffect.outcomes so results are rolled on landing!
 */
export const UNIVERSAL_EVENTS: GameEvent[] = [
  {
    id: 'year1_cold_start',
    title: '開業初動の誤算・想定外の出費と客足不足',
    description:
      '開業から数ヶ月、想定していたほど新規顧客が集まらず、設備の追加工事や初期広告費が予想以上にかさんでいる。',
    category: 'universal',
    minYear: 1,
    maxYear: 1,
    unique: true,
    weight: 16,
    citation: {
      source: '日本政策金融公庫「2026年度新規開業実態調査」',
      fact: '開業時の苦労1位は「資金繰り・資金調達」(60.0%)だが、開業後は「顧客・販路の開拓」(52.8%)が1位へ逆転する。運転資金6カ月分の有無が初期生存を大きく分ける。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'cut_burn_fast',
        label: '役員報酬を削り、徹底的に固定費を絞る',
        hint: 'キャッシュ流出を抑えるが体力消耗',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 72,
            statScaling: { health: 0.4 },
            logTitle: '血の滲む節約で初動の赤字を圧縮',
            logBody:
              '生活費を削って会社に資金を残した。苦しい立ち上がりだが、まだ戦える。',
            statDelta: { cash: -5, health: -5 },
          },
          {
            weight: 28,
            logTitle: '想定以上の赤字が通帳を直撃',
            logBody:
              '固定費を削っても売上が追いつかず、開業1年目にして資金繰りが急激に悪化した。',
            statDelta: { cash: -13, health: -5 },
          },
        ],
      },
      {
        id: 'promo_gamble',
        label: '残る資金を販促に突っ込んで認知を取りに行く',
        hint: '競争力が高いほど成功しやすい・結果が出るのは2四半期後',
        riskTag: 'ハイリスク',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '開業販促に大きく投資、結果待ちへ',
            logBody:
              '広告とプロモーションにまとまった資金を投下。手応えが出るのは半年後だ。',
            statDelta: { cash: -10, trust: 2 },
            delayedEffect: {
              label: '初期販促の市場反応',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 50,
                  statScaling: { edge: 0.9, trust: 0.4 },
                  logTitle: '初期プロモーションがヒット！認知が一気に拡大',
                  logBody:
                    '開業時の思い切った宣伝が実を結び、新規顧客が安定して入るようになった！',
                  statDelta: { cash: 14, trust: 10, edge: 4 },
                  revenueMultiplier: 1.2,
                },
                {
                  weight: 50,
                  logTitle: '販促が空振り…開業資金が溶けた',
                  logBody:
                    '反応はほぼゼロ。開業直後の大切な運転資金を大きく失ってしまった。',
                  statDelta: { cash: -8, health: -4 },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'price_hike',
    title: '苦渋の値上げ・コスト対策判断',
    description:
      '仕入れコストや光熱費がじわじわ利益を圧迫している。価格に転嫁するか、見えない部分のコストを削るか。',
    category: 'universal',
    minYear: 1,
    weight: 10,
    citation: {
      source: '2026年版中小企業白書・中小企業庁（2026年3月）',
      fact: '中小企業の価格転嫁率は54.2%と約半分が自社負担のまま。価格据え置きは逆ザヤと物価高倒産を招く一方、差別化なき値上げは客離れのリスクがある。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'raise_bold',
        label: '品質を保ったまま12%値上げする',
        hint: '信用・競争力が高いほど定着しやすい（2四半期後に結果）',
        riskTag: '勝負',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '12%値上げを断行、顧客の反応を見守る',
            logBody:
              '値上げ直後は一部の客が様子見に回った。本当に受け入れられるか、答えは半年後に出る。',
            statDelta: { cash: -2, trust: -3 },
            delayedEffect: {
              label: '値上げの市場定着',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 55,
                  statScaling: { trust: 0.9, edge: 0.8 },
                  logTitle: '値上げが市場に定着！高利益体質へ',
                  logBody:
                    '半年前の値上げが完全に受け入れられ、客単価と粗利率が改善。資金繰りに明確な余裕が生まれた。',
                  statDelta: { cash: 10, trust: 5, edge: 2 },
                  revenueMultiplier: 1.12,
                  activeModifier: {
                    label: '適正価格・高粗利',
                    tone: 'positive',
                    remainingQuarters: 4,
                    perQuarterDelta: { cash: 2 },
                  },
                },
                {
                  weight: 45,
                  logTitle: '値上げの余波でリピート率が低下',
                  logBody:
                    '価格に見合う価値を伝えきれず、じわじわと客足が遠のいてしまった。',
                  statDelta: { cash: -6, trust: -7 },
                  revenueMultiplier: 0.9,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'stealth_cut',
        label: '価格は据え置き、原材料・工数をこっそり削る',
        hint: '今期の利益はすぐ改善するが、数期後に評判が落ちる恐れ',
        riskTag: 'ハイリスク',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 100,
            logTitle: 'ステルスコスト削減で今期の利益を確保',
            logBody:
              '値上げせずに粗利を守り、目先の資金繰りは一息ついた。だが現場からは「質が落ちた」と不安の声も。',
            statDelta: { cash: 9, health: -2 },
            delayedEffect: {
              label: 'コスト削減の余波',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 78,
                  logTitle: '「昔より質が落ちた」悪評がじわじわ拡散',
                  logBody:
                    'コスト削減のツケが3四半期遅れて顕在化。常連客の離脱とレビュー低下が痛手となった。',
                  statDelta: { cash: -6, trust: -12, edge: -6 },
                  revenueMultiplier: 0.88,
                },
                {
                  weight: 22,
                  statScaling: { edge: 0.4 },
                  logTitle: '工夫で品質低下を最小限に抑え切った',
                  logBody:
                    '現場の努力で大きなクレームには発展せず、なんとかやり過ごせた。',
                  statDelta: { trust: -3 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'keep_price',
        label: '価格も品質も据え置き、薄利で耐える',
        hint: '顧客の信頼は厚くなるがキャッシュが削れる',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '良心的な価格維持で顧客から感謝される',
            logBody:
              '手元資金は少し細ったものの、「変わらず頑張ってくれている」と固定客の信頼が増した。',
            statDelta: { cash: -5, trust: 6, health: -2 },
          },
        ],
      },
    ],
  },
  {
    id: 'workstyle_reform',
    title: '組織の立て直し・働き方改革',
    description:
      '現場の残業やワンオペ負担が積み重なっている。今ここで休養や待遇改善に資金を投じるか、目先の売上を優先するか。',
    category: 'universal',
    minYear: 1,
    weight: 9,
    citation: {
      source: '2026年版中小企業白書・日本政策金融公庫事例分析',
      fact: '小規模企業の労働分配率は81.5%（大企業47.3%）と余力が乏しいが、省力化投資とセットの待遇改善は離職率を約10%（業界平均約27%）へ劇的に抑制する。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'invest_people',
        label: '定休日増・待遇改善に踏み切る',
        hint: '今期は減収・出費だが、数期かけて組織と体力が回復',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '働き方改革をスタート、今期は少し減収',
            logBody:
              '営業時間見直しと待遇改善で目先のキャッシュは減ったが、現場の空気が明らかに明るくなった。',
            statDelta: { cash: -7, health: 8 },
            revenueMultiplier: 0.96,
            activeModifier: {
              label: '働き方改革・定着中',
              tone: 'positive',
              remainingQuarters: 4,
              perQuarterDelta: { health: 3, trust: 1 },
            },
          },
        ],
      },
      {
        id: 'push_sales',
        label: '今は稼ぎ時！シフトを詰めて売上を取り切る',
        hint: '今期のキャッシュは増えるが、半年後に疲弊・離職リスク',
        riskTag: '勝負',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 100,
            logTitle: 'フル稼働で今期の売上を積み上げた',
            logBody:
              '目の前の案件・来店をすべてさばき切り現金は増えた。ただし現場には静かに疲労が溜まっている。',
            statDelta: { cash: 9, health: -4 },
            revenueMultiplier: 1.06,
            delayedEffect: {
              label: '長時間労働の反動',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 75,
                  logTitle: '無理が祟り、現場の疲弊とミスが噴出',
                  logBody:
                    '半年前のフル稼働の反動が一気に来た。体調不良や離職希望が相次ぎ、組織力が低下した。',
                  statDelta: { health: -10, trust: -4 },
                },
                {
                  weight: 25,
                  statScaling: { health: 0.7 },
                  logTitle: '繁忙期を乗り切り現場に一体感が生まれる',
                  logBody:
                    '体力に余裕があったおかげで、大きな離脱もなく売上増の勢いが残った。',
                  statDelta: { health: -3, trust: 3 },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'bank_loan_offer',
    title: '金融機関からの融資・借換提案',
    description:
      '付き合いのある銀行担当者から「運転資金の枠を広げませんか」と打診があった。信用力が高いほど好条件で通る。',
    category: 'universal',
    minYear: 1,
    maxCash: 52,
    weight: 9,
    citation: {
      source: '日本政策金融公庫「2026年度新規開業実態調査」',
      fact: '開業資金調達額の平均は1,183万円（金融機関借入67.2%・自己資金23.4%）。自己資金が乏しい企業ほど廃業割合が高く、金利上昇局面では利払い増が直撃する。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'take_loan',
        label: '融資を受けて手元キャッシュを厚くする',
        hint: '信用が高いほど満額審査通過・借入レベル+1',
        riskTag: '堅実',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 70,
            statScaling: { trust: 1.0 },
            logTitle: '満額で融資実行！資金繰りに安心感',
            logBody:
              'これまでの信用が評価され好条件でキャッシュを確保。毎期の返済負担は増えるが当面の危機は脱した。',
            statDelta: { cash: 22, trust: 2, health: 3 },
            debtDelta: 1,
          },
          {
            weight: 30,
            logTitle: '審査は厳しく希望額の半分で着地',
            logBody:
              '金融機関の見方はシビアだったが、それでも運転資金の延命には繋がった。',
            statDelta: { cash: 12, trust: -2 },
            debtDelta: 1,
          },
        ],
      },
      {
        id: 'decline_loan',
        label: '借金は増やさず、自力のキャッシュで回す',
        hint: '負債を増やさない・自力勝負',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '無借金・堅実路線を選択',
            logBody:
              '目先の誘惑に乗らず、自力キャッシュフローでの経営を貫いた。',
            statDelta: { trust: 3, health: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'dx_investment',
    title: 'DX・業務自動化・設備刷新の投資',
    description:
      'アナログ管理や旧式オペレーションが限界に近づいている。今まとまった資金と学習コストを払えば、3四半期後の生産性が変わるはずだ。',
    category: 'universal',
    minYear: 1,
    weight: 8,
    citation: {
      source: '2026年版中小企業白書（デジタル化・DX分析）',
      fact: '中小企業のDX着手率は39.1%、事業変革（段階4）到達はわずか2.8%。だが業務見直しとセットで定着できれば労働生産性が大きく飛躍する。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'invest_dx',
        label: '初期コストを払って一気に刷新する',
        hint: '今期は資金・体力減、3四半期後に定着判定（組織力が高いほど有利）',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: 'システム・設備導入に着手、移行期はバタバタ',
            logBody:
              '初期費用と現場の学習コストで今期は苦しい。現場に根付くか、3四半期後に真価が問われる。',
            statDelta: { cash: -9, health: -4 },
            delayedEffect: {
              label: 'DX・刷新投資の定着',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 70,
                  statScaling: { health: 0.7, edge: 0.5 },
                  logTitle: '刷新投資が現場に定着！生産性が飛躍',
                  logBody:
                    '3四半期前の投資がついに実を結んだ。業務効率と商品力が一段上がり、利益が残りやすい体質に！',
                  statDelta: { edge: 12, health: 8, cash: 6 },
                  revenueMultiplier: 1.09,
                  activeModifier: {
                    label: '業務効率化の効果',
                    tone: 'positive',
                    remainingQuarters: 4,
                    perQuarterDelta: { cash: 2, health: 1 },
                  },
                },
                {
                  weight: 30,
                  logTitle: '導入ツールが定着せず一部見直しへ',
                  logBody:
                    '現場に合わず使いこなせない機能が続出。痛い授業料となったが、部分的な改善は残った。',
                  statDelta: { cash: -3, edge: 3 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'skip_dx',
        label: 'キャッシュを温存し、今のやり方を続ける',
        hint: '出費ゼロ・競争力が徐々に鈍る',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '手元資金を優先して投資を見送り',
            logBody:
              '現金は守れたが、競合が効率化する中で少しずつ差が開く懸念は残る。',
            statDelta: { cash: 3, edge: -3 },
          },
        ],
      },
    ],
  },
  {
    id: 'sns_buzz',
    title: 'SNS・メディア紹介で突如バズる',
    description:
      'フォロワー50万人のインフルエンサーが自社を紹介！問い合わせと来店が通常の5倍に膨れ上がった。',
    category: 'universal',
    minYear: 1,
    weight: 7,
    choices: [
      {
        id: 'ride_wave',
        label: '寝ずに全力でさばき切る！',
        hint: '今期の売上急増・組織力が低いと2四半期後に炎上/反動',
        riskTag: '勝負',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 100,
            logTitle: '特需を掴み今期のキャッシュが大幅増！',
            logBody:
              '満身創痍でバズをさばき切った。売上は跳ね上がったが、現場の負荷と接客品質の余波は2四半期後に返ってくる。',
            statDelta: { cash: 14, trust: 4, health: -7, edge: 2 },
            revenueMultiplier: 1.18,
            addFlags: ['media_buzz'],
            delayedEffect: {
              label: 'バズ特需の反動',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 55,
                  statScaling: { health: 0.9, trust: 0.5 },
                  logTitle: 'バズが落ち着き、大量の新規ファンが定着！',
                  logBody:
                    '嵐のような特需を見事にさばき切ったことで評判が定着。知名度が一段上がった。',
                  statDelta: { health: -4, trust: 8, cash: 6 },
                  revenueMultiplier: 1.08,
                },
                {
                  weight: 45,
                  logTitle: 'オペレーション崩壊の余波で低評価レビュー定着',
                  logBody:
                    'バズ時の対応の荒さがネットに残り、リピート客が大きく落ち込んでしまった。',
                  statDelta: { trust: -13, cash: -5, health: -4 },
                  revenueMultiplier: 0.9,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'limit_orders',
        label: '品質優先で受注・来店数をあえて制限する',
        hint: '今期の爆発は控えめ・半年後に強いファン基盤',
        riskTag: '堅実',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '丁寧な接客・品質を死守',
            logBody:
              '目先の売上の一部は逃したが、体験した顧客の満足度は極めて高い。',
            statDelta: { cash: 5, trust: 5, health: -2 },
            revenueMultiplier: 1.05,
            addFlags: ['media_buzz'],
            delayedEffect: {
              label: '高評価口コミの波及',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 100,
                  logTitle: '丁寧な仕事ぶりが口コミで広がりリピーター急増',
                  logBody:
                    '一過性のブームで終わらず、質の高い顧客が継続的に訪れるようになった。',
                  statDelta: { cash: 8, trust: 8, edge: 3 },
                  revenueMultiplier: 1.08,
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'media_followup',
    title: '過去のバズを見た大手メディアから特集依頼',
    description:
      '以前SNSで話題になった実績が編集者の目に留まり、全国誌・経済メディアの特集取材オファーが届いた！',
    category: 'universal',
    requiresFlag: 'media_buzz',
    unique: true,
    weight: 9,
    choices: [
      {
        id: 'accept_media',
        label: '取材を受けてブランドを一気に確立する',
        hint: '信用と採用力が大きく向上',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '全国メディア掲載！ブランド信用が跳ね上がる',
            logBody:
              '記事の反響が大きく、優良顧客からの問い合わせと採用応募が一気に増えた。',
            statDelta: { trust: 12, edge: 4, health: 4 },
            revenueMultiplier: 1.12,
          },
        ],
      },
      {
        id: 'focus_regulars',
        label: '常連客の居心地を守るため取材を辞退する',
        hint: '静かに堅実経営を続ける',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '知る人ぞ知る名店・実力派の路線を貫く',
            logBody:
              '派手な露出は避けたが、既存顧客からの信頼がさらに深まった。',
            statDelta: { trust: 5, health: 5 },
          },
        ],
      },
    ],
  },
  {
    id: 'peer_takeover',
    title: '廃業した同期企業からの顧客・設備引き継ぎ話',
    description:
      '同じ年に創業した同期の1社が惜しくも廃業した。取引先・居抜き設備を割安で引き継がないかという話が舞い込んでいる。',
    category: 'universal',
    minYear: 2,
    requiresDeadPeer: true,
    unique: true,
    weight: 10,
    choices: [
      {
        id: 'acquire_peer_assets',
        label: '手元資金を投じて顧客・設備を引き継ぐ',
        hint: '今期はキャッシュ減・2四半期後に年商とシェア拡大',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '同期の無念を背負い、顧客と設備を承継',
            logBody:
              '引き継ぎコストはかかったが、営業基盤が一回り大きくなった。馴染むまであと半年だ。',
            statDelta: { cash: -10, health: -4, trust: 4 },
            delayedEffect: {
              label: '同期事業引き継ぎの定着',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 75,
                  statScaling: { trust: 0.7 },
                  logTitle: '引き継いだ顧客が定着！シェア拡大に成功',
                  logBody:
                    '同期が残した顧客基盤が自社の売上に綺麗に上乗せされ、事業規模が一段伸びた。',
                  statDelta: { cash: 12, trust: 8, edge: 4 },
                  revenueMultiplier: 1.22,
                },
                {
                  weight: 25,
                  logTitle: '顧客の半数が他社へ流出し想定を下回る',
                  logBody:
                    '引き継ぎは簡単ではなく、期待したほどの売上増には届かなかった。',
                  statDelta: { cash: -2, trust: 2 },
                  revenueMultiplier: 1.05,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'decline_peer_assets',
        label: '自社の経営に集中するため見送る',
        hint: '安全第一・キャッシュ温存',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '同期の撤退を胸に刻み、足元を固める',
            logBody:
              '明日は我が身と気を引き締め、手元のキャッシュと本業の磨き込みに集中した。',
            statDelta: { cash: 3, health: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'peer_collab',
    title: '同期創業の経営者仲間から業務提携の打診',
    description:
      '同じ年に起業して生き残っている同期の経営者と意気投合。「お互いの顧客を紹介し合う共同企画をやろう」と提案された。',
    category: 'universal',
    minYear: 2,
    requiresAlivePeer: true,
    unique: true,
    weight: 8,
    choices: [
      {
        id: 'do_peer_collab',
        label: '共同キャンペーン・相互送客を実施する',
        hint: '低コストで新規顧客と経営者ネットワークを獲得',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 80,
            statScaling: { trust: 0.5 },
            logTitle: '同期タッグが好評！新規客と心の支えを得る',
            logBody:
              '孤独になりがちな経営の悩みを分かち合える戦友を得て、売上も少し底上げされた。',
            statDelta: { cash: 4, trust: 7, health: 7, edge: 3 },
            revenueMultiplier: 1.08,
          },
          {
            weight: 20,
            logTitle: '顧客層が微妙に噛み合わず小幅な成果',
            logBody:
              '売上への直接効果は薄かったが、経営者同士の情報交換は大きな財産になった。',
            statDelta: { health: 6, trust: 2 },
          },
        ],
      },
      {
        id: 'stay_solo',
        label: '今は自社案件で手一杯のため見送る',
        hint: '本業にリソース集中',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '自社業務に専念',
            logBody:
              '「お互い生き残ろう」とエールを交わし、それぞれの現場に戻った。',
            statDelta: { cash: 2, edge: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'sns_flame',
    title: 'SNS炎上・悪質レビュー騒動',
    description:
      '接客や品質に関する不満投稿がSNSで拡散され炎上状態に。事実と異なる尾ひれもついている。',
    category: 'universal',
    minYear: 2,
    weight: 6,
    choices: [
      {
        id: 'apologize_fast',
        label: '即座に誠実な謝罪と改善策を公表',
        hint: '短期ダメージで早期鎮火（信用が高いほど傷が浅い）',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 78,
            statScaling: { trust: 0.8 },
            logTitle: '迅速かつ誠実な対応で早期鎮火',
            logBody:
              '日頃の信用と真摯な姿勢が評価され数日で騒動は収束。大きな傷にならずに済んだ。',
            statDelta: { cash: -4, trust: -3, health: -4 },
          },
          {
            weight: 22,
            logTitle: '鎮火はしたがしばらく客足に影響',
            logBody:
              '検索結果に悪い評判がしばらく残り、今期の売上がやや落ち込んだ。',
            statDelta: { cash: -7, trust: -9, health: -5 },
            revenueMultiplier: 0.92,
          },
        ],
      },
      {
        id: 'fight_back',
        label: '事実誤認に毅然と反論・法的措置も示唆',
        hint: '勝てば信用回復・外せば数期にわたる炎上',
        riskTag: 'ハイリスク',
        horizonTag: '勝負',
        outcomes: [
          {
            weight: 45,
            statScaling: { trust: 0.6 },
            logTitle: '客観的証拠が支持され擁護の輪が広がる',
            logBody:
              '理不尽なクレームに屈しない姿勢が共感を呼び、かえってファンが増えた。',
            statDelta: { cash: -4, trust: 9, health: -5 },
          },
          {
            weight: 55,
            logTitle: '「逆ギレ」と燃料投下になり大炎上',
            logBody:
              'ネットの標的となり取引先や常連からも距離を置かれる事態に。',
            statDelta: { cash: -8, trust: -14, health: -8 },
            revenueMultiplier: 0.86,
            activeModifier: {
              label: '炎上の風評被害',
              tone: 'negative',
              remainingQuarters: 3,
              perQuarterDelta: { cash: -3, trust: -2 },
            },
          },
        ],
      },
    ],
  },
  {
    id: 'ace_leaves',
    title: 'エース社員・右腕の退職申し出',
    description:
      '現場を支えてきた功労者から「独立したい／他社から好条件で誘われた」と相談を受けた。',
    category: 'universal',
    minYear: 2,
    weight: 7,
    choices: [
      {
        id: 'raise_salary',
        label: '大幅昇給・役員登用で引き止める',
        hint: '組織力が高いほど残留しやすい・固定費増',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 68,
            statScaling: { health: 0.8, trust: 0.4 },
            logTitle: '熱意と条件が通じ残留を決意',
            logBody:
              '人件費は増えたが、右腕が経営幹部としてコミットしてくれることになった。',
            statDelta: { cash: -7, health: 10, edge: 5 },
          },
          {
            weight: 32,
            logTitle: '引き止め失敗、円満退社へ',
            logBody:
              '独立の意志は固かったが、丁寧な引き継ぎをして旅立っていった。',
            statDelta: { cash: -2, health: -6, edge: -5 },
            employeesDelta: -1,
          },
        ],
      },
      {
        id: 'bless_and_let_go',
        label: '快く送り出し、業務の仕組み化に着手する',
        hint: '今期は痛いが、3四半期後に属人化から脱却',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '痛い離脱…マニュアル整備と仕組み化を開始',
            logBody:
              '抜けた穴は大きく今期は混乱したが、誰でも回る体制への転換に着手した。',
            statDelta: { cash: -4, health: -7, edge: -4 },
            employeesDelta: -1,
            delayedEffect: {
              label: '業務の仕組み化完了',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 100,
                  logTitle: '脱・属人化が完了！組織が筋肉質に',
                  logBody:
                    'エース退職を機に整備した仕組みが機能し始め、新人の戦力化スピードが劇的に上がった。',
                  statDelta: { health: 10, edge: 6, cash: 4 },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'chain_bankruptcy',
    title: '主要取引先の倒産・売掛金焦げ付き',
    description:
      '売上の大きな割合を占めていた取引先が突如破産手続きを開始。未回収の売掛金が宙に浮いてしまった！',
    category: 'universal',
    minYear: 2,
    weight: 5,
    citation: {
      source: '東京商工リサーチ「設立10年未満の倒産分析」（2025年）',
      fact: '設立10年未満の法人倒産のうち7.3%は「他社倒産の余波（連鎖倒産）」によるもの。特定1社への過度な依存が引き金となる。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'emergency_loan',
        label: '緊急融資と経費削減で連鎖倒産を回避',
        hint: '信用が高いほど緊急融資が通りやすい・負債+1',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 86,
            statScaling: { trust: 0.9 },
            logTitle: 'ギリギリで連鎖倒産を回避',
            logBody:
              '銀行に頭を下げてつなぎ資金を調達。なんとか首の皮一枚繋がった。',
            statDelta: { cash: -8, health: -6, trust: -2 },
            debtDelta: 1,
            revenueMultiplier: 0.9,
          },
          {
            weight: 14,
            logTitle: 'つなぎ資金が間に合わず連鎖倒産',
            logBody:
              '黒字基調だったにもかかわらず支払いが不能に。連鎖倒産の憂き目に遭った。',
            statDelta: { cash: -100 },
            triggerEnding: {
              type: 'bankrupt_chain',
              summary:
                '主要取引先の突然の倒産により多額の売掛金が焦げ付き、資金繰りが破綻。いわゆる連鎖倒産によって幕を閉じた。',
            },
          },
        ],
      },
      {
        id: 'absorb_loss',
        label: '手元資金で穴を埋め、新規顧客開拓へ走る',
        hint: '今期は資金大打撃・3四半期後に脱1社依存',
        riskTag: 'ハイリスク',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '手元キャッシュを取り崩し必死の新規営業',
            logBody:
              '通帳残高は急減したが、借金を増やさず自力で販路の分散に乗り出した。',
            statDelta: { cash: -15, health: -5 },
            revenueMultiplier: 0.9,
            delayedEffect: {
              label: '新規販路の開拓成果',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 70,
                  statScaling: { edge: 0.7, trust: 0.5 },
                  logTitle: '複数の新規取引先を獲得し脱依存を達成！',
                  logBody:
                    'あの危機をバネにした営業活動が実り、以前より安定した顧客ポートフォリオが築けた。',
                  statDelta: { cash: 10, trust: 8, edge: 4 },
                  revenueMultiplier: 1.12,
                },
                {
                  weight: 30,
                  logTitle: '新規開拓は難航、売上の穴が残る',
                  logBody:
                    '必死に回ったものの、失った大口案件を埋めるには至らなかった。',
                  statDelta: { cash: -5, health: -4 },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'expansion_bet',
    title: '勝負の拡大：2号店・新事業への投資',
    description:
      '本業が軌道に乗りつつある。今ここで初期投資を投じて2号店（または新規事業）を立ち上げるか、足元を固めるか。',
    category: 'universal',
    minYear: 3,
    minCash: 45,
    excludesFlag: 'expanded_once',
    weight: 8,
    citation: {
      source: '出典不明（2号店失敗率に関する公的統計は未確認）',
      fact: '業界経験則として「2号店失敗率約8割」との言説があるが公的統計は存在せず、実態は仕組み化・店長育成の度合いに依存する。本作の確率はゲーム設計値。',
      evidenceLevel: 'unknown',
    },
    choices: [
      {
        id: 'expand_now',
        label: '融資と自己資金で拡大投資に踏み切る！',
        hint: '競争力・組織力が高いほど成功（4四半期後に決算）',
        riskTag: '勝負',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '2拠点目・新事業をローンチ！勝負の1年へ',
            logBody:
              'まとまった資金を投じて新展開をスタート。黒字化するまでの4四半期が正念場だ。',
            statDelta: { cash: -14, health: -5, trust: 4 },
            debtDelta: 1,
            employeesDelta: 3,
            addFlags: ['expanded_once'],
            delayedEffect: {
              label: '拡大投資の1年後決算',
              remainingQuarters: 4,
              outcomes: [
                {
                  weight: 58,
                  statScaling: { edge: 0.8, health: 0.7, trust: 0.5 },
                  logTitle: '拡大戦略が大成功！事業規模が一段上へ',
                  logBody:
                    '1年前の勝負が的中！新拠点・新事業が黒字化し、年商とブランド力が大きく跳ね上がった。',
                  statDelta: { cash: 18, trust: 12, edge: 8 },
                  revenueMultiplier: 1.5,
                  activeModifier: {
                    label: '多拠点・新事業の収益柱',
                    tone: 'positive',
                    remainingQuarters: 6,
                    perQuarterDelta: { cash: 2 },
                    revenueDrift: 0.02,
                  },
                },
                {
                  weight: 42,
                  logTitle: '新事業が赤字撤退…痛い授業料に',
                  logBody:
                    '採算ラインに乗らず涙の撤退を決断。本業の利益を食いつぶす結果となった。',
                  statDelta: { cash: -13, health: -5, trust: -4 },
                  employeesDelta: -1,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'stay_focused',
        label: '拡大は見送り、内部留保と本業磨きに徹する',
        hint: '財務盤石・着実な成長',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '「身の丈経営」で財務体質を強化',
            logBody:
              '無理な背伸びをせずキャッシュを積み上げた。不況が来ても耐えられる土台ができた。',
            statDelta: { cash: 8, trust: 4, health: 4, edge: 2 },
            revenueMultiplier: 1.04,
          },
        ],
      },
    ],
  },
  {
    id: 'burnout_warning',
    title: 'ドクターストップ・現場疲弊のアラート',
    description:
      '無理が祟って健康診断で要精密検査の判定。あるいは現場スタッフの疲弊が限界に近づいている。',
    category: 'universal',
    minYear: 2,
    maxHealth: 36,
    weight: 14,
    choices: [
      {
        id: 'take_rest',
        label: '営業縮小・休養を優先し体制を立て直す',
        hint: '売上は落ちるが体力・組織を大きく回復',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '立ち止まる勇気で心身が回復',
            logBody:
              '今期の売上は減ったが、無理を止めたことでコンディションが大きく持ち直した。',
            statDelta: { cash: -6, health: 24, trust: 1 },
            revenueMultiplier: 0.94,
          },
        ],
      },
      {
        id: 'push_through',
        label: '今は休めない、気合で繁忙期を乗り切る',
        hint: '今期売上維持・倒れて廃業するリスクあり',
        riskTag: 'ハイリスク',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 55,
            logTitle: '気力で今期を走り切ったが限界は近い',
            logBody: '売上は守れたが、確実に寿命を削っている実感がある。',
            statDelta: { cash: 6, health: -10 },
          },
          {
            weight: 45,
            logTitle: '過労で入院、事業継続が不能に',
            logBody:
              '無理が祟って救急搬送。不在の間に顧客とスタッフが離れ、廃業を決断せざるを得なくなった。',
            statDelta: { health: -100 },
            triggerEnding: {
              type: 'closed_burnout',
              summary:
                '経営者自身の過労と現場の疲弊が限界を超え、志半ばで自主廃業。身体が資本であることを痛感する幕切れとなった。',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'big_competitor',
    title: '資本力のある大手競合が参入',
    description:
      '潤沢な広告費と低価格を武器にした大手チェーン・上場企業が、自社のど真ん中の市場に乗り込んできた。',
    category: 'universal',
    minYear: 2,
    weight: 7,
    choices: [
      {
        id: 'niche_focus',
        label: '大手が真似できない高付加価値・ニッチへ舵を切る',
        hint: '競争力が高いほど成功（3四半期後に結果）',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '差別化戦略へ転換、独自性を磨く',
            logBody:
              '価格競争から降り、自社にしかできない強みに投資を開始。答えが出るのは3四半期後だ。',
            statDelta: { cash: -6, edge: 3 },
            delayedEffect: {
              label: '差別化戦略の成果',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 68,
                  statScaling: { edge: 0.9, trust: 0.6 },
                  logTitle: '「ここにしかない強み」が確立！大手と棲み分け成功',
                  logBody:
                    'ニッチ特化が刺さり、熱狂的なファン層を獲得。大手の値下げにも揺るがない地位を築いた。',
                  statDelta: { cash: 8, trust: 10, edge: 10 },
                  revenueMultiplier: 1.08,
                },
                {
                  weight: 32,
                  logTitle: '差別化が伝わらず大手の物量に押される',
                  logBody:
                    'こだわりは増したが新規客への訴求が弱く、売上がじわじわ削られた。',
                  statDelta: { cash: -7, trust: -4 },
                  revenueMultiplier: 0.92,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'price_war',
        label: '値下げと広告投下で正面から迎え撃つ',
        hint: '消耗戦・体力とキャッシュ次第',
        riskTag: 'ハイリスク',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 35,
            statScaling: { cash: 0.6, trust: 0.6 },
            logTitle: '意地の防衛戦、大手が採算割れで撤退！',
            logBody:
              '出血は大きかったが地域密着の強みで押し切り、市場シェアを守り抜いた。',
            statDelta: { cash: -9, trust: 8, health: -6 },
            revenueMultiplier: 1.08,
          },
          {
            weight: 65,
            logTitle: '資本力の差は歴然…出血だけが残る',
            logBody:
              '大手の持久力には敵わず、利益率だけがボロボロに削られてしまった。',
            statDelta: { cash: -14, health: -6, trust: -4 },
            revenueMultiplier: 0.88,
            activeModifier: {
              label: '価格競争の後遺症',
              tone: 'negative',
              remainingQuarters: 3,
              perQuarterDelta: { cash: -2 },
            },
          },
        ],
      },
    ],
  },
  {
    id: 'ma_offer_good',
    title: '上場企業・ファンドからのM&A買収打診',
    description:
      '自社のブランドや事業実績に目をつけた大手企業から、好条件での株式譲渡（M&A）の打診が届いた。創業者利益は数億円規模になる見込みだ。',
    category: 'universal',
    minYear: 5,
    minTrust: 70,
    minEdge: 66,
    minRevenue: 4000,
    weight: 1.5,
    citation: {
      source: 'レコフデータ（2025年）・INITIAL（2026年）',
      fact: '国内M&Aは過去最多5,115件（うち事業承継M&Aは1,028件）。近年のスタートアップEXITの約8割がM&Aとなっている。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'accept_ma',
        label: '好条件でM&Aイグジットを決断する',
        hint: '大成功で事業を託し、物語を完結',
        riskTag: '転換',
        horizonTag: '完結',
        outcomes: [
          {
            weight: 100,
            logTitle: '大型M&A成立！創業者として見事なイグジット',
            logBody:
              '磨き上げた事業と雇用を大手グループに託し、多額の売却益を手にしてバトンを渡した。',
            statDelta: { cash: 30, trust: 15 },
            triggerEnding: {
              type: 'exit_ma_success',
              summary:
                '磨き上げた事業価値が高く評価され、大手グループへのM&A（事業売却）が成立。日本の起業家の中でもひと握りの「見事なイグジット」を果たした。',
            },
          },
        ],
      },
      {
        id: 'reject_ma',
        label: '独立経営を貫き、さらなる高みを目指す',
        hint: '続行・士気と信用がアップ',
        riskTag: '勝負',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '買収提案を丁重に辞退',
            logBody:
              '「自分たちの物語はまだ終わらない」と独立路線を選択。社内の士気が一段と高まった。',
            statDelta: { trust: 6, health: 6, edge: 3 },
          },
        ],
      },
    ],
  },
  {
    id: 'ma_offer_rescue',
    title: '同業大手からの「救済M&A」の打診',
    description:
      '資金繰りの厳しさを察知した同業大手から、「看板と顧客を引き継ぐ形で吸収合併しないか」と打診があった。倒産は免れるが屋号は消える。',
    category: 'universal',
    minYear: 2,
    maxCash: 24,
    weight: 11,
    choices: [
      {
        id: 'accept_rescue',
        label: '倒産を避け、救済M&Aを受け入れる',
        hint: '従業員と顧客を守りソフトランディング',
        riskTag: '撤退',
        horizonTag: '完結',
        outcomes: [
          {
            weight: 100,
            logTitle: '救済M&Aでソフトランディング',
            logBody:
              '独自の看板は下ろすことになったが、負債は整理され顧客とスタッフは守られた。',
            statDelta: { cash: 10 },
            triggerEnding: {
              type: 'exit_ma_rescue',
              summary:
                '資金繰りが限界に近づく中、破産を回避して同業大手への救済M&Aを決断。屋号は消えたが、顧客と雇用を守るソフトランディングを果たした。',
            },
          },
        ],
      },
      {
        id: 'refuse_rescue',
        label: 'まだ諦めない！自力再建に賭ける',
        hint: '続行・崖っぷちの踏ん張り',
        riskTag: 'ハイリスク',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 60,
            statScaling: { edge: 0.5, trust: 0.5 },
            logTitle: '背水の陣でコストを見直し踏みとどまる',
            logBody:
              '徹底的な経費削減と営業活動で、なんとか危機を先送りした。',
            statDelta: { cash: 9, health: -6, trust: 2 },
          },
          {
            weight: 40,
            logTitle: '自力再建は茨の道…',
            logBody:
              '打診を断ったものの、状況は好転せず資金繰りの綱渡りが続く。',
            statDelta: { cash: -3, health: -5 },
          },
        ],
      },
    ],
  },
  {
    id: 'voluntary_closure_option',
    title: '「黒字のうちに畳む」という選択',
    description:
      '長年の経営で一定の資産も築いた。この先さらに環境が厳しくなる前に、余力を残して綺麗に暖簾を下ろすのも一つの経営判断だ。',
    category: 'universal',
    minYear: 7,
    minCash: 42,
    weight: 7,
    citation: {
      source: '東京商工リサーチ／帝国データバンク「休廃業・解散企業動向調査」（2025年）',
      fact: '日本の休廃業・解散企業の約半数（TSR 52.8%・TDB 49.1%）は直近決算が黒字であり、余力があるうちに自ら幕を引く経営判断が多数を占める。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'close_cleanly',
        label: '惜しまれつつ黒字廃業・ハッピーリタイア',
        hint: '無借金・円満に歴史を閉じる',
        riskTag: '撤退',
        horizonTag: '完結',
        outcomes: [
          {
            weight: 100,
            logTitle: '常連と取引先に見送られ、円満に幕を下ろす',
            logBody:
              '誰にも迷惑をかけず、感謝の言葉に包まれながら綺麗に廃業手続きを終えた。',
            statDelta: { trust: 10 },
            triggerEnding: {
              type: 'closed_voluntary',
              summary:
                '余力を残したまま黒字廃業を決断。日本の廃業企業の半数以上を占める「黒字・自主廃業」を、感謝に包まれて美しくやり遂げた。',
            },
          },
        ],
      },
      {
        id: 'keep_going',
        label: 'まだまだ現役！暖簾を守り続ける',
        hint: '経営続行',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: 'まだまだ終わらない',
            logBody:
              '「自分を頼ってくれる客がいる限り続ける」と覚悟を新たにした。',
            statDelta: { trust: 4, edge: 2 },
          },
        ],
      },
    ],
  },
  {
    id: 'succession_crisis',
    title: '代表の高齢化と「後継者不在」問題',
    description:
      '代表もそろそろ引退を意識する年齢になった。事業は続いているが、跡を継ぐ人間がまだ決まっていない。',
    category: 'universal',
    minFounderAge: 62,
    excludesFlag: 'successor_ready',
    weight: 15,
    citation: {
      source: '東京商工リサーチ「休廃業・解散企業動向調査」（2025年）',
      fact: '休廃業企業の代表者平均年齢は74.9歳（60代以上が90.6%）、中小企業の後継者不在率は50.8〜53%にのぼる。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'train_successor',
        label: '社内の若手や親族へ事業承継を進める',
        hint: '組織力が高いほど承継成功しやすい',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 65,
            statScaling: { health: 0.9, trust: 0.6 },
            logTitle: '後継者候補への権限委譲を開始',
            logBody:
              '若手への引き継ぎと株式承継の準備に着手。数年以内に世代交代できそうだ。',
            statDelta: { cash: -7, health: 16, edge: 8, trust: 4 },
            addFlags: ['successor_ready'],
          },
          {
            weight: 35,
            logTitle: '承継候補が辞退…後継者探しは難航',
            logBody:
              '「責任が重すぎる」と打診を断られてしまった。もう少し自分で踏ん張るしかない。',
            statDelta: { cash: -4, health: -6 },
          },
        ],
      },
      {
        id: 'close_no_successor',
        label: '無理に継がせず、自分の代で幕を引く',
        hint: '後継者不在による廃業',
        riskTag: '撤退',
        horizonTag: '完結',
        outcomes: [
          {
            weight: 100,
            logTitle: '後継者不在のため、静かに歴史を閉じる',
            logBody:
              '長年の技術と顧客への感謝を胸に、自分の代で会社を畳む決断を下した。',
            statDelta: {},
            triggerEnding: {
              type: 'closed_no_successor',
              summary:
                '事業そのものは価値があったものの、後継者が見つからず代表の高齢化により廃業。現代日本の中小企業が直面するリアルな幕切れとなった。',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'early_voluntary_exit',
    title: '赤字継続…破産する前に「見切り廃業」するか',
    description:
      '手元資金が減り続けている。このまま借金を増やして法的倒産（自己破産）まで突っ走る前に、傷が浅いうちに自主廃業を選ぶ経営者も多い。',
    category: 'universal',
    minYear: 2,
    maxCash: 28,
    weight: 9,
    citation: {
      source: '東京商工リサーチ／帝国データバンク「休廃業・解散企業動向調査」（2025年）',
      fact: '2025年は業歴5年未満の早期休廃業が全体の14.4%へ増加。TDB集計では休廃業企業の過半数（50.9%）が直近赤字であり、倒産前の見切り廃業が急増している。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'early_close_now',
        label: '破産を避け、傷が浅いうちに自主廃業を決断する',
        hint: '自己破産を回避して静かに幕を引く',
        riskTag: '撤退',
        horizonTag: '完結',
        outcomes: [
          {
            weight: 100,
            logTitle: '法的倒産を回避し、自主廃業（休廃業・解散）を選択',
            logBody:
              '苦渋の決断だったが、負債が膨らみ切る前に自ら幕を引いた。再起の余地を残す現実的な撤退だった。',
            statDelta: {},
            triggerEnding: {
              type: 'closed_voluntary',
              summary:
                '資金繰りが悪化する中、法的倒産（破産）に至る前に自ら事業停止（見切り廃業）を決断。日本の市場退出の約87%を占める「休廃業・解散」のリアルな選択だった。',
            },
          },
        ],
      },
      {
        id: 'keep_fighting',
        label: 'まだ畳めない！背水の陣で立て直しを続ける',
        hint: '続行・ギリギリの踏ん張り',
        riskTag: 'ハイリスク',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '廃業の誘惑を振り切り、再建へ踏ん張る',
            logBody:
              '「ここで諦めたら終わりだ」と気力を振り絞り、次の一手に賭けることにした。',
            statDelta: { cash: 3, health: -4 },
          },
        ],
      },
    ],
  },
];
