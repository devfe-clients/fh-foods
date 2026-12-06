import {demoProducts} from '@/data/demo-products';
/** Bundled public examples: the presentation's tasting flow never reads restaurant data. */
export const demoCatalog={
  settings:{establishment_name:'FH Foods',logo_url:'/logo.PNG',is_open:true,demo_mode:true,opens_at:'18:00',closes_at:'23:00',scheduling_enabled:false,delivery_zones_enabled:false,free_delivery_minimum:0,whatsapp_number:'',loyalty_enabled:false,reward_points:100,reward_value:10,club_enabled:false,share_cart_enabled:false,dine_in_enabled:false},
  products:demoProducts,
};
export function demoSearch(search:Record<string,unknown>):{demo?:true}{return search['demo']===true||search['demo']==='true'?{demo:true}:{};}
export function isPublicDemo(path:string,search:Record<string,unknown>){return path==='/'||((path==='/cardapio'||path==='/carrinho')&&demoSearch(search).demo===true);}