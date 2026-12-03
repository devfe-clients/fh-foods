import {describe,it,expect,vi} from 'vitest';
import type {Firestore,Transaction} from 'firebase-admin/firestore';
import {prepareInventory,nextOrderNumber} from '@/lib/inventory.server';
function fixture(stock:number){
 const rows:Record<string,Record<string,unknown>>={'recipes/a_Grande':{productId:'a',size:'Grande',ingredients:[{ingredientId:'massa',quantity:0.25}]},'ingredients/massa':{stock,unitCost:20}};
 const update=vi.fn();
 const db={collection:(name:string)=>({doc:(id:string)=>({path:`${name}/${id}`})})} as unknown as Firestore;
 const tx={get:vi.fn(async(ref:{path:string})=>({exists:Boolean(rows[ref.path]),id:ref.path.split('/')[1],data:()=>rows[ref.path]})),update} as unknown as Transaction;
 return {db,tx,update};
}
describe('consumo transacional',()=>{
 it('demonstração não lê nem altera estoque',async()=>{const f=fixture(0);const result=await prepareInventory(f.db,f.tx,[{productId:'a',size:'Grande',quantity:2}],true);result.write();expect(f.tx.get).not.toHaveBeenCalled();expect(f.update).not.toHaveBeenCalled();expect(result.demand).toEqual({});});
 it('prepara custo histórico e só grava após todos os reads',async()=>{const f=fixture(1);const result=await prepareInventory(f.db,f.tx,[{productId:'a',size:'Grande',quantity:2}],false);expect(f.update).not.toHaveBeenCalled();expect(result.costs).toEqual([5]);result.write();expect(f.update).toHaveBeenCalledWith({path:'ingredients/massa'},{stock:0.5});});
 it('saldo insuficiente não gera nenhuma escrita',async()=>{const f=fixture(0.1);await expect(prepareInventory(f.db,f.tx,[{productId:'a',size:'Grande',quantity:1}],false)).rejects.toThrow('Estoque insuficiente');expect(f.update).not.toHaveBeenCalled();});
 it('contador existente é incrementado',async()=>{const f=fixture(0);vi.mocked(f.tx.get).mockResolvedValueOnce({exists:true,data:()=>({value:40})} as never);expect(await nextOrderNumber(f.db,f.tx)).toBe(41);});
});