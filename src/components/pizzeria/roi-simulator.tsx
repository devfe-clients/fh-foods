import {useState} from 'react';
import {marketplaceRoi,money} from '@/lib/pizza';

export function MarketplaceRoi(){
  const [ifoodOrders,setIfoodOrders]=useState(100),[food99Orders,setFood99Orders]=useState(50),[ticket,setTicket]=useState(50),[ifoodRate,setIfoodRate]=useState(20),[food99Rate,setFood99Rate]=useState(15),[migrationRate,setMigrationRate]=useState(40),[monthlyCost,setMonthlyCost]=useState(65.9);
  const r=marketplaceRoi({ifoodOrders,food99Orders,ticket,ifoodRate,food99Rate,migrationRate,monthlyCost});
  return <section className="admin-section"><h2>Economia ao migrar pedidos para o canal próprio</h2><p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">Compare iFood e 99Food com taxas editáveis e estime quanto deixa de ir para comissões ao trazer parte dos pedidos para o seu cardápio.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <label className="field">Pedidos iFood / mês<input type="number" min="0" step="1" value={ifoodOrders} onChange={e=>setIfoodOrders(Number(e.target.value))}/></label>
      <label className="field">Comissão iFood (%)<input type="number" min="0" max="100" step="0.1" value={ifoodRate} onChange={e=>setIfoodRate(Number(e.target.value))}/></label>
      <label className="field">Pedidos 99Food / mês<input type="number" min="0" step="1" value={food99Orders} onChange={e=>setFood99Orders(Number(e.target.value))}/></label>
      <label className="field">Comissão 99Food (%)<input type="number" min="0" max="100" step="0.1" value={food99Rate} onChange={e=>setFood99Rate(Number(e.target.value))}/></label>
      <label className="field">Ticket médio dos canais<input type="number" min="0" step="0.01" value={ticket} onChange={e=>setTicket(Number(e.target.value))}/></label>
      <label className="field">Pedidos migrados (%)<input type="number" min="0" max="100" step="1" value={migrationRate} onChange={e=>setMigrationRate(Number(e.target.value))}/></label>
      <label className="field">Mensalidade FH Foods considerada<input type="number" min="0" step="0.01" value={monthlyCost} onChange={e=>setMonthlyCost(Number(e.target.value))}/></label>
    </div>
    <div className="admin-kpis">{[['Comissão iFood',money(r.ifoodCost)],['Comissão 99Food',money(r.food99Cost)],['Economia bruta',money(r.grossSaving)],['Economia líquida / mês',money(r.netSaving)]].map(([label,value])=><article className="kpi" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
    <div className="admin-grid"><p className="text-sm">Hoje, as comissões estimadas somam <strong>{money(r.currentCost)}</strong> por mês.</p><p className="text-sm">Migrando {migrationRate}% ({r.migratedOrders} pedidos), a projeção anual líquida é <strong>{money(r.annualSaving)}</strong>.</p></div>
    <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Simulação gerencial, não cálculo contratual. Inclua na decisão taxas de pagamento, entrega, promoções e eventual licença única; os valores iniciais são apenas exemplos editáveis.</p>
  </section>;
}
