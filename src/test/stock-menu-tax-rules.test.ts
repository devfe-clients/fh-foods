import {describe,it,expect} from 'vitest';
import {criticalIngredients,financeReport,isCritical,menuDiagnosis,restockList,restockMessage,taxReformSimulation,wasteImpact,type TaxReformInput} from '@/lib/pizza';

describe('estoque crítico e reposição',()=>{
 const insumos=[
  {name:'Mussarela',unit:'kg',stock:2,minimum:5},
  {name:'Manjericão',unit:'kg',stock:1,minimum:1},
  {name:'Tomate',unit:'kg',stock:10,minimum:5},
  {name:'Caixa de pizza',unit:'un',stock:0,minimum:0},
 ];
 it('considera crítico o saldo igual ou abaixo do mínimo e ignora insumo sem mínimo',()=>{
  expect(isCritical({stock:1,minimum:1})).toBe(true);
  expect(isCritical({stock:0,minimum:0})).toBe(false);
  expect(criticalIngredients(insumos).map(i=>i.name)).toEqual(['Mussarela','Manjericão']);
 });
 it('calcula o déficit até o mínimo e ordena por nome',()=>{
  const lista=restockList(insumos);
  expect(lista.map(i=>[i.name,i.quantity])).toEqual([['Mussarela',3]]);
  const dobro=restockList(insumos,2);
  expect(dobro.map(i=>[i.name,i.quantity])).toEqual([['Manjericão',1],['Mussarela',8]]);
 });
 it('arredonda para cima: inteiro em unidades e milésimo nas demais, sem ruído de ponto flutuante',()=>{
  expect(restockList([{name:'Caixa',unit:'un',stock:3.4,minimum:10}])[0]?.quantity).toBe(7);
  expect(restockList([{name:'Orégano',unit:'kg',stock:0.993,minimum:1}])[0]?.quantity).toBe(0.007);
 });
 it('gera a mensagem pronta para o fornecedor',()=>{
  expect(restockMessage('FH Foods',[{name:'Mussarela',unit:'kg',quantity:15},{name:'Caixa de pizza',unit:'un',quantity:20}])).toBe(
   'Olá, pedido de reposição FH Foods:\n\n- 15 kg Mussarela\n- 20 un Caixa de pizza\n\nObrigado!',
  );
 });
});

describe('perdas e desperdício',()=>{
 it('calcula custo, novo saldo e falta quando a perda excede o saldo',()=>{
  const r=wasteImpact({a:2,b:0.5},{a:{stock:5,unitCost:10},b:{stock:0.2,unitCost:40}});
  expect(r.cost).toBe(40);
  expect(r.next).toEqual({a:3,b:0});
  expect(r.shortfall).toEqual({b:0.3});
 });
 it('ignora insumo ausente do cadastro',()=>{
  expect(wasteImpact({z:1},{})).toEqual({cost:0,next:{},shortfall:{}});
 });
 it('entra no resultado gerencial e nos insights, sem afetar chamadas antigas',()=>{
  const orders=[{total:100,created_at:'2026-11-10T15:00:00.000Z',status:'entregue',items:[{productId:'p',name:'Calabresa',quantity:1,unitPrice:100,unitCost:30}]}];
  const products=[{id:'p',cost:30}];
  const waste=[
   {cost:10,created_at:'2026-11-12T12:00:00.000Z',reason:'Vencimento'},
   {cost:5.5,created_at:'2026-11-13T12:00:00.000Z',reason:'Massa queimada'},
   {cost:99,created_at:'2026-10-30T12:00:00.000Z',reason:'Vencimento'},
  ];
  const r=financeReport(orders,[],products,'2026-11',waste);
  expect(r.wasteCost).toBe(15.5);
  expect(r.wasteByReason).toEqual({Vencimento:10,'Massa queimada':5.5});
  expect(r.profit).toBe(54.5);
  expect(r.insights.some(i=>i.includes('Perdas somam'))).toBe(true);
  const semPerdas=financeReport(orders,[],products,'2026-11');
  expect(semPerdas.wasteCost).toBe(0);
  expect(semPerdas.profit).toBe(70);
 });
});

describe('diagnóstico de cardápio',()=>{
 const from='2026-11-01T00:00:00.000Z',to='2026-12-01T00:00:00.000Z';
 const products=[
  {id:'cal',name:'Calabresa',price:50,cost:15,category:'Clássicas',active:true},
  {id:'mar',name:'Margherita',price:50,cost:25,category:'Clássicas',active:true},
  {id:'tru',name:'Trufa',price:80,cost:20,category:'Autorais',active:true},
  {id:'bev',name:'Refrigerante',price:8,cost:2,category:'Bebidas',active:true},
 ];
 const line=(productId:string,quantity:number,unitPrice:number,unitCost:number)=>({productId,name:productId,quantity,unitPrice,unitCost,size:'Grande'});
 const orders=[
  {total:1000,created_at:'2026-11-05T12:00:00.000Z',status:'entregue',items:[line('cal',20,50,15)]},
  {total:200,created_at:'2026-11-06T12:00:00.000Z',status:'entregue',items:[line('mar',4,50,25),line('bev',10,8,2)]},
  {total:5000,created_at:'2026-11-07T12:00:00.000Z',status:'cancelado',items:[line('cal',100,50,15)]},
  {total:500,created_at:'2026-10-31T23:59:59.999Z',status:'entregue',items:[line('cal',10,50,15)]},
 ];
 it('classifica, projeta o ganho mensal e ordena pelo maior potencial',()=>{
  const r=menuDiagnosis(orders,products,from,to);
  expect(r.days).toBe(30);
  expect(r.items.map(i=>i.productId)).toEqual(['cal','mar','tru']);
  const cal=r.items[0];
  expect(cal?.group).toBe('Estrela');
  expect(cal?.qty).toBe(20);
  expect(cal?.marginPct).toBeCloseTo(70,5);
  expect(cal?.gain).toBeCloseTo(25.2,2);
  expect(cal?.text).toContain('estrela');
  expect(r.totalGain).toBeCloseTo(25.2,2);
 });
 it('ignora cancelados, bebidas e vendas fora do período',()=>{
  const r=menuDiagnosis(orders,products,from,to);
  expect(r.items.find(i=>i.productId==='bev')).toBeUndefined();
  expect(r.items.find(i=>i.productId==='cal')?.qty).toBe(20);
 });
 it('marca baixa rentabilidade e produto sem vendas com margem alta como baixa visibilidade',()=>{
  const r=menuDiagnosis(orders,products,from,to);
  expect(r.items.find(i=>i.productId==='mar')?.group).toBe('Baixa rentabilidade');
  const tru=r.items.find(i=>i.productId==='tru');
  expect(tru?.group).toBe('Sem vendas');
  expect(tru?.text).toContain('visibilidade');
 });
 it('divide quantidade, receita e custo entre os sabores do meio a meio',()=>{
  const meio=[{total:120,created_at:'2026-11-05T12:00:00.000Z',status:'entregue',items:[{...line('cal',2,60,20),secondId:'mar'}]}];
  const r=menuDiagnosis(meio,products,from,to);
  expect(r.items.find(i=>i.productId==='cal')?.qty).toBe(1);
  expect(r.items.find(i=>i.productId==='mar')?.qty).toBe(1);
 });
 it('avisa quando falta custo na ficha',()=>{
  const semCusto=[{total:100,created_at:'2026-11-05T12:00:00.000Z',status:'entregue',items:[line('cal',2,50,0)]}];
  const r=menuDiagnosis(semCusto,[{id:'cal',name:'Calabresa',price:50,cost:0,category:'Clássicas',active:true}],from,to);
  expect(r.items[0]?.group).toBe('Sem custo');
 });
});

describe('simulador da reforma tributária',()=>{
 const base:TaxReformInput={revenue:100000,purchases:40000,creditShare:50,simplesRate:8,dasShare:50,cbs:8.8,ibs:17.7,reduction:0,ticket:60};
 it('regime pleno com crédito parcial: Simples tende a ser melhor',()=>{
  const s=taxReformSimulation(base);
  expect(s.rate).toBeCloseTo(26.5,5);
  expect(s.simples).toBe(8000);
  expect(s.debit).toBeCloseTo(20948.62,2);
  expect(s.credit).toBeCloseTo(4189.72,2);
  expect(s.ivaNet).toBeCloseTo(16758.89,2);
  expect(s.hybrid).toBeCloseTo(20758.89,2);
  expect(s.best).toBe('simples');
  expect(s.perPizza).toBeLessThan(0);
  expect(s.needed).toBeGreaterThan(100);
 });
 it('transição 2027 com muito crédito: regime regular tende a ser melhor',()=>{
  const s=taxReformSimulation({revenue:100000,purchases:90000,creditShare:100,simplesRate:14,dasShare:50,cbs:11.3,ibs:0.1,reduction:0,ticket:60});
  expect(s.hybrid).toBeCloseTo(8023.34,2);
  expect(s.difference).toBeCloseTo(5976.66,2);
  expect(s.best).toBe('regular');
  expect(s.needed).toBeCloseTo(35.1,1);
 });
 it('limita percentuais a 0–100 e trata redução de 100% como alíquota zero',()=>{
  const alto=taxReformSimulation({...base,creditShare:150});
  const cem=taxReformSimulation({...base,creditShare:100});
  expect(alto.credit).toBe(cem.credit);
  const zero=taxReformSimulation({...base,reduction:100});
  expect(zero.rate).toBe(0);
  expect(zero.ivaNet).toBe(0);
  expect(zero.hybrid).toBe(zero.das);
 });
 it('não gera NaN sem faturamento nem compras',()=>{
  const s=taxReformSimulation({...base,revenue:0,purchases:0,ticket:0});
  expect([s.effSimples,s.effIva,s.effHybrid,s.points,s.perPizza].every(Number.isFinite)).toBe(true);
  expect(s.needed).toBeNull();
 });
});