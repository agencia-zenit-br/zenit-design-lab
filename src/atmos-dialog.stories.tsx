import {useState} from 'react';
import type {Meta} from '@storybook/react';
import {AtmosDialog,AtmosScope} from './components';
import type {AtmosDialogTone} from './components';
import './atmos.css';
const meta={title:'Precision Atmos/Dialogs'} satisfies Meta;
export default meta;
function Demo({theme='light',tone='warning',rtl=false}:{theme?:'light'|'dark';tone?:AtmosDialogTone;rtl?:boolean}){
  const [result,setResult]=useState('—');
  const labels=rtl?{trigger:'פתיחת חלון',title:'פעולה דורשת אישור',body:'האם להמשיך?',cancel:'חזרה',confirm:'המשך',close:'סגור'}:
    {trigger:'Open dialog',title:tone==='danger'?'Remove item?':'Review required',body:'Check the information before continuing.',cancel:'Go back',confirm:'Continue',close:'Close'};
  return <AtmosScope theme={theme}><div dir={rtl?'rtl':'ltr'}><AtmosDialog tone={tone} triggerLabel={labels.trigger}
    title={labels.title} cancelLabel={labels.cancel} confirmLabel={labels.confirm} closeLabel={labels.close}
    onResult={setResult}>{labels.body}</AtmosDialog><p>Result: {result}</p></div></AtmosScope>;
}
export const Light=()=> <Demo/>;
export const Dark=()=> <Demo theme="dark"/>;
export const Destructive=()=> <Demo tone="danger"/>;
export const RightToLeft=()=> <Demo rtl/>;
