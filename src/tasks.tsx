import {review29,isCheck29,type Review29} from './review3829'
import {groupKeys24} from './access3524'
import {Save22,reason22,once19,explain19} from './quality3519'
import {ask18,leave18} from './dialog3518'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Syringe, HeartPulse, Warehouse, ClipboardList, Milk, Check, ChevronDown, Plus, X, Tractor, Users, CalendarDays, RefreshCw } from 'lucide-react';
import {
  addTaskDays, dateInFarmTime, isActiveTaskCalf, maximumDailyTasks, maximumTaskDays,
  dailyGroups, taskCalfGroups, taskDisplayName, taskDurationDays, taskKey, tasksByBox, taskWorkGroups,
  type FarmTask, type TaskBox, type TaskCalf, type TaskCategory, type TaskTemplate,
} from './task-model';
import type { FarmTasks } from './use-farm-tasks';
import './tasks.css';
import './dashboard3825.css'

export { cachedLegacyTasks, countDueTasks, dateInFarmTime } from './task-model';
export type { FarmTask } from './task-model';
export { useFarmTasks } from './use-farm-tasks';
export type { FarmTasks } from './use-farm-tasks';

type TaskEdit = {
  name: string;
  recurring: boolean;
  times: string;
  duration: 'unlimited' | 'days' | 'date';
  days: string;
  notes: string;
};

function blankTask(): TaskEdit {
  return { name: '', recurring: false, times: '1', duration: 'unlimited', days: '7', notes: '' };
}

function taskFromTemplate(template: TaskTemplate): TaskEdit {
  return {
    name: template.name,
    recurring: template.recurring,
    times: String(template.times_per_day),
    duration: template.duration_days ? 'days' : 'unlimited',
    days: String(template.duration_days ?? 7),
    notes: template.description ?? '',
  };
}

function pluralCalves(count: number) {
  return `${count} ${count === 1 ? 'Kalb' : 'Kälber'}`;
}

function errorMessage(error: unknown) {
  return reason22(error);
}

function localDate(date: string) {
  return date.split('-').reverse().join('.');
}

const completionFormat = new Intl.DateTimeFormat('de-DE', {
  day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit', timeZone: 'Europe/Berlin',
});

function TaskTiming({ edit, setEdit, dates }: {
  edit: TaskEdit;
  setEdit: (edit: TaskEdit) => void;
  dates?: { start: string; end: string; setEnd: (end: string) => void };
}) {
  const end = dates && edit.duration === 'days'
    ? addTaskDays(dates.start, Number(edit.days) - 1)
    : '';
  return <>
    <div className="choice389" role="group" aria-label="Aufgabenart">
      <button type="button" aria-pressed={!edit.recurring} onClick={()=>setEdit({...edit,recurring:false})}>Einmalig</button>
      <button type="button" aria-pressed={edit.recurring} onClick={()=>setEdit({...edit,recurring:true})}>Serie</button>
    </div>
    {edit.recurring && <>
      <div className="choice389 periods389" role="group" aria-label="Schnellauswahl Dauer">
        {['3','7','14'].map(days=><button type="button" key={days} aria-pressed={edit.duration==='days'&&edit.days===days} onClick={()=>setEdit({...edit,duration:'days',days})}>{days} Tage</button>)}
      </div>
      <label>Durchführungen pro Tag
        <input type="number" value={edit.times} min={1} max={maximumDailyTasks} required
          onChange={event => setEdit({ ...edit, times: event.target.value })}/>
      </label>
      <label>Dauer
        <select value={edit.duration} onChange={event => {
          const duration = event.target.value as TaskEdit['duration'];
          if (duration === 'date' && dates && !dates.end) dates.setEnd(end || dates.start);
          setEdit({ ...edit, duration });
        }}>
          <option value="unlimited">Bis zur Beendigung</option>
          <option value="days">Feste Anzahl Tage</option>
          {dates && <option value="date">Bis zu einem Enddatum</option>}
        </select>
      </label>
      {edit.duration === 'days' && <label>Dauer in Tagen
        <input type="number" value={edit.days} min={1} max={maximumTaskDays} required
          onChange={event => setEdit({ ...edit, days: event.target.value })}/>
        {edit.days !== '' && end && <span className="task-help">Bis einschließlich {localDate(end)}</span>}
      </label>}
      {edit.duration === 'date' && dates && <label>Enddatum
        <input type="date" value={dates.end} min={dates.start || undefined}
          max={addTaskDays(dates.start, maximumTaskDays - 1) || undefined} required
          onChange={event => dates.setEnd(event.target.value)}/>
      </label>}
    </>}
  </>;
}

function TaskCheckbox({ label, checked, partial, disabled, onChange }: {
  label: ReactNode;
  checked: boolean;
  partial?: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return <label className="task-check">
    <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange}
      ref={input => { if (input) input.indeterminate = Boolean(partial); }}/>
    {label}
  </label>;
}

function GroupCalfPicker({ calves, boxes, selected, setSelected }: {
  calves: TaskCalf[];
  boxes: TaskBox[];
  selected: Set<string>;
  setSelected: (ids: Set<string>) => void;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const id = useId();
  const groups = taskCalfGroups(calves, boxes);
  function toggle(ids: string[]) {
    const next = new Set(selected);
    const allSelected = ids.every(calfId => next.has(calfId));
    ids.forEach(calfId => allSelected ? next.delete(calfId) : next.add(calfId));
    setSelected(next);
  }
  function toggleBox(boxId: string) {
    const next = new Set(expanded);
    if (next.has(boxId)) next.delete(boxId);
    else next.add(boxId);
    setExpanded(next);
  }
  return <fieldset className="task-picker">
    <legend>Kälber auswählen</legend>
    <output className="task-selection" aria-live="polite">{pluralCalves(selected.size)} ausgewählt</output>
    {groups.map(group => {
      const ids = group.calves.map(calf => calf.id);
      const checked = ids.filter(calfId => selected.has(calfId)).length;
      const open = expanded.has(group.id);
      const bodyId = `${id}-${group.id}`;
      return <div className="task-box" key={group.id}>
        <div className="task-box-heading">
          <TaskCheckbox label={<><strong>{group.name}</strong><small>{pluralCalves(ids.length)}</small></>}
            checked={ids.length > 0 && checked === ids.length} partial={checked > 0 && checked < ids.length}
            disabled={!ids.length} onChange={() => toggle(ids)}/>
          <button className="task-icon-button" type="button" disabled={!ids.length} aria-expanded={open}
            aria-controls={bodyId} aria-label={`${group.name} ${open ? 'einklappen' : 'aufklappen'}`}
            onClick={() => toggleBox(group.id)}><ChevronDown size={20}/></button>
        </div>
        <div id={bodyId} className="task-picker-calves" hidden={!open}>
          {open && group.calves.map(calf => <TaskCheckbox key={calf.id}
            label={<>{calf.ear_tag}{calf.name && <small>{calf.name}</small>}</>}
            checked={selected.has(calf.id)} onChange={() => toggle([calf.id])}/>)}
        </div>
      </div>;
    })}
    {!groups.some(group => group.calves.length) && <p className="task-help">Es sind keine aktiven Kälber vorhanden.</p>}
  </fieldset>;
}

export function TaskAssignmentForm({ tasks, calf, calves = [], boxes = [], onClose, onCreated, initialFarmWide = false }: {
  tasks: FarmTasks;
  initialFarmWide?: boolean;
  calf?: TaskCalf;
  calves?: TaskCalf[];
  boxes?: TaskBox[];
  onClose: () => void;
  onCreated: (count: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const labelId = useId();
  const submitting = useRef(false);
  const request = useRef<{ signature: string; id: string }>();
  const farmWide = initialFarmWide;
  const [selected, setSelected] = useState(() => new Set<string>());
  const [templateId, setTemplateId] = useState('');
  const [edit, setEdit] = useState(blankTask);
  const [start, setStart] = useState(() => dateInFarmTime());
  const [end, setEnd] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const choices = tasks.templates.filter(template => template.active);
  const eligibleSelection = new Set(calves.filter(item => selected.has(item.id) && isActiveTaskCalf(item)).map(item => item.id));

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function chooseTemplate(id: string) {
    setTemplateId(id);
    const template = choices.find(choice => choice.id === id);
    setEdit(template ? taskFromTemplate(template) : blankTask());
    setEnd('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const calfIds = calf ? [calf.id] : [...eligibleSelection].sort();
    if (!farmWide && !calfIds.length) {
      setNotice('Bitte mindestens ein Kalb auswählen.');
      return;
    }
    if (!edit.name.trim()) {
      setNotice('Bitte eine Aufgabenbezeichnung eingeben.');
      return;
    }
    const endDate = !edit.recurring || edit.duration === 'unlimited' ? null
      : edit.duration === 'days' ? addTaskDays(start, Number(edit.days) - 1) : end;
    if (endDate && !(taskDurationDays(start, endDate) >= 1 && taskDurationDays(start, endDate) <= maximumTaskDays)) {
      setNotice('Bitte ein gültiges Enddatum ab dem Beginn eingeben.');
      return;
    }
    const assignment = {
      farmWide, calfIds: farmWide ? [] : calfIds, templateId: templateId || null, name: edit.name.trim(), recurring: edit.recurring,
      timesPerDay: edit.recurring ? Number(edit.times) : 1, startDate: start, endDate,
      notes: edit.notes.trim() || null,
    };
    const signature = JSON.stringify(assignment);
    if (request.current?.signature !== signature) request.current = { signature, id: crypto.randomUUID() };
    submitting.current = true;
    setBusy(true);
    setNotice('');
    try {
      const count = await tasks.create({ ...assignment, requestId: request.current.id });
      onCreated(count);
    } catch (error) {
      setNotice(`Aufgabe konnte nicht angelegt werden. ${errorMessage(error)}`);
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }

  return <dialog ref={dialog} className="modal task-dialog" aria-labelledby={labelId}
    onCancel={event => { event.preventDefault(); if (!busy) void leave18(onClose,'.task-dialog form'); }}>
    <div className="modal-head">
      <div><h2 id={labelId}>{calf ? 'Aufgabe anlegen' : 'Aufgabe anlegen'}</h2>
        {calf && <p className="task-help">Kalb {calf.ear_tag}</p>}</div>
      <button className="task-icon-button" type="button" aria-label="Aufgabe schließen" disabled={busy} onClick={()=>void leave18(onClose,'.task-dialog form')}><X size={22}/></button>
    </div>
    <form className="task-form" onSubmit={once19(submit)}><Save22/>
      {!calf && !farmWide && <GroupCalfPicker calves={calves} boxes={boxes} selected={eligibleSelection} setSelected={setSelected}/>}
      {calf&&<>       <label>Aufgabenvorlage
        <select value={templateId} onChange={event => chooseTemplate(event.target.value)}>
          <option value="">Individuelle Aufgabe</option>
          {choices.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}
        </select>
      </label>
      {tasks.templateError && <p className="task-feedback error" role="alert">Vorlagen konnten nicht geladen werden. {explain19(tasks.templateError)}</p>}
</>}      <label>Aufgabenbezeichnung
        <input value={edit.name} maxLength={120} required onChange={event => setEdit({ ...edit, name: event.target.value })}/>
      </label>
      <div className="task-form-grid">
        <label style={{gridColumn:'1/-1'}}>Beginn
          <input type="date" value={start} min={addTaskDays(tasks.today, -maximumTaskDays)}
            max={addTaskDays(tasks.today, maximumTaskDays)} required onChange={event => setStart(event.target.value)}/>
        </label>
        <TaskTiming edit={edit} setEdit={setEdit} dates={{ start, end, setEnd }}/>
      </div>
      {calf&&start&&<p className="plan389" aria-live="polite">
        {farmWide?'Gesamter Betrieb':calf?calf.ear_tag:pluralCalves(eligibleSelection.size)} · {edit.recurring?
          (edit.times||'–')+'× täglich ab '+localDate(start)+(edit.duration==='unlimited'?' bis zur Beendigung':edit.duration==='date'?(end?' bis '+localDate(end):''):(Number(edit.days)>0?' für '+edit.days+' Tage':'')):
          'Einmalig am '+localDate(start)}
      </p>}
      {calf&&<label>Bemerkung (optional)
        <textarea value={edit.notes} rows={2} maxLength={2000} onChange={event => setEdit({ ...edit, notes: event.target.value })}/>
      </label>}
      {notice && <p className="task-feedback error" role="alert">{notice}</p>}
      <div className="task-form-actions">
        <button className="outline" type="button" disabled={busy} onClick={()=>void leave18(onClose,'.task-dialog form')}>Abbrechen</button>
        <button className="primary" type="submit" disabled={busy || !tasks.online || (!calf && !farmWide && !eligibleSelection.size)}>
          {busy ? 'Wird angelegt …' : 'Anlegen'}
        </button>
      </div>
    </form>
  </dialog>;
}

export function GroupTaskButton({ tasks, calves, boxes, onSaved, farmWide = false }: { onSaved?:()=>void; farmWide?:boolean; tasks: FarmTasks; calves: TaskCalf[]; boxes: TaskBox[] }) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const key='hint3812:'+tasks.scope+':'+String(farmWide);
  const [hint,setHint]=useState(()=>{try{return !localStorage.getItem(key)}catch{return true}});
  useEffect(()=>{try{localStorage.setItem(key,'1')}catch{}},[key]);
  return <section className="panel">
    <button type="button" className="primary task-action" disabled={!tasks.online} onClick={() => {
      setNotice('');
      setOpen(true);
    }}>{farmWide?<Tractor size={22} aria-hidden="true"/>:<Users size={22} aria-hidden="true"/>} {farmWide?"Betriebsaufgabe":"Gruppenaufgabe"}</button>
    {!tasks.online&&<small>Zum Anlegen bitte online gehen.</small>}
    {hint&&<p>{farmWide?'Eine Aufgabe für den ganzen Betrieb, zum Beispiel den Tränkeautomaten reinigen. Jeder im Team kann sie einmal für alle abhaken.':'Wähle ganze Boxen oder einzelne Kälber aus. Das Team kann die Aufgabe einzeln oder für die ganze Gruppe abhaken.'}</p>}
    <button className="hint3812" type="button" aria-expanded={hint} onClick={()=>setHint(!hint)}>Hinweis {hint?'schließen':'öffnen'}</button>
    {open && <TaskAssignmentForm initialFarmWide={farmWide} tasks={tasks} calves={calves} boxes={boxes} onClose={() => setOpen(false)}
      onCreated={count => { setOpen(false); onSaved?.(); setNotice(`Aufgabe angelegt (${count} Zuordnungen).`); }}/>}
    {notice && <span className="task-action-status" role="status">{notice}</span>}
  </section>;
}

export function CalfTaskButton({ tasks, calf }: { tasks: FarmTasks; calf: TaskCalf }) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  if (!isActiveTaskCalf(calf)) return null;
  return <>
    <button type="button" className="primary task-action" disabled={!tasks.online} onClick={() => {
      setNotice('');
      setOpen(true);
      void tasks.refreshTemplates();
    }}><Plus size={17} aria-hidden="true"/> Aufgabe</button>
    {open && <TaskAssignmentForm tasks={tasks} calf={calf} onClose={() => setOpen(false)}
      onCreated={() => { setOpen(false); setNotice('Aufgabe angelegt.'); }}/>}
    {notice && <span className="task-action-status" role="status">{notice}</span>}
  </>;
}

export function TaskTemplateSettings({ tasks }: { tasks: FarmTasks }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [edit, setEdit] = useState(blankTask);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [feedback, setFeedback] = useState<{ text: string; failed: boolean }>();
  const [offset,setOffset]=useState<string|null>(null);
  const sorted = [...tasks.templates].sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, 'de'));

  function select(template?: TaskTemplate) {
    void leave18(()=>{
    setEditing(template?.id ?? '');
    setOffset(template?.auto_offset_3811 == null ? null : String(template.auto_offset_3811));
    setEdit(template ? taskFromTemplate(template) : blankTask());
    setFeedback(undefined);
    },'.task-template-form')
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!edit.name.trim()) {
      setFeedback({ failed: true, text: 'Bitte eine Aufgabenbezeichnung eingeben.' });
      return;
    }
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setFeedback(undefined);
    try {
      await tasks.saveTemplate({
        auto_offset_3811: offset===null ? null : Number(offset),
        name: edit.name.trim(), description: edit.notes.trim() || null, recurring: edit.recurring,
        times_per_day: edit.recurring ? Number(edit.times) : 1,
        duration_days: edit.recurring && edit.duration === 'days' ? Number(edit.days) : null,
      }, editing || undefined);
      setEditing(null);
      setFeedback({ failed: false, text: 'Aufgabenvorlage gespeichert.' });
    } catch (error) {
      setFeedback({ failed: true, text: `Vorlage konnte nicht gespeichert werden. ${errorMessage(error)}` });
    } finally {
      setBusy(false);
      locked.current = false;
    }
  }

  async function toggle(template: TaskTemplate) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setFeedback(undefined);
    try {
      await tasks.setTemplateActive(template.id, !template.active);
      if (editing === template.id) setEditing(null);
      setFeedback({ failed: false, text: template.active ? 'Vorlage deaktiviert.' : 'Vorlage aktiviert.' });
    } catch (error) {
      setFeedback({ failed: true, text: `Vorlage konnte nicht geändert werden. ${errorMessage(error)}` });
    } finally {
      setBusy(false);
      locked.current = false;
    }
  }

  return <section className="panel task-templates" aria-label="Aufgabenvorlagen">
    <div className="panel-head">
      <h2>Aufgabenvorlagen</h2>
      {editing === null && <button type="button" className="outline task-action" disabled={!tasks.online || busy}
        onClick={() => select()}><Plus size={17} aria-hidden="true"/> Vorlage anlegen</button>}
    </div>
    {editing !== null && <form className="task-form task-template-form" onSubmit={once19(save)}><Save22/>
      <h3>{editing ? 'Vorlage bearbeiten' : 'Neue Vorlage'}</h3>
      <label>Aufgabenbezeichnung<input value={edit.name} required maxLength={120}
        onChange={event => setEdit({ ...edit, name: event.target.value })}/></label>
      <div className="task-form-grid"><TaskTiming edit={edit} setEdit={setEdit}/></div>
      <fieldset className="routine3811"><legend>Betriebsroutine</legend>
        <label><input type="checkbox" checked={offset!==null} onChange={e=>setOffset(e.target.checked?'0':null)}/> Für jedes neue Kalb automatisch anlegen</label>
        {offset!==null && <><label>Tage nach dem Anlegen<input type="number" min="0" max="365" step="1" required value={offset} onChange={e=>setOffset(e.target.value)}/></label>
        <small>0 = am selben Tag. Gilt nur für neue aktive Kälber dieses Betriebs. Bestehende Aufgaben bleiben unverändert.</small></>}
      </fieldset>
      <label>Beschreibung (optional)<textarea rows={2} value={edit.notes} maxLength={2000}
        onChange={event => setEdit({ ...edit, notes: event.target.value })}/></label>
      <div className="task-form-actions">
        <button type="button" className="outline" disabled={busy} onClick={() => void leave18(()=>setEditing(null),'.task-template-form')}>Abbrechen</button>
        <button type="submit" className="primary" disabled={busy || !tasks.online}>Vorlage speichern</button>
      </div>
    </form>}
    {feedback && <p className={`task-feedback${feedback.failed ? ' error' : ''}`} role={feedback.failed ? 'alert' : 'status'}>{feedback.text}</p>}
    {!tasks.online && <p className="task-help">Aufgabenvorlagen sind online verfügbar.</p>}
    {tasks.templateError && <p className="task-feedback error" role="alert">Vorlagen konnten nicht geladen werden. {explain19(tasks.templateError)}</p>}
    {tasks.online && !tasks.templatesLoading && !tasks.templateError && !sorted.length && <p className="task-help">Noch keine Aufgabenvorlagen.</p>}
    {sorted.map(template => <div className="task-template-row" key={template.id}>
      <div className="task-info"><strong>{template.name}</strong>
        <small>{template.recurring ? `${template.times_per_day} × täglich · ${template.duration_days ? `${template.duration_days} Tage` : 'Bis zur Beendigung'}` : 'Einmalig'}
          {template.auto_offset_3811!=null && (template.auto_offset_3811===0?' · Bei Neuanlage':' · Start nach '+template.auto_offset_3811+(template.auto_offset_3811===1?' Tag':' Tagen'))}
          {!template.active && ' · Deaktiviert'}</small>
        {template.description && <small>{template.description}</small>}</div>
      <div className="task-template-actions">
        <button className="outline" type="button" disabled={busy || !tasks.online} onClick={() => select(template)}>Bearbeiten</button>
        <button className="outline" type="button" disabled={busy || !tasks.online}
          onClick={() => void toggle(template)}>{template.active ? 'Deaktivieren' : 'Aktivieren'}</button>
      </div>
    </div>)}
  </section>;
}

const categories: { key: TaskCategory; label: string; empty: string }[] = [
  { key: 'overdue', label: 'Überfällig', empty: 'Keine überfälligen Aufgaben.' },
  { key: 'today', label: 'Heute', empty: 'Keine offenen Aufgaben für heute.' },
  { key: 'planned', label: 'Geplant', empty: 'Keine geplanten Aufgaben.' },
  { key: 'completed', label: 'Erledigt', empty: 'Heute sind noch keine Erledigungen erfasst.' },
];

function occurrenceLabel(row: FarmTask) {
  return row.occurrence && (row.times_per_day ?? 0) > 1
    ? `Durchführung ${row.occurrence}/${row.times_per_day}`
    : '';
}

function taskSummary(row: FarmTask) {
  const date = row.category === 'planned' || row.category === 'overdue' ? localDate(row.due_date)
    : row.category === 'completed' && row.completed_on && row.due_date !== row.completed_on
      ? `Fällig am ${localDate(row.due_date)}` : '';
  const treatment = row.treatment_day && row.treatment_days
    ? `${row.is_treatment ? 'Behandlungstag' : 'Tag'} ${row.treatment_day}/${row.treatment_days}` : '';
  return [date, occurrenceLabel(row), treatment].filter(Boolean).join(' · ');
}

function completedLabel(row: FarmTask) {
  const timestamp = row.completed_at ? completionFormat.format(new Date(row.completed_at))
    : row.completed_on ? localDate(row.completed_on) : '';
  return [timestamp, row.completed_by_name].filter(Boolean).join(' · ');
}

const displayDate3815=new Intl.DateTimeFormat('de-DE',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
function CompactDue25({row,today}:{row:FarmTask;today:string}){
 const day=row.due_date
 return <time className={'short25 '+row.category} dateTime={day} title={localDate(day)}>
  {day===today?'Heute':day===addTaskDays(today,1)?'Morgen':day.slice(8,10)+'.'+day.slice(5,7)+'.'}
 </time>
}

function DashboardRow25({row,today,control,children,prefix=''}:{row:FarmTask;today:string;control:ReactNode;children:ReactNode;prefix?:string}){
 const [open,toggle]=useState(false)
 const id=useId()
 const series=row.recurring===true||(row.is_treatment&&(Number(row.treatment_days)>1||Number(row.times_per_day)>1))
 const Icon=/impf/i.test(row.name)?Syringe:row.is_treatment||/tierarzt|kontrolle|behandlung/i.test(row.name)?HeartPulse:/futter|tränke|milch/i.test(row.name)?Milk:row.box_id?Warehouse:ClipboardList
 const done=row.category==='completed'
 return <section className={'entry25'+(done?' done25':'')}>
  <div className="line25">
   {done?<span className="checked25" aria-label="Erledigt"><Check size={17}/></span>:control}
   <button type="button" className="expand25" aria-expanded={open} aria-controls={id} onClick={()=>toggle(!open)}>
    <Icon size={19} className="symbol26" aria-hidden="true"/><span className="title24">{prefix}{row.priority==='urgent'?'Dringend · ':''}{row.name}</span>
    {series&&<RefreshCw size={15} aria-label="Serie" role="img"/>}
    <CompactDue25 row={row} today={today}/><ChevronDown size={18} aria-hidden="true"/>
   </button>
  </div>
  <div className="reveal25" id={id} aria-hidden={!open} {...(open?{}:{inert:""})}><div>
    <div className="body25">
     <strong>{row.name}</strong>
     {row.notes&&<p>{row.notes}</p>}
     <div className="meta25">Fällig am {localDate(row.due_date)}
      {series&&<> · Täglich{row.times_per_day?' · '+row.times_per_day+'× pro Tag':''}</>}
      {row.treatment_day&&row.treatment_days?' · Tag '+row.treatment_day+'/'+row.treatment_days:''}
      {occurrenceLabel(row)&&' · '+occurrenceLabel(row)}
     </div>
     {children}
    </div>
  </div></div>
 </section>
}

function decideFuture3819(items:FarmTask[]):Promise<string>{
  const row=items[0]
  const dialog=document.createElement('dialog')
  dialog.className='confirm18 future3819'
  dialog.setAttribute('aria-label','Künftiger Termin')
  const title=document.createElement('h2')
  title.textContent=localDate(row.due_date)+' · '+row.name
  const body=document.createElement('p')
  body.textContent=(items.length>1?pluralCalves(items.length):row.ear_tag)+' · Nur dieser Termin. Weitere Termine bleiben bestehen.'
  if(row.is_treatment)body.textContent+=' Nur tatsächlich verabreichte Gaben als erledigt bestätigen.'
  if(row.source==='vaccination')body.textContent+=' Die Impfung separat im Profil dokumentieren.'
  dialog.append(title,body)
  return new Promise(resolve=>{
    for(const [key,text] of [['done','Vorzeitig erledigt'],['skip','Entfällt'],['cancel','Abbrechen']]){
      const button=document.createElement('button')
      button.type='button'
      button.className=key==='done'?'primary':'outline'
      button.autofocus=key==='cancel'
      button.textContent=text
      button.onclick=()=>dialog.close(key)
      dialog.append(button)
    }
    dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue)}
    document.body.append(dialog)
    dialog.showModal()
  })
}

function TaskRows({ dashboard, day, rows, tasks, boxes, onOpenCalf, visibleCategories, expanded, recurringOnly }: {
  dashboard?:boolean;day?: boolean;
  visibleCategories?: TaskCategory[];
  expanded?: boolean;
  recurringOnly?: boolean;
  rows: FarmTask[];
  tasks: FarmTasks;
  boxes: TaskBox[];
  onOpenCalf?: (id: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [feedback, setFeedback] = useState<{ text: string; failed: boolean }>();


  async function complete(items: FarmTask[], boxLabel?:string) {
    if (locked.current) return;
    const first = items[0];
    const future=first.category==='planned'
    const summary=boxLabel?boxLabel+' · '+localDate(first.due_date)+'\n'+items.map(r=>r.name+' · '+r.ear_tag+' '+occurrenceLabel(r)).join('\n'):''
    const choice=future?await decideFuture3819(boxLabel?[{...first,name:summary,is_treatment:items.some(r=>r.is_treatment)}]:items):'done'
    if(choice!=='done'&&choice!=='skip')return
    const skip=choice==='skip'
    if(boxLabel){
      if(!skip&&!await ask18(summary+'\nAlle aufgeführten Aufgaben tatsächlich durchgeführt und alle angegebenen Gaben verabreicht? Impfungen separat im Profil dokumentieren.'))return
    } else if (!skip && items.length > 1 && (!future||first.is_treatment)) {
      const scope = [first.name, first.category==='today'?localDate(first.due_date):'',taskSummary(first)].filter(Boolean).join(' · ')+'\n'+items.map(r=>r.ear_tag).join(', ')+'\n';
      const question = first.is_treatment
        ? `${scope} bei ${pluralCalves(items.length)} tatsächlich verabreicht? Datum, Uhrzeit und dein Benutzerkonto werden dokumentiert.`
        : `${scope} für ${pluralCalves(items.length)} als erledigt bestätigen?`;
      if (!await ask18(question)) return;
    } else if (!skip && first.is_treatment && !await ask18([first.ear_tag,first.name,localDate(first.due_date),occurrenceLabel(first)].filter(Boolean).join(' · ')+'\nArzneimittel tatsächlich verabreicht? Datum, Uhrzeit und dein Benutzerkonto werden dokumentiert.')) {
      return;
    }
    const decisions:Review29[]=[]
    if(!skip)for(const r of items.filter(isCheck29)){
      const answer=await review29(r,tasks.today)
      if(!answer)return
      decisions.push(answer)
    }
    const rest=skip?items:items.filter(r=>!isCheck29(r))
    locked.current = true;
    setBusy(true);
    setFeedback(undefined);
    try {
      let count=0
      if(boxLabel||decisions.length){
        const regular=rest.filter(r=>r.source!=='farm'&&r.source!=='vaccination')
        if(regular.length)count+=await tasks.complete(regular,skip)
        for(const r of rest)if(r.source==='farm'||r.source==='vaccination')count+=await tasks.complete([r],skip)
        if(decisions.length)count+=await tasks.review(decisions)
      }else count=await tasks.complete(items,skip);
      setFeedback({ failed: false, text: skip ? (count ? 'Termin entfällt. Keine Durchführung erfasst.' : 'Liste aktualisiert.') : first.source === 'vaccination' ? 'Aufgabe abgehakt. Impfung separat im Profil dokumentieren.' : count ? `${count === 1 ? 'Durchführung' : `${count} Durchführungen`} erledigt.` : 'Die Aufgabenliste wurde aktualisiert.' });
    } catch (error) {
      setFeedback({ failed: true, text: (boxLabel?'Bitte Liste prüfen. Einzelne Aufgaben können bereits gespeichert sein. ':'')+`Erledigung konnte nicht gespeichert werden. ${errorMessage(error)}` });
      void tasks.refresh();
    } finally {
      setBusy(false);
      locked.current = false;
    }
  }

  async function end(row: FarmTask) {
    if (locked.current || !await ask18(`Aufgabe „${row.name}“ ${row.source === "farm" ? "für den Betrieb" : `für Kalb ${row.ear_tag}`} beenden? Bereits erfasste Durchführungen bleiben in der Historie.`)) return;
    locked.current = true;
    setBusy(true);
    setFeedback(undefined);
    try {
      await tasks.end(row);
      setFeedback({ failed: false, text: 'Aufgabe beendet.' });
    } catch (error) {
      setFeedback({ failed: true, text: `Aufgabe konnte nicht beendet werden. ${errorMessage(error)}` });
      void tasks.refresh();
    } finally {
      setBusy(false);
      locked.current = false;
    }
  }

  const ordered=(entries:FarmTask[])=>dailyGroups(entries).sort((a,b)=>
    a.first.due_date.localeCompare(b.first.due_date)||
    (a.first.occurrence??1)-(b.first.occurrence??1)||
    Number(b.first.priority==='urgent')-Number(a.first.priority==='urgent'))
  const batch=(pending:FarmTask[])=>pending.length>1&&(pending.every(r=>r.source==='assignment'&&r.group_id&&!r.is_treatment)||
    (pending.every(r=>r.source==='legacy'&&r.is_treatment&&r.treatment_batch&&r.event_id)&&new Set(pending.map(r=>r.calf_id)).size===pending.length))&&
    <button className="outline all3814" type="button" disabled={busy||!tasks.online||!tasks.available}
      aria-label={pending[0].name+' · Alle erledigen ('+pending.length+')'} onClick={()=>void complete(pending)}><Check size={17} aria-hidden="true"/> {pending[0].category==='planned'?'Alle bearbeiten':'Alle erledigen'} ({pending.length})</button>
  const [later32,extend32]=useState(false)
  if(day) {

    const groups=ordered(rows.filter(r=>r.category!=='completed'&&(dashboard?r.category!=='planned':later32||r.due_date<=addTaskDays(tasks.today,13)))).flatMap(g=>{
      const byBox=new Map<string,FarmTask[]>()
      for(const row of g.members){const key=row.box_id||'';byBox.set(key,[...(byBox.get(key)||[]),row])}
      return [...byBox].map(([box,members])=>({id:g.id+box,first:members[0],members,box}))
    })
    const sections=new Map<string,typeof groups>()
    for(const g of groups){
      const key=g.first.due_date+':'+(g.first.case33?'case:'+g.first.case33+':'+g.first.calf_id:(g.box||g.id))
      sections.set(key,[...sections.get(key)||[],g])
    }
    const dates=[...new Set(groups.map(g=>g.first.due_date))]
    const anchor=Math.max(0,dates.findIndex(d=>d>=tasks.today))
    const colors=new Map(dates.map((date,i)=>[date,(i-anchor)%2===0?'mint3816':'white3816']))
    return <div className="day388 agenda3815">
      {feedback && <p role={feedback.failed?'alert':'status'}>{feedback.text}</p>}
      {!dashboard&&rows.some(r=>r.category==='planned'&&r.due_date>addTaskDays(tasks.today,13))&&<button type="button" className="outline more32" aria-expanded={later32} onClick={()=>extend32(!later32)}>{later32?'Nur nächste 14 Tage':'Spätere Termine einblenden'}</button>}
      {!groups.length&&!tasks.loading&&<p>{dashboard?'Keine offenen Aufgaben.':'Keine offenen Aufgaben im angezeigten Zeitraum.'}</p>}
      {[...sections].map(([key,entries])=>{
        const head=entries[0],boxName=boxes.find(b=>b.id===head.box)?.name
        const wrap=head.members.length>1|| (!!boxName&&entries.length>1)
        {
          const cards=entries.map(({first,members,id})=>{
            const multi=members.length>1
            const tick=(r:FarmTask)=><button type="button" className="tick388" disabled={busy||!tasks.online||!tasks.available}
              aria-label={r.name+' · '+r.ear_tag+' erledigen '+occurrenceLabel(r)} onClick={()=>void complete([r])}><span/></button>
            const link=(r:FarmTask)=>r.source!=='farm'&&<button type="button" className="task-calf-link" onClick={()=>onOpenCalf?.(r.calf_id)}>{r.ear_tag}</button>
            return <div key={id} className={multi?'group3810 plan3818':''}><DashboardRow25 row={first} today={tasks.today}
              prefix={multi&&entries.length===1?(boxName||'Ohne Box')+' · ':''}
              control={multi?batch(members):tick(first)}>
              {multi?<><small>{pluralCalves(members.length)}</small>{members.map(r=><div className="member25" key={taskKey(r)}>{tick(r)}{link(r)}{r.notes!==first.notes&&r.notes&&<p>{r.notes}</p>}</div>)}</>:null}
              {!dashboard&&members.map(r=>r.can_end&&<button key={taskKey(r)} type="button" className="outline" disabled={busy||!tasks.online} onClick={()=>void end(r)}>Aufgabe beenden · {r.ear_tag}</button>)}
            </DashboardRow25>
             <div className="tags26">{occurrenceLabel(first)&&<span className="run30">{first.is_treatment?'Gabe':'Durchführung'} {first.occurrence}/{first.times_per_day}</span>}{members.map(r=>r.source==='farm'?<small key={taskKey(r)}>{boxName||'Betrieb'}</small>:<button key={taskKey(r)} className="task-calf-link" onClick={()=>onOpenCalf?.(r.calf_id)}>{r.ear_tag||'Ohrmarke fehlt'}</button>)}</div></div>
          })
          const date=head.first.due_date
          const all=entries.flatMap(e=>e.members)
          const header=!dashboard&&groups.find(g=>g.first.due_date===date)===head
          return <div key={key} className={colors.get(date)}>
           {header&&<h3 className="day26">{date===tasks.today?'Heute · ':date===addTaskDays(tasks.today,1)?'Morgen · ':''}{displayDate3815.format(new Date(date+'T12:00:00Z'))}<small>{groups.filter(g=>g.first.due_date===date).length}</small></h3>}
           {head.first.case33&&entries.length>1?<details className="box25 dayBox24 combo33"><summary><strong>{head.first.diagnosis33} · {entries.length} Gaben<small style={{display:"block"}}>{head.first.ear_tag}</small></strong><CompactDue25 row={head.first} today={tasks.today}/><ChevronDown size={18}/></summary><button type="button" className="task-calf-link" onClick={()=>onOpenCalf?.(head.first.calf_id)}>{head.first.ear_tag}</button>{cards}</details>:!wrap||entries.length===1?cards:<div className="wrap26">
           <button className="tick388 boxTick26" aria-label={boxName+' · Alle Aufgaben am '+localDate(date)+' erledigen'} disabled={busy||!tasks.online||!tasks.available} onClick={()=>void complete(all,boxName)}><span/></button>
           <details className="box25 dayBox24">
           <summary><Warehouse size={18}/><strong>{boxName} · {entries.length} Aufgaben</strong><CompactDue25 row={head.first} today={tasks.today}/><ChevronDown size={18} aria-hidden="true"/></summary>
           {cards}
           </details></div>}
          </div>
        }
      })}
      {(['overdue','today','planned'] as const).map(key=>{
        if(dashboard&&key==='planned')return null
        const more=(tasks.farmCounts?.[key]??0)-rows.filter(r=>r.category===key&&r.source==='farm').length
        return more>0&&<button key={key} className="outline" disabled={busy||tasks.loading||!tasks.online} onClick={async()=>{setBusy(true);try{await tasks.loadMore(key)}catch(e){setFeedback({failed:true,text:errorMessage(e)})}finally{setBusy(false)}}}>Weitere laden ({more})</button>
      })}
    </div>
  }
  return <>
    {feedback && <p className={`task-feedback${feedback.failed ? ' error' : ''}`} role={feedback.failed ? 'alert' : 'status'}>{feedback.text}</p>}
    {categories.filter(c=>!visibleCategories||visibleCategories.includes(c.key)).map(category => {
      const grouped=ordered(rows.filter(row=>row.category===category.key&&(!recurringOnly||row.recurring===true)))
      const count=grouped.reduce((n,g)=>n+g.members.length,0)
      const loadedFarm=rows.filter(r=>r.source==='farm'&&r.category===category.key).length;
      const remaining=onOpenCalf?Math.max(0,(tasks.farmCounts?.[category.key]??loadedFarm)-loadedFarm):0;
      const due = category.key !== 'completed';
      return <section key={category.key} className={`task-category ${category.key}`}>
        <div className="task-category-heading">
          <span>{category.label}</span><span className="count">{recurringOnly ? count : count+remaining}</span>
        </div>
        {!count && !remaining && <p className="task-empty">{recurringOnly ? "Keine wiederkehrenden Aufgaben in dieser Kategorie." : category.empty}</p>}
        {grouped.map(({id,members,first})=><div key={id}>
          {due&&members.length>1&&(first.source==='assignment'||first.treatment_batch)&&<div className="batch3814"><strong>{first.name} · {localDate(first.due_date)} {occurrenceLabel(first)}</strong>{batch(members)}</div>}
          {tasksByBox(members,boxes).map(box => <section className="task-box" key={box.id}>
          <div className="task-box-heading">
            <strong>{box.name}</strong><small>{box.rows.length} {box.rows.length === 1 ? 'Aufgabe' : 'Aufgaben'}</small>
            
          </div>
          {taskWorkGroups(box.rows).map(group => <div className="task-work-group" key={group.key}>
            {box.id && due && (group.rows.length<members.length||first.is_treatment) && group.rows.length > 1 && new Set(group.rows.map(row => row.calf_id)).size > 1 &&
              <div className="task-box-batch"><strong>{taskDisplayName(group.rows[0])}</strong>
                <small>{taskSummary(group.rows[0])}</small>
                <button className="outline task-action" type="button" disabled={busy || !tasks.online}
                  aria-label={`${box.name}: ${group.rows[0].name} ${occurrenceLabel(group.rows[0])} für ${pluralCalves(group.rows.length)} abhaken`}
                  onClick={() => void complete(group.rows)}><Check size={17} aria-hidden="true"/> Box abhaken</button>
              </div>}
            {group.rows.map(row => <div className="task-work-row" key={taskKey(row)}>
              <div className="task-info">
                <strong>{taskDisplayName(row)}{row.priority === 'urgent' && <span className="task-urgent">Dringend</span>}</strong>
                {onOpenCalf && row.source !== "farm"
                  ? <button type="button" className="task-calf-link" onClick={() => onOpenCalf(row.calf_id)}>{row.ear_tag}</button>
                  : <span>{row.ear_tag}</span>}
                {taskSummary(row) && <small>{taskSummary(row)}</small>}
                {row.is_treatment && (taskDisplayName(row) !== row.name || row.notes) ? <details className="task-treatment-details"><summary>Details</summary><small>{row.name}</small>{row.notes && <small>{row.notes}</small>}</details> : row.notes && <small>{row.notes}</small>}
                {row.category === 'completed' && completedLabel(row) && <small>{completedLabel(row)}</small>}
              </div>
              {row.category !== 'completed' && <div className="task-work-actions">
                {due && (
                  <button className="primary task-action" type="button" disabled={busy || !tasks.online}
                    aria-label={`${row.name} für ${row.ear_tag} ${row.category==="planned"?"Termin bearbeiten":"erledigen"}${occurrenceLabel(row) ? `, ${occurrenceLabel(row)}` : ''}`}
                    onClick={() => void complete([row])}><Check size={17} aria-hidden="true"/> {row.category==="planned"?"Termin bearbeiten":"Erledigen"}</button>)}
                {row.can_end && <button className="outline task-action" type="button" disabled={busy || !tasks.online}
                  aria-label={`Aufgabe beenden: ${row.name} für ${row.ear_tag}`}
                  onClick={() => void end(row)}>Aufgabe beenden</button>}
              </div>}
            </div>)}
          </div>)}
        </section>)}</div>)}
        {remaining>0&&<button className="outline" disabled={busy||!tasks.online||tasks.loading} onClick={async()=>{if(locked.current)return;locked.current=true;setBusy(true);try{await tasks.loadMore(category.key);}catch(e){setFeedback({text:errorMessage(e),failed:true});}finally{locked.current=false;setBusy(false);}}}>Weitere Betriebsaufgaben laden ({remaining})</button>}
      </section>;
    })}
  </>;
}

function FarmWorkHistory({tasks}:{tasks:FarmTasks}) {
 const [rows,setRows]=useState<Awaited<ReturnType<FarmTasks['history']>>>([]);
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [more,setMore]=useState(false);
 async function load(append=false){setBusy(true);setNotice('');try{const page=await tasks.history(append?rows[rows.length-1]:undefined);setRows(old=>append?[...old,...page]:page);setMore(page.length===200);}catch(e){setNotice(errorMessage(e));}finally{setBusy(false);}}
 return <details className="task-category"><summary>Betriebshistorie</summary><button className="outline" disabled={!tasks.online||busy} onClick={()=>void load()}>Letzte 200 Durchführungen laden</button>{notice&&<p role="alert">{notice}</p>}{rows.map(r=><p key={`${r.order_id}:${r.due_date}:${r.occurrence}`}><strong>{r.name}</strong> · {localDate(r.due_date)} · Durchführung {r.occurrence} · {completionFormat.format(new Date(r.completed_at))} · {r.completed_by_name||'Ehemaliger oder unbekannter Nutzer'}</p>)}{more&&<button className="outline" disabled={!tasks.online||busy} onClick={()=>void load(true)}>Weitere Einträge laden</button>}</details>;
}

export function TaskOverview({ tasks, boxes, onOpenCalf, fallbackRows, dashboard, day, manage }: {
  dashboard?:boolean;day?: boolean; manage?:()=>void;
  tasks: FarmTasks;
  boxes: TaskBox[];
  onOpenCalf: (id: string) => void;
  fallbackRows?: FarmTask[];
}) {
  const [view,setView]=useState<"today"|"open"|"overdue"|"completed"|"planned"|"recurring">("open");
  const rows = tasks.available ? tasks.rows : fallbackRows ?? [];
  const countCategory = (category: TaskCategory) => rows.filter(r=>r.category===category&&(r.source!=='farm'||tasks.farmCounts?.[category]===undefined)).length+(tasks.farmCounts?.[category]??0);
  const counts = {today:countCategory("today"),open:countCategory("today")+countCategory("overdue")+countCategory("planned"),overdue:countCategory("overdue"),completed:countCategory("completed"),planned:countCategory("planned"),recurring:rows.filter(r=>r.recurring===true&&r.category!=="completed").length};
  return <section className={day&&!dashboard?"today24 panel task-panel":"panel task-panel"} aria-label="Aufgabenübersicht">
    {day?null:<><div className="work-tabs task-count-tabs342" onKeyDown={groupKeys24} role="group" aria-label="Aufgabenansicht">{([ ["open","Offen"],["overdue","Überfällig"],["completed","Erledigt"],["planned","Geplant"],["recurring","Wiederkehrend"] ] as const).map(([v,l])=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}><span>{l}</span><strong>{tasks.available||fallbackRows?.length?counts[v]:"–"}{v==="recurring"&&tasks.farmCounts?"*":""}</strong></button>)}</div>{view==="recurring"&&tasks.farmCounts&&<small>* Anzahl der geladenen wiederkehrenden Aufgaben.</small>}{view==="completed"&&<FarmWorkHistory key={tasks.scope} tasks={tasks}/>}</>}
    {!tasks.online && <p className="task-help" role="status">
      {tasks.available ? `Offline · Aufgabenstand vom ${localDate(tasks.today)}. Zum Ändern bitte verbinden.`
        : 'Offline · Kein gespeicherter Aufgabenstand verfügbar.'}
    </p>}
    {tasks.error && <p className="task-feedback error" role="alert">Aufgaben konnten nicht geladen werden. {explain19(tasks.error)}</p>}
    {tasks.loading && !tasks.available && !fallbackRows?.length
      ? <p className="task-help spin18" role="status">Aufgaben werden geladen …</p>
      : !tasks.available && !fallbackRows?.length ? <p role="status">Aufgaben derzeit nicht verfügbar.</p> : <TaskRows dashboard={dashboard} day={day} expanded recurringOnly={view==="recurring"} visibleCategories={view==="open"||view==="recurring"?["today","overdue","planned"]:[view]} rows={tasks.available ? tasks.rows : fallbackRows ?? []} tasks={tasks} boxes={boxes} onOpenCalf={onOpenCalf}/>}
  </section>;
}

export function CalfTaskAssignments({ tasks, calf, boxes }: { tasks: FarmTasks; calf: TaskCalf; boxes: TaskBox[] }) {
  return <section className="task-panel calf-task-assignments" aria-label="Aufgaben dieses Kalbs">
    {tasks.error && <p className="task-feedback error" role="alert">Aufgaben konnten nicht geladen werden. {explain19(tasks.error)}</p>}
    {tasks.available
      ? <TaskRows tasks={tasks} boxes={boxes} rows={tasks.rows.filter(row => row.calf_id === calf.id)}/>
      : !tasks.error && <p className={tasks.loading?'task-help spin18':'task-help'} role="status">{tasks.loading ? 'Aufgaben werden geladen …' : 'Aufgaben sind derzeit nicht verfügbar.'}</p>}
  </section>;
}
