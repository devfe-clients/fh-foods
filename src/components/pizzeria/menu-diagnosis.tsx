import {useMemo,useState} from 'react';
import {Button} from '@/components/ui/button';
import {menuDiagnosis,money} from '@/lib/pizza';
import type {FinanceData} from '@/lib/commerce';

const SENSITIVITY=[['Baixa',0.3],['Média',0.5],['Alta',1]] as const;

export function MenuDiagnosis({data,period}:{data:FinanceData;period:string}){
  const [range,setRange]=useState<'semana'|'mes'>('mes'),[elasticity,setElasticity]=useState<number>(0.5);
  const result=useMemo(()=>{
    const start=new Date(`${period}-01T00:00:00Z`),next=new Date(start);next.setUTCMonth(next.getUTCMonth()+1);
    const end=new Date(Math.min(next.getTime(),Math.max(start.getTime()+86400000,Date.now())));
    const from=range==='mes'?start:new Date(Math.max(start.getTime(),end.getTime()-7*86400000));
    return menuDiagnosis(data.orders,data.products,from.toISOString(),end.toISOString(),elasticity);
  },[data,period,range,elasticity]);
  const stars=result.items.filter(i=>i.group==='Estrela').length;
  return <section className="admin-section"><h2>Diagnóstico de cardápio</h2>
    <div className="flex flex-wrap gap-3 items-center mb-6">
      {(['semana','mes'] as const).map(r=><Button key={r} size="sm" variant={range===r?'default':'outline'} onClick={()=>setRange(r)}>{r==='semana'?'Últimos 7 dias':'Mês selecionado'}</Button>)}
      <label className="text-xs text-muted-foreground flex items-center gap-2">Sensibilidade a reajuste<select className="bg-secondary p-2 rounded-xl text-sm" value={elasticity} onChange={e=>setElasticity(Number(e.target.value))}>{SENSITIVITY.map(([l,v])=><option key={l} value={v}>{l}</option>)}</select></label>
    </div>
    <div className="admin-kpis">{[['Dias analisados',String(result.days)],['Produtos analisados',String(result.items.length)],['Produtos estrela',String(stars)],['Potencial estimado / mês',money(result.totalGain)]].map(([l,v])=><article className="kpi" key={l}><span>{l}</span><strong>{v}</strong></article>)}</div>
    <div className="table-scroll"><table className="admin-table"><thead><tr><th>Produto</th><th>Grupo</th><th>Vendas</th><th>Margem</th><th>Diagnóstico</th></tr></thead><tbody>{result.items.map(p=><tr key={p.productId}><td>{p.name}</td><td>{p.group}</td><td>{Number(p.qty.toFixed(1))}</td><td>{p.marginPct===null?'—':`${p.marginPct.toFixed(0)}%`}</td><td className="text-sm">{p.text}</td></tr>)}</tbody></table></div>
    {!result.items.length&&<p className="empty-state">Sem dados no período.</p>}
    <p className="text-xs text-muted-foreground mt-4">Projeção mensal = período analisado × 30 ÷ dias. A margem usa o custo da ficha técnica gravado no pedido. A estimativa de reajuste supõe queda de volume proporcional à sensibilidade escolhida; é uma heurística, não uma previsão estatística. Teste o reajuste em poucos itens antes de aplicar ao cardápio inteiro. O reajuste sugerido é sobre o preço médio praticado; no sistema o preço base é o do tamanho Grande.</p>
  </section>;
}
