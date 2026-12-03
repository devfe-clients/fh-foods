import {it,expect} from 'vitest';
import {writeFileSync} from 'node:fs';
import {createAccountantPdf} from '@/lib/accountant-export';
import {defaultFinanceConfig} from '@/lib/commerce';
it('gera PDF multipágina com demonstrativo e anexos',async()=>{
 const doc=await createAccountantPdf({name:'Loja de teste',config:defaultFinanceConfig,orders:[],products:[],expenses:[{id:'e',description:'Energia',category:'Energia',amount:200,spent_on:'2026-11-01'}]},'2026-11',false);
 const output=doc.output('arraybuffer');writeFileSync('/tmp/finance-export-check.pdf',Buffer.from(output));expect(output.byteLength).toBeGreaterThan(1000);expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(2);
});