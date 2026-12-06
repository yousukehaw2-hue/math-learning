import type {Question} from './questions';
import {toggleAnswerSign} from './answerInput';
import {ChoiceOptions} from './ChoiceOptions';
import {OrderingInput} from './OrderingInput';

export function QuestionInput({question,value,onChange,disabled}:{question:Question;value:string;onChange:(value:string)=>void;disabled:boolean}){if(question.type==='ordering')return <OrderingInput question={question} value={value} onChange={onChange} disabled={disabled}/>;if(['choice','multi-choice','matching','fill-choice'].includes(question.type))return <ChoiceOptions question={question} value={value} onChange={onChange} disabled={disabled}/>;return <div className="answer-input"><input aria-label="答え" inputMode="decimal" placeholder="答えを入力（負の数も可）" value={value} disabled={disabled} onChange={e=>onChange(e.target.value)}/><button type="button" className="secondary minus-toggle" aria-label="答えのプラス・マイナスを切り替える" disabled={disabled} onClick={()=>onChange(toggleAnswerSign(value))}>±</button></div>;}
