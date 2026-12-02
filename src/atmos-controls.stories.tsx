import {useState} from 'react';
import type {Meta} from '@storybook/react';
import {AtmosScope,AtmosInput,AtmosButton,AtmosSelect,AtmosOverlay,AtmosDateTime} from './components';
import './atmos.css';
const meta={title:'Precision Atmos/Controls'} satisfies Meta;
export default meta;
const states=[{value:'all',label:'Todos los estados'},{value:'draft',label:'Borradores'},{value:'review',label:'Por aprobar'},{value:'disabled',label:'No disponible',disabled:true}];
const order=[{value:'recent',label:'Más recientes'},{value:'old',label:'Más antiguos'}];
function Demo({theme='light'}:{theme?:'light'|'dark'}){
 const [state,setState]=useState('all'),[sort,setSort]=useState('recent');
 const now=Date.parse('2026-12-02T12:00:00Z');
 return <AtmosScope theme={theme}><div style={{position:'relative',overflow:'hidden',transform:'translateZ(0)',height:48}}><div className="at-row"><AtmosInput aria-label="Buscar contenidos" placeholder="Buscar contenidos"/><AtmosSelect label="Estado" value={state} options={states} onChange={setState}/><AtmosSelect label="Orden" value={sort} options={order} onChange={setSort}/><AtmosOverlay label="Opciones"><AtmosButton>Acción de ejemplo</AtmosButton></AtmosOverlay></div></div><p>Actualizado: <AtmosDateTime value={now-86400000} now={now} locale="es-419" timeZone="America/Sao_Paulo"/></p><p>Publicación programada: <AtmosDateTime value={now+86400000} now={now} locale="es-419" timeZone="America/Sao_Paulo"/></p></AtmosScope>
}
export const Light=()=> <Demo/>;
export const Dark=()=> <Demo theme="dark"/>;
export const Locales=()=> <AtmosScope>{['pt-BR','es-419','en-US','he-IL'].map(locale=><p key={locale} dir={locale==='he-IL'?'rtl':'ltr'}>{locale}: <AtmosDateTime value={Date.parse('2027-01-02T01:00Z')} now={Date.parse('2026-12-29T00:00Z')} locale={locale} timeZone="America/Sao_Paulo"/></p>)}</AtmosScope>;
