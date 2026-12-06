import {describe,expect,it} from 'vitest';
import {previewLessons} from './previewLessons';

describe('third-term introductory lessons',()=>{
  it('offers one example and two graded questions per chapter',()=>{
    expect(previewLessons.map(lesson=>lesson.id)).toEqual(['solid','data']);
    for(const lesson of previewLessons){
      expect(lesson.introduction).toBeTruthy();
      expect(lesson.example).toBeTruthy();
      expect(lesson.questions).toHaveLength(2);
      for(const question of lesson.questions){
        expect(question.choices[question.correct]).toBeTruthy();
        expect(question.explanation).toBeTruthy();
      }
    }
  });
  it('keys the original practice questions to the calculated results',()=>{
    expect(previewLessons[0].questions.map(q=>q.choices[q.correct])).toEqual(['6つ','8つ']);
    expect(previewLessons[1].questions.map(q=>q.choices[q.correct])).toEqual(['3',String(3/12)]);
  });
});
