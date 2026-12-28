import React from 'react';
import { BookOpen, X } from 'lucide-react';
import { GAME_EVENTS } from '../data/events';
import { MACRO_LIST } from '../data/macros';
import { ENDING_CATALOG } from '../engine/simulator';

interface SourcesModalProps {
  onClose: () => void;
}

export const SourcesModal: React.FC<SourcesModalProps> = ({ onClose }) => {
  const primaryEvents = GAME_EVENTS.filter((e) => e.citation?.evidenceLevel === 'primary').length;
  const calibratedEvents = GAME_EVENTS.filter((e) => e.citation?.evidenceLevel === 'calibrated').length;
  const unknownEvents = GAME_EVENTS.filter((e) => e.citation?.evidenceLevel === 'unknown').length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={16} />
            統計・出典とエビデンス方針
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="閉じる">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="result-section">
            <h3>3段階のエビデンス表示について</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, lineHeight: 1.5, color: '#52525b' }}>
              <div>
                <span className="ev-badge ev-primary" style={{ marginRight: 6 }}>一次統計</span>
                公的統計・主要調査機関の一次実測値に基づく項目
              </div>
              <div>
                <span className="ev-badge ev-calibrated" style={{ marginRight: 6 }}>統合推計</span>
                一次統計アンカーを統合したゲーム設計用推計値（0年目コーホートの10年・20年直接追跡など、公的統計が存在しない領域）
              </div>
              <div>
                <span className="ev-badge ev-unknown" style={{ marginRight: 6 }}>出典不明</span>
                公的統計の直接裏付けが確認できていない項目（現場ドラマ演出・業界経験則）
              </div>
            </div>
          </div>

          <div className="result-section">
            <h3>本作のデータカバレッジ</h3>
            <div style={{ fontSize: 12, color: '#52525b', lineHeight: 1.65 }}>
              <div>・マクロ経済ショック（{MACRO_LIST.length}種）：<strong>全8種 一次統計あり</strong></div>
              <div>・エンディング（{Object.keys(ENDING_CATALOG).length}種）：<strong>一次統計 7種 / 統合推計 3種</strong></div>
              <div>・業種別生存率（17業態）：<strong>全17業態 一次実測アンカー＋統合推計</strong></div>
              <div>
                ・経営イベント（{GAME_EVENTS.length}本）：<strong>一次統計 {primaryEvents}本 / 統合推計 {calibratedEvents}本 / 出典不明 {unknownEvents}本</strong>
              </div>
            </div>
          </div>

          <div className="result-section">
            <h3>主な参照一次統計（2025〜2026年公表中心）</h3>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11.5, color: '#52525b', lineHeight: 1.65 }}>
              <li>中小企業庁「2025・2026年版 中小企業白書・小規模企業白書」「2020年版 中小企業白書」</li>
              <li>日本政策金融公庫総合研究所「2026年度 新規開業実態調査」「新規開業パネル調査」</li>
              <li>総務省・経済産業省「経済センサス‐活動調査（2016〜2021年）」</li>
              <li>厚生労働省「雇用保険事業年報」</li>
              <li>東京商工リサーチ（TSR）「全国企業倒産状況」「休廃業・解散企業動向調査（2025年）」「普通法人市場退出率調査（2025年）」</li>
              <li>帝国データバンク（TDB）「休廃業・解散動向」「ゼロゼロ融資後倒産」「物価高倒産」「人手不足倒産」各調査</li>
              <li>経済産業省「スタートアップエコシステム調査（2026年3月）」・レコフデータ（2025年）</li>
            </ul>
          </div>

          <div className="result-section">
            <h3>俗説の排除について</h3>
            <p style={{ margin: 0, fontSize: 11.5, color: '#52525b', lineHeight: 1.6 }}>
              世間で広く語られる「10年生存率6.3%」「飲食店は3年で7割廃業」といった数値には公的統計の一次根拠が確認できないため、本作では採用せず、母集団定義を明示した一次統計およびキャリブレーション推計値を使用しています。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
