import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {financeReport,taxReformSimulation,money} from '@/lib/pizza';
import type {FinanceData} from '@/lib/commerce';

type Params={revenue:number;purchases:number;creditShare:number;simplesRate:number;dasShare:number;cbs:number;ibs:number;reduction:number};
const SCENARIOS:{label:string;values:Pick<Params,'cbs'|'ibs'|'dasShare'|'reduction'>}[]=[
  {label:'2027 · transição',values:{cbs:11.3,ibs:0.1,dasShare:15,reduction:0}},
  {label:'Regime pleno (≈ 2033)',values:{cbs:8.8,ibs:17.7,dasShare:50,reduction:0}},
];
const FIELDS:[keyof Params,string,string][]=[
  ['revenue','Faturamento mensal (R$)','0.01'],['purchases','Compras mensais de insumos (R$)','0.01'],['creditShare','Compras com crédito de IBS/CBS (%)','0.1'],['simplesRate','Alíquota efetiva do Simples (%)','0.01'],
  ['dasShare','Parcela do DAS substituída por IBS/CBS (%)','0.1'],['cbs','CBS (%)','0.01'],['ibs','IBS (%)','0.01'],['reduction','Redução de alíquota da atividade (%)','0.1'],
];
const pct=(n:number)=>`${n.toFixed(2).replace('.',',')}%`;

export function TaxReformSimulator({data,period}:{data:FinanceData;period:string}){
  const r=financeReport(data.orders,data.expenses,data.products,period,data.waste);
  const [v,setV]=useState<Params>({revenue:Math.round(r.net*100)/100,purchases:Math.round(r.cmv*100)/100,creditShare:70,simplesRate:8,...SCENARIOS[0]!.values});
  const s=taxReformSimulation({...v,ticket:r.ticket});
  const verdict=s.best==='empate'?'As duas opções resultam em carga equivalente.':s.best==='regular'?`O regime regular de IBS/CBS tende a economizar ${money(s.difference)}/mês (${s.points.toFixed(2).replace('.',',')} p.p. de margem).`:`Permanecer no Simples tende a custar ${money(-s.difference)}/mês a menos (${(-s.points).toFixed(2).replace('.',',')} p.p. de margem).`;
  const turning=s.needed===null?'Informe as compras para calcular o ponto de virada.':s.needed<=0?'O regime regular já empata sem nenhum crédito de compras.':s.needed>100?'O regime regular não compensa nem com 100% das compras gerando crédito.':`O regime regular empata quando ${s.needed.toFixed(0)}% das compras geram crédito.`;
  return <section className="admin-section"><h2>Simulador da reforma tributária · CBS/IBS</h2>
    <p className="text-sm text-muted-foreground mb-4">Compara o Simples com DAS integral e o Simples com IBS/CBS apurados pelo regime regular. Os campos começam com os valores do mês (faturamento e CMV); os demais são premissas editáveis.</p>
    <div className="flex flex-wrap gap-2 mb-5">{SCENARIOS.map(sc=><Button key={sc.label} size="sm" variant="outline" onClick={()=>setV({...v,...sc.values})}>{sc.label}</Button>)}</div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{FIELDS.map(([key,label,step])=><label className="field" key={key}>{label}<input type="number" min="0" step={step} value={v[key]} onChange={e=>setV({...v,[key]:Math.max(0,Number(e.target.value)||0)})}/></label>)}</div>
    <div className="admin-kpis mt-6">{[['Simples (DAS integral)',money(s.simples)],['Simples + IBS/CBS regular',money(s.hybrid)],['Diferença mensal',`${s.difference>=0?'+':'−'}${money(Math.abs(s.difference))}`],['Impacto por pizza (ticket médio)',`${s.perPizza>=0?'+':'−'}${money(Math.abs(s.perPizza))}`]].map(([l,val])=><article className="kpi" key={l}><span>{l}</span><strong>{val}</strong></article>)}</div>
    <div className="table-scroll"><table className="admin-table"><thead><tr><th>Cenário</th><th>Imposto / mês</th><th>Alíquota efetiva</th></tr></thead><tbody>
      <tr><td>Simples · DAS integral</td><td>{money(s.simples)}</td><td>{pct(s.effSimples)}</td></tr>
      <tr><td>IVA dual líquido (débito − créditos)</td><td>{money(s.ivaNet)}</td><td>{pct(s.effIva)}</td></tr>
      <tr><td>Simples sem parcela IBS/CBS + IVA dual líquido</td><td>{money(s.hybrid)}</td><td>{pct(s.effHybrid)}</td></tr>
    </tbody></table></div>
    <p className="text-sm mt-4"><strong>{verdict}</strong></p>
    <p className="text-sm text-muted-foreground mt-1">{turning}</p>
    <p className="text-xs text-muted-foreground mt-4">Alíquota nominal combinada após redução: {pct(s.rate)} · débito {money(s.debit)} − créditos {money(s.credit)}. Valores informados incluem o tributo (imposto embutido = valor × alíquota ÷ (1 + alíquota)). Em 2027, CBS de 11,3% é o cálculo do TCU a ser fixado pelo Senado e o IBS é de 0,1%; o regime pleno usa estimativa de cerca de 26,5% (CBS + IBS), sujeita à definição final. Simulação gerencial, não é apuração fiscal: confirme com o contador a opção pelo regime regular, os prazos, a redução aplicável e a parcela exata do DAS.</p>
  </section>;
}