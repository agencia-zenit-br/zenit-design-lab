import test from 'node:test';
import assert from 'node:assert/strict';
import {formatAtmosDateTime as fmt} from '../src/atmos-core.ts';
const at=s=>Date.parse(s);
const format=(date,now,timeZone='America/Sao_Paulo',locale='es-419')=>fmt(at(date),{now:at(now),timeZone,locale});
test('local midnight, month and year boundaries',()=>{
 assert.equal(format('2027-01-01T03:00Z','2027-01-01T02:59Z').day,'Mañana');
 assert.equal(format('2027-01-01T02:59Z','2027-01-01T03:00Z').day,'Ayer');
 assert.equal(format('2026-12-01T03:00Z','2026-12-02T02:59Z').day,'Hoy');
 assert.equal(format('2026-12-01T02:59Z','2026-12-01T03:00Z').day,'Ayer');
});
test('DST spring-forward and fall-back compare civil dates not 24h intervals',()=>{
 assert.equal(format('2026-03-09T04:00Z','2026-03-08T05:00Z','America/New_York').day,'Mañana');
 assert.equal(format('2026-11-02T05:00Z','2026-11-01T04:00Z','America/New_York').day,'Mañana');
 const a=format('2026-11-01T05:30Z','2026-11-01T04:00Z','America/New_York','en-US');
 const b=format('2026-11-01T06:30Z','2026-11-01T04:00Z','America/New_York','en-US');
 assert.equal(a.time,b.time);assert.notEqual(a.iso,b.iso);
});
test('locale, complete date, time, invalid input',()=>{
 assert.equal(format('2026-12-02T12:00Z','2026-12-02T13:00Z','America/Sao_Paulo','pt-BR').day,'Hoje');
 assert.equal(format('2026-12-02T12:00Z','2026-12-02T13:00Z','America/Sao_Paulo','en-US').day,'Today');
 const f=format('2027-01-02T12:00Z','2026-12-29T00:00Z');
 assert.match(f.day,/2027/);assert.match(f.time,/9:00|09:00/);assert.equal(f.iso,'2027-01-02T12:00:00.000Z');
 assert.throws(()=>fmt(NaN,{locale:'es-419',timeZone:'UTC'}),RangeError);
});
