import {describe,it,expect} from 'vitest';
import {financeReport} from '@/lib/pizza';
describe('financeReport',()=>{
  it('DRE: lucro = receita líquida - CMV - despesas, ignora cancelados',()=>{
    const r=financeReport([{total:100,discount:10,created_at:'2026-11-03T20:00:00',items:[{productId:'p',quantity:2,unitPrice:50,name:'X'}]},{total:999,created_at:'2026-11-03T20:00:00',status:'cancelado'}],[{amount:20,spent_on:'2026-11-05'}],[{id:'p',cost:15}],'2026-11');
    expect(r.gross).toBe(110);expect(r.cmv).toBe(30);expect(r.profit).toBe(50);
  });
  it('desconta taxas registradas e preserva custo histórico',()=>{
    const r=financeReport([{total:100,payment_fee:3.8,created_at:'2026-11-03T20:00:00',items:[{productId:'p',quantity:1,unitPrice:100,unitCost:20,name:'X'}]}],[{amount:10,spent_on:'2026-11-05'}],[{id:'p',cost:99}],'2026-11');
    expect(r.cmv).toBe(20);expect(r.fees).toBe(3.8);expect(r.profit).toBe(66.2);
  });
});
