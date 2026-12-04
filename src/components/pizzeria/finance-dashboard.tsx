import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {financeReport,money,type FinOrder,type FinExpense} from '@/lib/pizza';
import {FinanceTools} from './finance-tools';
import {useQuery} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {getFinanceData} from '@/lib/commerce.functions';
import {withAuth} from '@/lib/with-auth';

const VIEWS=['Resumo','DRE','Sazonalidade','Produtos (ABC)','Despesas','O que melhorar','Taxas e repasses','Ponto de equilíbrio','Engenharia de cardápio','Diagnóstico de cardápio','Reforma tributária','Economia de marketplaces'] as const;

function Bars({rows}:{rows:{label:string;value:number}[]}){const max=Math.max(1,...rows.map(r=>r.value));return <div className="space-y-2">{rows.map(r=><div key={r.label} className="text-sm"><div className="flex justify-between"><span>{r.label}</span><span className="text-muted-foreground">{money(r.value)}</span></div><div className="h-2 rounded-full bg-secondary overflow-hidden"><div className="h-full bg-primary rounded-full" style={{width:`${r.value/max*100}%`}}/></div></div>)}</div>;}
function Kpis({items}:{items:[string,string][]}){return <div className="admin-kpis">{items.map(([l,v])=><article className="kpi" key={l}><span>{l}</span><strong>{v}</strong></article>)}</div>;}
const fmtMonth=(m:string)=>new Date(`${m}-15T12:00:00Z`).toLocaleDateString('pt-BR',{month:'short',year:'2-digit'});
const fmtDay=(d:string)=>new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'});

export function FinanceDashboard({orders,expenses,products}:{orders:FinOrder[];expenses:FinExpense[];products:{id:string;cost?:number|string}[]}){
  const [view,setView]=useState<(typeof VIEWS)[number]>('Resumo');
  const [period,setPeriod]=useState(new Date().toISOString().slice(0,7));
   const [demo,setDemo]=useState(false);
  const fetch=useServerFn(getFinanceData);
  const {data,error,isPending}=useQuery({queryKey:['finance',period,demo],queryFn:()=>withAuth(headers=>fetch({headers,data:{period,includeDemo:demo}}))});
  const r=financeReport(data?.orders??[],data?.expenses??[],data?.products??[],period,data?.waste??[]);

  return <>
    <div className="toolbar mt-6 flex flex-wrap gap-3 items-center"><input type="month" aria-label="Mês do relatório" value={period} onChange={e=>setPeriod(e.target.value)} className="bg-secondary p-2 rounded-xl text-sm"/><label className="text-xs text-muted-foreground flex gap-2"><input type="checkbox" checked={demo} onChange={e=>setDemo(e.target.checked)}/>Incluir demonstrações</label><Button variant="outline" size="sm" onClick={()=>window.print()}>Imprimir relatório</Button></div>
    <div className="flex flex-wrap gap-2 my-6">{VIEWS.map(v=><Button key={v} size="sm" variant={view===v?'default':'outline'} onClick={()=>setView(v)}>{v}</Button>)}</div>
    <FinanceTools period={period} includeDemo={demo} view={view}/>
    {isPending&&<p className="empty-state">Carregando os resultados do mês…</p>}
    {error&&<p role="alert" className="text-destructive">Não foi possível conferir os resultados.</p>}
    {view==='Resumo'&&<><Kpis items={[['Receita líquida',money(r.net)],['Resultado gerencial',money(r.profit)],['Ticket médio',money(r.ticket)],['Pedidos',String(r.count)]]}/><p className="text-xs text-muted-foreground">{r.growth===null?'Sem base no mês anterior.':`${r.growth.toFixed(1)}% em relação ao mês anterior`}</p><div className="admin-grid"><section className="admin-section"><h2>Últimos 6 meses</h2><Bars rows={r.months.map(m=>({label:fmtMonth(m.month),value:m.total}))}/></section><section className="admin-section"><h2>Destaques</h2>{[['Melhor dia',r.bestDay?`${fmtDay(r.bestDay[0])} · ${money(r.bestDay[1])}`:'—'],['Dia mais fraco',r.worstDay?`${fmtDay(r.worstDay[0])} · ${money(r.worstDay[1])}`:'—'],['Melhor dia da semana',r.count?r.bestWeekday.name:'—'],['Horário de pico',r.count?`${String(r.peak.hour).padStart(2,'0')}h`:'—'],['Melhor mês (6m)',r.bestMonth.total?fmtMonth(r.bestMonth.month):'—']].map(([a,b])=><div className="summary-row" key={a}><span>{a}</span><span>{b}</span></div>)}</section></div></>}
    {view==='DRE'&&<section className="admin-section max-w-2xl"><h2>Demonstrativo de resultado</h2>{([['Faturamento bruto',r.gross,false],['(−) Descontos e cupons',-r.discounts,false],['= Receita líquida',r.net,true],['(−) Custo dos produtos (CMV)',-r.cmv,false],['= Lucro bruto',r.net-r.cmv,true],['(−) Despesas operacionais',-r.opex,false],['(−) Taxas de pagamento',-r.fees,false],['(−) Perdas e desperdício',-r.wasteCost,false],
['= Lucro líquido',r.profit,true]] as [string,number,boolean][]).map(([l,v,b])=><div className="summary-row" key={l}><span className={b?'font-semibold':''}>{l}</span><span className={b?'font-semibold':''}>{money(v)}</span></div>)}<p className="text-sm mt-4">Margem líquida: <strong>{r.margin.toFixed(1)}%</strong></p>{r.wasteCost>0&&<div className="mt-6"><h3 className="text-sm font-semibold mb-3">Perdas por motivo</h3><Bars rows={Object.entries(r.wasteByReason).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({label:k,value:v}))}/></div>}
<p className="text-xs text-muted-foreground mt-2">O CMV usa o custo histórico da ficha quando disponível; pedidos antigos usam o custo cadastrado. Relatório gerencial, não substitui a contabilidade.</p></section>}
    {view==='Sazonalidade'&&<div className="admin-grid"><section className="admin-section"><h2>Por dia da semana</h2><Bars rows={r.weekday.map(w=>({label:`${w.name} (${w.count})`,value:w.total}))}/></section><section className="admin-section"><h2>Por horário</h2><Bars rows={r.hours.filter(h=>h.count).map(h=>({label:`${String(h.hour).padStart(2,'0')}h (${h.count})`,value:h.total}))}/>{!r.count&&<p className="empty-state">Sem pedidos no período.</p>}</section><section className="admin-section"><h2>Por canal</h2><Bars rows={Object.entries(r.channels).map(([k,v])=>({label:k,value:v}))}/></section></div>}
    {view==='Produtos (ABC)'&&<section className="admin-section"><h2>Curva ABC</h2><p className="text-xs text-muted-foreground mb-4">A: 80% da receita · B: próximos 15% · C: restante.</p><div className="table-scroll"><table className="admin-table"><thead><tr><th>Classe</th><th>Produto</th><th>Qtd.</th><th>Receita</th><th>Margem</th></tr></thead><tbody>{r.abc.map(p=><tr key={p.name}><td><strong>{p.cls}</strong></td><td>{p.name}</td><td>{p.qty}</td><td>{money(p.revenue)}</td><td>{p.revenue?`${(p.margin/p.revenue*100).toFixed(0)}%`:'—'}</td></tr>)}</tbody></table></div>{!r.abc.length&&<p className="empty-state">Sem vendas no período.</p>}</section>}
    {view==='Despesas'&&<section className="admin-section max-w-2xl"><h2>Gastos por categoria</h2><Bars rows={Object.entries(r.byCategory).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({label:k,value:v}))}/>{!r.opex&&<p className="empty-state">Nenhuma despesa no mês.</p>}<p className="text-sm mt-4">Total: <strong>{money(r.opex)}</strong>{r.net?` · ${(r.opex/r.net*100).toFixed(1)}% da receita`:''}</p></section>}
    {view==='O que melhorar'&&<section className="admin-section max-w-2xl"><h2>Recomendações do período</h2><ol className="space-y-3 list-decimal pl-5 text-sm">{r.insights.map(i=><li key={i}>{i}</li>)}</ol></section>}
  </>;
}
