import React from 'react';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Play,
  ArrowLeft,
  Layers,
  Lock,
} from 'lucide-react';
import { TOTAL_ROOMS } from '../data/rooms';
import {
  INITIAL_FREE_HINTS,
  POINTS_CORRECT,
  POINTS_PAID_HINT,
  POINTS_WRONG,
} from '../services/realtimeStore';

export default function BriefingModal({
  playerName,
  allocatedMinutes,
  scoringSettings,
  totalRooms = TOTAL_ROOMS,
  isStartAllowed = false,
  onStartGame,
  onLeaveSession,
}) {
  const pointsCorrect = scoringSettings?.pointsCorrect ?? POINTS_CORRECT;
  const pointsWrong = scoringSettings?.pointsWrong ?? POINTS_WRONG;
  const pointsPaidHint = scoringSettings?.pointsPaidHint ?? POINTS_PAID_HINT;
  const freeHintsCount = scoringSettings?.freeHintsCount ?? INITIAL_FREE_HINTS;
  return (
    <div
      className="mx-auto w-full max-w-3xl min-w-0 px-3 py-6 sm:px-6 sm:py-12"
      role="dialog"
      aria-modal="true"
      aria-labelledby="briefing-title"
    >
      <div className="cyber-panel w-full min-w-0 overflow-hidden rounded-2xl">
        <div className="border-b border-cyber-border bg-cyber-surfaceElevated/90 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyber-amber/40 bg-cyber-amber/10 text-cyber-amber">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  id="briefing-title"
                  className="break-words text-lg font-bold text-cyber-text sm:text-2xl"
                >
                  Mission Briefing &amp; Rules
                </h2>
                <p className="break-words text-sm text-cyber-muted">
                  Operative:{' '}
                  <span className="break-all font-mono font-semibold text-cyber-cyan">
                    {playerName}
                  </span>
                </p>
              </div>
            </div>
            {isStartAllowed ? (
              <span className="shrink-0 rounded-lg border border-cyber-cyan/30 bg-cyber-cyan/10 px-3 py-1 font-mono text-xs font-semibold text-cyber-cyan">
                TIMER PAUSED
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyber-amber/40 bg-cyber-amber/15 px-3 py-1 font-mono text-xs font-semibold text-cyber-amber">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                WAITING FOR ADMIN
              </span>
            )}
          </div>
        </div>

        <div className="space-y-5 p-4 sm:space-y-6 sm:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-cyber-border bg-cyber-bg/80 p-4">
              <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-cyber-text">
                <Layers className="h-4 w-4 shrink-0 text-cyber-cyan" aria-hidden="true" />
                <span>Total Rooms</span>
              </div>
              <p className="text-sm leading-relaxed text-cyber-muted">
                <span className="font-mono font-bold text-cyber-text">{totalRooms} Rooms</span>{' '}
                progressing from easy to hard across HTML (1–15), CSS (16–32), and JavaScript (33–50).
              </p>
            </div>

            <div className="min-w-0 rounded-xl border border-cyber-border bg-cyber-bg/80 p-4">
              <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-cyber-text">
                <Clock className="h-4 w-4 shrink-0 text-cyber-cyan" aria-hidden="true" />
                <span>Time Limit</span>
              </div>
              <p className="text-sm leading-relaxed text-cyber-muted">
                You have{' '}
                <span className="tabular-nums font-mono font-bold text-cyber-cyan">
                  {allocatedMinutes} minutes
                </span>{' '}
                total. The live countdown starts immediately when you click Start Game.
              </p>
            </div>

            <div className="min-w-0 rounded-xl border border-cyber-border bg-cyber-bg/80 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-cyber-text">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-cyber-emerald" aria-hidden="true" />
                <span>Scoring System</span>
              </div>
              <ul className="space-y-1.5 text-sm text-cyber-muted">
                <li className="flex flex-wrap items-center justify-between gap-2">
                  <span>Passing a room</span>
                  <span className="shrink-0 tabular-nums font-mono font-bold text-cyber-emerald">
                    {pointsCorrect >= 0 ? `+${pointsCorrect}` : pointsCorrect} pts
                  </span>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-cyber-crimson" aria-hidden="true" />
                    <span>Every wrong submission</span>
                  </span>
                  <span className="shrink-0 tabular-nums font-mono font-bold text-cyber-crimson">
                    {pointsWrong} pts
                  </span>
                </li>
              </ul>
            </div>

            <div className="min-w-0 rounded-xl border border-cyber-border bg-cyber-bg/80 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-cyber-text">
                <Lightbulb className="h-4 w-4 shrink-0 text-cyber-amber" aria-hidden="true" />
                <span>Hints Policy</span>
              </div>
              <ul className="space-y-1.5 text-sm text-cyber-muted">
                <li className="flex flex-wrap items-center justify-between gap-2">
                  <span>Free hints (entire game)</span>
                  <span className="shrink-0 tabular-nums font-mono font-bold text-cyber-amber">
                    {freeHintsCount} Free
                  </span>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-2">
                  <span>Extra hints (max 1 per room)</span>
                  <span className="shrink-0 tabular-nums font-mono font-bold text-cyber-crimson">
                    {pointsPaidHint} pts each
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-cyber-cyan/20 bg-cyber-cyan/5 px-4 py-3 text-xs leading-relaxed text-cyber-muted">
            Tip: Wrong answers deduct <strong className="text-cyber-crimson">{pointsWrong} points</strong>{' '}
            every time you submit an incorrect solution until you solve the room. Read each code
            snippet carefully and verify your syntax before hitting Submit.
          </div>

          {!isStartAllowed ? (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-cyber-amber/40 bg-cyber-amber/10 px-4 py-3 text-sm text-amber-200"
            >
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-cyber-amber" aria-hidden="true" />
              <p className="leading-relaxed">
                Waiting for admin permission to start. Once the admin unlocks the session, the{' '}
                <strong className="text-white">Start Game</strong> button will activate automatically.
              </p>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 border-t border-cyber-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onLeaveSession}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-cyber-border bg-cyber-surface px-4 py-2.5 text-sm font-medium text-cyber-muted transition-colors hover:border-slate-600 hover:text-cyber-text sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Change Name
            </button>

            <button
              type="button"
              disabled={!isStartAllowed}
              onClick={onStartGame}
              className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-base font-bold transition-all duration-150 sm:w-auto sm:px-8 ${
                isStartAllowed
                  ? 'bg-cyber-emerald text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.28)] hover:bg-emerald-400 active:scale-[0.99]'
                  : 'cursor-not-allowed border border-cyber-amber/30 bg-cyber-surface text-cyber-amber/80 opacity-75'
              }`}
            >
              {isStartAllowed ? (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  Start Game
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Waiting for Admin...
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
