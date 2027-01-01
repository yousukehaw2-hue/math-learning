import {useState} from 'react';
import {constructions,days,dateForDay,quiz} from './coursePlan';

const key='math-geometry-course-v1';
type Result={wrong:number[];paper:boolean};
type Progress={exam:string;results:Record<number,Result>};
function load():Progress{
  try{
    const data=JSON.parse(localStorage.getItem(key)||'null');
    if(data?.results&&typeof data.exam==='string')return data;
  }catch{}
  return {exam:'',results:{}};
}

export function GeometryCourse(){
  const [progress,setProgress]=useState(load);
  const [day,setDay]=useState<number|null>(null);
  const [failed,setFailed]=useState(false);
  function save(next:Progress){
    setProgress(next);
    try{localStorage.setItem(key,JSON.stringify(next));setFailed(false)}
    catch{setFailed(true)}
  }
  const next=days.findIndex((_,i)=>!progress.results[i]);
  return <section className="panel term-panel course">
    <h2>平面図形の単元テスト対策</h2>
    {failed&&<p role="alert">端末に保存できません。画面を閉じると進み具合が消えます。</p>}
    {day===null?<>
      <p>3週間・全15日。1日15〜20分を目安に、紙・定規・コンパスを用意しよう。</p>
      <label className="scope-field">テスト日（任意）
        <input type="date" value={progress.exam} min="1900-01-01" max="9999-12-31" onChange={e=>save({...progress,exam:e.target.value})}/>
      </label>
      <p>完了 {Object.keys(progress.results).length}/15日 · この端末に保存</p>
      {next>=0&&<button className="wide" onClick={()=>setDay(next)}>第{next+1}日を始める</button>}
      {[0,1,2].map(week=><div key={week}><h3>{week===2?'直前の1週間':(3-week)+'週間前'}</h3>
        {days.slice(week*5,week*5+5).map(([title],offset)=>{
          const i=week*5+offset,result=progress.results[i];
          return <button key={i} className="secondary wide" onClick={()=>setDay(i)}>
            {progress.exam&&dateForDay(progress.exam,i).slice(5).replace('-','/')+' · '}{title}
            {result&&(' ✓ '+(days[i].length>2?result.wrong.length+'問誤答・':'')+(result.paper?'作図OK':'作図要復習'))}
          </button>
        })}
      </div>)}
    </>:<Practice day={day} previous={progress.results[day-1]} back={()=>setDay(null)} finish={result=>{
      save({...progress,results:{...progress.results,[day]:result}});
      setDay(null);
    }}/>}
  </section>;
}

function Practice({day,previous,back,finish}:{day:number;previous?:Result;back:()=>void;finish:(result:Result)=>void}){
  const [title,task,...all]=days[day];
  const retry=day===11||day===13;
  const ids:readonly number[]=retry&&previous?previous.wrong:all;
  const [answers,setAnswers]=useState<Record<number,number>>({});
  const [checked,setChecked]=useState(false);
  const [paper,setPaper]=useState<boolean|null>(null);
  const [start]=useState(Date.now);
  const [elapsed,setElapsed]=useState(0);
  const wrong=ids.filter(id=>answers[id]!==0);
  const item=constructions[task];
  const mock=day===10||day===12;
  return <>
    <button className="secondary" onClick={back}>日程に戻る</button>
    <h3>第{day+1}日 · {title}</h3>
    {mock&&<p>目標15分。時間を測っています。作図も終えてから答え合わせをしよう。</p>}
    {retry&&<p>{previous?'前回の誤答を解き直そう。':'模試の記録がないので全問を解こう。'}</p>}
    {ids.map((id,i)=>{
      const [prompt,...options]=quiz[id];
      const explanation=options.pop();
      return <div key={id}><h4>{i+1}. {prompt}</h4>
        {options.map((_,j)=>{
          const index=(j+id+1)%3;
          return <button key={options[index]} className={'wide '+(answers[id]===index?'selected':'secondary')} disabled={checked}
            aria-pressed={answers[id]===index} onClick={()=>setAnswers({...answers,[id]:index})}>
            {answers[id]===index?'✓ ':''}{options[index]}
          </button>
        })}
        {checked&&<p>{answers[id]===0?'正解':'正解は'+options[0]}。{explanation}</p>}
      </div>
    })}
    <aside><strong>紙で作図</strong><p>{item.prompt}</p><p>円弧を残し、なぜその線が引けるか説明しよう。</p>
      {checked&&<><h4>{item.label}</h4><ConstructionDiagram task={task}/><p>{item.method}</p><p>{item.reason}</p><p>確認点　{item.check}</p>
        <p>円弧を残し、理由も説明できた？</p>
        {['できた','もう一度練習する'].map((label,i)=><button key={label} className="wide secondary" aria-pressed={paper===(i===0)} onClick={()=>setPaper(i===0)}>{paper===(i===0)?'✓ ':''}{label}</button>)}
      </>}
    </aside>
    {checked?<><p role="status">{ids.length>0&&`選択問題 ${ids.length}問中${ids.length-wrong.length}問正解`}{mock&&` · ${Math.floor(elapsed/60)}分${elapsed%60}秒`}</p>
      <button className="wide" disabled={paper===null} onClick={()=>finish({wrong,paper:paper===true})}>結果を保存して日程へ</button>
    </>:<button className="wide" disabled={ids.some(id=>answers[id]===undefined)} onClick={()=>{setElapsed(Math.round((Date.now()-start)/1000));setChecked(true)}}>作図を終えて答え合わせ</button>}
  </>;
}

function ConstructionDiagram({task}:{task:number}){
  const angle=task===1;
  const external=task===3;
  return <svg viewBox="0 0 240 170" width="100%" role="img" aria-label={constructions[task].label+'の完成例'}>
    <g fill="none" stroke="#334155" strokeWidth="2">
      <path d={angle?'M205 25 L25 85 L205 145':task===0?'M60 85 H180':'M10 85 H230'}/>
    </g>
    <g fill="none" stroke="#64748b" strokeDasharray="4 3">
      {angle?<><path d="M97 61 A75.895 75.895 0 0 1 97 109"/>
        <path d="M137 61 A40 40 0 0 1 125.284 89.284 M137 109 A40 40 0 0 0 125.284 80.716"/></>:
        <><path d="M108 21 A80 80 0 0 1 108 149 M132 21 A80 80 0 0 0 132 149"/>
        {task===2&&<path d="M60 85 A60 60 0 0 1 180 85"/>}
        {external&&<path d="M40 32.085 A80 80 0 0 0 200 32.085"/>}</>}
    </g>
    <path fill="none" stroke="#075c55" strokeWidth="3" d={angle?'M25 85 H210':'M120 8 V162'}/>
    <g fill="#1e293b" fontSize="13">
      {angle?<><text x="10" y="90">O</text><text x="208" y="32">A</text><text x="208" y="145">B</text><text x="88" y="55">C</text><text x="88" y="123">D</text><text x="133" y="78">P</text></>:
        <><text x="50" y="102">A</text><text x="179" y="102">B</text>{task!==0&&<text x="128" y={external?29:102}>P</text>}</>}
    </g>
  </svg>;
}
