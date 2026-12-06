/** Local examples only. Product photos are supplied separately in public/demo/<id>.jpg. */
export type DemoProduct = {
  id: string; name: string; description: string; price: number; cost: number;
  category: string; image_key: string; image_url: string; video_url: string;
  active: boolean; featured: boolean; sort_order: number;
};
type Example = [slug: string, name: string, description: string, price: number];
const groups: {category: string; items: Example[]}[] = [
  {category:'Pizzas',items:[
    ['quatro-queijos','Quatro queijos','Mussarela, provolone, parmesão e catupiry.',74.9],
    ['frango-catupiry','Frango com catupiry','Frango desfiado, catupiry e orégano.',68.9],
    ['portuguesa','Portuguesa','Presunto, ovos, cebola, ervilha e mussarela.',72.9],
    ['napolitana','Napolitana','Tomate, parmesão e manjericão sobre mussarela.',65.9],
    ['vegetariana','Vegetariana','Abobrinha, berinjela, pimentão e mussarela.',66.9],
    ['bacon-milho','Bacon com milho','Bacon crocante, milho e mussarela.',71.9],
    ['carne-seca','Carne-seca com queijo coalho','Carne-seca desfiada, coalho e cebola roxa.',82.9],
    ['cogumelos','Cogumelos da casa','Shiitake, shimeji, mussarela e ervas.',79.9],
    ['chocolate-morango','Chocolate com morango','Chocolate ao leite e morangos frescos.',64.9],
    ['banana-canela','Banana com canela','Banana, doce de leite e canela.',59.9],
  ]},
  {category:'Hambúrgueres',items:[
    ['smash-classico','Smash clássico','Carne 100 g, cheddar e molho da casa no pão brioche.',24.9],
    ['smash-duplo','Smash duplo','Duas carnes, cheddar duplo e picles no brioche.',32.9],
    ['bacon-burger','Bacon burger','Carne 160 g, bacon, queijo e maionese artesanal.',36.9],
    ['salada-burger','Salada burger','Carne 160 g, queijo, alface e tomate.',29.9],
    ['chicken-burger','Chicken crocante','Frango empanado, alface e molho de iogurte.',28.9],
    ['veggie-burger','Veggie de grão-de-bico','Hambúrguer vegetal, rúcula e molho de tahine.',30.9],
    ['bbq-burger','BBQ da casa','Carne, cebola caramelizada, cheddar e barbecue.',38.9],
    ['blue-burger','Blue cheese','Carne 180 g, gorgonzola e cebola roxa.',42.9],
    ['onion-burger','Onion crunch','Carne, cheddar, onion rings e molho especial.',34.9],
    ['triple-burger','Triple cheese','Três carnes smash, três camadas de queijo e picles.',44.9],
  ]},
  {category:'Japonesa',items:[
    ['nigiri-salmao','Nigiri de salmão · 6 un.','Arroz temperado coberto com salmão fresco.',32.9],
    ['sashimi-salmao','Sashimi de salmão · 10 un.','Fatias de salmão com gengibre e wasabi.',46.9],
    ['hot-roll','Hot roll · 10 un.','Salmão e cream cheese em rolinhos crocantes.',29.9],
    ['uramaki-filadelfia','Uramaki Filadélfia · 8 un.','Salmão, cream cheese e gergelim.',28.9],
    ['temaki-salmao','Temaki de salmão','Cone de alga com salmão, arroz e cebolinha.',27.9],
    ['yakisoba-frango','Yakisoba de frango','Macarrão salteado com frango e legumes.',34.9],
    ['gyoza','Gyoza · 6 un.','Dumplings de porco e legumes dourados na chapa.',24.9],
    ['poke-salmao','Poke de salmão','Arroz, salmão, manga, pepino e edamame.',42.9],
    ['combinado-24','Combinado da casa · 24 peças','Seleção de nigiris, uramakis e sashimis.',89.9],
    ['shimeji','Shimeji na manteiga','Cogumelos salteados com shoyu e cebolinha.',26.9],
  ]},
  {category:'Mexicana',items:[
    ['tacos-carne','Tacos de carne · 3 un.','Tortilhas de milho, carne, coentro e cebola.',32.9],
    ['tacos-frango','Tacos de frango · 3 un.','Frango temperado, pico de gallo e creme azedo.',29.9],
    ['burrito-carne','Burrito de carne','Carne, arroz, feijão, queijo e salsa.',36.9],
    ['burrito-vegetal','Burrito vegetal','Feijão, arroz, legumes grelhados e guacamole.',30.9],
    ['quesadilla','Quesadilla de frango','Tortilha dourada com frango e queijo derretido.',28.9],
    ['nachos','Nachos da casa','Tortilhas crocantes com cheddar, carne e jalapeño.',34.9],
    ['guacamole','Guacamole com totopos','Abacate, limão, tomate e chips de milho.',22.9],
    ['chili','Chili con carne','Carne cozida com feijão e especiarias.',31.9],
    ['fajitas','Fajitas de carne','Tiras de carne e pimentões com tortilhas.',44.9],
    ['enchiladas','Enchiladas de frango','Tortilhas recheadas com molho de tomate e queijo.',38.9],
  ]},
  {category:'Brasileira',items:[
    ['feijoada','Feijoada completa','Feijão preto, carnes, arroz, couve e farofa.',42.9],
    ['bife-acebolado','Bife acebolado','Bife com cebola, arroz, feijão e fritas.',32.9],
    ['frango-grelhado','Frango grelhado','Peito de frango, arroz, feijão e salada.',28.9],
    ['parmegiana','Parmegiana de frango','Frango empanado com queijo, molho e arroz.',36.9],
    ['moqueca','Moqueca de peixe','Peixe ao leite de coco com arroz e pirão.',54.9],
    ['baiao','Baião de dois','Arroz, feijão-de-corda, carne-seca e queijo coalho.',34.9],
    ['escondidinho','Escondidinho de carne-seca','Purê de mandioca, carne-seca e queijo gratinado.',38.9],
    ['strogonoff','Strogonoff de frango','Frango ao molho cremoso, arroz e batata palha.',30.9],
    ['coxinha','Coxinhas · 6 un.','Massa de mandioca recheada com frango.',19.9],
    ['pastel','Pastel de feira','Pastel crocante de carne com azeitona.',14.9],
  ]},
  {category:'Árabe',items:[
    ['esfiha-carne','Esfihas de carne · 4 un.','Massa aberta com carne temperada e limão.',22.9],
    ['esfiha-queijo','Esfihas de queijo · 4 un.','Massa aberta com queijo e ervas.',20.9],
    ['quibe','Quibes fritos · 6 un.','Trigo e carne com hortelã e especiarias.',24.9],
    ['quibe-assado','Quibe assado','Quibe de forno recheado com coalhada.',32.9],
    ['falafel','Falafel · 6 un.','Bolinhos de grão-de-bico com tahine.',25.9],
    ['shawarma-frango','Shawarma de frango','Pão pita com frango, salada e molho de alho.',29.9],
    ['shawarma-carne','Shawarma de carne','Carne fatiada, cebola e tahine no pão pita.',34.9],
    ['homus','Homus com pão pita','Pasta de grão-de-bico, tahine e azeite.',21.9],
    ['tabule','Tabule fresco','Trigo, salsa, tomate, hortelã e limão.',18.9],
    ['kafta','Kafta no prato','Carne grelhada com arroz, salada e pão pita.',39.9],
  ]},
  {category:'Sobremesas',items:[
    ['brownie','Brownie com sorvete','Brownie de chocolate com sorvete de baunilha.',22.9],
    ['pudim','Pudim de leite','Fatia de pudim com calda de caramelo.',12.9],
    ['cheesecake','Cheesecake de frutas vermelhas','Creme de queijo com base crocante e calda.',19.9],
    ['bolo-chocolate','Bolo de chocolate','Fatia com recheio de brigadeiro e ganache.',18.9],
    ['torta-limao','Torta de limão','Creme de limão com merengue e base de biscoito.',16.9],
    ['churros','Mini churros · 6 un.','Churros com açúcar, canela e doce de leite.',18.9],
    ['acai','Açaí 400 ml','Açaí com banana, granola e leite em pó.',24.9],
    ['sorvete','Sorvete artesanal · 2 bolas','Chocolate e baunilha com calda de chocolate.',14.9],
    ['baklava','Baklava · 2 un.','Massa folhada com nozes e calda de mel.',17.9],
    ['brigadeiros','Brigadeiros · 4 un.','Brigadeiros de chocolate enrolados na hora.',11.9],
  ]},
  {category:'Bebidas',items:[
    ['agua','Água mineral 500 ml','Água mineral sem gás.',4.9],
    ['agua-gas','Água com gás 500 ml','Água mineral gaseificada.',5.9],
    ['suco-laranja','Suco de laranja 400 ml','Suco natural de laranjas frescas.',10.9],
    ['suco-maracuja','Suco de maracujá 400 ml','Polpa de maracujá batida com água.',9.9],
    ['limonada','Limonada da casa 400 ml','Limão fresco com hortelã.',11.9],
    ['cha-gelado','Chá gelado de pêssego 400 ml','Chá preto com pêssego e gelo.',8.9],
    ['guarana','Guaraná 350 ml','Refrigerante de guaraná em lata.',6.9],
    ['coca-lata','Coca-Cola 350 ml','Refrigerante de cola em lata.',6.9],
    ['cafe','Café espresso','Café espresso de grãos selecionados.',5.9],
    ['milkshake','Milkshake de chocolate 400 ml','Sorvete de chocolate batido com leite.',19.9],
  ]},
];
export const additionalDemoProducts: DemoProduct[] = groups.flatMap(({category,items}) =>
  items.map(([slug,name,description,price]) => ({
    id:`demo-${slug}`,name,description,price,category,cost:0,image_key:'',
    image_url:`/demo/demo-${slug}.jpg`,video_url:'',active:true,featured:false,sort_order:0,
  }))
).map((product,index)=>({...product,sort_order:index+4}));
const originals = [
  {id:'demo-pepperoni',name:'Pepperoni da casa',description:'Pepperoni, mussarela e molho de tomate sobre massa artesanal.',price:69.9,category:'Clássicas',image_key:'pepperoni'},
  {id:'demo-margherita',name:'Margherita',description:'Mussarela, tomate e manjericão fresco.',price:59.9,category:'Clássicas',image_key:'margherita'},
  {id:'demo-calabresa',name:'Calabresa',description:'Calabresa fatiada, cebola e azeitonas.',price:64.9,category:'Clássicas',image_key:'calabresa'},
  {id:'demo-drink',name:'Coca-Cola 2L',description:'Refrigerante para acompanhar a sua pizza.',price:14.9,category:'Bebidas',image_key:'drink'},
].map((p,index)=>({...p,cost:0,image_url:'',video_url:'',active:true,featured:index===0,sort_order:index}));
export const demoProducts: DemoProduct[] = [...originals,...additionalDemoProducts];
export const DEMO_SLIDE_INTERVAL = 5000;
/** Only example pizzas use pizza sizes, crusts and half-and-half. Real catalog behavior stays unchanged. */
export function isPlainDemoProduct(product:{id:string;category:string}) {
  return product.id.startsWith('demo-') && !['Pizzas','Clássicas','Autorais','Doces'].includes(product.category);
}