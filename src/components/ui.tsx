import React from 'react';
import type {Risk} from '../types';
const paths:Record<string,string>={
 grid_view:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 child_care:'M12 5a4 4 0 1 0 .01 8A4 4 0 0 0 12 5z M4 21c0-4 4-7 8-7s8 3 8 7',
 person:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 21v-2a8 8 0 0 1 16 0v2',
 vital_signs:'M2 12h5l3-7 4 14 3-7h5',monitoring:'M3 3v18h18 M6 15l5-5 4 4 6-7',
 logout:'M10 4H4v16h6 M10 12h11m-4-4 4 4-4 4',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14 M15 15l6 6',
 menu:'M3 6h18M3 12h18M3 18h18',location_on:'M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13 M12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
 health_and_safety:'M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M12 7v10M7 12h10',
 science:'M9 3h6M10 3v7L4 20h16l-6-10V3 M7 15h10',school:'M2 9l10-6 10 6-10 6z M6 12v6l6 3 6-3v-6',
 visibility:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',visibility_off:'M3 3l18 18 M2 12s4-7 10-7c6 0 10 7 10 7 M4 15c2 3 5 4 8 4 2 0 4-.6 6-2',
 arrow_forward:'M3 12h18m-7-7 7 7-7 7',arrow_back:'M21 12H3m7-7-7 7 7 7',chevron_right:'M9 5l7 7-7 7',
 add_circle:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 8v8M8 12h8',person_add:'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M2 21v-2a7 7 0 0 1 14 0v2 M19 7v8m-4-4h8',
 clinical_notes:'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4', notification_important:'M5 17h14l-2-4V8a5 5 0 0 0-10 0v5z M10 21h4 M12 5v5',
 warning:'M12 3 2 20h20z M12 9v5m0 3h.01',monitor_heart:'M3 9c0-6 7-7 9-2 2-5 9-4 9 2 0 5-9 12-9 12S3 14 3 9z M4 12h4l2-3 3 6 2-3h5',
 verified:'M12 2l3 3 4 1 1 4 2 2-2 3-1 4-4 1-3 2-3-2-4-1-1-4-2-3 2-2 1-4 4-1z M8 12l3 3 5-6',
 monitor_weight:'M5 3h14v18H5z M8 7a4 4 0 0 1 8 0 M12 7l2-2',edit:'M4 16 16 4l4 4L8 20H4z M14 6l4 4',edit_note:'M3 4h12M3 9h9M3 14h7M12 17l7-7 3 3-7 7h-3z',
 save:'M4 3h13l3 3v15H4z M8 3v7h8V3 M8 21v-7h8v7',scale:'M4 4h16v16H4z M8 10a4 4 0 0 1 8 0 M12 10l2-2',straighten:'M3 16 16 3l5 5L8 21z M8 11l3 3 M12 7l3 3',
 home:'M3 11 12 3l9 8 M5 10v11h14V10 M10 21v-6h4v6',folder_shared:'M3 5h7l2 3h9v12H3z M15 11a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M11 19c0-4 8-4 8 0',
 diversity_1:'M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M19 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M2 21v-2a5 5 0 0 1 10 0v2 M12 19a5 5 0 0 1 10 0v2',
 home_health:'M3 10l9-7 9 7v11H3z M12 11v7M8 14.5h8',task_alt:'M12 3a9 9 0 1 0 9 9 M8 12l3 3 9-10',
 assignment_turned_in:'M5 5h14v16H5z M9 3h6v4H9z M8 13l3 3 5-6',lock_reset:'M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 inbox:'M3 4h18v16H3z M3 13h5l2 3h4l2-3h5',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 10v6 M12 7h.01',close:'M6 6l12 12M18 6 6 18'
};
export const Icon=({name}:{name:string})=><svg className="material-symbols-outlined" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]??paths.info}/></svg>;
export const Button=({children,onClick,variant='primary',type='button',disabled=false}:{children:React.ReactNode;onClick?:()=>void;variant?:'primary'|'secondary'|'ghost';type?:'button'|'submit';disabled?:boolean})=><button type={type} className={`btn btn-${variant}`} onClick={onClick} disabled={disabled}>{children}</button>;
export const Card=({children,className=''}:{children:React.ReactNode;className?:string})=><section className={`panel ${className}`}>{children}</section>;
export const PageTitle=({eyebrow,title,description,actions}:{eyebrow:string;title:string;description?:string;actions?:React.ReactNode})=><div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description&&<p className="muted">{description}</p>}</div><div className="actions">{actions}</div></div>;
export const Badge=({risk}:{risk:Risk})=><span className={`risk ${risk==='Alto risco'?'risk-high':risk==='Risco moderado'?'risk-medium':risk==='Baixo risco'?'risk-low':'risk-pending'}`}><span className="dot" aria-hidden="true"/>{risk}</span>;
export const Avatar=({name}:{name:string})=><span className="avatar" aria-hidden="true">{name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]?.toUpperCase()??'').join('')||'?'}</span>;
export const Metric=({label,value,icon,detail}:{label:string;value:React.ReactNode;icon:string;detail:string})=><Card className="metric"><div className="metric-label">{label}<span className="metric-icon"><Icon name={icon}/></span></div><strong>{value}</strong><small>{detail}</small></Card>;
export const Field=({label,children,required=false}:{label:string;children:React.ReactNode;required?:boolean})=><label className="field"><span>{label}{required&&<span className="required"> *</span>}</span>{children}</label>;
export const Empty=({text='Nenhum registro encontrado.'}:{text?:string})=><div className="empty"><Icon name="inbox"/><p>{text}</p></div>;
export const Notice=({children}:{children:React.ReactNode})=><div className="notice"><Icon name="info"/><span>{children}</span></div>;
export function Trend({items}:{items:{label:string;value:number}[]}){if(!items.length)return <Empty text="Sem dados disponíveis para o gráfico."/>;const max=Math.max(1,...items.map(x=>x.value));return <div className="trend" role="img" aria-label={items.map(x=>`${x.label}: ${x.value}`).join(', ')}>{items.map(x=><div className="trend-col" key={x.label}><span>{x.value}</span><div className="trend-track"><div style={{height:`${x.value/max*100}%`}}/></div><small>{x.label}</small></div>)}</div>}
