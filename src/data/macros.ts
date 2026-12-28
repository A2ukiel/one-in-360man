import type { MacroEventDef, MacroId } from '../types/game';

export const MACRO_EVENTS: Record<MacroId, MacroEventDef> = {
  pandemic: {
    id: 'pandemic',
    name: '未知の感染症パンデミック',
    headline: '緊急事態宣言・外出自粛が全国へ拡大',
    description:
      '人流が激減し対面ビジネスは壊滅的打撃。一方、巣ごもり需要とDX・EC・宅配には強烈な追い風が吹く。',
    quarterlyProb: 0.008,
    durationQuarters: [6, 10],
    tone: 'crisis',
    baseQuarterImpact: { cash: 3.5, trust: 0.5, health: -0.8, edge: 0.3 },
    peerRiskMod: 1.55,
    citation: {
      source: '日本政策金融公庫「新規開業パネル調査」・TDB（2025年上期）',
      fact: 'コロナ禍で飲食の業況DIは-91.6まで急落し黒字割合も-29.6pt低下。ゼロゼロ融資で一時倒産は抑えられたが、返済開始後に累計2,272件の「ゼロゼロ融資後倒産」が発生した。',
      evidenceLevel: 'primary',
    },
  },
  financial_crisis: {
    id: 'financial_crisis',
    name: '世界金融危機（リーマン級）',
    headline: '大手金融機関が破綻、信用収縮と貸し渋りが直撃',
    description:
      '銀行の融資姿勢が一気に硬化し、VC投資も凍結。製造・建設・運輸・BtoB需要が軒並み冷え込む。',
    quarterlyProb: 0.007,
    durationQuarters: [6, 10],
    tone: 'crisis',
    baseQuarterImpact: { cash: 3.8, trust: 0.5, health: -0.6, edge: 0 },
    peerRiskMod: 1.65,
    citation: {
      source: '東京商工リサーチ「リーマン・ショック後の企業業績」・公庫パネル調査',
      fact: '2008年度は国内企業利益合計が前年比約82%減、全国倒産15,646件へ急増。運輸(-21.3pt)・建設(-17.4pt)・製造(-15.4pt)が直撃を受けた。',
      evidenceLevel: 'primary',
    },
  },
  deflation_bust: {
    id: 'deflation_bust',
    name: 'バブル崩壊級の長期不況',
    headline: '資産価格が急落、国内消費が冷え込むデフレの波',
    description:
      '顧客の財布の紐が固くなり、値下げ競争が激化。過剰債務や体力のない事業者から静かに退場していく。',
    quarterlyProb: 0.006,
    durationQuarters: [8, 14],
    tone: 'crisis',
    baseQuarterImpact: { cash: 2.8, trust: 0.5, health: -0.5, edge: -0.3 },
    peerRiskMod: 1.4,
    citation: {
      source: '東京商工リサーチ「企業倒産で振り返る平成30年」',
      fact: 'バブル崩壊後は不動産業倒産が約4倍へ急増し、1998年は全国倒産18,988件を記録。特別保証制度の返済期（2000〜02年）には年4,000件超の利用企業破綻が続いた。',
      evidenceLevel: 'primary',
    },
  },
  yen_inflation: {
    id: 'yen_inflation',
    name: '急激な円安・原材料高騰・金利上昇',
    headline: '輸入コストと金利が上昇、価格転嫁できない事業者が悲鳴',
    description:
      '食材・燃料・資材価格が軒並み上昇。価格転嫁できるブランド力があるかどうかで明暗が分かれる。',
    quarterlyProb: 0.015,
    durationQuarters: [4, 8],
    tone: 'warning',
    baseQuarterImpact: { cash: 2.8, trust: 0, health: -0.3, edge: 0 },
    peerRiskMod: 1.25,
    citation: {
      source: '中小企業庁（2026年3月）・帝国データバンク「物価高倒産動向調査」',
      fact: '中小企業の価格転嫁率は54.2%と約半分が自社負担のまま。物価高倒産は2024年度925件と過去最多を更新し、飲食・小売・建設・運輸に打撃が集中している。',
      evidenceLevel: 'primary',
    },
  },
  ai_shock: {
    id: 'ai_shock',
    name: '生成AI・破壊的技術革新',
    headline: '自律AIの実用化で既存ビジネスモデルが一変',
    description:
      '単純作業や旧来型受託の単価が崩壊する一方、AIを武器にできた企業は少人数で爆発的な生産性を得る。',
    quarterlyProb: 0.013,
    durationQuarters: [6, 8],
    tone: 'shift',
    baseQuarterImpact: { cash: 1.5, trust: 0.3, health: 0, edge: 2.6 },
    peerRiskMod: 1.15,
    citation: {
      source: '2026年版中小企業白書・TSR普通法人市場退出率調査（2025年）',
      fact: 'AI活用取組率は30.3%（情報通信業71.7%）へ拡大する一方、ソフト開発・HP制作を含む情報通信業の市場退出率は4.98%で全産業1位と二極化が激しい。',
      evidenceLevel: 'primary',
    },
  },
  labor_shortage: {
    id: 'labor_shortage',
    name: '深刻な人手不足・賃上げ圧力',
    headline: '最低賃金が大幅上昇、「従業員退職型・人手不足倒産」が急増',
    description:
      '時給を上げても応募が来ず、現場の疲弊が限界に。省人化や業務効率化ができるかが分かれ目。',
    quarterlyProb: 0.014,
    durationQuarters: [6, 8],
    tone: 'warning',
    baseQuarterImpact: { cash: 2.0, trust: 0, health: 1.8, edge: 0 },
    peerRiskMod: 1.25,
    citation: {
      source: '帝国データバンク（2025年度）・東京商工リサーチ（2026年上期）',
      fact: '人手不足倒産は2025年度441件（うち従業員退職型118件で過去最多）、2026年度上期は240件と2021年度上期（26件）の約9.2倍へ急増している。',
      evidenceLevel: 'primary',
    },
  },
  inbound_boom: {
    id: 'inbound_boom',
    name: 'インバウンド特需・局地的好景気',
    headline: '訪日観光客が過去最高を更新、消費マインドが上向く',
    description:
      '飲食・小売・観光周辺に活気が戻る。この機会に利益を蓄え、次の不況に備えられるかが勝負。',
    quarterlyProb: 0.015,
    durationQuarters: [4, 7],
    tone: 'boom',
    baseQuarterImpact: { cash: 2.8, trust: 1.0, health: -0.5, edge: 0.4 },
    peerRiskMod: 0.8,
    citation: {
      source: '日本政策金融公庫「新規開業パネル調査」',
      fact: '景気拡大期（第4コーホート）の新規開業5年存続率は89.7%と、景気後退期（82.7〜83.3%）を約6〜7ポイント上回る好影響が確認されている。',
      evidenceLevel: 'primary',
    },
  },
  regulation_change: {
    id: 'regulation_change',
    name: '大規模法改正・税制ルール変更',
    headline: 'インボイス・2024年労働規制など新制度が一斉施行',
    description:
      '事務負担とコストが一時的に増加。一方、法対応を支援するITや士業には特需が生まれる。',
    quarterlyProb: 0.011,
    durationQuarters: [3, 5],
    tone: 'shift',
    baseQuarterImpact: { cash: 1.8, trust: 0.3, health: -0.8, edge: 0.3 },
    peerRiskMod: 1.15,
    citation: {
      source: '帝国データバンク「道路貨物運送業の倒産動向」（2024〜2025年度）',
      fact: '2024年問題（時間外労働上限規制）等の法改正は運送・建設業のコスト構造を一変させ、運送業倒産は2024年度351件・2025年度321件の高水準で推移した。',
      evidenceLevel: 'primary',
    },
  },
};

export const MACRO_LIST: MacroEventDef[] = Object.values(MACRO_EVENTS);
