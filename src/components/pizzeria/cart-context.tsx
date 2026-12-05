import {createContext,useContext,useEffect,useState,useCallback,type ReactNode} from 'react';
import {useLocation} from '@tanstack/react-router';
import type {CartItem} from '@/lib/pizza';
type Table={id:string;label:string}|null;
type Ctx={items:CartItem[];add:(item:CartItem)=>void;remove:(key:string)=>void;clear:()=>void;replace:(items:CartItem[])=>void;table:Table;setTable:(t:Table)=>void};
const Context=createContext<Ctx>({items:[],add:()=>{},remove:()=>{},clear:()=>{},replace:()=>{},table:null,setTable:()=>{}});
export function CartProvider({children}:{children:ReactNode}){const [items,setItems]=useState<CartItem[]>([]);const [table,setTableState]=useState<Table>(null);
const [demoItems,setDemoItems]=useState<CartItem[]>([]);const location=useLocation();const demo=(location.pathname==='/cardapio'||location.pathname==='/carrinho')&&location.search['demo']===true;
useEffect(()=>{try{const t=sessionStorage.getItem('fhtech:table');if(t)setTableState(JSON.parse(t));}catch{}},[]);
const setTable=useCallback((t:Table)=>{setTableState(t);try{if(t)sessionStorage.setItem('fhtech:table',JSON.stringify(t));else sessionStorage.removeItem('fhtech:table');}catch{}},[]);
const setCart=demo?setDemoItems:setItems;
return <Context.Provider value={{items:demo?demoItems:items,table:demo?null:table,setTable,replace:setCart,add:item=>setCart(previous=>[...previous.filter(i=>i.key!==item.key),item]),remove:key=>setCart(previous=>previous.filter(i=>i.key!==key)),clear:()=>setCart([])}}>{children}</Context.Provider>}
export const useCart=()=>useContext(Context);
