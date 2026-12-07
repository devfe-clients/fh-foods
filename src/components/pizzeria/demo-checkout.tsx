import {useState} from 'react';
import {Link} from '@tanstack/react-router';
import {ArrowRight,Check,Pencil,Trash2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Header} from './header';
import {Footer} from './footer';
import {PizzaBuilder} from './pizza-builder';
import {PeoplePicker} from './people-picker';
import {DemoWallet,useDemoWallet} from './demo-wallet';
import {useCart} from './cart-context';
import {demoCatalog} from '@/lib/demo-catalog';
import {money,splitBill,type CartItem} from '@/lib/pizza';
import {ProductImage} from './product-image';
import {isPlainDemoProduct} from '@/data/demo-products';

/** Deliberately imports no server functions: tasting checkout is entirely local. */
export function DemoCheckout(){
  const {items,clear,remove}=useCart();
  const wallet=useDemoWallet();
  const [checkout,setCheckout]=useState(false),[name,setName]=useState(''),[phone,setPhone]=useState(''),[address,setAddress]=useState(''),[method,setMethod]=useState<'retirada'|'entrega'>('retirada'),[people,setPeople]=useState(1),[error,setError]=useState(''),[editing,setEditing]=useState<CartItem|null>(null);
  const [done,setDone]=useState<{total:number;people:number}|null>(null);
  const total=Math.round(items.reduce((n,i)=>n+i.quantity*i.unitPrice,0)*100)/100;
  const back=<Link to="/cardapio" search={{demo:true}}>Voltar ao cardápio <ArrowRight/></Link>;
  return <><Header demo/><DemoWallet/><main className="page-body">
    {done?<section className="success-order"><Check size={50}/><h1>Teste concluído.</h1><p>Simulação feita somente neste navegador.<br/>Nenhum pedido foi enviado à cozinha e nenhuma cobrança foi realizada.</p><p className="mt-4">Total: {money(done.total)}{done.people>1&&` · ${money(splitBill(done.total,done.people))} por pessoa`}</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Button asChild>{back}</Button><Button variant="outline" onClick={()=>{wallet.reset();setDone(null);setCheckout(false);}}>Repor crédito e testar novamente</Button></div></section>:<>
      <span className="eyebrow text-primary">PEDIDO DE TESTE</span><h1 className="page-title mt-3">{checkout?'Quase na sua mesa.':'Seu pedido.'}</h1>
      {!items.length?<div className="empty-state"><p>Seu próximo sabor ainda está no cardápio.</p><Button asChild className="mt-6">{back}</Button></div>:<div className="cart-layout"><div>
        {!checkout?items.map(item=><article className="cart-line" key={item.key}><ProductImage src={item.image} alt={item.name} className="cart-product-image"/><div><h3>{item.quantity} × {item.name}</h3>{!isPlainDemoProduct({id:item.productId,category:demoCatalog.products.find(p=>p.id===item.productId)?.category??''})&&<p>{item.size} · {item.crust}</p>}{item.notes&&<p>{item.notes}</p>}<div className="mt-3 flex gap-2"><Button variant="ghost" size="sm" onClick={()=>setEditing(item)}><Pencil/>Editar</Button><Button variant="ghost" size="sm" onClick={()=>remove(item.key)}><Trash2/>Remover</Button></div></div><strong>{money(item.quantity*item.unitPrice)}</strong></article>):<form id="demo-checkout" onSubmit={e=>{e.preventDefault();setError('');if(name.trim().length<3){setError('Informe um nome com pelo menos 3 caracteres');return;}if(!/^\d{10,11}$/.test(phone.replace(/\D/g,''))){setError('Informe um telefone de teste com DDD');return;}if(method==='entrega'&&address.trim().length<8){setError('Informe um endereço de teste completo');return;}try{wallet.debit(total);setDone({total,people});clear();}catch(e){setError(e instanceof Error?e.message:'Não foi possível concluir a simulação');}}}>
          <div className="choice-row"><Button type="button" variant={method==='retirada'?'default':'outline'} onClick={()=>setMethod('retirada')}>Retirar na casa</Button><Button type="button" variant={method==='entrega'?'default':'outline'} onClick={()=>setMethod('entrega')}>Receber em casa</Button></div>
          <label className="field">Nome de teste<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label className="field">WhatsApp de teste com DDD<input type="tel" required maxLength={20} value={phone} onChange={e=>setPhone(e.target.value)}/></label>
          {method==='entrega'&&<label className="field">Endereço de teste<input required maxLength={300} value={address} onChange={e=>setAddress(e.target.value)}/></label>}
          {error&&<p role="alert" className="form-error">{error}</p>}
        </form>}
        <Button asChild variant="link" className="mt-5">{back}</Button>
      </div><aside className="order-summary"><h3>À sua mesa</h3><div className="summary-row"><span>{items.reduce((n,i)=>n+i.quantity,0)} itens</span><span>{money(total)}</span></div><div className="summary-row"><span>{method==='entrega'?'Entrega simulada':'Retirada'}</span><span>{money(0)}</span></div><div className="summary-row"><strong>Total</strong><strong>{money(total)}</strong></div><div className="summary-row"><span>Saldo após este teste</span><strong className={total>wallet.balance?'text-destructive':'text-success'}>{money(wallet.balance-total)}</strong></div><PeoplePicker people={people} setPeople={setPeople} total={total}/>
        {checkout?<Button form="demo-checkout" type="submit" className="mt-6 h-11 w-full" disabled={!wallet.ready||total>wallet.balance}>Pagar com crédito simulado <ArrowRight/></Button>:<Button className="mt-6 h-11 w-full" onClick={()=>setCheckout(true)}>Continuar <ArrowRight/></Button>}
        {total>wallet.balance&&<p role="alert" className="form-error">Saldo insuficiente. Remova itens ou reponha o crédito.</p>}<p className="mt-4 text-xs text-muted-foreground">Crédito fictício. Os dados deste teste não saem do navegador.</p>
      </aside></div>}
    </>}
    {editing&&<PizzaBuilder productId={editing.productId} products={demoCatalog.products} editing={editing} onClose={()=>setEditing(null)}/>}
  </main><Footer/></>;
}