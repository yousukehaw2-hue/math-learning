import {useState} from 'react';
import {previewLessons} from './previewLessons';

type Lesson = (typeof previewLessons)[number];

export function TermPreview({onReview}:{onReview:()=>void}){
  const [lesson, setLesson] = useState<Lesson|null>(null);
  if(lesson) return <PreviewLesson key={lesson.id} lesson={lesson} onBack={()=>setLesson(null)} onReview={onReview}/>;
  return <section className="panel term-panel">
    <h2>3学期の予習</h2>
    <p>学校で次に習う単元を1つ選ぼう。迷ったら、教科書の順に「空間図形」から始められます。</p>
    <div className="term-options">
      {previewLessons.map(item=><button key={item.id} type="button" className="secondary term-card" onClick={()=>setLesson(item)}>
        <strong>{item.title}</strong><span>{item.topic} · 例題1つと基本2問</span>
      </button>)}
    </div>
    <p className="muted">予習の回答は学習記録に加わりません。</p>
  </section>;
}

function PreviewLesson({lesson,onBack,onReview}:{lesson:Lesson;onBack:()=>void;onReview:()=>void}){
  const [step,setStep] = useState<number|null>(null);
  const [selected,setSelected] = useState<number|null>(null);
  const [checked,setChecked] = useState(false);
  const [score,setScore] = useState(0);
  const item=step===null?undefined:lesson.questions[step];

  function advance(){
    setStep(previous=>previous===null?0:previous+1);
    setSelected(null);
    setChecked(false);
  }

  return <section className="panel term-panel">
    <button type="button" className="secondary" onClick={onBack}>予習の単元を選び直す</button>
    <h2>{lesson.title}の予習</h2>
    {step===null?<><h3>{lesson.topic}</h3><p>{lesson.introduction}</p>
      <aside><strong>例題と解き方</strong><p>{lesson.example}</p></aside>
      <button type="button" className="wide" onClick={advance}>基本問題を2問解く</button>
    </>:item?<div key={step}>
      <p className="muted">基本問題 {step+1}/{lesson.questions.length}</p>
      <h3>{item.prompt}</h3>
      <div className="choices preview-choices">
        {item.choices.map((choice,index)=><button key={choice} type="button" disabled={checked} aria-pressed={selected===index}
          className={selected===index?'selected':'secondary'} onClick={()=>setSelected(index)}>{selected===index?'✓ ':''}{choice}</button>)}
      </div>
      {checked?<><aside aria-live="polite"><strong>{selected===item.correct?'正解！':'解き方を確認しよう'}</strong><p>{item.explanation}</p></aside>
        <button type="button" className="wide" onClick={advance}>{step+1===lesson.questions.length?'予習の結果を見る':'次の問題'}</button>
      </>:<button type="button" className="wide" disabled={selected===null} onClick={()=>{
        if(selected===null||checked)return;
        setChecked(true);
        if(selected===item.correct)setScore(previous=>previous+1);
      }}>答え合わせ</button>}
    </div>:<><h3>予習完了</h3><p>{lesson.questions.length}問中{score}問正解</p>
      <button type="button" className="wide" onClick={onReview}>2学期の復習へ</button>
    </>}
  </section>;
}
