import { useEffect, useRef, useState } from 'react';
import { Building2, LayoutList, Wallet } from 'lucide-react';
import { ActionPanel } from './components/ActionPanel';
import { ArchiveModal } from './components/ArchiveModal';
import { CompanyDashboard, type PlayTab } from './components/CompanyDashboard';
import { getStageInfo } from './components/CompanyStageBanner';
import { FinanceTab } from './components/FinanceTab';
import { FoundingCard } from './components/FoundingCard';
import { MilestoneBanner, type ToastNotice } from './components/MilestoneBanner';
import { OrgNetworkTab } from './components/OrgNetworkTab';
import { ResultScreen } from './components/ResultScreen';
import { SourcesModal } from './components/SourcesModal';
import { TimelineFeed } from './components/TimelineFeed';
import { TitleScreen } from './components/TitleScreen';
import { MACRO_EVENTS } from './data/macros';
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
import {
  isSoundMuted,
  playAlert,
  playCash,
  playStageUp,
  playTick,
  toggleSoundMuted,
} from './utils/sound';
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
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const prevStageRef = useRef<number>(1);
  const prevMacroIdRef = useRef<string | null>(null);
  const prevMilestoneIdRef = useRef<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ ...notice, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (company?.status === 'ended' && company.ending) {
      const updated = saveRunToArchive(company);
      setArchive(updated);
    }
  }, [company]);

  // Detect Stage Up, Macro Shock start, and Milestone achievements during play
  useEffect(() => {
    if (screen !== 'play' || !company) return;

    const stageInfo = getStageInfo(company.annualRevenue, company.employees);
    if (stageInfo.stage > prevStageRef.current) {
      prevStageRef.current = stageInfo.stage;
      playStageUp();
      showToast({
        kind: 'stage',
        kicker: `STAGE UP · STAGE ${stageInfo.stage}`,
        title: `${stageInfo.shortName}へ進化！`,
        subtitle: `事業規模が拡大し、社屋・体制がステップアップしました`,
      });
      return;
    }
    prevStageRef.current = stageInfo.stage;

    const currentMacroId = company.activeMacro?.id ?? null;
    if (currentMacroId && currentMacroId !== prevMacroIdRef.current) {
      prevMacroIdRef.current = currentMacroId;
      const macroDef = MACRO_EVENTS[company.activeMacro!.id];
      if (macroDef.tone === 'boom') {
        playStageUp();
        showToast({
          kind: 'good',
          kicker: '追い風・マクロ変動',
          title: macroDef.name,
          subtitle: macroDef.headline,
        });
      } else {
        playAlert();
        showToast({
          kind: 'macro',
          kicker: '社会情勢ショック発生',
          title: macroDef.name,
          subtitle: macroDef.headline,
        });
      }
      return;
    }
    if (!currentMacroId) {
      prevMacroIdRef.current = null;
    }

    const latestMilestone = [...company.history]
      .reverse()
      .find((h) => h.type === 'milestone');
    if (latestMilestone && latestMilestone.id !== prevMilestoneIdRef.current) {
      prevMilestoneIdRef.current = latestMilestone.id;
      playStageUp();
      showToast({
        kind: 'milestone',
        kicker: `MILESTONE · ${latestMilestone.year}年目`,
        title: latestMilestone.title,
      });
    }
  }, [company, screen]);

  const handleToggleMute = () => {
    setMuted(toggleSoundMuted());
  };

  const handleStart = () => {
    playTick();
    const next = createNewCompany(selectedGenre);
    prevStageRef.current = getStageInfo(next.annualRevenue, next.employees).stage;
    prevMacroIdRef.current = next.activeMacro?.id ?? null;
    prevMilestoneIdRef.current = null;
    setToast(null);
    setCompany(next);
    setActiveTab('manage');
    setScreen('founding');
  };

  const handleBeginPlay = () => {
    playTick();
    setScreen('play');
  };

  const handleAdvanceQuarter = () => {
    if (!company) return;
    playTick();
    setCompany((prev) => (prev ? advanceQuarter(prev) : prev));
  };

  const handleFastForward = () => {
    if (!company) return;
    playTick();
    setCompany((prev) => (prev ? advanceFastForward(prev, 4) : prev));
  };

  const handleChoose = (choiceId: string) => {
    if (!company) return;
    playCash();
    setCompany((prev) => (prev ? resolveChoice(prev, choiceId) : prev));
  };

  const handleSelectStance = (stance: QuarterlyStanceId) => {
    if (!company) return;
    playTick();
    setCompany((prev) => (prev ? applyQuarterlyStance(prev, stance) : prev));
  };

  const handleActiveAction = (action: ActiveActionId) => {
    if (!company) return;
    playCash();
    setCompany((prev) => (prev ? performActiveAction(prev, action) : prev));
  };

  const handleCareKeyman = (keymanId: string) => {
    if (!company) return;
    playCash();
    setCompany((prev) => (prev ? careForKeyman(prev, keymanId) : prev));
  };

  const handleDesignateSuccessor = (keymanId: string) => {
    if (!company) return;
    playStageUp();
    setCompany((prev) => (prev ? designateSuccessor(prev, keymanId) : prev));
  };

  const handleSwitchTab = (tab: PlayTab) => {
    if (tab !== activeTab) playTick();
    setActiveTab(tab);
  };

  const handleClearArchive = () => {
    clearArchive();
    setArchive([]);
    setArchiveOpen(false);
  };

  return (
    <div className="app-shell">
      {screen === 'play' && <MilestoneBanner notice={toast} />}

      {screen === 'title' && (
        <TitleScreen
          selectedGenre={selectedGenre}
          onSelectGenre={(g) => {
            playTick();
            setSelectedGenre(g);
          }}
          onStart={handleStart}
          archive={archive}
          onOpenArchive={() => {
            playTick();
            setArchiveOpen(true);
          }}
          onOpenSources={() => {
            playTick();
            setSourcesOpen(true);
          }}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'founding' && company && (
        <FoundingCard company={company} onBegin={handleBeginPlay} />
      )}

      {screen === 'play' && company && (
        <>
          <CompanyDashboard
            company={company}
            muted={muted}
            onToggleMute={handleToggleMute}
          />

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
                onShowResult={() => {
                  playTick();
                  setScreen('result');
                }}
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
              onClick={() => handleSwitchTab('manage')}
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
              onClick={() => handleSwitchTab('finance')}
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
              onClick={() => handleSwitchTab('org')}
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
          onBackTitle={() => {
            playTick();
            setScreen('title');
          }}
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
