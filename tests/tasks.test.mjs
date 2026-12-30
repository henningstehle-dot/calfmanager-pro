import assert from 'node:assert/strict';
import test from 'node:test';
import {
  dailyGroups, addTaskDays, cachedLegacyTasks, countDueTasks, dateInFarmTime,
  taskCalfGroups, taskDisplayName, taskDurationDays, taskKey, tasksByBox, taskWorkGroups,
} from '../src/task-model.ts';

const calves = [
  { id: 'a', ear_tag: 'DE-20', box_id: 'west', status: 'active' },
  { id: 'b', ear_tag: 'DE-3', box_id: 'west', status: 'active' },
  { id: 'c', ear_tag: 'DE-1', box_id: null, status: 'active' },
  { id: 'd', ear_tag: 'DE-2', box_id: 'west', status: 'left' },
  { id: 'e', ear_tag: 'DE-5', box_id: 'west', status: 'archived' },
];
const boxes = [{ id: 'west', name: 'Box West' }, { id: 'east', name: 'Box Ost' }];
const today = '2026-03-29';

const row = (properties = {}) => ({
  source: 'assignment', assignment_id: 'assignment-a', group_id: 'group-a',
  calf_id: 'a', ear_tag: 'DE-20', box_id: 'west', name: 'Temperatur messen',
  due_date: today, occurrence: 1, times_per_day: 2, category: 'today', ...properties,
});

test('task date and inclusive duration follow Berlin calendar across daylight saving', () => {
  assert.equal(dateInFarmTime(new Date('2026-03-29T22:30:00Z')), '2026-03-30');
  assert.equal(addTaskDays('2026-03-27', 6), '2026-04-02');
  assert.equal(taskDurationDays('2026-03-27', '2026-04-02'), 7);
  assert.equal(taskDurationDays(today, today), 1);
  assert.equal(addTaskDays('2026-02-30', 1), '');
  assert.equal(addTaskDays(today, 0.5), '');
});

test('group calf picker lists every box and groups active calves with no box separately', () => {
  const groups = taskCalfGroups(calves, boxes);
  assert.deepEqual(groups.map(group => [group.name, group.calves.map(calf => calf.id)]), [
    ['Box West', ['b', 'a']],
    ['Box Ost', []],
    ['Ohne Box', ['c']],
  ]);
});

test('box batch completion only selects the same group, date and occurrence in the box', () => {
  const first = row();
  const secondCalf = row({ calf_id: 'b', ear_tag: 'DE-3', assignment_id: 'assignment-b' });
  const movedCalf = row({ calf_id: 'c', ear_tag: 'DE-1', assignment_id: 'assignment-c', box_id: 'east' });
  const nextRun = row({ occurrence: 2 });
  const previousRun = row({ due_date: '2026-03-28', category: 'overdue' });
  const independent = row({ group_id: 'other', assignment_id: 'other' });
  const groups = tasksByBox([first, secondCalf, movedCalf, nextRun, previousRun, independent], boxes);
  assert.deepEqual(groups.map(box => [box.id, box.rows.length]), [['east', 1], ['west', 5]]);
  const batches = taskWorkGroups(groups.find(box => box.id === 'west').rows);
  assert.equal(batches.length, 4);
  assert.deepEqual(batches.find(batch => batch.rows.length === 2).rows.map(taskKey), [taskKey(secondCalf), taskKey(first)]);
  assert.notEqual(taskKey(first), taskKey(nextRun));
  assert.notEqual(taskKey(first), taskKey(previousRun));
});

test('dashboard count reflects both due sections and retains the second occurrence', () => {
  const first = row();
  const second = row({ occurrence: 2 });
  const overdue = row({ category: 'overdue', due_date: '2026-03-28' });
  const planned = row({ category: 'planned', due_date: '2026-03-30' });
  assert.equal(countDueTasks([first, second, overdue, planned]), 3);
  assert.equal(countDueTasks([{ ...first, category: 'completed' }, second, overdue, planned]), 2);
});

test('offline compatibility preserves due legacy tasks for active calves', () => {
  const legacy = { id: 'legacy', calf_id: 'a', kind: 'task', details: '[AUTO-GESUNDHEIT] Kontrolle', event_date: today };
  const result = cachedLegacyTasks([
    legacy,
    { ...legacy, id: 'overdue', due_date: '2026-03-28' },
    { ...legacy, id: 'planned', due_date: '2026-03-30' },
    { ...legacy, calf_id: 'd' },
    { ...legacy, task_status: 'done' },
    { ...legacy, kind: 'feeding' },
  ], calves, today);
  assert.deepEqual(result.map(task => [task.source, task.name, task.category]), [
    ['legacy', 'Kontrolle', 'today'], ['legacy', 'Kontrolle', 'overdue'], ['legacy', 'Kontrolle', 'planned'],
  ]);
  assert.equal(countDueTasks(result), 2);
});

test('farm-wide tasks appear in their own group without a calf', () => {
 const farm = row({source:'farm',assignment_id:'farm-order',group_id:null,calf_id:'',ear_tag:'Betrieb',box_id:null});
 assert.equal(tasksByBox([farm],[])[0].name,'Betrieb');
 assert.equal(countDueTasks([farm]),1);
 assert.notEqual(taskKey(farm),taskKey({...farm,occurrence:2}));
});

test('treatment display keeps duration but does not modify original task', () => {
 const row = {name:'Holacour · 7 Tage · Tag 2/7 · Gabe 1/2',is_treatment:true};
 assert.equal(taskDisplayName(row),'Holacour · 7 Tage');
 assert.equal(row.name,'Holacour · 7 Tage · Tag 2/7 · Gabe 1/2');
 assert.equal(taskDisplayName({...row,is_treatment:false}),row.name);
 assert.equal(taskDisplayName({name:'Holacour',is_treatment:true}),'Holacour');
});

test('day groups preserve progress across pens and separate rounds and different groups',()=>{
 const groups=dailyGroups([row({category:'completed'}),row({assignment_id:'b',calf_id:'b',box_id:'east'}),row({occurrence:2}),row({group_id:'other'})])
 assert.equal(groups.length,3)
 assert.equal(groups[0].members.length,2)
 assert.equal(groups[0].finished,1)
 assert.equal(groups[0].first.calf_id,'b')
 assert.equal(dailyGroups([row({group_id:null}),row({group_id:null,assignment_id:'b'})]).length,2)
})

test('treatments require a shared snapshot, date and administration',()=>{
 const t=(id,change={})=>row({source:'legacy',calf_id:id,event_id:id,assignment_id:null,group_id:id,is_treatment:true,treatment_batch:'shared',occurrence:1,...change})
 const groups=dailyGroups([t('a'),t('b'),t('c',{occurrence:2}),t('d',{due_date:'2032-01-03'}),t('e',{treatment_batch:'other'}),t('f',{treatment_batch:null}),t('g',{treatment_batch:null})])
 assert.deepEqual(groups.map(g=>g.members.length),[2,1,1,1,1,1])
})
