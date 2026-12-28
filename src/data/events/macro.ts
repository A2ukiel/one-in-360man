import type { GameEvent } from '../../types/game';

/**
 * 16 Macro-specific events (2 per MacroId) using `requiresMacro`.
 * Makes every macro economic shock feel alive with authentic, timely decisions!
 */
export const MACRO_SPECIFIC_EVENTS: GameEvent[] = [
  // ================= PANDEMIC =================
  {
    id: 'macro_pandemic_subsidy',
    title: '【感染症危機】ゼロゼロ融資・協力金の申請判断',
    description:
      '外出自粛で売上が激減する中、政府の緊急支援策（実質無利子・無担保融資や時短協力金）が始まった。',
    category: 'macro',
    requiresMacro: ['pandemic'],
    weight: 15,
    citation: {
      source: '帝国データバンク「ゼロゼロ融資後倒産動向調査」（2025年上期）',
      fact: 'ゼロゼロ融資はコロナ禍の倒産発生率を0.167%へ押し下げたが、3年後の返済開始期に稼ぐ力を回復できなかった企業で累計2,272件の「ゼロゼロ融資後倒産」が噴出した。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'take_zerozero',
        label: '緊急融資を満額借りて手元資金を極大化',
        hint: '今すぐ資金大幅回復・12四半期（3年）後に元本返済開始ショック！',
        riskTag: '堅実',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 100,
            logTitle: '緊急融資を実行、当面の危機を乗り切る現金を確保',
            logBody:
              '通帳の残高が一気に増え危機を凌いだ。ただし3年後の元本返済開始までに「稼ぐ力」を取り戻さねばならない。',
            statDelta: { cash: 22, health: 4 },
            debtDelta: 1,
            delayedEffect: {
              label: '緊急融資の元本返済開始',
              remainingQuarters: 10,
              outcomes: [
                {
                  weight: 50,
                  statScaling: { edge: 0.9, trust: 0.8 },
                  logTitle: '緊急融資の返済開始を盤石な収益力でクリア！',
                  logBody:
                    '据置期間の間に稼ぐ力を磨き直したおかげで、元本返済の波を危なげなく乗り越えた。',
                  statDelta: { cash: -4, trust: 5 },
                },
                {
                  weight: 50,
                  logTitle: '【時限爆弾】緊急融資の元本返済が一斉開始！',
                  logBody:
                    '収益力が戻り切らないまま返済期が到来。キャッシュが一気に削られる苦しい局面に突入した。',
                  statDelta: { cash: -16, health: -5 },
                  activeModifier: {
                    label: '緊急融資の返済圧迫',
                    tone: 'negative',
                    remainingQuarters: 4,
                    perQuarterDelta: { cash: -2 },
                  },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'pivot_non_contact',
        label: '借入は最小限にし、非対面・オンラインモデルへ業態転換',
        hint: '今期は出費増・2四半期後に新収益源が育つ',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: 'テイクアウト・オンライン対応へ急ピッチで投資',
            logBody:
              '慣れない仕組みづくりに資金と体力を投下。これがコロナ禍後も武器になるはずだ。',
            statDelta: { cash: -7, health: -4 },
            delayedEffect: {
              label: '非対面モデル転換の成果',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 70,
                  statScaling: { edge: 0.8 },
                  logTitle: 'オンライン・非対面チャネルが新たな収益柱に！',
                  logBody:
                    'ピンチをチャンスに変え、対面依存から脱却。平時でも売れ続ける仕組みが整った。',
                  statDelta: { cash: 12, edge: 10, trust: 6 },
                  revenueMultiplier: 1.15,
                },
                {
                  weight: 30,
                  logTitle: '参入が相次ぎレッドオーシャン化',
                  logBody:
                    '同じことを考えた競合が多く、期待したほど売上は伸びなかった。',
                  statDelta: { cash: -2, edge: 3 },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'macro_pandemic_remote',
    title: '【感染症危機】オフィス・店舗の縮小か維持か',
    description:
      '人流が戻らない中、毎月の家賃が重くのしかかっている。思い切って固定費の象徴である物件を見直すか。',
    category: 'macro',
    requiresMacro: ['pandemic'],
    weight: 12,
    choices: [
      {
        id: 'downsize_space',
        label: '思い切って縮小・一部解約し固定費をカット',
        hint: '毎期の資金繰りが軽くなる・一時的に解約費',
        riskTag: '堅実',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '固定費を大幅圧縮、スリムな損益分岐点へ',
            logBody:
              '解約費用は痛かったが、以後しばらくキャッシュが減りにくい体質を手に入れた。',
            statDelta: { cash: -5, health: 3 },
            activeModifier: {
              label: '固定費スリム化',
              tone: 'positive',
              remainingQuarters: 5,
              perQuarterDelta: { cash: 3 },
            },
          },
        ],
      },
      {
        id: 'hold_fort',
        label: 'アフターコロナの反転を見据えて拠点を死守',
        hint: '信用維持・今期の資金消耗',
        riskTag: '勝負',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '看板を守り抜き、常連・取引先からエール',
            logBody:
              'キャッシュは削られたが、「あそこは潰れずに踏ん張っている」という信頼が残った。',
            statDelta: { cash: -9, trust: 7 },
          },
        ],
      },
    ],
  },

  // ================= FINANCIAL CRISIS =================
  {
    id: 'macro_finance_freeze',
    title: '【金融危機】銀行の貸し渋り・融資枠の見直し通告',
    description:
      '金融市場の混乱を受け、取引銀行から「当座貸越の更新条件を厳格化したい」と冷たい連絡が入った。',
    category: 'macro',
    requiresMacro: ['financial_crisis'],
    weight: 15,
    choices: [
      {
        id: 'show_plan',
        label: '精緻な事業計画書と試算表を持ち込み徹底交渉',
        hint: '信用が高いほど融資枠を維持できる',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 65,
            statScaling: { trust: 1.0 },
            logTitle: '誠実な開示が評価され融資枠を維持！',
            logBody:
              '日頃の信用と数字の透明性が決め手となり、危機下でも銀行の支援を繋ぎ止めた。',
            statDelta: { cash: 4, trust: 6, health: -3 },
          },
          {
            weight: 35,
            logTitle: '融資枠を縮小され資金繰りがタイトに',
            logBody:
              '本部方針は覆せず、手元流動性が一時的に細ってしまった。',
            statDelta: { cash: -10, health: -4 },
          },
        ],
      },
      {
        id: 'sell_assets',
        label: '不要資産の売却と在庫圧縮で自力キャッシュ確保',
        hint: '確実に現金を確保・成長力は一時低下',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '徹底したキャッシュ・イズ・キング経営',
            logBody:
              '銀行頼みを脱し、手元現金を最優先に守る守備陣形を敷いた。',
            statDelta: { cash: 9, edge: -4 },
            revenueMultiplier: 0.94,
          },
        ],
      },
    ],
  },
  {
    id: 'macro_finance_talent',
    title: '【金融危機】大手リストラで優秀な人材が市場に流出',
    description:
      '不況の煽りで大手企業や競合が採用を凍結・人員整理を開始。普段なら絶対に出会えない即戦力が応募してきた！',
    category: 'macro',
    requiresMacro: ['financial_crisis'],
    weight: 12,
    choices: [
      {
        id: 'counter_hire',
        label: '逆張りで優秀人材を採用！',
        hint: '今期はキャッシュ減・2四半期後に競争力と組織力が跳ねる',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '不況下の逆張り採用を決断！',
            logBody:
              '人件費は増えるが、この人材が景気回復時の起爆剤になるはずだ。',
            statDelta: { cash: -9, health: 4 },
            employeesDelta: 1,
            delayedEffect: {
              label: '逆張り採用人材の戦力化',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 80,
                  statScaling: { health: 0.6 },
                  logTitle: '即戦力が大活躍！不況を跳ね返す原動力に',
                  logBody:
                    '大手仕込みのノウハウが自社にフィットし、商品力と売上が大きく底上げされた。',
                  statDelta: { edge: 12, trust: 6, cash: 6 },
                  revenueMultiplier: 1.16,
                },
                {
                  weight: 20,
                  logTitle: 'カルチャーが合わず早期離職…',
                  logBody:
                    '大手のやり方と中小の現場が噛み合わず、採用コストが痛手となった。',
                  statDelta: { cash: -3, health: -4 },
                  employeesDelta: -1,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'freeze_hiring',
        label: '今は嵐が過ぎるまで採用凍結を徹底する',
        hint: 'キャッシュを温存',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '守りを固めて嵐をやり過ごす',
            logBody:
              '魅力的な人材だったが、今は生き残りを最優先して固定費増を見送った。',
            statDelta: { cash: 4, health: 1 },
          },
        ],
      },
    ],
  },

  // ================= DEFLATION BUST =================
  {
    id: 'macro_deflation_discount',
    title: '【長期デフレ】周囲が次々と激安価格へ突入',
    description:
      '消費者の節約志向が極まり、競合が赤字覚悟の値下げ攻勢を仕掛けている。自社も価格帯を下げるべきか。',
    category: 'macro',
    requiresMacro: ['deflation_bust'],
    weight: 14,
    choices: [
      {
        id: 'value_line',
        label: '原価構造を見直した「お手頃エントリー商品」を新設',
        hint: 'ブランドを壊さず不況層の需要を拾う',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: 'エントリーラインの企画に着手',
            logBody:
              '主力の価格帯は崩さず、お試ししやすい新商品を投入して間口を広げる作戦に出た。',
            statDelta: { cash: -5, edge: 3 },
            delayedEffect: {
              label: 'エントリー商品の反応',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 72,
                  statScaling: { edge: 0.7 },
                  logTitle: 'エントリー商品がヒットし新規流入が回復！',
                  logBody:
                    'デフレ下でも客足を途絶えさせず、上位商品への引き上げにも成功した。',
                  statDelta: { cash: 9, trust: 6, edge: 4 },
                  revenueMultiplier: 1.1,
                },
                {
                  weight: 28,
                  logTitle: '主力商品と共食いし客単価が低下',
                  logBody:
                    '既存客が安い方へ流れてしまい、粗利がやや削られた。',
                  statDelta: { cash: -4 },
                  revenueMultiplier: 0.95,
                },
              ],
            },
          },
        ],
      },
      {
        id: 'hold_premium',
        label: '値下げ競争には絶対に参加せず、富裕層・常連に絞る',
        hint: '競争力と信用が高いほど盤石',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 65,
            statScaling: { trust: 0.8, edge: 0.7 },
            logTitle: 'ブレないブランド力が不況に勝つ',
            logBody:
              '安売り合戦で競合が自滅する中、良質な顧客層を守り抜いた。',
            statDelta: { cash: 3, trust: 7, edge: 4 },
          },
          {
            weight: 35,
            logTitle: '客数がじわじわ減少し我慢の時期に',
            logBody:
              'ブランドは守れたが、財布の紐は固く売上が落ち込んだ。',
            statDelta: { cash: -7, trust: 2 },
            revenueMultiplier: 0.92,
          },
        ],
      },
    ],
  },
  {
    id: 'macro_deflation_subscription',
    title: '【長期デフレ】単発売りから月額・定期契約への挑戦',
    description:
      '景気に左右されるスポット売上が激減。安定したストック収益（月額会員・保守契約）へ切り替えられないか。',
    category: 'macro',
    requiresMacro: ['deflation_bust'],
    weight: 12,
    choices: [
      {
        id: 'build_stock',
        label: '月額・定期プランを立ち上げる',
        hint: '今期は準備コスト減・3四半期後に安定キャッシュ',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: 'ストック型プランの設計と告知を開始',
            logBody:
              'すぐに売上は立たないが、積み上がれば不況知らずの武器になる。',
            statDelta: { cash: -6, health: -2 },
            delayedEffect: {
              label: 'ストック収益モデルの定着',
              remainingQuarters: 3,
              outcomes: [
                {
                  weight: 72,
                  statScaling: { trust: 0.8 },
                  logTitle: '定期契約が積み上がり経営が劇的に安定！',
                  logBody:
                    '毎月の固定売上が見通せるようになり、不況下でも資金繰りに余裕が生まれた。',
                  statDelta: { cash: 10, trust: 6, edge: 6 },
                  activeModifier: {
                    label: 'ストック収益基盤',
                    tone: 'positive',
                    remainingQuarters: 6,
                    perQuarterDelta: { cash: 2 },
                  },
                },
                {
                  weight: 28,
                  logTitle: '解約が相次ぎ定期モデルが定着せず',
                  logBody:
                    '継続のメリットを伝えきれず、思うように会員数が伸びなかった。',
                  statDelta: { cash: -3 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'stay_spot',
        label: '今は本業の営業回数を増やして凌ぐ',
        hint: '即効性重視・体力消耗',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '泥臭い営業で今期の売上を死守',
            logBody:
              '足で稼ぐ営業を徹底し、なんとか今期の赤字を防いだ。',
            statDelta: { cash: 4, health: -5 },
          },
        ],
      },
    ],
  },

  // ================= YEN INFLATION =================
  {
    id: 'macro_yen_supplier',
    title: '【円安・物価高】輸入仕入れ先の切り替え検討',
    description:
      '急激な円安で輸入原材料・クラウド・資材費が3割上昇。国産代替品や別ルートへ切り替えるか。',
    category: 'macro',
    requiresMacro: ['yen_inflation'],
    weight: 15,
    choices: [
      {
        id: 'switch_domestic',
        label: '国産・別ルートへ仕入れ先を再構築する',
        hint: '今期は切替コスト減・2四半期後に原価安定',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '新たな仕入れルート開拓に着手',
            logBody:
              'テスト導入と交渉に時間とコストがかかるが、為替リスクを減らせるはずだ。',
            statDelta: { cash: -6, health: -3 },
            delayedEffect: {
              label: '仕入れ先見直しの成果',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 78,
                  statScaling: { edge: 0.5, trust: 0.5 },
                  logTitle: '「国産こだわり」が新たな付加価値に！',
                  logBody:
                    '原価が安定しただけでなく、品質ストーリーが顧客にも好評を博した。',
                  statDelta: { cash: 9, trust: 6, edge: 5 },
                },
                {
                  weight: 22,
                  logTitle: '代替品の供給が不安定で現場が混乱',
                  logBody:
                    '結局一部は元ルートに戻すことになり、コスト削減は小幅に留まった。',
                  statDelta: { cash: -2, health: -3 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'absorb_fx',
        label: '品質を変えず、一時的な円安が落ち着くまで耐える',
        hint: '信用維持・資金圧迫',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '変わらぬ品質を守り抜く',
            logBody:
              '利益率は削られたが、こだわりを知るファンからの評価は落ちなかった。',
            statDelta: { cash: -7, trust: 4 },
          },
        ],
      },
    ],
  },
  {
    id: 'macro_yen_export',
    title: '【円安・物価高】円安を逆手に取った海外・越境販売',
    description:
      '歴史的円安は海外客にとって「日本品質が割安」になる大チャンス。越境ECや多言語対応に挑むか。',
    category: 'macro',
    requiresMacro: ['yen_inflation'],
    weight: 12,
    choices: [
      {
        id: 'go_global',
        label: '多言語対応・越境販売に投資する！',
        hint: '競争力が高いほど大化け（2四半期後に結果）',
        riskTag: '勝負',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '海外向けページと決済を整えて挑戦開始',
            logBody:
              '翻訳と配送対応に初期費用を投下。海外需要を掴めるか、半年後が楽しみだ。',
            statDelta: { cash: -7, health: -3 },
            delayedEffect: {
              label: '越境・インバウンド展開の成果',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 60,
                  statScaling: { edge: 0.9 },
                  logTitle: '海外ファンに大ウケ！高単価売上が急伸',
                  logBody:
                    '円安を完全な追い風に変え、国内の物価高を補って余りある利益を叩き出した！',
                  statDelta: { cash: 14, edge: 8, trust: 4 },
                  revenueMultiplier: 1.2,
                },
                {
                  weight: 40,
                  logTitle: '海外集客の壁は厚く注文はポツポツ',
                  logBody:
                    '言語対応だけでは届かず、投資回収には時間がかかりそうだ。',
                  statDelta: { cash: -2, edge: 2 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'stay_domestic',
        label: '国内顧客の満足度維持に集中する',
        hint: '堅実・リスク回避',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '国内の足元を丁寧に固める',
            logBody:
              '無理な海外進出を避け、身近な顧客へのサービス維持に注力した。',
            statDelta: { trust: 4, health: 2 },
          },
        ],
      },
    ],
  },

  // ================= AI SHOCK =================
  {
    id: 'macro_ai_adoption',
    title: '【生成AIショック】全社的なAIワークフロー導入の決断',
    description:
      '競合が生成AIで制作・事務・分析コストを半減させ始めている。自社も業務プロセスをAI前提に組み替えるか。',
    category: 'macro',
    requiresMacro: ['ai_shock'],
    weight: 16,
    citation: {
      source: '2026年版中小企業白書・IPA調査（2026年）',
      fact: '中小企業のAI活用取組率は30.3%（情報通信業71.7%）、IPA調査でも企業導入率が22.6%→44.0%へ倍増している。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'embrace_ai',
        label: 'AIツール導入と社内リスキリングを一気に進める',
        hint: '今期は学習コスト減・2四半期後に生産性飛躍',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: 'AI活用プロジェクトを発足、業務フローを再設計',
            logBody:
              'ライセンス費と研修で今期は負担増だが、時代の波に先手を打った。',
            statDelta: { cash: -6, health: -3 },
            delayedEffect: {
              label: '生成AI導入の定着',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 78,
                  statScaling: { edge: 0.7, health: 0.5 },
                  logTitle: '少人数で2倍のアウトプット！AI活用が大成功',
                  logBody:
                    'ルーチン業務が激減し、人間にしかできない付加価値業務へ集中できるようになった。',
                  statDelta: { edge: 14, cash: 8, health: 6 },
                  revenueMultiplier: 1.14,
                },
                {
                  weight: 22,
                  logTitle: 'AI生成物のミスで手戻りが発生',
                  logBody:
                    'チェック体制が甘く一部で品質トラブル。ルール整備からやり直しとなった。',
                  statDelta: { trust: -5, edge: 3 },
                },
              ],
            },
          },
        ],
      },
      {
        id: 'human_craft',
        label: '「完全人間品質・手仕事」を逆にブランド化する',
        hint: '信用重視の差別化戦略',
        riskTag: '転換',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: 'AI時代だからこそ「人の温かみ」が光る',
            logBody:
              '効率では追わない代わりに、丁寧な対話と職人品質を前面に打ち出し支持を得た。',
            statDelta: { trust: 8, edge: 4 },
          },
        ],
      },
    ],
  },
  {
    id: 'macro_ai_commoditize',
    title: '【生成AIショック】定番業務の単価がAI代替で暴落',
    description:
      'これまで安定した稼ぎ頭だった定型業務が「AIで無料同然にできる」と言われ、相見積もりで叩かれ始めた。',
    category: 'macro',
    requiresMacro: ['ai_shock'],
    weight: 13,
    choices: [
      {
        id: 'move_upstream',
        label: '上流の課題設計・伴走支援へサービスを刷新',
        hint: '競争力・信用が高いほど単価アップに成功',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 68,
            statScaling: { edge: 0.8, trust: 0.8 },
            logTitle: '「作業屋」から「戦略パートナー」へ脱皮！',
            logBody:
              'AIを使いこなす側へと立ち位置を変え、むしろ単価と利益率を引き上げることに成功した。',
            statDelta: { cash: 6, edge: 10, trust: 6 },
            revenueMultiplier: 1.12,
          },
          {
            weight: 32,
            logTitle: '新メニューへの移行に苦戦、売上が落ち込む',
            logBody:
              '既存顧客の理解を得るのに時間がかかり、一時的に売上が細った。',
            statDelta: { cash: -8, edge: 2 },
            revenueMultiplier: 0.9,
          },
        ],
      },
      {
        id: 'volume_ai',
        label: '自社もAIで超低価格・大量処理モデルへ転換',
        hint: '薄利多売でシェア維持',
        riskTag: '勝負',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: 'スピードと安さで案件数を維持',
            logBody:
              '単価は下がったが処理量を増やして売上を死守。忙しい日々が続く。',
            statDelta: { cash: 2, health: -5, edge: 3 },
          },
        ],
      },
    ],
  },

  // ================= LABOR SHORTAGE =================
  {
    id: 'macro_labor_wage',
    title: '【人手不足】最低賃金急騰・採用難の直撃',
    description:
      '周囲の時給・初任給が軒並み上がり、今の条件では求人に応募がゼロ。このままでは現場がパンクする。',
    category: 'macro',
    requiresMacro: ['labor_shortage'],
    weight: 16,
    citation: {
      source: '帝国データバンク（2025年度）・東京商工リサーチ（2026年上期）',
      fact: '人手不足倒産は2025年度441件（従業員退職型118件で過去最多）、2026年上期は240件と2021年比9.2倍へ急増している。',
      evidenceLevel: 'primary',
    },
    choices: [
      {
        id: 'raise_wage_bold',
        label: '利益を削ってでも大幅賃上げ＆採用強化！',
        hint: '今期はキャッシュ減・組織力が大幅回復',
        riskTag: '投資',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '思い切った賃上げで優秀な応募が殺到！',
            logBody:
              '人件費は重くなったが、定着率が劇的に改善しサービス品質も上がった。',
            statDelta: { cash: -9, health: 14, trust: 5 },
            employeesDelta: 1,
          },
        ],
      },
      {
        id: 'automate_ops',
        label: '省人化（セルフレジ・自動化・業務削減）に投資',
        hint: '少人数で回る体制へ転換（2四半期後に効果）',
        riskTag: '転換',
        horizonTag: '短期↓ 長期↑',
        outcomes: [
          {
            weight: 100,
            logTitle: '省人化設備とオペレーション簡素化に着手',
            logBody:
              '初期投資はかかるが、人手不足に怯えない構造への転換を始めた。',
            statDelta: { cash: -8, health: -2 },
            delayedEffect: {
              label: '省人化オペレーションの定着',
              remainingQuarters: 2,
              outcomes: [
                {
                  weight: 80,
                  logTitle: '少人数でも余裕で回る高収益体制が完成！',
                  logBody:
                    '採用難の影響を受けにくい筋肉質な現場になり、利益率も改善した。',
                  statDelta: { cash: 10, health: 10, edge: 6 },
                },
                {
                  weight: 20,
                  logTitle: '省人化で接客が冷たいと一部から不評',
                  logBody:
                    '効率は上がったが、常連客の一部からは寂しいという声も上がった。',
                  statDelta: { cash: 4, health: 6, trust: -5 },
                },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'macro_labor_hours',
    title: '【人手不足】人手が足りず、営業日・受注枠を削るか',
    description:
      '仕事はあるのに回せる人がいない「人手不足の機会損失」状態。無理して受けるか、勇気を持って断るか。',
    category: 'macro',
    requiresMacro: ['labor_shortage'],
    weight: 12,
    choices: [
      {
        id: 'cut_low_margin',
        label: '利益率の低い案件・時間帯を勇気を持ってカット',
        hint: '売上微減・体力回復＆利益率アップ',
        riskTag: '堅実',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '選択と集中で現場に笑顔が戻る',
            logBody:
              '無理な受注をやめたことで品質が上がり、結果的に手元に残る利益は変わらなかった。',
            statDelta: { cash: 3, health: 10, trust: 3 },
            revenueMultiplier: 0.96,
          },
        ],
      },
      {
        id: 'accept_all',
        label: 'せっかくの依頼、代表も現場に入って全部受ける',
        hint: '今期キャッシュ増・体力大幅消耗',
        riskTag: 'ハイリスク',
        horizonTag: '短期↑ 長期↓',
        outcomes: [
          {
            weight: 100,
            logTitle: '寝る間を惜しんで売上を取り切った',
            logBody:
              '現金は増えたが、代表と現場の疲労が危険水準まで溜まっている。',
            statDelta: { cash: 9, health: -11 },
            revenueMultiplier: 1.06,
          },
        ],
      },
    ],
  },

  // ================= INBOUND BOOM =================
  {
    id: 'macro_inbound_menu',
    title: '【インバウンド特需】外国人客・好景気需要が急増！',
    description:
      '街と市場に活気が溢れている。観光客向けの高単価プランを投入して一気に稼ぐか、地元常連を優先するか。',
    category: 'macro',
    requiresMacro: ['inbound_boom'],
    weight: 15,
    choices: [
      {
        id: 'inbound_premium',
        label: 'インバウンド・特需向けの高単価特別プランを展開',
        hint: '大きく稼いで内部留保を厚くするチャンス',
        riskTag: '勝負',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 75,
            statScaling: { edge: 0.7 },
            logTitle: '高単価プランが大ヒット！過去最高クラスの粗利',
            logBody:
              '特需の波に完璧に乗り、次の不況に備える十分なキャッシュを蓄えられた！',
            statDelta: { cash: 16, edge: 4, health: -5 },
            revenueMultiplier: 1.22,
          },
          {
            weight: 25,
            logTitle: '観光価格に地元常連から不満の声',
            logBody:
              '売上は伸びたものの、昔からの客足が少し離れてしまった。',
            statDelta: { cash: 10, trust: -8, health: -4 },
            revenueMultiplier: 1.1,
          },
        ],
      },
      {
        id: 'keep_local_first',
        label: '特需に浮かれず、普段の常連客を最優先する',
        hint: 'ブーム後の反動に強い盤石な信用',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '変わらぬ姿勢が地域・顧客の深い信頼を呼ぶ',
            logBody:
              '特需の恩恵をほどよく受けつつ、ブームが去った後も残る固定ファンを固めた。',
            statDelta: { cash: 7, trust: 9 },
            revenueMultiplier: 1.07,
          },
        ],
      },
    ],
  },
  {
    id: 'macro_inbound_invest',
    title: '【好景気特需】潤沢な利益の使い道',
    description:
      '追い風のおかげで想定以上の利益が出ている。今のうちに借金返済や内部留保に回すか、攻めの投資をするか。',
    category: 'macro',
    requiresMacro: ['inbound_boom'],
    weight: 12,
    choices: [
      {
        id: 'repay_and_save',
        label: '次の不況に備えて借入返済＆キャッシュ温存',
        hint: '負債軽減＆盤石の守り',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '好況時こそ財布の紐を締める名経営',
            logBody:
              '浮かれずに財務体質を筋肉質化。銀行からの評価も一段上がった。',
            statDelta: { cash: 10, trust: 5 },
            debtDelta: -1,
          },
        ],
      },
      {
        id: 'bonus_and_upgrade',
        label: 'スタッフへ特別賞与＆設備アップグレード',
        hint: '組織力と競争力を大きく底上げ',
        riskTag: '投資',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '利益還元で現場の士気が最高潮に！',
            logBody:
              '特別賞与と設備投資で、チームの一体感と競争力が大きく跳ね上がった。',
            statDelta: { cash: -4, health: 14, edge: 8 },
          },
        ],
      },
    ],
  },

  // ================= REGULATION CHANGE =================
  {
    id: 'macro_reg_compliance',
    title: '【法改正ショック】新制度・インボイス・労務規制への対応',
    description:
      '新ルールの施行で請求書管理や労務コンプライアンスの厳格化が求められている。専門家に任せるか自力でやるか。',
    category: 'macro',
    requiresMacro: ['regulation_change'],
    weight: 15,
    choices: [
      {
        id: 'hire_expert',
        label: '税理士・社労士とクラウド会計に投資して完全対応',
        hint: '出費はあるが信用アップ・後のリスクゼロ',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '法令対応を完璧にクリア、大企業取引の信用も向上',
            logBody:
              'コストはかかったが、コンプライアンス体制が整い取引先からの信頼が増した。',
            statDelta: { cash: -6, trust: 8, health: 2 },
          },
        ],
      },
      {
        id: 'diy_compliance',
        label: '代表が夜なべして自力で対応しコストを浮かす',
        hint: '出費ゼロ・体力消耗＆ミスリスク',
        riskTag: 'ハイリスク',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 60,
            logTitle: '寝不足になりながらなんとか自力対応',
            logBody: '費用は浮いたが、本業に集中できない1四半期となった。',
            statDelta: { cash: 2, health: -7 },
          },
          {
            weight: 40,
            logTitle: '手続きミスで修正対応とペナルティ…',
            logBody:
              '結局あとから専門家に泣きつくことになり、余計な手間と出費がかさんだ。',
            statDelta: { cash: -9, health: -6, trust: -4 },
          },
        ],
      },
    ],
  },
  {
    id: 'macro_reg_opportunity',
    title: '【法改正ショック】ルール変更で旧態依然の競合が撤退',
    description:
      '規制強化に対応できない高齢経営の競合が地域・業界から次々と撤退し、行き場を失った顧客が発生している！',
    category: 'macro',
    requiresMacro: ['regulation_change'],
    weight: 12,
    choices: [
      {
        id: 'capture_orphans',
        label: '受け皿キャンペーンを打ち、流出顧客を一気に獲得',
        hint: '信用が高いほど大量獲得のチャンス',
        riskTag: '勝負',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 75,
            statScaling: { trust: 0.8, edge: 0.5 },
            logTitle: '残存者利益を総取り！売上が大きく伸長',
            logBody:
              '法改正への素早い適応が武器となり、撤退した競合の顧客を丸ごと引き受けた！',
            statDelta: { cash: 11, trust: 7, health: -4 },
            revenueMultiplier: 1.16,
          },
          {
            weight: 25,
            logTitle: '受け入れキャパが追いつかず一部を取りこぼす',
            logBody:
              '問い合わせは増えたが対応しきれず、小幅な増収に留まった。',
            statDelta: { cash: 4, health: -5 },
            revenueMultiplier: 1.04,
          },
        ],
      },
      {
        id: 'steady_pace',
        label: '無理に広げず、既存顧客への丁寧な対応を優先',
        hint: '安定維持',
        riskTag: '安全',
        horizonTag: '即時',
        outcomes: [
          {
            weight: 100,
            logTitle: '落ち着いたペースで信用を積み上げる',
            logBody: '周囲が慌ただしい中、丁寧な対応で既存客の満足度を高めた。',
            statDelta: { trust: 5, health: 3 },
          },
        ],
      },
    ],
  },
];
