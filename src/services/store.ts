import type {Store,Child,Triage,Risk} from '../types/index.ts';
export const todayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export const latest=(s:Store,id:string):Triage|undefined=>s.triages.filter(t=>t.childId===id).reverse().sort((a,b)=>b.date.localeCompare(a.date))[0];
export const riskOf=(s:Store,id:string):Risk=>latest(s,id)?.risk??'Pendente';
export const age=(birth:string,ref=todayISO())=>{const b=new Date(birth+'T00:00:00Z'),d=new Date(ref+'T00:00:00Z');let m=(d.getUTCFullYear()-b.getUTCFullYear())*12+d.getUTCMonth()-b.getUTCMonth();if(d.getUTCDate()<b.getUTCDate())m--;return m;};
export const ageLabel=(c:Child,ref?:string)=>{const m=age(c.birth,ref);return m<12?`${m} meses`:`${Math.floor(m/12)}a ${m%12}m`;};
export const dateLabel=(s:string)=>s?s.split('-').reverse().join('/'):'—';
export const id=()=>globalThis.crypto?.randomUUID?.()??`demo-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
export const countRisk=(s:Store,r:Risk)=>s.children.filter(c=>riskOf(s,c.id)===r).length;
export const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const filterChildren=(children:Child[],query:string):Child[]=>{const q=normalize(query.trim());if(!q)return children;return children.filter(c=>normalize(`${c.name} ${c.id} ${c.guardian}`).includes(q));};

