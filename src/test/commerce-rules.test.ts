import {describe,it,expect} from 'vitest';
import {feeTotals,breakEven,driverBalance,inventoryDemand,assertStock,menuEngineering} from '@/lib/pizza';
import {posSchema,recipeSchema,financeConfigSchema,defaultFinanceConfig} from '@/lib/commerce';
describe('financeiro e operação',()=>{
 it('calcula taxa percentual e fixa sem ultrapassar venda',()=>{expect(feeTotals(100,2.8,1)).toEqual({fee:3.8,net:96.2});expect(feeTotals(1,100,5).net).toBe(0);});
 it('equilíbrio usa contribuição e não soma custos fixos duas vezes',()=>expect(breakEven(600,2000,800,100)).toEqual({contribution:0.6,target:1000,orders:10}));
 it('sem contribuição positiva não inventa receita de equilíbrio',()=>expect(breakEven(100,100,120,50).target).toBeNull());
 it('acerto deduz dinheiro recebido da remuneração',()=>expect(driverBalance(14,40,5,320)).toEqual({payout:110,collected:320,balance:-210}));
 it('meio a meio consome metade de cada receita',()=>{const r=inventoryDemand([{productId:'a',secondId:'b',size:'Grande',quantity:2}],[{productId:'a',size:'Grande',ingredients:[{ingredientId:'massa',quantity:0.25}]},{productId:'b',size:'Grande',ingredients:[{ingredientId:'massa',quantity:0.3}]}]);expect(r.demand).toEqual({massa:0.55});expect(r.missing).toEqual([]);});
 it('estoque insuficiente impede baixa',()=>expect(()=>assertStock({massa:2},{massa:1})).toThrow('Estoque insuficiente'));
 it('ficha ausente é sinalizada sem consumo inventado',()=>expect(inventoryDemand([{productId:'a',size:'Grande',quantity:1}],[])).toEqual({demand:{},missing:['a (Grande)']}));
 it('classifica popularidade e contribuição por unidade',()=>expect(menuEngineering([{name:'A',qty:10,revenue:100,margin:80},{name:'B',qty:2,revenue:100,margin:10}]).map(p=>p.group)).toEqual(['Estrela','Baixa rentabilidade']));
 it('ficha não permite repetir insumo',()=>expect(recipeSchema.safeParse({productId:'a',size:'Grande',ingredients:[{ingredientId:'x',quantity:1},{ingredientId:'x',quantity:2}]}).success).toBe(false));
 it('taxas não podem exceder cem por cento',()=>expect(financeConfigSchema.safeParse({...defaultFinanceConfig,fees:{...defaultFinanceConfig.fees,pix:{percentage:101,fixed:0,days:0}}}).success).toBe(false));
 it('pedido de entrega exige contato e endereço',()=>expect(posSchema.safeParse({name:'Teste',phone:'',address:'',method:'entrega',paymentMethod:'pix',cashReceived:0,items:[{productId:'a',size:'Grande',crust:'Tradicional',quantity:1,notes:''}],requestId:'11111111-1111-4111-8111-111111111111'}).success).toBe(false));
});