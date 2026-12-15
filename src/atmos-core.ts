// Atmos Core: framework-independent behavior. No React or application dependencies.
export type AtmosDateOptions = { locale: string; timeZone: string; now?: Date | number };
function civilDay(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {
    timeZone, year: 'numeric', month: 'numeric', day: 'numeric'
  }).formatToParts(date);
  const get = (name: string) => Number(parts.find(p => p.type === name)?.value);
  const day = new Date(0);
  day.setUTCFullYear(get('year'), get('month') - 1, get('day'));
  day.setUTCHours(0, 0, 0, 0);
  return day.getTime() / 86400000;
}
export function formatAtmosDateTime(value: Date | number, {locale,timeZone,now=Date.now()}: AtmosDateOptions) {
  const date = new Date(value instanceof Date ? value.getTime() : value);
  const reference = new Date(now instanceof Date ? now.getTime() : now);
  const delta = civilDay(date,timeZone)-civilDay(reference,timeZone);
  const label = Math.abs(delta)<=1
    ? new Intl.RelativeTimeFormat(locale,{numeric:'auto'}).format(delta,'day')
    : new Intl.DateTimeFormat(locale,{timeZone,dateStyle:'long'}).format(date);
  const day = label.charAt(0).toLocaleUpperCase(locale)+label.slice(1);
  const time = new Intl.DateTimeFormat(locale,{timeZone,timeStyle:'short'}).format(date);
  return { day,time,iso:date.toISOString() };
}
export type OverlayOptions = { onOpen?: () => void; onClose?: () => void };
/** Nonmodal top-layer popup. Browser light dismiss; no portal or stacking-context dependencies. */
export function connectAtmosOverlay(anchor: HTMLButtonElement, panel: HTMLElement, options: OverlayOptions = {}) {
  panel.setAttribute('popover','auto');
  anchor.setAttribute('aria-expanded','false');
  // Associate the invoker so native light-dismiss does not treat its own trigger as outside.
  if(panel.id) anchor.setAttribute('popovertarget',panel.id);
  const isOpen = () => panel.matches(':popover-open');
  function position() {
    if (!isOpen()) return;
    const r=anchor.getBoundingClientRect(), margin=8, gap=4;
    const width=document.documentElement.clientWidth, height=document.documentElement.clientHeight;
    const below=Math.max(0,height-r.bottom-gap-margin), above=Math.max(0,r.top-gap-margin);
    const up=below<Math.min(240,panel.scrollHeight) && above>below;
    panel.style.maxHeight=Math.max(0,up?above:below)+'px';
    panel.style.maxWidth=Math.max(0,width-2*margin)+'px';
    panel.style.minWidth=Math.min(r.width,Math.max(0,width-2*margin))+'px';
    const w=panel.getBoundingClientRect().width, h=panel.getBoundingClientRect().height;
    const left=getComputedStyle(anchor).direction==='rtl'?r.right-w:r.left;
    panel.style.left=Math.max(margin,Math.min(left,width-w-margin))+'px';
    panel.style.top=Math.max(margin,up?r.top-gap-h:r.bottom+gap)+'px';
  }
  function open() {
    if (anchor.disabled || isOpen()) return;
    panel.showPopover();
    position();
    options.onOpen?.();
  }
  function close(restore=false) {
    if (isOpen()) panel.hidePopover();
    if(restore && anchor.isConnected && !anchor.disabled) anchor.focus();
  }
  function toggle(event: MouseEvent) { event.preventDefault(); if(isOpen()) close(true); else open(); }
  function beforeToggle(event: Event) {
    const opening=(event as Event & {newState:string}).newState==='open';
    anchor.setAttribute('aria-expanded',String(opening));
    if(!opening) options.onClose?.();
  }
  function key(event: KeyboardEvent) {
    if (!isOpen()) return;
    if(event.key==='Escape') {event.preventDefault();event.stopPropagation();close(true);}
    else if(event.key==='Tab' && panel.getAttribute('role')==='listbox') {
      // Return to the trigger before the browser performs its normal Tab/Shift+Tab traversal.
      close(true);
    }
  }
  function focusOut(event: FocusEvent) {
    const next=event.relatedTarget;
    if(next instanceof Node && next!==anchor && !panel.contains(next)) close();
  }
  function onScroll(event: Event) { if(!(event.target instanceof Node && panel.contains(event.target))) position(); }
  anchor.addEventListener('click',toggle);
  anchor.addEventListener('keydown',key);
  panel.addEventListener('keydown',key);
  panel.addEventListener('beforetoggle',beforeToggle);
  panel.addEventListener('focusout',focusOut);
  anchor.addEventListener('focusout',focusOut);
  window.addEventListener('resize',position);
  window.addEventListener('scroll',onScroll,true);
  return {open,close,isOpen,position,destroy(){
    close();
    anchor.removeEventListener('click',toggle);
    anchor.removeEventListener('keydown',key);
    panel.removeEventListener('keydown',key);
    panel.removeEventListener('beforetoggle',beforeToggle);
    panel.removeEventListener('focusout',focusOut);
    anchor.removeEventListener('focusout',focusOut);
    anchor.removeAttribute('popovertarget');
    window.removeEventListener('resize',position);
    window.removeEventListener('scroll',onScroll,true);
  }};
}
export type AtmosOption = { value:string; label:string; disabled?:boolean };
/** DOM contract: trigger button, listbox, options with data-value and aria-disabled. */
export function connectAtmosSelect(anchor: HTMLButtonElement,panel: HTMLElement, onChange:(value:string)=>void) {
  const enabled=()=>Array.from(panel.querySelectorAll<HTMLElement>('[role="option"]')).filter(el=>el.getAttribute('aria-disabled')!=='true');
  function focusOption(el?:HTMLElement) {el?.focus();el?.scrollIntoView({block:'nearest'});}
  const overlay=connectAtmosOverlay(anchor,panel,{onOpen(){
    const items=enabled();
    focusOption(items.find(el=>el.getAttribute('aria-selected')==='true')??items[0]);
  }});
  function choose(el?:HTMLElement) {
    if(!el || !enabled().includes(el) || el.dataset.value===undefined) return;
    overlay.close(true);
    onChange(el.dataset.value);
  }
  function click(event:MouseEvent) {
    if(event.target instanceof Element) choose(event.target.closest<HTMLElement>('[role="option"]')??undefined);
  }
  function key(event:KeyboardEvent) {
    const items=enabled();
    const index=items.indexOf(document.activeElement as HTMLElement);
    if(!overlay.isOpen()){
      if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
        event.preventDefault();overlay.open();
        if(event.key==='Home')focusOption(items[0]);
        if(event.key==='End')focusOption(items.at(-1));
      }
      return;
    }
    switch(event.key){
      case 'ArrowDown':event.preventDefault();focusOption(items[Math.min(items.length-1,index+1)]);break;
      case 'ArrowUp':event.preventDefault();focusOption(items[Math.max(0,index-1)]);break;
      case 'Home':event.preventDefault();focusOption(items[0]);break;
      case 'End':event.preventDefault();focusOption(items.at(-1));break;
      case 'Enter':case ' ':if(panel.contains(document.activeElement)){event.preventDefault();choose(items[index]);}break;
      default:
        if(event.key.length===1 && !event.ctrlKey && !event.metaKey && !event.altKey){
          const ordered=[...items.slice(index+1),...items.slice(0,index+1)];
          const match=ordered.find(el=>(el.textContent??'').trim().toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()));
          if(match){event.preventDefault();focusOption(match);}
        }
    }
  }
  anchor.addEventListener('keydown',key);
  panel.addEventListener('keydown',key);
  panel.addEventListener('click',click);
  return {...overlay,destroy(){
    overlay.destroy();
    anchor.removeEventListener('keydown',key);
    panel.removeEventListener('keydown',key);
    panel.removeEventListener('click',click);
  }};
}


export type AtmosDialogResult = 'confirm' | 'cancel';
/** A reusable native modal: one decision per opening, no implicit backdrop confirmation.
 * The host owns business actions, permissions, translations and async mutation guards.
 * Markup requires a labelled dialog and [data-atmos-dialog-action] buttons.
 */
export function connectAtmosDialog(dialog: HTMLDialogElement, onResult: (result: AtmosDialogResult) => void) {
  let active = false;
  let invoker: HTMLElement | null = null;
  function restoreFocus() {
    if (invoker?.isConnected && !invoker.matches(':disabled')) invoker.focus({preventScroll:true});
    invoker = null;
  }
  function finish(result: AtmosDialogResult) {
    if (!active) return;
    active = false;
    if (dialog.open) dialog.close();
    restoreFocus();
    onResult(result);
  }
  function click(event: MouseEvent) {
    const target = event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>('button[data-atmos-dialog-action]') : null;
    if (!target || !dialog.contains(target) || target.disabled) return;
    const action = target.dataset.atmosDialogAction;
    if (action === 'confirm' || action === 'cancel') {
      event.preventDefault();
      finish(action);
    }
  }
  function cancel(event: Event) { event.preventDefault(); finish('cancel'); }
  function key(event: KeyboardEvent) {
    // Do not allow Escape to reach an underlying workbench shortcut.
    if (event.key === 'Escape' && active) {
      event.preventDefault(); event.stopPropagation(); finish('cancel');
    }
  }
  function closed() { if (!dialog.open && active) finish('cancel'); }
  dialog.addEventListener('click', click);
  dialog.addEventListener('cancel', cancel);
  dialog.addEventListener('keydown', key);
  dialog.addEventListener('close', closed);
  return {
    open(trigger?: HTMLElement) {
      if (active || dialog.open) return false;
      invoker = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      dialog.showModal();
      active = true;
      // Starting on Cancel avoids accidental destructive confirmation.
      const initial = dialog.querySelector<HTMLElement>('[data-atmos-dialog-initial]:not(:disabled)')
        ?? dialog.querySelector<HTMLElement>('button[data-atmos-dialog-action="cancel"]:not(:disabled)');
      initial?.focus();
      return true;
    },
    cancel: () => finish('cancel'),
    destroy() {
      active = false;
      dialog.removeEventListener('click', click);
      dialog.removeEventListener('cancel', cancel);
      dialog.removeEventListener('keydown', key);
      dialog.removeEventListener('close', closed);
      if (dialog.open) dialog.close();
      restoreFocus();
    }
  };
}
