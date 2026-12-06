import {describe,it,expect} from 'vitest';import {renderToStaticMarkup} from 'react-dom/server';import {questions,isCorrect} from './questions';import {appendOrdered,undoOrdered} from './structuredInput';import {QuestionInput} from './QuestionInput';
describe('structured question formats',()=>{it('keeps order and supports undo',()=>{let value='';value=appendOrdered(value,'A');value=appendOrdered(value,'B');expect(value).toBe('A||B');expect(appendOrdered(value,'A')).toBe(value);expect(undoOrdered(value)).toBe('A');});it('grades ordering by sequence, matching by set, and fill by value',()=>{const ordering=questions.find(q=>q.type==='ordering')!,matching=questions.find(q=>q.type==='matching')!,fill=questions.find(q=>q.type==='fill-choice')!;expect(isCorrect(ordering,ordering.answer)).toBe(true);expect(isCorrect(ordering,ordering.answer.split('||').reverse().join('||'))).toBe(false);expect(isCorrect(matching,matching.answer.split('||').reverse().join('||'))).toBe(true);expect(isCorrect(fill,fill.answer)).toBe(true);});it('renders ordering controls with progress and recovery actions',()=>{const q=questions.find(q=>q.type==='ordering')!,value=q.answer.split('||')[0],html=renderToStaticMarkup(<QuestionInput question={q} value={value} onChange={()=>{}} disabled={false}/>);expect(html).toContain('正しい順番に選ぼう');expect(html).toContain('1つ戻す');expect(html).toContain('最初から');});});
import {canSubmitAnswer} from './structuredInput';
import {auditQuestions} from './contentAudit';
import {formatMetrics} from './learningMetrics';
import {variedSelection} from './variety';

describe('structured formats in practice and history',()=>{
 const formats=['ordering','matching','fill-choice'];
 const added=questions.filter(q=>formats.includes(q.type));
 it('covers each format in every unit and selects all three when available',()=>{
  expect(added).toHaveLength(9);
  for(const unit of ['方程式','比例・反比例','平面図形']){
   const pool=added.filter(q=>q.unit===unit);
   expect(variedSelection(pool,[],3).map(q=>q.type).sort()).toEqual([...formats].sort());
  }
 });
 it('blocks incomplete, duplicate and unknown ordering steps before submission',()=>{
  for(const q of added.filter(q=>q.type==='ordering')){
   const [first,...rest]=q.answer.split('||');
   expect(canSubmitAnswer(q,rest.join('||'))).toBe(false);
   expect(canSubmitAnswer(q,[first,first,...rest.slice(1)].join('||'))).toBe(false);
   expect(canSubmitAnswer(q,['unknown',...rest].join('||'))).toBe(false);
   expect(canSubmitAnswer(q,[...rest,first].join('||'))).toBe(true);
   expect(isCorrect(q,[...rest,first].join('||'))).toBe(false);
  }
 });
 it('rejects invalid answer keys for the three formats',()=>{
  const malformed=added.map(q=>({...q,answer:q.type==='ordering'?q.answer.split('||').slice(1).join('||'):'unknown'}));
  for(const q of malformed)expect(auditQuestions([q]).some(issue=>issue.severity==='error'&&issue.message.includes('正答'))).toBe(true);
 });
 it('groups legacy and new answer records under their own labels',()=>{
  const history=['eq1',...added.map(q=>q.id)].map(id=>({id,at:'2026-11-01T00:00:00Z',correct:true}));
  expect(formatMetrics(history).map(metric=>metric.label).sort()).toEqual(['計算入力','並べ替え','対応付け','穴埋め'].sort());
 });
});
