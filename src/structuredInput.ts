import {MULTI_SEPARATOR,normalizeAnswer,sequenceParts,type Question} from './questions';

export function canSubmitAnswer(question:Question,value:string){
 if(question.type!=='ordering')return value.trim().length>0;
 const options=question.choices?.map(normalizeAnswer)??[];
 const parts=sequenceParts(value);
 return options.length>0&&parts.length===options.length&&new Set(parts).size===parts.length&&parts.every(part=>options.includes(part));
}
export function appendOrdered(value:string,choice:string){const parts=value.split(MULTI_SEPARATOR).filter(Boolean);return parts.some(item=>normalizeAnswer(item)===normalizeAnswer(choice))?value:[...parts,choice].join(MULTI_SEPARATOR);}
export function undoOrdered(value:string){const parts=value.split(MULTI_SEPARATOR).filter(Boolean);return parts.slice(0,-1).join(MULTI_SEPARATOR);}
