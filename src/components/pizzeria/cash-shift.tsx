import {useState} from 'react';
import {useMutation,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {LockKeyhole,MinusCircle,Play} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {openCashShift,addCashWithdrawal,closeCashShift} from '@/lib/commerce.functions';
import type {CashShift} from '@/lib/commerce';
import {money} from '@/lib/pizza';
import {withAuth} from '@/lib/with-auth';
import {toast} from 'sonner';

const dateTime=(value:string)=>new Date(value).toLocaleString('pt-BR');

export function CashShiftPanel({shift,history}:{shift:CashShift|null;history:CashShift[]}){
  const client=useQueryClient(),openFn=useServerFn(openCashShift),withdrawFn=useServerFn(addCashWithdrawal),closeFn=useServerFn(closeCashShift);
  const [openRequest,setOpenRequest]=useState(()=>crypto.randomUUID()),[withdrawRequest,setWithdrawRequest]=useState(()=>crypto.randomUUID()),[closeRequest,setCloseRequest]=useState(()=>crypto.randomUUID());
  const [lastClose,setLastClose]=useState<CashShift|null>(null);
  const saved=(message:string)=>{client.invalidateQueries({queryKey:['commerce']});toast.success(message);};
  const open=useMutation({mutationFn:(openingFloat:number)=>withAuth(headers=>openFn({headers,data:{openingFloat,requestId:openRequest}})),onSuccess:()=>{setLastClose(null);setOpenRequest(crypto.randomUUID());saved('Turno aberto');},onError:e=>toast.error(e.message)});
  const withdraw=useMutation({mutationFn:(input:{amount:number;reason:string})=>withAuth(headers=>withdrawFn({headers,data:{...input,shiftId:shift?.id??'',requestId:withdrawRequest}})),onSuccess:()=>{setWithdrawRequest(crypto.randomUUID());saved('Sangria registrada');},onError:e=>toast.error(e.message)});
  const close=useMutation({mutationFn:(countedCash:number)=>withAuth(headers=>closeFn({headers,data:{countedCash,shiftId:shift?.id??'',requestId:closeRequest}})),onSuccess:result=>{setLastClose(result);setCloseRequest(crypto.randomUUID());saved('Turno fechado e conferido');},onError:e=>toast.error(e.message)});
  const error=open.error??withdraw.error??close.error;
  return <>
    <section className="admin-section"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2>Caixa cego por turno</h2><p className="text-sm text-muted-foreground">Abra com o troco, registre sangrias e informe o dinheiro contado antes de revelar a diferença.</p></div><LockKeyhole className="text-primary"/></div>
      {!shift?<form className="mt-6 max-w-sm" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);open.mutate(Number(f.get('opening')));}}><label className="field">Troco inicial em dinheiro<input name="opening" type="number" min="0" max="1000000" step="0.01" required defaultValue="0"/></label><Button className="mt-5" disabled={open.isPending}><Play/>Abrir turno</Button></form>:<>
        <div className="admin-kpis"><article className="kpi"><span>Turno aberto em</span><strong className="text-base">{dateTime(shift.opened_at)}</strong></article><article className="kpi"><span>Troco inicial</span><strong>{money(shift.opening_float)}</strong></article><article className="kpi"><span>Sangrias registradas</span><strong>{money(shift.withdrawals.reduce((n,w)=>n+w.amount,0))}</strong></article><article className="kpi"><span>Valor esperado</span><strong className="text-base">Oculto até a contagem</strong></article></div>
        <div className="admin-grid">
          <form onSubmit={e=>{e.preventDefault();const form=e.currentTarget,f=new FormData(form);withdraw.mutate({amount:Number(f.get('amount')),reason:String(f.get('reason'))},{onSuccess:()=>form.reset()});}}><h3 className="font-semibold">Registrar sangria</h3><label className="field">Valor retirado<input name="amount" type="number" min="0.01" max="1000000" step="0.01" required/></label><label className="field">Motivo<input name="reason" minLength={3} maxLength={200} required placeholder="Ex.: pagamento ao fornecedor"/></label><Button variant="outline" className="mt-5" disabled={withdraw.isPending||close.isPending}><MinusCircle/>Registrar saída</Button></form>
          <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);close.mutate(Number(f.get('counted')));}}><h3 className="font-semibold">Contagem e fechamento</h3><label className="field">Dinheiro contado na gaveta<input name="counted" type="number" min="0" max="1000000" step="0.01" required/></label><p className="mt-3 text-xs leading-relaxed text-muted-foreground">Não consulte o esperado antes de contar. O fechamento bloqueia o turno e guarda a diferença.</p><Button className="mt-5" disabled={close.isPending||withdraw.isPending}><LockKeyhole/>Conferir e fechar turno</Button></form>
        </div>
        {shift.withdrawals.length>0&&<div className="mt-6">{shift.withdrawals.map(w=><div className="summary-row" key={w.id}><span>{w.reason}<small className="block text-muted-foreground">{dateTime(w.created_at)}</small></span><strong>{money(w.amount)}</strong></div>)}</div>}
      </>}
      {error&&<p role="alert" className="form-error">{error.message}</p>}
    </section>
    {lastClose&&<section className="admin-section" aria-live="polite"><h2>Resultado da contagem</h2><div className="admin-kpis">{[['Vendas em dinheiro',money(lastClose.cash_sales??0)],['Valor esperado',money(lastClose.expected_cash??0)],['Valor contado',money(lastClose.counted_cash??0)],['Diferença',money(lastClose.difference??0)]].map(([label,value])=><article className="kpi" key={label}><span>{label}</span><strong className={label==='Diferença'&&lastClose.difference!==0?'text-destructive':''}>{value}</strong></article>)}</div></section>}
    <section className="admin-section"><h2>Turnos anteriores</h2><div className="table-scroll"><table className="admin-table"><thead><tr><th>Abertura</th><th>Fechamento</th><th>Esperado</th><th>Contado</th><th>Diferença</th></tr></thead><tbody>{history.map(row=><tr key={row.id}><td>{dateTime(row.opened_at)}</td><td>{row.closed_at?dateTime(row.closed_at):'—'}</td><td>{money(row.expected_cash??0)}</td><td>{money(row.counted_cash??0)}</td><td className={row.difference?'text-destructive':''}>{money(row.difference??0)}</td></tr>)}</tbody></table></div>{!history.length&&<p className="empty-state">Nenhum turno fechado ainda.</p>}<p className="mt-4 text-xs text-muted-foreground">A diferença é gerencial e não quita automaticamente perdas ou estornos.</p></section>
  </>;
}
