import { useMemo, useRef, useState } from 'react';
import { ChevronDown, Layers, PenLine, Plus, RotateCcw, ThermometerSun } from 'lucide-react';
import type { ClimateFieldKind, DraftLayer, DraftWall, InputError } from './lib/input';
import { toLayers, toRoom, validateClimateValue, validateInput } from './lib/input';
import { solveYear } from './lib/glaser';
import { climates } from './data/climates';
import { baselineWall, cloneWall, exampleWall, layer as makeLayer, outsideInsulatedWall, shortName } from './lib/presets';
import { commitClimateDraft, initClimateDraft, type ClimateDraft, type CustomClimateState } from './lib/climate';
import { useMediaQuery } from './lib/useMediaQuery';
import { lower } from './lib/uiVerdict';
import { useElementWidth } from './lib/useElementWidth';
import { SectionDrawing } from './components/SectionDrawing';
import { LayerTable } from './components/LayerTable';
import { ClimateEditor, climateFieldKey } from './components/ClimateEditor';
import { VerdictPanel } from './components/VerdictPanel';
import { ComparisonBand } from './components/ComparisonBand';
import { MonthDetail } from './components/MonthDetail';
import { SourcesPanel } from './components/SourcesPanel';

export default function App() {
  const [walls, setWalls] = useState<DraftWall[]>(() => [exampleWall()]);
  const [editIndex, setEditIndex] = useState(0);
  const [room, setRoom] = useState({ temperature: '20', rh: '60' });
  const [climateId, setClimateId] = useState(climates[0].id);
  const [climateOpen, setClimateOpen] = useState(false);
  const [climateDraft, setClimateDraft] = useState<ClimateDraft | null>(null);
  // One atomic snapshot: the screen, the comparison columns and the copied
  // report all read this exact state, so an invalid month can never swap the
  // custom solve back to the preset behind the visitor's back.
  const [customState, setCustomState] = useState<CustomClimateState | null>(null);
  const [climateErrors, setClimateErrors] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [chartMonth, setChartMonth] = useState(0);
  const [compareIndex, setCompareIndex] = useState(0);
  const [detail, setDetail] = useState<{ wall: number; month: number } | null>(null);

  const mobile = useMediaQuery('(max-width: 720px)');
  const verdictRef = useRef<HTMLElement>(null);
  const comparisonRef = useRef<HTMLElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef(new Map<string, HTMLElement>());
  const [drawingRef, drawingWidth] = useElementWidth<HTMLDivElement>();

  const baseClimate = climates.find(c => c.id === climateId) ?? climates[0];
  const climate = customState?.climate ?? baseClimate;
  const climateIsCustom = customState !== null;
  const wall = walls[Math.min(editIndex, walls.length - 1)];

  const errors = useMemo<(InputError & { wall: number })[]>(() => {
    const out: (InputError & { wall: number })[] = [];
    walls.forEach((w, i) => {
      for (const e of validateInput(w.layers, room.temperature, room.rh)) {
        if (i > 0 && (e.field === 'temperature' || e.field === 'humidity')) continue;
        out.push({ ...e, wall: i, field: e.field === 'layers' ? `${w.id}:layers` : e.field });
      }
    });
    return out;
  }, [walls, room]);

  const solved = checked && errors.length === 0;
  const results = useMemo(() => {
    if (!solved) return null;
    const roomConditions = toRoom(room.temperature, room.rh);
    return walls.map(w => solveYear(toLayers(w.layers), roomConditions, climate));
  }, [solved, walls, room, climate]);

  const layersList = useMemo(
    () => walls.map(w => toLayers(w.layers.filter(l => Number.isFinite(Number(l.thickness)) && Number(l.thickness) > 0))),
    [walls],
  );

  function focusField(key: string): void {
    window.setTimeout(() => {
      const el = fieldRefs.current.get(key);
      el?.scrollIntoView({ block: 'center' });
      el?.focus();
    }, 0);
  }

  // Every commit (blur, Enter, Check) runs the same pure transition: the draft
  // always keeps its edited flags, but the committed snapshot only changes when
  // the whole draft is valid — an invalid month anywhere leaves the last valid
  // solve on screen untouched.
  function applyDraftState(next: ClimateDraft): void {
    const { draft, custom } = commitClimateDraft(baseClimate, next, customState);
    setClimateDraft(draft);
    setCustomState(custom);
  }

  function toggleClimateOpen(): void {
    if (!climateOpen && !climateDraft) setClimateDraft(initClimateDraft(baseClimate));
    setClimateOpen(o => !o);
  }

  // "Edit weather" from the result view: open the monthly editor and bring it
  // to the visitor instead of making them hunt for it above the fold.
  function openClimateEditor(): void {
    if (!climateDraft) setClimateDraft(initClimateDraft(baseClimate));
    setClimateOpen(true);
    window.setTimeout(() => {
      document.getElementById('climate-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      fieldRefs.current.get(climateFieldKey(0, 'temperature'))?.focus();
    }, 0);
  }

  function onPresetChange(id: string): void {
    const next = climates.find(c => c.id === id) ?? climates[0];
    setClimateId(id);
    setClimateErrors({});
    setCustomState(null);
    setClimateDraft(initClimateDraft(next));
  }

  function onClimateDraftChange(index: number, kind: ClimateFieldKind, value: string): void {
    setClimateDraft(d => (d ? { ...d, months: d.months.map((m, i) => (i === index ? { ...m, [kind]: value } : m)) } : d));
    const key = climateFieldKey(index, kind);
    setClimateErrors(e => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  }

  // Validation fires when the visitor leaves the field (blur or Enter) or presses Check.
  // The typed text stays and the field is marked, but focus is never moved here: a click
  // or tap must always land on the field that was clicked, even while another month is
  // invalid. Only the Check button (commitClimateDraft) focuses an invalid field.
  function onClimateDraftCommit(index: number, kind: ClimateFieldKind): void {
    if (!climateDraft) return;
    const key = climateFieldKey(index, kind);
    const message = validateClimateValue(kind, climateDraft.months[index][kind]);
    if (message) {
      setClimateErrors(e => ({ ...e, [key]: message }));
      return;
    }
    setClimateErrors(e => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
    applyDraftState(climateDraft);
  }

  function resetClimate(): void {
    setClimateDraft(initClimateDraft(baseClimate));
    setCustomState(null);
    setClimateErrors({});
  }

  // Full-draft validation for the Check button: every field must be valid, or the
  // first offending one is marked and focused and the last valid solve stays on screen.
  function validateClimateDraftForCheck(): boolean {
    if (!climateDraft) return true;
    const nextErrors: Record<string, string> = {};
    climateDraft.months.forEach((m, i) => {
      const tErr = validateClimateValue('temperature', m.temperature);
      if (tErr) nextErrors[climateFieldKey(i, 'temperature')] = tErr;
      const rErr = validateClimateValue('rh', m.rh);
      if (rErr) nextErrors[climateFieldKey(i, 'rh')] = rErr;
    });
    setClimateErrors(nextErrors);
    const firstKey = Object.keys(nextErrors)[0];
    if (firstKey) {
      focusField(firstKey);
      return false;
    }
    applyDraftState(climateDraft);
    return true;
  }

  function runCheck(scrollTo: 'verdict' | 'comparison' | null = 'verdict'): void {
    setShowErrors(true);
    if (!validateClimateDraftForCheck()) return;
    if (errors.length) {
      setChecked(false);
      const first = errors[0];
      if (first.wall !== editIndex) setEditIndex(first.wall);
      window.setTimeout(() => {
        const el = fieldRefs.current.get(first.field) ?? tableRef.current;
        el?.scrollIntoView({ block: 'center' });
        if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) el.focus();
      }, 0);
      return;
    }
    setChecked(true);
    if (scrollTo) {
      requestAnimationFrame(() => {
        const target = scrollTo === 'verdict' ? verdictRef.current : comparisonRef.current;
        target?.scrollIntoView({ block: 'start' });
      });
    }
  }

  function updateWall(index: number, patch: Partial<DraftWall>): void {
    setWalls(ws => ws.map((w, i) => (i === index ? { ...w, ...patch } : w)));
  }

  function addWall(next: DraftWall, scrollTo: 'comparison' | null, focusEditor = false): void {
    if (walls.length >= 3) return;
    const index = walls.length;
    setWalls(ws => [...ws, next]);
    setEditIndex(index);
    setCompareIndex(index);
    window.setTimeout(() => {
      runCheck(scrollTo);
      if (focusEditor) {
        window.setTimeout(() => {
          tableRef.current?.scrollIntoView({ block: 'center' });
          tableRef.current?.querySelector<HTMLSelectElement>('.layer-select')?.focus();
        }, 50);
      }
    }, 0);
  }

  const activeResult = results?.[Math.min(editIndex, walls.length - 1)] ?? null;
  const roomConditions = toRoom(room.temperature, room.rh);
  const compareLabel = walls.length === 1 ? 'Compare a second build-up' : walls.length === 2 ? 'Add the un-insulated baseline' : 'Compare a second build-up';

  function onOutsideOrBaseline(): void {
    if (walls.length === 1) addWall(outsideInsulatedWall(walls[0]), 'comparison');
    else if (walls.length === 2) addWall(baselineWall(walls[0]), 'comparison');
  }

  // "Compare a second build-up" clones the active wall into column 2 and focuses
  // its editor; "Same wall, insulation outside" stays the instant preset comparison.
  function onCompareSecond(): void {
    if (walls.length === 1) addWall(cloneWall(walls[Math.min(editIndex, walls.length - 1)]), 'comparison', true);
    else if (walls.length === 2) addWall(baselineWall(walls[0]), 'comparison');
  }

  const drawingRows = wall.layers.map(l => ({
    material: l.material,
    mm: Number(l.thickness) > 0 && Number.isFinite(Number(l.thickness)) ? Number(l.thickness) : 0,
    label: l.thickness.trim() || '0',
  }));
  const drawingWet = activeResult && activeResult.months.some(m => m.condensed > 0.05)
    ? activeResult.months[activeResult.worstMonth].condensing[0] ?? null
    : null;
  const drawingWetText = drawingWet !== null && drawingWet > 0 && drawingWet < layersList[Math.min(editIndex, walls.length - 1)].length && activeResult
    ? `gets wet here — ${activeResult.months[activeResult.worstMonth].name}, between ${lower(shortName(layersList[editIndex][drawingWet - 1].material))} and ${lower(shortName(layersList[editIndex][drawingWet].material))}`
    : null;

  const detailWall = detail ? walls[Math.min(detail.wall, walls.length - 1)] : null;
  const detailResult = detail && results ? results[Math.min(detail.wall, walls.length - 1)] : null;
  const detailMonth = detail && detailResult ? detailResult.months[detail.month] : null;

  const roomError = (field: string): InputError | undefined =>
    showErrors ? errors.find(e => e.field === field) : undefined;
  const tempError = roomError('temperature');
  const rhError = roomError('humidity');

  return (
    <div className="page">
      <header className="masthead">
        <p className="brand">Wall Verdict</p>
        <h1>Will your wall get wet inside?</h1>
        <p className="lead">See which month an insulated wall starts to condense, where the water forms, and whether it dries out again — checked month by month, free, with nothing to install.</p>
      </header>

      <form
        id="wall-form"
        className="band buildup"
        onSubmit={e => { e.preventDefault(); runCheck('verdict'); }}
        aria-labelledby="buildup-heading"
      >
        <div className="band-head">
          <h2 id="buildup-heading"><Layers size={20} strokeWidth={1.75} aria-hidden="true" /> Your wall, outside to inside</h2>
          <div className="head-side">
            <p className="example-note"><ThermometerSun size={16} strokeWidth={1.75} aria-hidden="true" /> An example wall is already loaded — nothing to fill in. Every number below is editable.</p>
            {walls.length > 1 && (
              <div className="wall-chips" role="group" aria-label="Choose which build-up to edit">
                {walls.map((w, i) => (
                  <button key={w.id} type="button" className={`chip${i === editIndex ? ' active' : ''}`} aria-pressed={i === editIndex} onClick={() => setEditIndex(i)}>
                    Build-up {i + 1}{i === editIndex && <PenLine size={13} strokeWidth={1.75} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <label className="wall-name-field">
          <span className="field-label">What are you comparing?</span>
          <input
            type="text"
            className="wall-name"
            value={wall.name}
            onChange={e => updateWall(editIndex, { name: e.target.value })}
          />
        </label>

        <div className="buildup-grid">
          <div className="drawing-holder" ref={drawingRef}>
            {drawingWidth > 0 && (
              <SectionDrawing rows={drawingRows} wetInterface={drawingWet} wetText={drawingWetText} width={drawingWidth} />
            )}
          </div>
          <div className="editor-holder" ref={tableRef} tabIndex={-1}>
            <div className="conditions-row">
              <label className="field">
                <span className="field-label">Room air (°C)</span>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  className={tempError ? 'invalid' : undefined}
                  value={room.temperature}
                  aria-invalid={tempError ? true : undefined}
                  aria-describedby={tempError ? 'err-temperature' : undefined}
                  ref={el => { if (el) fieldRefs.current.set('temperature', el); else fieldRefs.current.delete('temperature'); }}
                  onChange={e => setRoom(r => ({ ...r, temperature: e.target.value }))}
                />
                {tempError && <span className="field-error" id="err-temperature" role="alert">{tempError.message}</span>}
              </label>
              <label className="field">
                <span className="field-label">Room moisture (% RH)</span>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  className={rhError ? 'invalid' : undefined}
                  value={room.rh}
                  aria-invalid={rhError ? true : undefined}
                  aria-describedby={rhError ? 'err-humidity' : undefined}
                  ref={el => { if (el) fieldRefs.current.set('humidity', el); else fieldRefs.current.delete('humidity'); }}
                  onChange={e => setRoom(r => ({ ...r, rh: e.target.value }))}
                />
                {rhError && <span className="field-error" id="err-humidity" role="alert">{rhError.message}</span>}
              </label>
              <div className="field climate-field">
                <label className="field-label" htmlFor="climate-select">
                  Outside weather <span className="example-tag">{climateIsCustom ? 'custom climate' : 'example data'}</span>
                </label>
                <div className="climate-field-row">
                  <select id="climate-select" value={climateId} onChange={e => onPresetChange(e.target.value)}>
                    {climates.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <button
                    type="button"
                    className="climate-toggle"
                    aria-expanded={climateOpen}
                    aria-controls="climate-editor"
                    onClick={toggleClimateOpen}
                  >
                    <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className={climateOpen ? 'chevron-open' : undefined} />
                    Customise monthly weather
                  </button>
                </div>
              </div>
            </div>

            {climateOpen && climateDraft && (
              <ClimateEditor
                draft={climateDraft}
                monthNames={baseClimate.months.map(m => m.name)}
                baseName={baseClimate.name}
                errors={climateErrors}
                showReset={climateDraft.edited.some(Boolean) || Object.keys(climateErrors).length > 0 || customState !== null}
                registerField={(key, el) => { if (el) fieldRefs.current.set(key, el); else fieldRefs.current.delete(key); }}
                onChange={onClimateDraftChange}
                onCommit={onClimateDraftCommit}
                onReset={resetClimate}
              />
            )}

            <LayerTable
              wall={wall}
              errors={errors.filter(e => e.wall === editIndex)}
              showErrors={showErrors}
              registerField={(key, el) => { if (el) fieldRefs.current.set(key, el); else fieldRefs.current.delete(key); }}
              onLayers={(layers: DraftLayer[]) => updateWall(editIndex, {
                layers,
                ...(wall.name.startsWith('Example wall') ? { name: 'Custom wall' } : {}),
              })}
              onLoadExample={() => updateWall(editIndex, { layers: exampleWall().layers })}
            />
          </div>
        </div>

        <div className="action-row">
          <button type="submit" className="pill-primary" disabled={wall.layers.length === 0}>
            Check this wall, month by month
          </button>
          {wall.layers.length === 0 && <p className="disabled-reason">Add your first layer (start with the outside brick or block)</p>}
          {walls.length < 3 && (
            <button type="button" className="pill-quiet" onClick={onOutsideOrBaseline}>
              {walls.length === 1 ? 'Same wall, insulation outside' : 'Add the un-insulated baseline'}
            </button>
          )}
          <button
            type="button"
            className="pill-quiet"
            onClick={() => { tableRef.current?.scrollIntoView({ block: 'center' }); tableRef.current?.querySelector<HTMLSelectElement>('.layer-select')?.focus(); }}
          >
            Change these layers
          </button>
          <button
            type="button"
            className="pill-quiet"
            onClick={() => updateWall(editIndex, { layers: [...wall.layers, makeLayer('cement-lime-render', '10')] })}
          >
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" /> Add a layer
          </button>
          <button type="button" className="text-button" onClick={() => updateWall(editIndex, { layers: exampleWall().layers })}>
            <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" /> Load the example wall
          </button>
        </div>
      </form>

      <section className="band verdict-band" ref={verdictRef} aria-label="Verdict">
        <VerdictPanel
          layers={solved && results ? layersList[Math.min(editIndex, walls.length - 1)] : null}
          year={activeResult}
          errors={errors}
          showErrors={showErrors}
          mobile={mobile}
          chartMonth={chartMonth}
          compareLabel={compareLabel}
          room={roomConditions}
          climate={climate}
          climateIsCustom={climateIsCustom}
          climateOpen={climateOpen}
          onEditWeather={openClimateEditor}
          onCompare={onCompareSecond}
          onSelectMonth={i => { setChartMonth(i); setDetail({ wall: editIndex, month: i }); }}
          onLoadExample={() => updateWall(editIndex, { layers: exampleWall().layers })}
        />
      </section>

      {results && walls.length > 1 && (
        <section className="band comparison-band" ref={comparisonRef} aria-labelledby="comparison-heading">
          <h2 id="comparison-heading">The same question, side by side</h2>
          <ComparisonBand
            walls={walls}
            layersList={layersList}
            years={results}
            editIndex={editIndex}
            compareIndex={compareIndex}
            mobile={mobile}
            climateName={climateIsCustom ? 'Custom monthly climate' : climate.name}
            climateTag={climateIsCustom ? 'custom climate' : 'example data'}
            onEdit={i => { setEditIndex(i); setCompareIndex(i); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onRemove={i => {
              setWalls(ws => ws.filter((_, j) => j !== i));
              setEditIndex(0);
              setCompareIndex(0);
            }}
            onSelectMonth={(w, m) => setDetail({ wall: w, month: m })}
            onSelectCompare={i => { setCompareIndex(i); setEditIndex(i); }}
          />
        </section>
      )}

      <section className="band sources-band" id="sources" aria-labelledby="sources-heading">
        <SourcesPanel
          walls={walls}
          years={results}
          room={roomConditions}
          climate={climate}
          baseClimate={baseClimate}
          customEdited={customState?.edited ?? null}
        />
      </section>

      <footer className="page-footer">
        <p>Wall Verdict — a monthly screening tool, not a professional sign-off. Confirm the actual assembly with a qualified professional.</p>
      </footer>

      <div className="sticky-bar">
        <button type="submit" form="wall-form" className="pill-primary" disabled={wall.layers.length === 0}>
          Check this wall, month by month
        </button>
      </div>

      <MonthDetail
        open={detail !== null && detailMonth !== null}
        wallName={detailWall?.name ?? ''}
        layers={detail ? layersList[Math.min(detail.wall, walls.length - 1)] : []}
        month={detailMonth}
        outside={detail ? climate.months[detail.month] : null}
        room={roomConditions}
        onClose={() => setDetail(null)}
      />
    </div>
  );
}
