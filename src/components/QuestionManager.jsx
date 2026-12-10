import React, { useState, useMemo, useRef } from 'react';
import {
  BookOpen,
  Plus,
  Pencil,
  RotateCcw,
  Trash2,
  Sparkles,
  Check,
  Search,
  Layers,
} from 'lucide-react';
import {
  ROOMS,
  PRESET_QUESTIONS,
  getEffectiveRooms,
  getRoomDifficulty,
} from '../data/rooms';

function getDifficultyBadgeClass(diff) {
  if (diff === 'Easy') {
    return 'border-cyber-emerald/40 bg-cyber-emerald/15 text-cyber-emerald';
  }
  if (diff === 'Hard') {
    return 'border-cyber-crimson/40 bg-cyber-crimson/15 text-cyber-crimson';
  }
  return 'border-cyber-amber/40 bg-cyber-amber/15 text-cyber-amber';
}

const EMPTY_FORM = {
  targetMode: 'new', // 'new' | 'replace'
  targetRoomId: 1,
  category: 'JavaScript',
  difficulty: 'Medium',
  question: '',
  codeSnippet: '',
  answer: '',
  acceptedAnswersText: '',
  hint: '',
};

export default function QuestionManager({ questionsState, onUpdateQuestions, onNotify }) {
  const editorRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [presetFilter, setPresetFilter] = useState('All');
  const [roomSearch, setRoomSearch] = useState('');
  const [roomDiffFilter, setRoomDiffFilter] = useState('All');
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const effectiveRooms = useMemo(() => getEffectiveRooms(questionsState), [questionsState]);
  const overrides = questionsState?.overrides || {};
  const added = Array.isArray(questionsState?.added) ? questionsState.added : [];

  const nextNewRoomId = useMemo(() => {
    const maxId = effectiveRooms.reduce((m, r) => Math.max(m, Number(r.id) || 0), ROOMS.length);
    return maxId + 1;
  }, [effectiveRooms]);

  const editedCount = Object.keys(overrides).length;
  const addedCount = added.length;

  const filteredPresets = useMemo(() => {
    if (presetFilter === 'All') return PRESET_QUESTIONS;
    return PRESET_QUESTIONS.filter((p) => p.difficulty === presetFilter);
  }, [presetFilter]);

  const filteredRooms = useMemo(() => {
    const q = roomSearch.trim().toLowerCase();
    return effectiveRooms.filter((r) => {
      const diff = getRoomDifficulty(r);
      if (roomDiffFilter !== 'All' && diff !== roomDiffFilter) return false;
      if (!q) return true;
      return (
        String(r.id).includes(q) ||
        String(r.category || '').toLowerCase().includes(q) ||
        String(r.question || '').toLowerCase().includes(q) ||
        String(r.answer || '').toLowerCase().includes(q)
      );
    });
  }, [effectiveRooms, roomSearch, roomDiffFilter]);

  const handleSaveForm = (e) => {
    e.preventDefault();
    const trimmedQuestion = form.question.trim();
    const trimmedAnswer = form.answer.trim();
    if (!trimmedQuestion) {
      setFormError('Question text is required.');
      return;
    }
    if (!trimmedAnswer) {
      setFormError('Primary answer is required.');
      return;
    }

    const extraAliases = form.acceptedAnswersText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const acceptedAnswers = Array.from(new Set([trimmedAnswer, ...extraAliases]));

    const payload = {
      category: form.category || 'Custom',
      difficulty: form.difficulty || 'Medium',
      question: trimmedQuestion,
      codeSnippet: form.codeSnippet || '',
      answer: trimmedAnswer,
      acceptedAnswers,
      hint: form.hint.trim() || 'Inspect the prompt and syntax carefully.',
    };

    if (form.targetMode === 'new') {
      const newRoom = { id: nextNewRoomId, ...payload };
      onUpdateQuestions({
        overrides,
        added: [...added, newRoom],
      });
      setForm(EMPTY_FORM);
      setFormError('');
      onNotify?.(`Added custom question as Room ${nextNewRoomId}.`);
      return;
    }

    const targetId = Number(form.targetRoomId) || 1;
    if (targetId > ROOMS.length) {
      const nextAdded = added.map((r) => (Number(r.id) === targetId ? { ...r, ...payload, id: targetId } : r));
      onUpdateQuestions({ overrides, added: nextAdded });
      onNotify?.(`Updated custom Room ${targetId}.`);
    } else {
      const nextOverrides = {
        ...overrides,
        [String(targetId)]: { id: targetId, ...payload },
      };
      onUpdateQuestions({ overrides: nextOverrides, added });
      onNotify?.(`Updated Room ${targetId} question.`);
    }
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleEditRoom = (room) => {
    const diff = getRoomDifficulty(room);
    const aliases = (room.acceptedAnswers || [])
      .filter((a) => String(a).trim() !== String(room.answer || '').trim())
      .join(', ');
    setForm({
      targetMode: 'replace',
      targetRoomId: Number(room.id),
      category: room.category || 'JavaScript',
      difficulty: diff,
      question: room.question || '',
      codeSnippet: room.codeSnippet || '',
      answer: room.answer || '',
      acceptedAnswersText: aliases,
      hint: room.hint || '',
    });
    setFormError('');
    editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLoadPreset = (preset) => {
    const aliases = (preset.acceptedAnswers || [])
      .filter((a) => String(a).trim() !== String(preset.answer || '').trim())
      .join(', ');
    setForm({
      ...form,
      category: preset.category,
      difficulty: preset.difficulty,
      question: preset.question,
      codeSnippet: preset.codeSnippet || '',
      answer: preset.answer,
      acceptedAnswersText: aliases,
      hint: preset.hint || '',
    });
    setFormError('');
    editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onNotify?.(`Loaded "${preset.title}" into editor.`);
  };

  const handleAddPresetAsRoom = (preset) => {
    const newRoom = {
      id: nextNewRoomId,
      category: preset.category,
      difficulty: preset.difficulty,
      question: preset.question,
      codeSnippet: preset.codeSnippet || '',
      answer: preset.answer,
      acceptedAnswers: preset.acceptedAnswers || [preset.answer],
      hint: preset.hint || '',
    };
    onUpdateQuestions({
      overrides,
      added: [...added, newRoom],
    });
    onNotify?.(`Added "${preset.title}" as Room ${nextNewRoomId}.`);
  };

  const handleRestoreRoom = (roomId) => {
    const nextOverrides = { ...overrides };
    delete nextOverrides[String(roomId)];
    onUpdateQuestions({ overrides: nextOverrides, added });
    onNotify?.(`Restored Room ${roomId} to default.`);
  };

  const handleDeleteAddedRoom = (roomId) => {
    const nextAdded = added.filter((r) => Number(r.id) !== Number(roomId));
    onUpdateQuestions({ overrides, added: nextAdded });
    onNotify?.(`Removed custom Room ${roomId}.`);
  };

  const handleResetAllQuestions = () => {
    onUpdateQuestions({ overrides: {}, added: [] });
    setForm(EMPTY_FORM);
    setConfirmResetAll(false);
    onNotify?.('All questions restored to default 50 rooms.');
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="cyber-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyber-cyan/40 bg-cyber-cyan/10 text-cyber-cyan">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-cyber-text">
                Question Bank &amp; Custom Room Editor
              </h2>
              <p className="text-xs text-cyber-muted">
                Active Rooms: <span className="font-mono font-bold text-cyber-text">{effectiveRooms.length}</span>{' '}
                • Edited Defaults: <span className="font-mono font-bold text-cyber-amber">{editedCount}</span>{' '}
                • Custom Added: <span className="font-mono font-bold text-cyber-emerald">{addedCount}</span>
              </p>
            </div>
          </div>

          {editedCount > 0 || addedCount > 0 ? (
            confirmResetAll ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetAllQuestions}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-cyber-crimson px-3.5 py-1.5 text-xs font-bold text-white hover:bg-red-500"
                >
                  Confirm Reset Questions
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-cyber-border bg-cyber-surface px-3 py-1.5 text-xs font-medium text-cyber-muted hover:text-cyber-text"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmResetAll(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyber-crimson/40 bg-cyber-crimson/10 px-3.5 py-1.5 text-xs font-semibold text-cyber-crimson hover:bg-cyber-crimson/20"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset All Questions
              </button>
            )
          ) : null}
        </div>
      </div>

      {/* Create / Edit Question Form */}
      <form
        ref={editorRef}
        onSubmit={handleSaveForm}
        className="cyber-panel rounded-2xl p-5 sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-cyber-border pb-3">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-cyber-cyan" aria-hidden="true" />
            <h3 className="text-base font-bold text-cyber-text">
              {form.targetMode === 'replace'
                ? `Edit Room ${String(form.targetRoomId).padStart(2, '0')}`
                : `Add Your Own Question (New Room #${nextNewRoomId})`}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, targetMode: 'new' }))}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                form.targetMode === 'new'
                  ? 'border-cyber-cyan bg-cyber-cyan/15 text-cyber-cyan'
                  : 'border-cyber-border bg-cyber-bg text-cyber-muted hover:text-cyber-text'
              }`}
            >
              + New Room (#{nextNewRoomId})
            </button>
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, targetMode: 'replace' }))}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                form.targetMode === 'replace'
                  ? 'border-cyber-amber bg-cyber-amber/15 text-cyber-amber'
                  : 'border-cyber-border bg-cyber-bg text-cyber-muted hover:text-cyber-text'
              }`}
            >
              Replace Existing Room
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {form.targetMode === 'replace' ? (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cyber-muted">
                Target Room
              </label>
              <select
                value={form.targetRoomId}
                onChange={(e) => setForm((p) => ({ ...p, targetRoomId: Number(e.target.value) }))}
                className="min-h-[42px] w-full rounded-lg border border-cyber-border bg-cyber-bg px-3 py-2 font-mono text-sm text-cyber-text focus:border-cyber-cyan focus:outline-none"
              >
                {effectiveRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    Room {String(r.id).padStart(2, '0')} ({r.category})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cyber-muted">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-cyber-border bg-cyber-bg px-3 py-2 text-sm text-cyber-text focus:border-cyber-cyan focus:outline-none"
            >
              <option value="HTML">HTML</option>
              <option value="CSS">CSS</option>
              <option value="JavaScript">JavaScript</option>
              <option value="Custom">Custom</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cyber-muted">
              Difficulty
            </label>
            <select
              value={form.difficulty}
              onChange={(e) => setForm((p) => ({ ...p, difficulty: e.target.value }))}
              className="min-h-[42px] w-full rounded-lg border border-cyber-border bg-cyber-bg px-3 py-2 text-sm text-cyber-text focus:border-cyber-cyan focus:outline-none"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cyber-muted">
                Question Prompt *
              </label>
              <textarea
                rows={3}
                value={form.question}
                onChange={(e) => {
                  setForm((p) => ({ ...p, question: e.target.value }));
                  if (formError) setFormError('');
                }}
                placeholder="Enter the challenge question..."
                className="w-full rounded-lg border border-cyber-border bg-cyber-bg px-3 py-2 text-sm text-cyber-text placeholder:text-slate-500 focus:border-cyber-cyan focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-cyber-muted">
                  Primary Answer *
                </label>
                <input
                  type="text"
                  value={form.answer}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, answer: e.target.value }));
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g. display: flex"
                  className="min-h-[42px] w-full rounded-lg border border-cyber-border bg-cyber-bg px-3 py-2 font-mono text-sm text-cyber-text placeholder:text-slate-500 focus:border-cyber-cyan focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-cyber-muted">
                  Extra Accepted Aliases (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.acceptedAnswersText}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, acceptedAnswersText: e.target.value }))
                  }
                  placeholder="e.g. flex, display:flex"
                  className="min-h-[42px] w-full rounded-lg border border-cyber-border bg-cyber-bg px-3 py-2 font-mono text-sm text-cyber-text placeholder:text-slate-500 focus:border-cyber-cyan focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cyber-muted">
                Hint (Optional)
              </label>
              <input
                type="text"
                value={form.hint}
                onChange={(e) => setForm((p) => ({ ...p, hint: e.target.value }))}
                placeholder="Helpful hint shown when player unlocks hint..."
                className="min-h-[42px] w-full rounded-lg border border-cyber-border bg-cyber-bg px-3 py-2 text-sm text-cyber-text placeholder:text-slate-500 focus:border-cyber-cyan focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cyber-muted">
              Code Snippet (Optional)
            </label>
            <textarea
              rows={8}
              value={form.codeSnippet}
              onChange={(e) => setForm((p) => ({ ...p, codeSnippet: e.target.value }))}
              placeholder="Optional code block displayed in terminal..."
              className="h-[calc(100%-24px)] min-h-[160px] w-full rounded-lg border border-cyber-border bg-cyber-bg p-3 font-mono text-xs leading-relaxed text-cyber-text placeholder:text-slate-500 focus:border-cyber-cyan focus:outline-none"
            />
          </div>
        </div>

        {formError ? (
          <p role="alert" className="mt-3 text-xs font-semibold text-cyber-crimson">
            {formError}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-cyber-border pt-4">
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setFormError('');
            }}
            className="inline-flex min-h-[40px] items-center rounded-lg border border-cyber-border bg-cyber-surface px-4 py-2 text-xs font-medium text-cyber-muted hover:text-cyber-text"
          >
            Clear Editor
          </button>
          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-cyber-cyan px-5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-300"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {form.targetMode === 'replace'
              ? `Save Room ${String(form.targetRoomId).padStart(2, '0')}`
              : `Add as Room #${nextNewRoomId}`}
          </button>
        </div>
      </form>

      {/* Ready-Made Presets Bank (Easy / Medium / Hard) */}
      <div className="cyber-panel rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyber-amber" aria-hidden="true" />
            <h3 className="text-base font-bold text-cyber-text">
              Ready-Made Question Presets (Easy / Medium / Hard)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Easy', 'Medium', 'Hard'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setPresetFilter(lvl)}
                className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                  presetFilter === lvl
                    ? 'border-cyber-cyan bg-cyber-cyan/15 text-cyber-cyan'
                    : 'border-cyber-border bg-cyber-bg text-cyber-muted hover:text-cyber-text'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredPresets.map((preset) => (
            <div
              key={preset.presetId}
              className="flex flex-col justify-between rounded-xl border border-cyber-border bg-cyber-bg/80 p-4"
            >
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-cyber-cyan">
                    {preset.category}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${getDifficultyBadgeClass(
                      preset.difficulty
                    )}`}
                  >
                    {preset.difficulty}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-cyber-text">{preset.title}</h4>
                <p className="mt-1 line-clamp-2 text-xs text-cyber-muted">{preset.question}</p>
                <div className="mt-2 font-mono text-[11px] text-cyber-emerald">
                  Answer: <span className="font-bold">{preset.answer}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-cyber-border/70 pt-3">
                <button
                  type="button"
                  onClick={() => handleAddPresetAsRoom(preset)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-cyber-emerald/15 px-2.5 py-1.5 text-[11px] font-semibold text-cyber-emerald hover:bg-cyber-emerald/25"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Room
                </button>
                <button
                  type="button"
                  onClick={() => handleLoadPreset(preset)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-cyber-border bg-cyber-surface px-2.5 py-1.5 text-[11px] font-medium text-cyber-muted hover:text-cyber-text"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  Load in Editor
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Existing Rooms Directory */}
      <div className="cyber-panel rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-cyber-cyan" aria-hidden="true" />
            <h3 className="text-base font-bold text-cyber-text">
              Active Rooms ({filteredRooms.length} / {effectiveRooms.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyber-muted"
                aria-hidden="true"
              />
              <input
                type="text"
                value={roomSearch}
                onChange={(e) => setRoomSearch(e.target.value)}
                placeholder="Search room, topic, answer..."
                className="min-h-[36px] rounded-lg border border-cyber-border bg-cyber-bg pl-8 pr-3 text-xs text-cyber-text placeholder:text-slate-500 focus:border-cyber-cyan focus:outline-none"
              />
            </div>

            <select
              value={roomDiffFilter}
              onChange={(e) => setRoomDiffFilter(e.target.value)}
              className="min-h-[36px] rounded-lg border border-cyber-border bg-cyber-bg px-2.5 text-xs text-cyber-text focus:border-cyber-cyan focus:outline-none"
            >
              <option value="All">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="max-h-[440px] space-y-2 overflow-y-auto pr-1">
          {filteredRooms.map((room) => {
            const diff = getRoomDifficulty(room);
            const isOverridden = Boolean(overrides[String(room.id)]);
            const isCustomAdded = Number(room.id) > ROOMS.length;

            return (
              <div
                key={room.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyber-border bg-cyber-bg/75 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyber-cyan">
                      Room {String(room.id).padStart(2, '0')}
                    </span>
                    <span className="rounded border border-cyber-border bg-cyber-surface px-1.5 py-0.5 font-mono text-[10px] text-cyber-muted">
                      {room.category}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getDifficultyBadgeClass(
                        diff
                      )}`}
                    >
                      {diff}
                    </span>
                    {isOverridden ? (
                      <span className="rounded border border-cyber-amber/40 bg-cyber-amber/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyber-amber">
                        EDITED
                      </span>
                    ) : null}
                    {isCustomAdded ? (
                      <span className="rounded border border-cyber-emerald/40 bg-cyber-emerald/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyber-emerald">
                        CUSTOM
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-xs text-cyber-text">{room.question}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-cyber-muted">
                    Ans: <span className="text-cyber-emerald">{room.answer}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEditRoom(room)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-cyber-border bg-cyber-surface px-2.5 py-1 text-xs font-semibold text-cyber-text hover:border-cyber-cyan/50 hover:text-cyber-cyan"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    Edit
                  </button>
                  {isOverridden ? (
                    <button
                      type="button"
                      onClick={() => handleRestoreRoom(room.id)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-cyber-amber/40 bg-cyber-amber/10 px-2.5 py-1 text-xs font-semibold text-cyber-amber hover:bg-cyber-amber/20"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      Restore
                    </button>
                  ) : null}
                  {isCustomAdded ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteAddedRoom(room.id)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-cyber-crimson/40 bg-cyber-crimson/10 px-2.5 py-1 text-xs font-semibold text-cyber-crimson hover:bg-cyber-crimson/20"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      Delete
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
