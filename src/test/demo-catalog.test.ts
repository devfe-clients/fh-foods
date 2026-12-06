import {describe,it,expect} from 'vitest';
import {additionalDemoProducts,demoProducts,DEMO_SLIDE_INTERVAL,isPlainDemoProduct} from '@/data/demo-products';
import {demoCatalog} from '@/lib/demo-catalog';

describe('Isolated multi-cuisine tasting',()=>{
  it('adds exactly 80 products while preserving the four original examples',()=>{
    expect(additionalDemoProducts).toHaveLength(80);
    expect(demoCatalog.products).toHaveLength(84);
    expect(new Set(demoProducts.map(p=>p.id)).size).toBe(84);
  });
  it('keeps each new image in the public/demo directory',()=>{
    expect(additionalDemoProducts.every(p=>p.image_url===`/demo/${p.id}.jpg`)).toBe(true);
    expect(new Set(additionalDemoProducts.map(p=>p.category)).size).toBe(8);
  });
  it('switches banners at five seconds',()=>expect(DEMO_SLIDE_INTERVAL).toBe(5000));
  it('does not offer pizza customizations for example burgers or Japanese food',()=>{
    expect(isPlainDemoProduct({id:'demo-smash-classico',category:'Hambúrgueres'})).toBe(true);
    expect(isPlainDemoProduct({id:'demo-hot-roll',category:'Japonesa'})).toBe(true);
    expect(isPlainDemoProduct({id:'demo-quatro-queijos',category:'Pizzas'})).toBe(false);
    expect(isPlainDemoProduct({id:'real-product',category:'Hambúrgueres'})).toBe(false);
  });
});