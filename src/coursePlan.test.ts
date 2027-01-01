import {it,expect} from 'vitest';
import {days,quiz,constructions,dateForDay} from './coursePlan';

it('schedules 15 days across the year boundary with next-day retries',()=>{
  const dates=days.map((_,i)=>dateForDay('2027-01-15',i));
  expect(dates).toHaveLength(15);
  expect(dates[0]).toBe('2026-12-25');
  expect(dates[14]).toBe('2027-01-14');
  expect(dates).toEqual([...new Set(dates)].sort());
  for(const i of [10,12]){
    expect(days[i].slice(1)).toEqual(days[i+1].slice(1));
    expect(Date.parse(dates[i+1])-Date.parse(dates[i])).toBe(86400000);
  }
});
it('uses valid paper tasks and distinct quiz options',()=>{
  for(const [,task,...ids] of days){
    expect(constructions[task].reason).toBeTruthy();
    for(const id of ids)expect(new Set(quiz[id].slice(1,4)).size).toBe(3);
  }
});
