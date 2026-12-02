import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Button({ children, variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' }) {
  return <button className={`button button--${variant}`} {...props}>{children}</button>;
}

export function MetricCard({ label, value, detail, icon }: { label: string; value: string; detail: string; icon: ReactNode }) {
  return <article className="metric-card"><div className="metric-card__top"><span>{label}</span><span className="metric-card__icon" aria-hidden="true">{icon}</span></div><strong>{value}</strong><span className="metric-card__detail">{detail}</span></article>;
}

export function StatusPill({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' }) {
  return <span className={`status status--${tone}`}>{children}</span>;
}

export function AtmosScope({children, theme='light', product='media'}: {children: ReactNode; theme?: 'light'|'dark'; product?: 'media'|'engineering'}) {
  return <div className="atmos" data-theme={theme} data-product={product}>{children}</div>;
}
export function AtmosInput(props: import('react').InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={['at-control',props.className].filter(Boolean).join(' ')} />;
}
export function AtmosButton({children,...props}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className={['at-control at-action',props.className].filter(Boolean).join(' ')}>{children}</button>;
}
export function AtmosCounter({value,locale='es-ES'}:{value:number;locale?:string}) {
  return <span className="at-counter">{new Intl.NumberFormat(locale).format(value)}</span>;
}
export function AtmosContour({direction='down'}:{direction?:'down'|'up'|'left'|'right'}) {
  const rotation={down:0,up:180,left:90,right:-90}[direction];
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path transform={`rotate(${rotation} 12 12)`} d="M4 8 Q5 7 7 9 L12 14 L17 9 Q19 7 20 8"/></svg>;
}

import { useId, useLayoutEffect, useRef } from 'react';
import { connectAtmosOverlay, connectAtmosSelect, formatAtmosDateTime } from './atmos-core';
import type { AtmosOption, AtmosDateOptions } from './atmos-core';

export function AtmosOverlay({label,children}:{label:string;children:ReactNode}) {
  const id=useId();
  const trigger=useRef<HTMLButtonElement>(null), panel=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const a=trigger.current!, p=panel.current!;
    const overlay=connectAtmosOverlay(a,p,{onOpen:()=>p.querySelector<HTMLElement>('button:not([disabled]),input:not([disabled]),a[href],[tabindex="0"]')?.focus()});
    return ()=>overlay.destroy();
  },[]);
  return <><button type="button" ref={trigger} className="at-control at-select" aria-controls={id} aria-expanded="false">{label}<AtmosContour/></button><div id={id} ref={panel} className="at-overlay" {...{popover:'auto'}}>{children}</div></>;
}
export function AtmosSelect({label,value,options,onChange,disabled=false}:{label:string;value:string;options:readonly AtmosOption[];onChange:(value:string)=>void;disabled?:boolean}) {
  const id=useId();
  const trigger=useRef<HTMLButtonElement>(null), panel=useRef<HTMLDivElement>(null);
  const callback=useRef(onChange);
  callback.current=onChange;
  useLayoutEffect(()=>{
    const control=connectAtmosSelect(trigger.current!,panel.current!,next=>callback.current(next));
    return ()=>control.destroy();
  },[]);
  useLayoutEffect(()=>{if(disabled && panel.current?.matches(':popover-open'))panel.current.hidePopover();},[disabled]);
  return <><button type="button" ref={trigger} className="at-control at-select" aria-label={label+': '+(options.find(o=>o.value===value)?.label??'')} aria-haspopup="listbox" aria-controls={id} aria-expanded="false" disabled={disabled}>{options.find(o=>o.value===value)?.label??'—'}<AtmosContour/></button><div id={id} ref={panel} className="at-overlay at-options" role="listbox" aria-label={label} {...{popover:'auto'}}>{options.map(o=><div key={o.value} role="option" data-value={o.value} aria-selected={o.value===value} aria-disabled={!!o.disabled} tabIndex={-1} className="at-option">{o.label}</div>)}</div></>;
}
export function AtmosDateTime({value,locale,timeZone,now}:{value:Date|number}&AtmosDateOptions) {
  const result=formatAtmosDateTime(value,{locale,timeZone,now});
  return <time className="at-date-time" dateTime={result.iso}><span>{result.day}</span><span>{result.time}</span></time>;
}
