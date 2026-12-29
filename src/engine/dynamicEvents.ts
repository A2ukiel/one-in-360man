import type { CompanyState, GameEvent } from '../types/game';
import { formatRevenue } from './simulator';

/**
 * Dynamically generates named events directly from the player's live
 * `keymen` and 10-company `network` so relationships drive the main story!
 */
export function generateDynamicEvent(state: CompanyState): GameEvent | null {
  const candidates: GameEvent[] = [];

  // 1. Rival headhunting a low-loyalty Keyman
  const unhappyKeyman = state.keymen.find((k) => k.loyalty <= 52 || k.burnout >= 62);
  const aliveCompetitor = state.network.find(
    (c) => c.role === 'competitor' && (c.status === 'active' || c.status === 'growing')
  );
  if (unhappyKeyman && aliveCompetitor && !state.seenEvents.slice(-5).includes('dyn_headhunt')) {
    candidates.push({
      id: 'dyn_headhunt',
      title: `ライバル「${aliveCompetitor.name}」が${unhappyKeyman.name}を引き抜き工作！`,
      description: `${unhappyKeyman.roleLabel}の「${unhappyKeyman.name}」（忠誠${unhappyKeyman.loyalty}）に対し、同業の「${aliveCompetitor.name}」から好条件のヘッドハントが来ていることが判明した。`,
      category: 'universal',
      weight: 10,
      citation: {
        source: '帝国データバンク「人手不足倒産動向調査」（2025年度）',
        fact: '従業員退職が引き金となる「従業員退職型・人手不足倒産」は2025年度に過去最多の118件を記録。中核人材の引き止めは死活問題となっている。',
        evidenceLevel: 'primary',
      },
      choices: [
        {
          id: 'counter_offer',
          label: '特別賞与と昇給で全力引き止め！',
          hint: 'キャッシュ減・組織力が高いほど残留',
          riskTag: '堅実',
          horizonTag: '即時',
          outcomes: [
            {
              weight: 72,
              statScaling: { health: 0.7, trust: 0.5 },
              logTitle: `「${unhappyKeyman.name}」が引き抜きを断り残留！`,
              logBody: `誠意と条件提示が実り、「${aliveCompetitor.name}」の誘いを断ってくれた。チームの結束が強まった。`,
              statDelta: { cash: -7, health: 8, trust: 3 },
            },
            {
              weight: 28,
              logTitle: `交渉決裂…「${unhappyKeyman.name}」がライバル社へ移籍`,
              logBody: `提示条件で及ばず痛恨の離脱。顧客やノウハウの一部流出も懸念される。`,
              statDelta: { cash: -2, health: -8, edge: -5 },
              employeesDelta: -1,
            },
          ],
        },
        {
          id: 'let_go_clean',
          label: '引き止め合戦はせず、潔く送り出す',
          hint: '固定費温存・一時的に戦力ダウン',
          riskTag: '安全',
          horizonTag: '即時',
          outcomes: [
            {
              weight: 100,
              logTitle: `「${unhappyKeyman.name}」を円満に送り出した`,
              logBody: '無理な人件費高騰を避け、残ったメンバーで体制を立て直すことにした。',
              statDelta: { health: -6, edge: -4 },
              employeesDelta: -1,
            },
          ],
        },
      ],
    });
  }

  // 2. Struggling client requests payment term extension (支払サイト延長)
  const strugglingClient = state.network.find(
    (c) =>
      c.role === 'client' &&
      (c.status === 'struggling' || c.financialHealth <= 42) &&
      c.status !== 'bankrupt' &&
      c.status !== 'closed'
  );
  if (strugglingClient && !state.seenEvents.slice(-5).includes('dyn_payment_delay')) {
    candidates.push({
      id: 'dyn_payment_delay',
      title: `主要取引先「${strugglingClient.name}」から支払サイト延長の打診`,
      description: `売上シェア${Math.round(strugglingClient.revenueShare * 100)}%を占める「${strugglingClient.name}」から、「一時的に資金繰りが苦しいため、入金を2ヶ月待ってほしい」と相談が来た。`,
      category: 'universal',
      weight: 11,
      citation: {
        source: '公正取引委員会・中小受託取引適正化法（2026年1月施行）',
        fact: '2026年施行の取適法では給付受領日から60日以内の満額支払が義務化され、60日超の遅延は年14.6%の遅延利息対象となる。支払遅延要請は取引先破綻の危険信号でもある。',
        evidenceLevel: 'primary',
      },
      choices: [
        {
          id: 'accept_delay',
          label: '恩義を重んじてサイト延長を受け入れる',
          hint: '今期の現金流出増・取引継続だが連鎖倒産リスクあり',
          riskTag: 'ハイリスク',
          horizonTag: '短期↓ 長期賭け',
          outcomes: [
            {
              weight: 60,
              statScaling: { trust: 0.5 },
              logTitle: `「${strugglingClient.name}」の危機を支え、強い恩義を得る`,
              logBody: '手元キャッシュは一時的に減ったが、相手先が立ち直れば優先的に案件を回してくれそうだ。',
              statDelta: { cash: -10, trust: 7 },
            },
            {
              weight: 40,
              logTitle: '入金遅延が長期化し、自社の運転資金を圧迫',
              logBody: '約束の期日を過ぎても満額入金されず、キャッシュフローが一気に厳しくなった。',
              statDelta: { cash: -16, health: -5 },
            },
          ],
        },
        {
          id: 'refuse_delay',
          label: '法令と自社防衛を盾に断り、与信を引き締める',
          hint: '現金を守る・同社向け売上はやや減少',
          riskTag: '堅実',
          horizonTag: '即時',
          outcomes: [
            {
              weight: 100,
              logTitle: `「${strugglingClient.name}」の延長要請を毅然と謝絶`,
              logBody: '関係は少し冷えたが、黒字倒産・連鎖倒産のリスクを先手で遮断した。',
              statDelta: { cash: 4, trust: -2 },
              revenueMultiplier: 0.94,
            },
          ],
        },
      ],
    });
  }

  // 3. Aging competitor offers to sell their business to YOU (買い手M&A・事業譲受!)
  const agingCompetitor = state.network.find(
    (c) =>
      c.role === 'competitor' &&
      c.ceoAge >= 64 &&
      (c.status === 'active' || c.status === 'struggling')
  );
  if (
    agingCompetitor &&
    state.finance.cashBalance >= 260 &&
    !state.seenEvents.slice(-6).includes('dyn_buy_rival')
  ) {
    candidates.push({
      id: 'dyn_buy_rival',
      title: `高齢ライバル「${agingCompetitor.name}」から事業譲受の打診！`,
      description: `代表（${agingCompetitor.ceoAge}歳）に後継者がいない「${agingCompetitor.name}」から、「顧客と設備を丸ごと引き継いでくれないか」とM&A（買い手側）の相談が舞い込んだ！`,
      category: 'universal',
      weight: 9,
      citation: {
        source: 'レコフデータ（2025年）・中小企業庁（2025年度）',
        fact: '2025年の事業承継M&Aは過去最多1,028件。後継者不在の同業他社を買い取る「スモールM&A」が中小企業の有力な成長戦略となっている。',
        evidenceLevel: 'primary',
      },
      choices: [
        {
          id: 'buy_rival_now',
          label: '融資も活用して事業譲受（買い手M&A）を実行！',
          hint: '今期は資金減＆借入増・3四半期後に年商大幅拡大判定',
          riskTag: '勝負',
          horizonTag: '短期↓ 長期↑',
          outcomes: [
            {
              weight: 100,
              logTitle: `「${agingCompetitor.name}」の事業譲受契約を締結！`,
              logBody: '買収資金とPMI（統合作業）で今期は大変だが、うまく馴染めば一気に事業規模が跳ね上がる。',
              statDelta: { cash: -14, health: -5, trust: 5 },
              debtDelta: 1,
              employeesDelta: 2,
              delayedEffect: {
                label: `「${agingCompetitor.name}」事業統合(PMI)の成否`,
                remainingQuarters: 3,
                outcomes: [
                  {
                    weight: 68,
                    statScaling: { health: 0.7, trust: 0.6 },
                    logTitle: '事業統合(PMI)が大成功！年商と地域シェアが急拡大',
                    logBody: `「${agingCompetitor.name}」の顧客基盤が綺麗に定着し、盤石の収益柱となった！`,
                    statDelta: { cash: 16, trust: 10, edge: 8 },
                    revenueMultiplier: 1.38,
                  },
                  {
                    weight: 32,
                    logTitle: '文化の違いで一部顧客・スタッフが離脱…',
                    logBody: '統合作業に手こずり、想定より買収シナジーが小さくなってしまった。',
                    statDelta: { cash: -5, health: -5 },
                    revenueMultiplier: 1.08,
                  },
                ],
              },
            },
          ],
        },
        {
          id: 'pass_rival_buy',
          label: 'PMIリスクと借入増を避けて見送る',
          hint: '財務の健全性を維持',
          riskTag: '安全',
          horizonTag: '即時',
          outcomes: [
            {
              weight: 100,
              logTitle: '買収案件を慎重に見送り',
              logBody: '魅力的な話だったが、自社のキャッシュと組織の安定を最優先した。',
              statDelta: { cash: 2, health: 2 },
            },
          ],
        },
      ],
    });
  }

  // 4. Named Acquirer offers realistic valuation M&A exit (rare & prestigious!)
  const acquirer = state.network.find((c) => c.role === 'acquirer');
  if (
    acquirer &&
    state.year >= 6 &&
    state.stats.trust >= 74 &&
    state.stats.edge >= 70 &&
    state.annualRevenue >= 5500 &&
    Math.random() < 0.35 &&
    !state.seenEvents.slice(-8).includes('dyn_named_ma')
  ) {
    const estProfit = Math.max(400, state.finance.lastPL.operatingProfit * 4);
    const valuation = Math.round(estProfit * 5 + state.annualRevenue * 0.6);
    candidates.push({
      id: 'dyn_named_ma',
      title: `「${acquirer.name}」からM&A買収の正式オファー！`,
      description: `業界大手の「${acquirer.name}」から、評価額 約${formatRevenue(valuation)} での全株式譲受（M&A）の正式提案が届いた。創業者として見事なイグジットを果たす好機だ。`,
      category: 'universal',
      weight: 5,
      citation: {
        source: 'レコフデータ（2025年）・INITIAL（2026年）',
        fact: '国内M&Aは5,115件と過去最多を更新。中小M&Aでは年買法（時価純資産＋営業利益の3〜5年分）等が代表的な評価基準となる。',
        evidenceLevel: 'primary',
      },
      choices: [
        {
          id: 'accept_named_ma',
          label: `約${formatRevenue(valuation)}で「${acquirer.name}」へ売却（イグジット）`,
          hint: '創業者大勝利で社史を美しく完結',
          riskTag: '転換',
          horizonTag: '完結',
          outcomes: [
            {
              weight: 100,
              logTitle: `「${acquirer.name}」へのM&A成立！（評価額 約${formatRevenue(valuation)}）`,
              logBody: '磨き上げた事業と仲間の雇用を大手グループへ託し、堂々のイグジットを果たした。',
              statDelta: { cash: 30, trust: 15 },
              triggerEnding: {
                type: 'exit_ma_success',
                summary: `「${acquirer.name}」から評価額約${formatRevenue(valuation)}での買収提案を受け入れ、M&Aイグジットを達成。日本の起業家の中でもひと握りの見事な成功を収めた。`,
              },
            },
          ],
        },
        {
          id: 'decline_named_ma',
          label: '独立経営を貫き、さらなる企業価値向上を目指す',
          hint: '経営続行・ブランド力アップ',
          riskTag: '勝負',
          horizonTag: '即時',
          outcomes: [
            {
              weight: 100,
              logTitle: `「${acquirer.name}」からの買収提案を辞退`,
              logBody: '「まだ自分たちで伸ばせる」と独立路線を選択。社内の士気が高まった。',
              statDelta: { trust: 6, health: 5, edge: 3 },
            },
          ],
        },
      ],
    });
  }

  // 5. Supplier price hike / supply disruption
  const supplier = state.network.find(
    (c) => c.role === 'supplier' && c.status !== 'bankrupt' && c.status !== 'closed'
  );
  if (supplier && state.year >= 2 && !state.seenEvents.slice(-6).includes('dyn_supplier_hike')) {
    candidates.push({
      id: 'dyn_supplier_hike',
      title: `主要仕入先「${supplier.name}」から仕入れ価格10%改定の通知`,
      description: `長年取引してきた「${supplier.name}」から、物流費・原価高騰を理由に来月からの10%値上げを通告された。`,
      category: 'universal',
      weight: 6,
      citation: {
        source: '2026年版中小企業白書・中小企業庁（2026年3月）',
        fact: '原材料・物流費上昇の波はサプライチェーン全体に波及しており、仕入先との条件交渉と自社販売価格への転嫁力が利益率を左右する。',
        evidenceLevel: 'primary',
      },
      choices: [
        {
          id: 'negotiate_supplier',
          label: 'まとめ発注と早期支払を条件に値上げ幅を5%へ交渉',
          hint: '信用が高いほど好条件で妥結',
          riskTag: '堅実',
          horizonTag: '即時',
          outcomes: [
            {
              weight: 72,
              statScaling: { trust: 0.8 },
              logTitle: `「${supplier.name}」と5%改定で円満合意`,
              logBody: '日頃の支払実績と誠実な交渉が実り、原価上昇を最小限に食い止めた。',
              statDelta: { cash: -3, trust: 4 },
            },
            {
              weight: 28,
              logTitle: '交渉は難航し10%値上げを受け入れ',
              logBody: '仕入先側も限界だったようで、コスト増を飲むことになった。',
              statDelta: { cash: -7 },
            },
          ],
        },
        {
          id: 'find_new_supplier',
          label: '相見積もりを取り、別ルートへ切り替える',
          hint: '今期は切替コスト・2四半期後に原価改善判定',
          riskTag: '転換',
          horizonTag: '短期↓ 長期↑',
          outcomes: [
            {
              weight: 100,
              logTitle: '新規仕入先の開拓と品質テストを開始',
              logBody: '一時的な手間とコストは増えるが、1社依存を脱して原価競争力を取り戻す。',
              statDelta: { cash: -5, health: -3 },
              delayedEffect: {
                label: '新仕入先ルートの定着',
                remainingQuarters: 2,
                outcomes: [
                  {
                    weight: 75,
                    statScaling: { edge: 0.6 },
                    logTitle: '新ルートの導入成功！原価率が改善',
                    logBody: '品質を維持したまま仕入コストを抑えることに成功した。',
                    statDelta: { cash: 9, edge: 5 },
                  },
                  {
                    weight: 25,
                    logTitle: '新ルートの納期遅延で現場が混乱',
                    logBody: '安さには理由があり、結局フォロー対応に追われてしまった。',
                    statDelta: { cash: -3, trust: -4, health: -4 },
                  },
                ],
              },
            },
          ],
        },
      ],
    });
  }

  if (candidates.length === 0) return null;
  const total = candidates.reduce((s, c) => s + c.weight, 0);
  let r = Math.random() * total;
  for (const c of candidates) {
    r -= c.weight;
    if (r <= 0) return c;
  }
  return candidates[candidates.length - 1];
}
