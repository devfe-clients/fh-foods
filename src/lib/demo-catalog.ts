/** Bundled public examples: the presentation's tasting flow never reads restaurant data. */
export const demoCatalog={
  settings:{establishment_name:'FH Foods',logo_url:'/logo.PNG',is_open:true,demo_mode:true,opens_at:'18:00',closes_at:'23:00',scheduling_enabled:false,delivery_zones_enabled:false,free_delivery_minimum:0,whatsapp_number:'',loyalty_enabled:false,reward_points:100,reward_value:10,club_enabled:false,share_cart_enabled:false,dine_in_enabled:false},
  products:[
    {id:'demo-pepperoni',name:'Pepperoni da casa',description:'Pepperoni, mussarela e molho de tomate sobre massa artesanal.',price:69.9,category:'Clássicas',image_key:'pepperoni'},
    {id:'demo-margherita',name:'Margherita',description:'Mussarela, tomate e manjericão fresco.',price:59.9,category:'Clássicas',image_key:'margherita'},
    {id:'demo-calabresa',name:'Calabresa',description:'Calabresa fatiada, cebola e azeitonas.',price:64.9,category:'Clássicas',image_key:'calabresa'},
    {id:'demo-drink',name:'Coca-Cola 2L',description:'Refrigerante para acompanhar a sua pizza.',price:14.9,category:'Bebidas',image_key:'drink'},
  ].map((p,index)=>({...p,cost:0,image_url:'',video_url:'',active:true,featured:index===0,sort_order:index})),
};
export function demoSearch(search:Record<string,unknown>):{demo?:true}{return search['demo']===true||search['demo']==='true'?{demo:true}:{};}
export function isPublicDemo(path:string,search:Record<string,unknown>){return path==='/'||((path==='/cardapio'||path==='/carrinho')&&demoSearch(search).demo===true);}