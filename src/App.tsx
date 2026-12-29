import { useEffect, useState } from 'react';
import { Building2, LayoutList, Wallet } from 'lucide-react';
import { ActionPanel } from './components/ActionPanel';
import { ArchiveModal } from './components/ArchiveModal';
import { CompanyDashboard, type PlayTab } from './components/CompanyDashboard';
import { FinanceTab } from './components/FinanceTab';
import { FoundingCard } from './components/FoundingCard';
import { OrgNetworkTab } from './components/OrgNetworkTab';
import { ResultScreen } from './components/ResultScreen';
import { SourcesModal } from './components/SourcesModal';
import { TimelineFeed } from './components/TimelineFeed';
import { TitleScreen } from './components/TitleScreen';
import {
  advanceFastForward,
  advanceQuarter,
  applyQuarterlyStance,
  careForKeyman,
  createNewCompany,
  designateSuccessor,
  performActiveAction,
  resolveChoice,
} from './engine/simulator';
import type {
  ActiveActionId,
  ArchivedRun,
  CompanyState,
  GenreId,
  QuarterlyStanceId,
} from './types/game';
import { clearArchive, loadArchive, saveRunToArchive } from './utils/storage';

type Screen = 'title' | 'founding' | 'play' | 'result';

export function App() {
  const [screen, setScreen] = useState<Screen>('title');
  const [activeTab, setActiveTab] = useState<PlayTab>('manage');
  const [selectedGenre, setSelectedGenre] = useState<GenreId>('random');
  const [company, setCompany] = useState<CompanyState | null>(null);
  const [archive, setArchive] = useState<ArchivedRun[]>(() => loadArchive());
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);

  useEffect(() => {
    if (company?.status === 'ended' && company.ending) {
      const updated = saveRunToArchive(company);
      setArchive(updated);
    }
  }, [company]);

  const handleStart = () => {
    const next = createNewCompany(selectedGenre);
    setCompany(next);
    setActiveTab('manage');
    setScreen('founding');
  };

  const handleBeginPlay = () => {
    setScreen('play');
  };

  const handleAdvanceQuarter = () => {
    if (!company) return;
    setCompany((prev) => (prev ? advanceQuarter(prev) : prev));
  };

  const handleFastForward = () => {
    if (!company) return;
    setCompany((prev) => (prev ? advanceFastForward(prev, 4) : prev));
  };

  const handleChoose = (choiceId: string) => {
    if (!company) return;
    setCompany((prev) => (prev ? resolveChoice(prev, choiceId) : prev));
  };

  const handleSelectStance = (stance: QuarterlyStanceId) => {
    if (!company) return;
    setCompany((prev) => (prev ? applyQuarterlyStance(prev, stance) : prev));
  };

  const handleActiveAction = (action: ActiveActionId) => {
    if (!company) return;
    setCompany((prev) => (prev ? performActiveAction(prev, action) : prev));
  };

  const handleCareKeyman = (keymanId: string) => {
    if (!company) return;
    setCompany((prev) => (prev ? careForKeyman(prev, keymanId) : prev));
  };

  const handleDesignateSuccessor = (keymanId: string) => {
    if (!company) return;
    setCompany((prev) => (prev ? designateSuccessor(prev, keymanId) : prev));
  };

  const handleClearArchive = () => {
    clearArchive();
    setArchive([]);
    setArchiveOpen(false);
  };

  return (
    <div className="app-shell">
      {screen === 'title' && (
        <TitleScreen
          selectedGenre={selectedGenre}
          onSelectGenre={setSelectedGenre}
          onStart={handleStart}
          archive={archive}
          onOpenArchive={() => setArchiveOpen(true)}
          onOpenSources={() => setSourcesOpen(true)}
        />
      )}

      {screen === 'founding' && company && (
        <FoundingCard company={company} onBegin={handleBeginPlay} />
      )}

      {screen === 'play' && company && (
        <>
          <CompanyDashboard company={company} />

          {activeTab === 'manage' && (
            <>
              <TimelineFeed
                history={company.history}
                isShopStyle={company.archetype.isShopStyle}
              />
              <ActionPanel
                company={company}
                onAdvanceQuarter={handleAdvanceQuarter}
                onFastForward={handleFastForward}
                onChoose={handleChoose}
                onSelectStance={handleSelectStance}
                onShowResult={() => setScreen('result')}
              />
            </>
          )}

          {activeTab === 'finance' && (
            <FinanceTab company={company} onAction={handleActiveAction} />
          )}

          {activeTab === 'org' && (
            <OrgNetworkTab
              company={company}
              onAction={handleActiveAction}
              onCareKeyman={handleCareKeyman}
              onDesignateSuccessor={handleDesignateSuccessor}
            />
          )}

          <nav className="bottom-nav" aria-label="画面切替">
            <button
              type="button"
              className={`bottom-nav-btn ${activeTab === 'manage' ? 'active' : ''}`}
              onClick={() => setActiveTab('manage')}
            >
              <LayoutList size={15} />
              <span>経営</span>
              {(company.pendingEvent || company.awaitingStance) && activeTab !== 'manage' && (
                <span className="tab-dot" />
              )}
            </button>
            <button
              type="button"
              className={`bottom-nav-btn ${activeTab === 'finance' ? 'active' : ''}`}
              onClick={() => setActiveTab('finance')}
            >
              <Wallet size={15} />
              <span>財務</span>
              {(company.finance.runwayMonths < 2.2 || company.finance.lastPL.operatingProfit < 0) && (
                <span className="tab-dot" />
              )}
            </button>
            <button
              type="button"
              className={`bottom-nav-btn ${activeTab === 'org' ? 'active' : ''}`}
              onClick={() => setActiveTab('org')}
            >
              <Building2 size={15} />
              <span>組織・業界</span>
              {(company.keymen.some((k) => k.loyalty <= 35 || k.burnout >= 70) ||
                company.network.some((c) => c.role === 'client' && c.status === 'struggling')) && (
                <span className="tab-dot" />
              )}
            </button>
          </nav>
        </>
      )}

      {screen === 'result' && company && (
        <ResultScreen
          company={company}
          onPlayAgain={handleStart}
          onBackTitle={() => setScreen('title')}
        />
      )}

      {archiveOpen && (
        <ArchiveModal
          archive={archive}
          onClose={() => setArchiveOpen(false)}
          onClear={handleClearArchive}
        />
      )}

      {sourcesOpen && <SourcesModal onClose={() => setSourcesOpen(false)} />}
    </div>
  );
}

export default App;
