import {useState,type FormEvent} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {Button} from '@/components/ui/button';
import {getKitchenStock,registerWaste} from '@/lib/commerce.functions';
import {wasteReasons,type WasteInput} from '@/lib/commerce';
import {withAuth} from '@/lib/with-auth';
import {toast} from 'sonner';

function useKitchenStock(){
  const fetch=useServerFn(getKitchenStock);
  return useQuery({queryKey:['kitchen-stock'],queryFn:()=>withAuth(headers=>fetch({headers})),refetchInterval:60000});
}

/** Faixa discreta: some sozinha quando não há insumo crítico ou se a consulta falhar. */
export function CriticalStockBanner(){
  const {data}=useKitchenStock();
  const critical=data?.critical??[];
  if(!critical.length)return null;
  const names=critical.slice(0,6).map(i=>i.name),rest=critical.length-names.length;
  return <div role="status" className="mb-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive"><strong className="font-semibold">Insumos em nível crítico:</strong> {names.join(', ')}{rest>0?` e mais ${rest}`:''}</div>;
}

export function WasteRegister(){
  const {data}=useKitchenStock();const save=useServerFn(registerWaste),client=useQueryClient();
  const [open,setOpen]=useState(false),[kind,setKind]=useState<'ingrediente'|'pizza'>('ingrediente'),[item,setItem]=useState(''),[size,setSize]=useState<'Broto'|'Grande'|'Família'>('Grande'),[quantity,setQuantity]=useState(''),[reason,setReason]=useState<(typeof wasteReasons)[number]>(wasteReasons[0]),[notes,setNotes]=useState(''),[requestId,setRequestId]=useState(()=>crypto.randomUUID());
  const m=useMutation({
    mutationFn:(payload:WasteInput)=>withAuth(headers=>save({headers,data:payload})),
    onSuccess:r=>{setItem('');setQuantity('');setNotes('');setRequestId(crypto.randomUUID());['kitchen-stock','commerce','finance'].forEach(k=>client.invalidateQueries({queryKey:[k]}));toast.success(r.demo?'Perda registrada. Modo demonstração: estoque não alterado.':'Perda registrada e baixada do estoque');},
    onError:e=>toast.error(e.message),
  });
  const ingredients=data?.ingredients??[],products=data?.products??[];
  const unit=kind==='ingrediente'?ingredients.find(i=>i.id===item)?.unit:undefined;
  const submit=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const q=Number(quantity),base={reason,notes:notes.trim(),requestId};m.mutate(kind==='ingrediente'?{kind,ingredientId:item,quantity:q,...base}:{kind,productId:item,size,quantity:q,...base});};
  if(!open)return <div className="mb-3 flex justify-end"><Button variant="outline" size="sm" onClick={()=>setOpen(true)}>Registrar perda</Button></div>;
  return <form onSubmit={submit} className="mb-4 grid items-end gap-3 rounded-2xl border border-border p-4 sm:grid-cols-2 lg:grid-cols-4">
    <label className="field">Tipo<select value={kind} onChange={e=>{setKind(e.target.value as typeof kind);setItem('');}}><option value="ingrediente">Insumo</option><option value="pizza">Pizza pronta</option></select></label>
    <label className="field">{kind==='ingrediente'?'Insumo':'Pizza'}<select value={item} onChange={e=>setItem(e.target.value)} required><option value="">Selecionar</option>{kind==='ingrediente'?ingredients.map(i=><option key={i.id} value={i.id}>{i.name} ({i.unit})</option>):products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
    {kind==='pizza'&&<label className="field">Tamanho<select value={size} onChange={e=>setSize(e.target.value as typeof size)}>{['Broto','Grande','Família'].map(s=><option key={s}>{s}</option>)}</select></label>}
    <label className="field">Quantidade{unit?` (${unit})`:''}<input type="number" required min={kind==='pizza'?1:0.001} step={kind==='pizza'?1:0.001} value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
    <label className="field">Motivo<select value={reason} onChange={e=>setReason(e.target.value as typeof reason)}>{wasteReasons.map(r=><option key={r}>{r}</option>)}</select></label>
    <label className="field sm:col-span-2">Observação (opcional)<input maxLength={200} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
    <div className="flex gap-2"><Button type="submit" disabled={m.isPending||!item||!(Number(quantity)>0)}>Registrar</Button><Button type="button" variant="ghost" onClick={()=>setOpen(false)}>Fechar</Button></div>
  </form>;
}