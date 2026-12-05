import {describe,expect,it} from 'vitest';
import {INITIAL_DEMO_CREDIT,cashShiftTotals,demoDebit,marketplaceRoi} from '@/lib/pizza';
import {isPublicDemo} from '@/lib/demo-catalog';

describe('demonstração local, caixa cego e economia de marketplaces',()=>{
  it('inicia a carteira com quinhentos reais e debita o total em centavos',()=>{
    expect(INITIAL_DEMO_CREDIT).toBe(500);
    expect(demoDebit(500,129.9)).toBe(370.1);
  });
  it('não permite gastar acima do saldo local',()=>expect(()=>demoDebit(20,20.01)).toThrow('Saldo de demonstração insuficiente'));
  it('a degustação é pública sem liberar páginas de operação',()=>{
    expect(isPublicDemo('/cardapio',{demo:true})).toBe(true);
    expect(isPublicDemo('/carrinho',{demo:true})).toBe(true);
    expect(isPublicDemo('/cardapio',{})).toBe(false);
    expect(isPublicDemo('/gestao',{demo:true})).toBe(false);
  });
  it('fecha o caixa cego pela abertura, dinheiro vendido e sangrias',()=>{
    expect(cashShiftTotals(100,350,[50],390)).toEqual({withdrawals:50,expected:400,counted:390,difference:-10});
  });
  it('calcula separadamente iFood e 99Food e desconta a mensalidade',()=>{
    expect(marketplaceRoi({ifoodOrders:100,food99Orders:50,ticket:50,ifoodRate:20,food99Rate:15,migrationRate:40,monthlyCost:65.9})).toEqual({ifoodCost:1000,food99Cost:375,currentCost:1375,grossSaving:550,netSaving:484.1,annualSaving:5809.2,migratedOrders:60});
  });
});
