import {act,cleanup,render,screen} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {DemoCinema} from '@/components/pizzeria/demo-cinema';
import {demoSlides} from '@/data/demo-slides';

afterEach(()=>{cleanup();vi.useRealTimers();});
describe('Cuisine banner rotation',()=>{
  it('starts with pizza, advances after exactly five seconds and wraps to pizza',()=>{
    vi.useFakeTimers();
    render(<DemoCinema onCategory={()=>{}}/>);
    expect(demoSlides).toHaveLength(8);
    expect(screen.getByRole('button',{name:'Escolher pizzas'})).toBeInTheDocument();
    act(()=>vi.advanceTimersByTime(4999));
    expect(screen.getByRole('button',{name:'Escolher pizzas'})).toBeInTheDocument();
    act(()=>vi.advanceTimersByTime(1));
    expect(screen.getByRole('button',{name:'Escolher hambúrgueres'})).toBeInTheDocument();
    for(let i=0;i<7;i++)act(()=>vi.advanceTimersByTime(5000));
    expect(screen.getByRole('button',{name:'Escolher pizzas'})).toBeInTheDocument();
  });
});