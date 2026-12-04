import { z } from 'zod';
import pepperoni from '@/assets/pizza-hero.jpg';
import margherita from '@/assets/margherita.jpg';
import calabresa from '@/assets/calabresa.jpg';
export const images: {pepperoni:string;margherita:string;calabresa:string;[key:string]:string} = { pepperoni,margherita,calabresa };
export const money = (value:number) => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value);
export const head = (title:string,description:string) => ({meta:[{title:`${title} | FH Foods`},{name:'description',content:description},{property:'og:title',content:`${title} | FH Foods`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]});
export const itemSchema = z.object({productId:z.string().min(1),secondId:z.string().min(1).optional(),size:z.enum(['Broto','Grande','Família']),crust:z.enum(['Tradicional','Catupiry','Pão de alho']),drinkId:z.string().min(1).optional(),quantity:z.number().int().min(1).max(20),notes:z.string().max(500)});
export type CartItem = z.infer<typeof itemSchema> & {key:string;name:string;image:string;unitPrice:number};
export const checkoutSchema = z.object({name:z.string().trim().min(3,'Informe seu nome').max(100),phone:z.union([z.string().regex(/^\d{10,11}$/,'Informe um telefone com DDD'),z.literal('')]),address:z.string().trim().max(300),method:z.enum(['retirada','entrega','mesa']),tableId:z.string().min(1).optional(),zoneId:z.string().min(1).optional(),scheduledAt:z.string().datetime().optional(),clubId:z.string().min(1).optional(),clubToken:z.string().min(1).optional(),useClub:z.boolean().default(false),people:z.number().int().min(1).max(30).default(1),coupon:z.string().trim().max(30),redeem:z.boolean().optional(),items:z.array(itemSchema).min(1).max(30)})
  .refine(x=>x.method!=='entrega'||x.address.length>=8,{message:'Informe o endereço completo',path:['address']})
  .refine(x=>x.method==='mesa'||x.phone.length>0,{message:'Informe um telefone com DDD',path:['phone']})
  .refine(x=>x.method!=='mesa'||!!x.tableId,{message:'Mesa não identificada',path:['tableId']});
/** Valor por pessoa, arredondado para cima no centavo para a conta sempre fechar. */
export function splitBill(total:number,people:number){const n=Math.max(1,Math.floor(people));return Math.ceil(Math.round(total*100)/n)/100;}
export function waLink(phone:string,text:string){const digits=phone.replace(/\D/g,'');const to=digits?(digits.length<=11?`55${digits}`:digits):'';return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;}
type OrderLike={phone:string;customer_name:string;total:number|string;created_at:string;status:string};
export function customerStats(orders:OrderLike[],now=new Date()){const map=new Map<string,{phone:string;name:string;orders:number;spent:number;last:string}>();for(const o of orders){if(o.status==='cancelado'||!o.phone)continue;const c=map.get(o.phone)??{phone:o.phone,name:o.customer_name,orders:0,spent:0,last:o.created_at};c.orders++;c.spent=Math.round((c.spent+Number(o.total))*100)/100;if(o.created_at>c.last){c.last=o.created_at;c.name=o.customer_name;}map.set(o.phone,c);}return [...map.values()].map(c=>({...c,ticket:Math.round(c.spent/c.orders*100)/100,daysAway:Math.floor((now.getTime()-new Date(c.last).getTime())/86400000)})).sort((a,b)=>b.spent-a.spent);}
export function itemPrice(first:number,second:number|undefined,size:string,crust:string,drink=0){ const multiplier=size==='Broto'?0.75:size==='Família'?1.25:1; return Math.round((Math.max(first,second??0)*multiplier+(crust==='Catupiry'?12:crust==='Pão de alho'?19.9:0)+drink)*100)/100; }
export function withinHours(opens:string,closes:string,time:string){return opens<=closes?time>=opens&&time<closes:time>=opens||time<closes;}

export const orderSteps=['recebido','preparando','em rota','entregue'] as const;
export const allStatuses=['recebido','preparando','pronto','em rota','entregue','cancelado'] as const;
export type OrderStatus=typeof allStatuses[number];
export const statusLabel=(s:string)=>({recebido:'Pedido confirmado',preparando:'Preparando',pronto:'Pronto para retirada','em rota':'Em rota de entrega',entregue:'Entregue','concluído':'Entregue',cancelado:'Cancelado'} as Record<string,string>)[s]??s;
export function earnedPoints(total:number,perReal:number){return Math.max(0,Math.floor(total*perReal));}
export function redeemable(points:number,rewardPoints:number,enabled:boolean){return enabled&&rewardPoints>0&&points>=rewardPoints;}

export const FAVORITE_KEY='fhtech:favorite';
export const INITIAL_DEMO_CREDIT=500;
/** Débito apenas da carteira local de demonstração; nunca representa pagamento ou pedido real. */
export function demoDebit(balance:number,total:number){
  if(!Number.isFinite(balance)||!Number.isFinite(total)||total<0||total>balance)throw new Error('Saldo de demonstração insuficiente');
  return Math.round((balance-total)*100)/100;
}
export function cashShiftTotals(openingFloat:number,cashSales:number,withdrawals:number[],countedCash:number|null=null){
  const taken=withdrawals.reduce((n,value)=>n+value,0),expected=Math.round((openingFloat+cashSales-taken)*100)/100;
  return {withdrawals:Math.round(taken*100)/100,expected,counted:countedCash,difference:countedCash===null?null:Math.round((countedCash-expected)*100)/100};
}
export type MarketplaceRoiInput={ifoodOrders:number;food99Orders:number;ticket:number;ifoodRate:number;food99Rate:number;migrationRate:number;monthlyCost:number};
/** Estimativa gerencial editável; não presume as taxas contratuais de nenhum marketplace. */
export function marketplaceRoi(i:MarketplaceRoiInput){
  const positive=(n:number)=>Number.isFinite(n)?Math.max(0,n):0,rate=(n:number)=>Math.min(100,positive(n)),r2=(n:number)=>Math.round(n*100)/100;
  const ifoodCost=positive(i.ifoodOrders)*positive(i.ticket)*rate(i.ifoodRate)/100,food99Cost=positive(i.food99Orders)*positive(i.ticket)*rate(i.food99Rate)/100;
  const currentCost=ifoodCost+food99Cost,grossSaving=currentCost*rate(i.migrationRate)/100,netSaving=grossSaving-positive(i.monthlyCost);
  return {ifoodCost:r2(ifoodCost),food99Cost:r2(food99Cost),currentCost:r2(currentCost),grossSaving:r2(grossSaving),netSaving:r2(netSaving),annualSaving:r2(netSaving*12),migratedOrders:Math.round((positive(i.ifoodOrders)+positive(i.food99Orders))*rate(i.migrationRate)/100)};
}

export const serviceReviewSchema=z.object({orderId:z.string().min(1),token:z.string().min(1),courtesy:z.number().int().min(1).max(5),speed:z.number().int().min(1).max(5),experience:z.number().int().min(1).max(5),message:z.string().trim().max(1000)});
export const settlementSchema=z.object({id:z.string().min(1),sessionId:z.string().min(1),subtotal:z.number().min(0),servicePercentage:z.number().min(0).max(100),people:z.number().int().min(1).max(30)});
export function billTotals(subtotal:number,servicePercentage:number){const service=Math.round(subtotal*servicePercentage)/100;return {subtotal,service,total:Math.round((subtotal+service)*100)/100};}

export function demandEstimate(count:number,mode='auto'){const level=mode==='auto'?(count>=8?'overload':count>=4?'busy':'normal'):mode;return level==='overload'?{min:60,max:85,level}:level==='busy'?{min:40,max:60,level}:{min:25,max:40,level:'normal'};}
export function deliveryFee(subtotal:number,fee:number,freeMinimum:number,clubFree=false){return clubFree||(freeMinimum>0&&subtotal>=freeMinimum)?0:fee;}
export function platformFee(prices:number[],mode:string,percentage:number,monthly:number){return Math.round((mode==='monthly'?monthly:prices.reduce((n,p)=>n+p,0)*percentage/100)*100)/100;}
export function scheduleValid(iso:string,opens:string,closes:string,now=new Date()){const at=new Date(iso);const delta=at.getTime()-now.getTime();if(!Number.isFinite(delta)||delta<60*60000||delta>7*86400000)return false;const time=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hour12:false}).format(at);return withinHours(opens,closes,time);}
export function kitchenReady(scheduled:string|null,now=Date.now()){return !scheduled||new Date(scheduled).getTime()<=now+35*60000;}
export function clubCreditValue(lines:{productId:string;secondId?:string|undefined;size:string;quantity:number;unitPrice:number}[],products:{id:string;price:number}[],eligible:string[]){let credits=0,discount=0;for(const line of lines){if(line.size!=='Grande'||!eligible.includes(line.productId)||(line.secondId&&!eligible.includes(line.secondId)))continue;const first=products.find(p=>p.id===line.productId);const second=products.find(p=>p.id===line.secondId);if(!first)continue;credits+=line.quantity;discount+=Math.max(Number(first.price),Number(second?.price??0))*line.quantity;}return {credits,discount:Math.round(discount*100)/100};}

/* ===== Relatórios financeiros (regras puras) ===== */
export type FinOrder={total:number|string;discount?:number|string;created_at:string;status?:string;is_demo?:boolean;delivery_method?:string;items?:unknown;payment_method?:string|null;payment_status?:string;payment_fee?:number|null;inventory_missing?:string[]};
export type FinExpense={amount:number|string;category?:string;spent_on:string};
export type FinWaste={cost:number|string;created_at:string;reason?:string};
const WEEKDAYS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
export function financeReport(orders:FinOrder[],expenses:FinExpense[],products:{id:string;cost?:number|string}[],period:string,waste:FinWaste[]=[]){
  const valid=orders.filter(o=>o.status!=='cancelado');
  const cur=valid.filter(o=>o.created_at.startsWith(period));
  const net=cur.reduce((n,o)=>n+Number(o.total),0);
  const discounts=cur.reduce((n,o)=>n+Number(o.discount??0),0);
  const gross=net+discounts;
  const cost=new Map(products.map(p=>[p.id,Number(p.cost??0)]));
  let cmv=0;const prod:Record<string,{qty:number;revenue:number;margin:number}>={};
  for(const o of cur){if(!Array.isArray(o.items))continue;for(const raw of o.items){const i=raw as Record<string,unknown>;const q=Number(i['quantity']??0),unit=Number(i['unitPrice']??0),c=Number(i['unitCost']??cost.get(String(i['productId']))??0)*q;cmv+=c;const k=String(i['name']??'Item');const r=(prod[k]??={qty:0,revenue:0,margin:0});r.qty+=q;r.revenue+=unit*q;r.margin+=unit*q-c;}}
  const exp=expenses.filter(e=>e.spent_on.startsWith(period));const opex=exp.reduce((n,e)=>n+Number(e.amount),0);
  const byCategory:Record<string,number>={};exp.forEach(e=>{const k=e.category||'Outros';byCategory[k]=(byCategory[k]??0)+Number(e.amount);});
  const fees=cur.reduce((n,o)=>n+Number(o.payment_fee??0),0);
  const wasteRows=waste.filter(w=>w.created_at.startsWith(period));const wasteCost=Math.round(wasteRows.reduce((n,w)=>n+Number(w.cost),0)*100)/100;const wasteByReason:Record<string,number>={};wasteRows.forEach(w=>{const k=w.reason||'Outros';wasteByReason[k]=Math.round(((wasteByReason[k]??0)+Number(w.cost))*100)/100;});
  const profit=net-cmv-opex-fees-wasteCost;
  const weekday=WEEKDAYS.map(name=>({name,total:0,count:0}));const hours=Array.from({length:24},(_,h)=>({hour:h,total:0,count:0}));const days:Record<string,number>={};const channels:Record<string,number>={};
  for(const o of cur){const d=new Date(o.created_at);const t=Number(o.total);const w=weekday[d.getDay()],h=hours[d.getHours()];if(w){w.total+=t;w.count++;}if(h){h.total+=t;h.count++;}const day=o.created_at.slice(0,10);days[day]=(days[day]??0)+t;const ch=o.delivery_method||'outro';channels[ch]=(channels[ch]??0)+t;}
  const months:{month:string;total:number}[]=[];const base=new Date(`${period}-01T12:00:00Z`);for(let i=5;i>=0;i--){const m=new Date(base);m.setUTCMonth(m.getUTCMonth()-i);const key=m.toISOString().slice(0,7);months.push({month:key,total:valid.filter(o=>o.created_at.startsWith(key)).reduce((n,o)=>n+Number(o.total),0)});}
  const sorted=Object.entries(prod).map(([name,v])=>({name,...v})).sort((a,b)=>b.revenue-a.revenue);const totalRev=sorted.reduce((n,p)=>n+p.revenue,0);let acc=0;
  const abc=sorted.map(p=>{acc+=p.revenue;const share=totalRev?acc/totalRev:0;return {...p,cls:(share<=0.8||acc===p.revenue?'A':share<=0.95?'B':'C') as 'A'|'B'|'C'};});
  const prev=months[4]?.total??0;const growth=prev?(net-prev)/prev*100:null;
  const ticket=cur.length?net/cur.length:0;
  const dayList=Object.entries(days).sort((a,b)=>b[1]-a[1]);
  const bestWeekday=[...weekday].sort((a,b)=>b.total-a.total)[0]??{name:'—',total:0,count:0};const worstWeekday=[...weekday].filter(w=>w.count).sort((a,b)=>a.total-b.total)[0];
  const peak=[...hours].sort((a,b)=>b.total-a.total)[0]??{hour:0,total:0,count:0};
  const bestMonth=[...months].sort((a,b)=>b.total-a.total)[0]??{month:period,total:0};
  const insights:string[]=[];
  if(!cur.length)insights.push('Sem vendas no período. Registre pedidos para gerar análises.');
  else{
    if(growth!==null)insights.push(growth>=0?`Faturamento ${growth.toFixed(1)}% acima do mês anterior. Mantenha as ações que funcionaram.`:`Faturamento ${Math.abs(growth).toFixed(1)}% abaixo do mês anterior. Considere um cupom de retorno para clientes inativos.`);
    if(worstWeekday&&worstWeekday.name!==bestWeekday.name)insights.push(`${worstWeekday.name} é o dia mais fraco. Uma promoção exclusiva nesse dia pode equilibrar a semana.`);
    insights.push(`Pico às ${String(peak.hour).padStart(2,'0')}h: reforce a equipe e a massa pronta nesse horário.`);
    const gm=net?(net-cmv)/net*100:0;if(cmv>0&&gm<60)insights.push(`Margem bruta de ${gm.toFixed(1)}%: revise custos de insumos ou preços dos itens de menor margem.`);
    if(gross&&discounts/gross>0.1)insights.push(`Descontos consomem ${(discounts/gross*100).toFixed(1)}% do bruto. Avalie limitar cupons.`);
if(net&&opex/net>0.4)insights.push(`Despesas representam ${(opex/net*100).toFixed(1)}% da receita. Revise as maiores categorias de gasto.`);
    if(net&&wasteCost/net>0.02){const top=Object.entries(wasteByReason).sort((a,b)=>b[1]-a[1])[0];insights.push(`Perdas somam R$ ${wasteCost.toFixed(2).replace('.',',')} (${(wasteCost/net*100).toFixed(1)}% da receita)${top?`; maior motivo: ${top[0]}`:''}. Reforce treinamento e conferência nesse ponto.`);}    const low=[...sorted].filter(p=>p.revenue>0).sort((a,b)=>a.margin/a.revenue-b.margin/b.revenue)[0];if(low&&cmv>0)insights.push(`${low.name} tem a menor margem do cardápio.`);
    if(ticket>0)insights.push(`Ticket médio de R$ ${ticket.toFixed(2).replace('.',',')}. Sugira bebida ou borda recheada para aumentá-lo.`);
  }
    return {gross,discounts,net,cmv,opex,fees,wasteCost,wasteByReason,profit,margin:net?profit/net*100:0,ticket,count:cur.length,growth,byCategory,weekday,hours,months,abc,channels,bestDay:dayList[0]??null,worstDay:dayList[dayList.length-1]??null,bestWeekday,peak,bestMonth,insights};
}

export function feeTotals(total:number,percentage:number,fixed:number){const fee=Math.min(total,Math.round((total*percentage/100+fixed)*100)/100);return {fee,net:Math.round((total-fee)*100)/100};}
export function breakEven(fixed:number,revenue:number,variableCosts:number,ticket:number){const contribution=revenue>0?(revenue-variableCosts)/revenue:0;const target=contribution>0?Math.round(fixed/contribution*100)/100:null;return {contribution,target,orders:target!==null&&ticket>0?Math.ceil(target/ticket):null};}
export function menuEngineering<T extends {name:string;qty:number;revenue:number;margin:number}>(rows:T[]){const qty=rows.length?rows.reduce((n,r)=>n+r.qty,0)/rows.length:0;const sold=rows.reduce((n,r)=>n+r.qty,0);const margin=sold?rows.reduce((n,r)=>n+r.margin,0)/sold:0;return rows.map(r=>{const popular=r.qty>=qty,profitable=(r.qty?r.margin/r.qty:0)>=margin;return {...r,group:popular?(profitable?'Estrela':'Cavalo de batalha'):(profitable?'Quebra-cabeça':'Baixa rentabilidade')};});}
export function driverBalance(count:number,daily:number,perDelivery:number,collected:number){const payout=Math.round((daily+count*perDelivery)*100)/100;return {payout,collected,balance:Math.round((payout-collected)*100)/100};}
export function inventoryDemand(lines:{productId:string;secondId?:string|null|undefined;drinkId?:string|null|undefined;size:string;quantity:number}[],recipes:{productId:string;size:string;ingredients:{ingredientId:string;quantity:number}[]}[]){const demand=new Map<string,number>();const missing=new Set<string>();for(const l of lines){const portions=[{id:l.productId,size:l.size,q:l.quantity*(l.secondId?.length?0.5:1)},...(l.secondId?[{id:l.secondId,size:l.size,q:l.quantity*0.5}]:[]),...(l.drinkId?[{id:l.drinkId,size:'Grande',q:l.quantity}]:[])];for(const p of portions){const recipe=recipes.find(r=>r.productId===p.id&&r.size===p.size);if(!recipe){missing.add(`${p.id} (${p.size})`);continue;}for(const i of recipe.ingredients)demand.set(i.ingredientId,Math.round(((demand.get(i.ingredientId)??0)+i.quantity*p.q)*1000000)/1000000);}}return {demand:Object.fromEntries(demand),missing:[...missing]};}
export function assertStock(demand:Record<string,number>,stock:Record<string,number>){for(const [id,q] of Object.entries(demand))if(q>(stock[id]??0))throw new Error('Estoque insuficiente para este pedido');}

/* ===== Estoque crítico, reposição e perdas (regras puras) ===== */
export function isCritical(i:{stock:number;minimum:number}){return i.minimum>0&&i.stock<=i.minimum;}
export function criticalIngredients<T extends {stock:number;minimum:number}>(list:T[]){return list.filter(isCritical);}
const ceilTo=(n:number,step:number)=>Math.ceil(Math.round(n/step*1e6)/1e6)*step;
/** Déficit = mínimo × cobertura − saldo, arredondado para cima (inteiro para 'un', milésimo para os demais). */
export function restockList<T extends {name:string;unit:string;stock:number;minimum:number}>(list:T[],cover=1){
  return list.filter(i=>i.minimum>0).map(i=>{const raw=Math.round((i.minimum*cover-i.stock)*1e6)/1e6;return {...i,quantity:Math.round(ceilTo(raw,i.unit==='un'?1:0.001)*1000)/1000};}).filter(i=>i.quantity>0).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
}
export function restockMessage(store:string,items:{name:string;unit:string;quantity:number}[]){const n=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:3});return [`Olá, pedido de reposição ${store}:`,'',...items.map(i=>`- ${n.format(i.quantity)} ${i.unit} ${i.name}`),'','Obrigado!'].join('\n');}
/** Custo e novo saldo de uma perda. O saldo nunca fica negativo; a falta é registrada em shortfall. */
export function wasteImpact(demand:Record<string,number>,ingredients:Record<string,{stock:number;unitCost:number}>){
  let cost=0;const next:Record<string,number>={};const shortfall:Record<string,number>={};
  for(const [id,q] of Object.entries(demand)){const ing=ingredients[id];if(!ing)continue;cost+=q*ing.unitCost;next[id]=Math.round(Math.max(0,ing.stock-q)*1e6)/1e6;const lack=Math.round((q-ing.stock)*1e6)/1e6;if(lack>0)shortfall[id]=lack;}
  return {cost:Math.round(cost*100)/100,next,shortfall};
}

/* ===== Diagnóstico de cardápio (regras puras) ===== */
export type DiagnosisProduct={id:string;name:string;price:number|string;cost?:number|string;category?:string;active?:boolean};
export type DiagnosisItem={productId:string;name:string;group:string;qty:number;share:number;revenue:number;marginPct:number|null;gain:number|null;text:string};
/**
 * Cruza volume × custo histórico da ficha (unitCost gravado no pedido) × preço praticado.
 * Heurística de sensibilidade a preço (queda de volume = elasticidade × variação %), não é previsão estatística.
 * Meio a meio divide quantidade, receita e custo igualmente entre os dois sabores.
 */
export function menuDiagnosis(orders:FinOrder[],products:DiagnosisProduct[],from:string,to:string,elasticity=0.5){
  const days=Math.max(1,(new Date(to).getTime()-new Date(from).getTime())/86400000),scale=30/days;
  const info=new Map(products.map(p=>[p.id,p]));
  const sold=new Map<string,{qty:number;revenue:number;cost:number}>();
  for(const o of orders){
    if(o.status==='cancelado'||o.created_at<from||o.created_at>=to||!Array.isArray(o.items))continue;
    for(const raw of o.items){
      const i=raw as Record<string,unknown>,q=Number(i['quantity']??0);if(!(q>0))continue;
      const first=String(i['productId']??''),second=i['secondId'];const ids=typeof second==='string'&&second?[first,second]:[first];
      const part=q/ids.length,unit=Number(i['unitPrice']??0),cost=Number(i['unitCost']??info.get(first)?.cost??0);
      for(const id of ids){const r=sold.get(id)??{qty:0,revenue:0,cost:0};r.qty+=part;r.revenue+=unit*part;r.cost+=cost*part;sold.set(id,r);}
    }
  }
  const rows=[...sold].flatMap(([id,r])=>{const p=info.get(id);return p&&p.category!=='Bebidas'?[{id,name:p.name,qty:r.qty,revenue:r.revenue,margin:r.revenue-r.cost,cost:r.cost}]:[];});
  const totalQty=rows.reduce((n,r)=>n+r.qty,0),totalRevenue=rows.reduce((n,r)=>n+r.revenue,0),avgMargin=totalRevenue?rows.reduce((n,r)=>n+r.margin,0)/totalRevenue*100:0;
  const f=(n:number,d=0)=>n.toFixed(d).replace('.',',');
  const items:DiagnosisItem[]=menuEngineering(rows).map(r=>{
    const unit=r.qty?r.revenue/r.qty:0,unitMargin=r.qty?r.margin/r.qty:0,marginPct=r.revenue?r.margin/r.revenue*100:0,share=totalQty?r.qty/totalQty*100:0;
    const step=Math.max(1,Math.round(unit*0.04)),drop=unit?Math.min(1,elasticity*step/unit):0;
    const projected=((unitMargin+step)*r.qty*(1-drop)-r.margin)*scale,gain=projected>0?Math.round(projected*100)/100:null;
    const sample=r.qty<5?' Poucas vendas no período; use como indicação.':'';
    let text:string,value:number|null=null,group=r.group;
    if(r.cost<=0){group='Sem custo';text='Sem custo na ficha técnica: cadastre a ficha para calcular a margem.';}
    else if(marginPct<0)text=`Vende abaixo do custo (margem de ${f(marginPct)}%). Corrija preço ou ficha com prioridade.`;
    else if(r.group==='Estrela'){value=gain;text=gain?`Produto estrela com margem de ${f(marginPct)}%. Um aumento de ${money(step)} (+${f(step/unit*100,1)}%) tende a gerar +${money(gain)}/mês, com queda estimada de ${f(drop*100,1)}% no volume.`:`Produto estrela com margem de ${f(marginPct)}%. Um reajuste não compensa na sensibilidade escolhida; mantenha o preço.`;}
    else if(r.group==='Cavalo de batalha'){value=gain;text=`Alta saída (${f(share)}% das vendas) com margem de ${f(marginPct)}%. Revise o custo da ficha${gain?` ou reajuste ${money(step)}: +${money(gain)}/mês estimados`:''}.`;}
    else if(r.group==='Quebra-cabeça')text=`Margem de ${f(marginPct)}%, mas só ${f(share,1)}% das vendas. Sugira selo de destaque e posição no topo do cardápio.`;
    else text=`Baixa saída (${f(share,1)}% das vendas) e margem de ${f(marginPct)}%. Reveja composição e preço, ou retire do cardápio.`;
    return {productId:r.id,name:r.name,group,qty:r.qty,share,revenue:r.revenue,marginPct,gain:value,text:text+sample};
  });
  for(const p of products){
    if(p.active===false||p.category==='Bebidas'||sold.has(p.id))continue;
    const price=Number(p.price),cost=Number(p.cost??0),m=price>0&&cost>0?(price-cost)/price*100:null;
    items.push({productId:p.id,name:p.name,group:'Sem vendas',qty:0,share:0,revenue:0,marginPct:m,gain:null,text:m===null?'Sem vendas e sem custo cadastrado. Cadastre a ficha técnica para avaliar.':m>=avgMargin?`Margem de ${f(m)}% e nenhuma venda no período: baixa visibilidade. Sugira selo de destaque no cardápio.`:`Sem vendas no período e margem de ${f(m)}%. Avalie reformular ou retirar do cardápio.`});
  }
  items.sort((a,b)=>(b.gain??-1)-(a.gain??-1)||b.revenue-a.revenue);
  return {items,days:Math.round(days),totalGain:Math.round(items.reduce((n,i)=>n+(i.gain??0),0)*100)/100,avgMargin};
}

/* ===== Simulador da reforma tributária (regras puras) ===== */
export type TaxReformInput={revenue:number;purchases:number;creditShare:number;simplesRate:number;dasShare:number;cbs:number;ibs:number;reduction:number;ticket:number};
/**
 * Valores informados incluem o tributo: imposto embutido = valor × alíquota ÷ (1 + alíquota).
 * Compara (a) Simples com DAS integral e (b) Simples com IBS/CBS pelo regime regular
 * (DAS sem a parcela substituída + débito − crédito). Simulação gerencial, não apuração fiscal.
 */
export function taxReformSimulation(i:TaxReformInput){
  const clamp=(n:number)=>Math.min(100,Math.max(0,Number.isFinite(n)?n:0)),r2=(n:number)=>Math.round(n*100)/100;
  const rate=(clamp(i.cbs)+clamp(i.ibs))*(1-clamp(i.reduction)/100)/100,embedded=(v:number)=>v*rate/(1+rate);
  const revenue=Math.max(0,i.revenue),purchases=Math.max(0,i.purchases);
  const simples=revenue*clamp(i.simplesRate)/100,debit=embedded(revenue),creditBase=embedded(purchases),credit=creditBase*clamp(i.creditShare)/100;
  const ivaNet=debit-credit,das=simples*(1-clamp(i.dasShare)/100),hybrid=das+ivaNet;
  const eff=(tax:number)=>revenue?tax/revenue*100:0,diff=simples-hybrid;
  return {rate:rate*100,simples:r2(simples),debit:r2(debit),credit:r2(credit),ivaNet:r2(ivaNet),das:r2(das),hybrid:r2(hybrid),effSimples:eff(simples),effIva:eff(ivaNet),effHybrid:eff(hybrid),difference:r2(diff),points:eff(simples)-eff(hybrid),perPizza:r2(i.ticket*(eff(simples)-eff(hybrid))/100),needed:creditBase>0?(das+debit-simples)/creditBase*100:null,best:(Math.abs(diff)<0.005?'empate':diff>0?'regular':'simples') as 'empate'|'regular'|'simples'};
}