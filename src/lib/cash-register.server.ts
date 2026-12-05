import type {Firestore,Transaction} from 'firebase-admin/firestore';
import {cashShiftTotals} from './pizza';
import type {CashShift,CashWithdrawal} from './commerce';

export function cashRow(id:string,d:Record<string,unknown>):CashShift{
  const withdrawals:CashWithdrawal[]=(Array.isArray(d['withdrawals'])?d['withdrawals']:[]).flatMap((raw:unknown)=>{
    if(!raw||typeof raw!=='object')return [];
    const w=raw as Record<string,unknown>;
    return [{id:String(w['id']??''),amount:Number(w['amount']??0),reason:String(w['reason']??''),created_at:String(w['created_at']??'')}];
  });
  const closed=typeof d['closed_at']==='string';
  return {id:String(d['id']??id),opened_at:String(d['opened_at']??''),opened_by:String(d['opened_by']??''),opening_float:Number(d['opening_float']??0),withdrawals,closed_at:closed?String(d['closed_at']):null,cash_sales:closed?Number(d['cash_sales']??0):null,expected_cash:closed?Number(d['expected_cash']??0):null,counted_cash:closed?Number(d['counted_cash']??0):null,difference:closed?Number(d['difference']??0):null};
}

export async function openShift(db:Firestore,data:{openingFloat:number;requestId:string},userId:string){
  const ref=db.collection('cash_shifts').doc('current');
  await db.runTransaction(async tx=>{
    const [current,history]=await Promise.all([tx.get(ref),tx.get(db.collection('cash_shift_history').doc(data.requestId))]);
    if(history.exists)throw new Error('Este turno já foi encerrado');
    if(current.exists){if(current.data()?.['id']===data.requestId)return;throw new Error('Já existe um turno aberto');}
    tx.create(ref,{id:data.requestId,opened_at:new Date().toISOString(),opened_by:userId,opening_float:data.openingFloat,withdrawals:[],closed_at:null,revision:0});
  });return true;
}

export async function withdrawCash(db:Firestore,data:{shiftId:string;amount:number;reason:string;requestId:string},userId:string){
  const ref=db.collection('cash_shifts').doc('current'),movement=db.collection('cash_movements').doc(data.requestId);
  await db.runTransaction(async tx=>{
    const [current,prior]=await Promise.all([tx.get(ref),tx.get(movement)]);
    if(prior.exists)return;
    const shift=current.data();
    if(!shift||shift['id']!==data.shiftId)throw new Error('O turno mudou; atualize a tela');
    const withdrawals=Array.isArray(shift['withdrawals'])?shift['withdrawals']:[];
    const entry={id:data.requestId,amount:data.amount,reason:data.reason,created_at:new Date().toISOString(),user_id:userId};
    tx.update(ref,{withdrawals:[...withdrawals,entry]});
    tx.create(movement,{...entry,shift_id:data.shiftId,kind:'sangria'});
  });return true;
}

/** Payment writers and closure touch the same document, serializing their transactions. */
export async function prepareCashBooking(db:Firestore,tx:Transaction,enabled:boolean){
  if(!enabled)return {shiftId:null,write:()=>{}};
  const ref=db.collection('cash_shifts').doc('current'),current=await tx.get(ref),shift=current.data();
  if(!shift)throw new Error('Abra o turno antes de registrar dinheiro recebido');
  return {shiftId:String(shift['id']),write:()=>tx.update(ref,{revision:Number(shift['revision']??0)+1})};
}

export async function closeShift(db:Firestore,data:{shiftId:string;countedCash:number;requestId:string},userId:string):Promise<CashShift>{
  const currentRef=db.collection('cash_shifts').doc('current'),historyRef=db.collection('cash_shift_history').doc(data.shiftId);
  return db.runTransaction(async tx=>{
    const prior=await tx.get(historyRef);
    if(prior.exists){if(prior.data()?.['close_request_id']!==data.requestId)throw new Error('Este turno já foi encerrado');return cashRow(prior.id,prior.data()??{});}
    const current=await tx.get(currentRef),shift=current.data();
    if(!shift||shift['id']!==data.shiftId)throw new Error('O turno mudou; atualize a tela');
    // Scope by receipt, not order creation date: an older order paid today belongs here.
    const snapshot=await tx.get(db.collection('orders').where('cash_shift_id','==',data.shiftId));
    const rows=snapshot.docs.map(d=>d.data());
    if(rows.some(o=>!o['is_demo']&&o['payment_status']==='estorno_pendente'))throw new Error('Resolva os estornos pendentes antes de fechar o caixa');
    const cashSales=rows.filter(o=>!o['is_demo']&&o['status']!=='cancelado'&&o['payment_method']==='dinheiro'&&o['payment_status']==='pago').reduce((n,o)=>n+Number(o['total']??0),0);
    const dto=cashRow(current.id,shift),totals=cashShiftTotals(dto.opening_float,cashSales,dto.withdrawals.map(w=>w.amount),data.countedCash);
    const value={...shift,closed_at:new Date().toISOString(),closed_by:userId,close_request_id:data.requestId,cash_sales:Math.round(cashSales*100)/100,expected_cash:totals.expected,counted_cash:totals.counted,difference:totals.difference};
    tx.create(historyRef,value);tx.delete(currentRef);
    return cashRow(historyRef.id,value);
  });
}