import {useState} from 'react';
import {Printer} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {money} from '@/lib/pizza';

type Product={id:string;name:string;price:number;category:string;active:boolean};

export function ReceiptSimulator({products}:{products:Product[]}){
  const available=products.filter(p=>p.active&&p.category!=='Bebidas');
  const [selected,setSelected]=useState(''),[width,setWidth]=useState<58|80>(80),[quantity,setQuantity]=useState(1),[notes,setNotes]=useState('Sem cebola');
  const product=available.find(p=>p.id===selected)??available[0];
  const total=(product?.price??0)*quantity;
  return <section className="admin-section">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2>Simulador de cupom térmico</h2><p className="text-sm text-muted-foreground">Confira o espaço do pedido antes de configurar a impressora.</p></div><Printer className="text-primary"/></div>
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <div>
        <div className="choice-row mt-5"><Button type="button" variant={width===80?'default':'outline'} onClick={()=>setWidth(80)}>Bobina 80 mm</Button><Button type="button" variant={width===58?'default':'outline'} onClick={()=>setWidth(58)}>Bobina 58 mm</Button></div>
        <label className="field">Produto de exemplo<select value={product?.id??''} onChange={e=>setSelected(e.target.value)}>{available.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className="field">Quantidade<input type="number" min="1" max="20" value={quantity} onChange={e=>setQuantity(Math.max(1,Math.min(20,Number(e.target.value))))}/></label>
        <label className="field">Observação da cozinha<textarea maxLength={120} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
        <p className="mt-4 text-xs text-muted-foreground">Prévia visual somente nesta tela; não entra na fila de impressão.</p>
      </div>
      <div className="receipt-stage"><article className="receipt-paper" style={{width:`min(${width}mm, 100%)`,fontSize:width===58?'10px':'12px'}} aria-label={`Prévia de cupom de ${width} milímetros`}>
        <strong>FH FOODS</strong><span>COZINHA · DEMONSTRAÇÃO</span><i/>
        <span>PEDIDO #001</span><span>BALCÃO / RETIRADA</span><i/>
        <p>{quantity} × {product?.name.toUpperCase()??'PRODUTO'}<br/>GRANDE · TRADICIONAL{notes.trim()&&<><br/>OBS: {notes.trim().toUpperCase()}</>}</p><i/>
        <span>TOTAL {money(total)}</span><span>SEM VALOR FISCAL</span>
      </article></div>
    </div>
  </section>;
}
