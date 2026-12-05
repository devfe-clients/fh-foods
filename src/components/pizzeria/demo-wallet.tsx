import {useEffect,useState} from 'react';
import {RotateCcw,WalletCards} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {INITIAL_DEMO_CREDIT,demoDebit,money} from '@/lib/pizza';

const STORAGE_KEY='fhfoods:demo-wallet';
const CHANGE_EVENT='fhfoods:demo-wallet-change';

function storedBalance(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY);
    if(raw===null)return INITIAL_DEMO_CREDIT;
    const value=Number(raw);
    return Number.isFinite(value)&&value>=0&&value<=INITIAL_DEMO_CREDIT?value:INITIAL_DEMO_CREDIT;
  }catch{return INITIAL_DEMO_CREDIT;}
}

export function useDemoWallet(){
  const [balance,setBalance]=useState(INITIAL_DEMO_CREDIT);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const sync=()=>setBalance(storedBalance());
    sync();setReady(true);
    window.addEventListener('storage',sync);
    window.addEventListener(CHANGE_EVENT,sync);
    return()=>{window.removeEventListener('storage',sync);window.removeEventListener(CHANGE_EVENT,sync);};
  },[]);
  const write=(value:number)=>{
    setBalance(value);
    try{localStorage.setItem(STORAGE_KEY,String(value));window.dispatchEvent(new Event(CHANGE_EVENT));}catch{}
  };
  const debit=(total:number)=>write(demoDebit(storedBalance(),total));
  return {balance,ready,debit,reset:()=>write(INITIAL_DEMO_CREDIT)};
}

export function DemoWallet(){
  const {balance,reset}=useDemoWallet();
  return <section className="demo-wallet" aria-label="Crédito para demonstração">
    <WalletCards size={20}/>
    <div><strong>Modo degustação · {money(balance)} disponíveis</strong><p>Use o crédito para testar. Nada vira pedido, cobrança ou registro no banco.</p></div>
    <Button variant="ghost" size="sm" onClick={reset}><RotateCcw/>Repor {money(INITIAL_DEMO_CREDIT)}</Button>
  </section>;
}
