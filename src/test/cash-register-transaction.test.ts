import {describe,expect,it,vi} from 'vitest';
import type {Firestore,Transaction} from 'firebase-admin/firestore';
import {cashRow,openShift,withdrawCash,closeShift,prepareCashBooking} from '@/lib/cash-register.server';

const shiftId='11111111-1111-4111-8111-111111111111';
const requestId='22222222-2222-4222-8222-222222222222';
function fixture(){
  const records:Record<string,Record<string,unknown>>={};
  type Ref={path:string;field?:string;value?:unknown};
  const snap=(path:string)=>({id:path.split('/').at(-1),exists:!!records[path],data:()=>records[path]});
  const get=vi.fn(async(ref:Ref)=>ref.field?{docs:Object.entries(records).filter(([path,row])=>path.startsWith(`${ref.path}/`)&&row[ref.field??'']===ref.value).map(([path])=>snap(path))}:snap(ref.path));
  const update=vi.fn((ref:Ref,value:Record<string,unknown>)=>{records[ref.path]={...records[ref.path],...value};});
  const create=vi.fn((ref:Ref,value:Record<string,unknown>)=>{if(records[ref.path])throw new Error('Documento duplicado');records[ref.path]={...value};});
  const remove=vi.fn((ref:Ref)=>{delete records[ref.path];});
  const tx={get,update,create,delete:remove} as unknown as Transaction;
  const db={collection:(path:string)=>({doc:(id:string)=>({path:`${path}/${id}`}),where:(field:string,_op:string,value:unknown)=>({path,field,value})}),runTransaction:async<T>(fn:(transaction:Transaction)=>Promise<T>)=>fn(tx)} as unknown as Firestore;
  return {db,tx,records,get,update,create,remove};
}
describe('caixa por turno protegido e transacional',()=>{
  it('não permite dois turnos simultâneos',async()=>{
    const f=fixture();await openShift(f.db,{openingFloat:100,requestId:shiftId},'director');
    await expect(openShift(f.db,{openingFloat:50,requestId},'director')).rejects.toThrow('Já existe um turno aberto');
    expect(f.records['cash_shifts/current']?.['opening_float']).toBe(100);
  });
  it('sangrias são idempotentes e não atingem outro turno',async()=>{
    const f=fixture();await openShift(f.db,{openingFloat:100,requestId:shiftId},'director');
    const input={shiftId,amount:50,reason:'Fornecedor',requestId};
    await withdrawCash(f.db,input,'director');await withdrawCash(f.db,input,'director');
    expect(f.records['cash_shifts/current']?.['withdrawals']).toHaveLength(1);
    await expect(withdrawCash(f.db,{...input,shiftId:requestId,requestId:'33333333-3333-4333-8333-333333333333'},'director')).rejects.toThrow('O turno mudou');
  });
  it('oculta os resultados do turno aberto no retorno ao navegador',()=>{
    const row=cashRow(shiftId,{id:shiftId,opening_float:100,cash_sales:350,expected_cash:450});
    expect(row.cash_sales).toBeNull();expect(row.expected_cash).toBeNull();
  });
  it('conta recebimentos do turno mesmo em pedidos antigos e exclui demonstrações',async()=>{
    const f=fixture();await openShift(f.db,{openingFloat:100,requestId:shiftId},'director');
    f.records['orders/older']={cash_shift_id:shiftId,total:350,created_at:'2020-01-01',payment_method:'dinheiro',payment_status:'pago',status:'recebido',is_demo:false};
    f.records['orders/demo']={cash_shift_id:shiftId,total:500,payment_method:'dinheiro',payment_status:'pago',is_demo:true};
    f.records['orders/other']={cash_shift_id:'other',total:200,payment_method:'dinheiro',payment_status:'pago',is_demo:false};
    await withdrawCash(f.db,{shiftId,amount:50,reason:'Fornecedor',requestId},'director');
    const data={shiftId,countedCash:390,requestId};
    const result=await closeShift(f.db,data,'director');
    expect(result).toMatchObject({cash_sales:350,expected_cash:400,counted_cash:390,difference:-10});
    expect(f.records['cash_shifts/current']).toBeUndefined();
    expect(await closeShift(f.db,data,'director')).toEqual(result);
    await expect(openShift(f.db,{openingFloat:100,requestId:shiftId},'director')).rejects.toThrow('já foi encerrado');
  });
  it('bloqueia fechamento com estorno pendente sem perder o turno',async()=>{
    const f=fixture();await openShift(f.db,{openingFloat:0,requestId:shiftId},'director');
    f.records['orders/refund']={cash_shift_id:shiftId,is_demo:false,payment_status:'estorno_pendente'};
    await expect(closeShift(f.db,{shiftId,countedCash:0,requestId},'director')).rejects.toThrow('estornos pendentes');
    expect(f.records['cash_shifts/current']).toBeDefined();
  });
  it('venda e fechamento compartilham o bloqueio do turno e dinheiro exige abertura',async()=>{
    const f=fixture();await expect(prepareCashBooking(f.db,f.tx,true)).rejects.toThrow('Abra o turno');
    await openShift(f.db,{openingFloat:0,requestId:shiftId},'director');
    const booking=await prepareCashBooking(f.db,f.tx,true);
    expect(booking.shiftId).toBe(shiftId);expect(f.update).not.toHaveBeenCalled();booking.write();
    expect(f.update).toHaveBeenCalledWith({path:'cash_shifts/current'},{revision:1});
    f.get.mockClear();const demo=await prepareCashBooking(f.db,f.tx,false);demo.write();
    expect(demo.shiftId).toBeNull();expect(f.get).not.toHaveBeenCalled();
  });
});