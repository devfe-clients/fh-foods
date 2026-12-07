import {useEffect,useState} from 'react';
import {ArrowRight,ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {demoSlides} from '@/data/demo-slides';
import {DEMO_SLIDE_INTERVAL} from '@/data/demo-products';

export function DemoCinema({onCategory}:{onCategory:(category:string)=>void}) {
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const [reduced,setReduced]=useState(false);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(media.matches);
    update();media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  useEffect(()=>{
    if(paused||reduced)return;
    const timer=window.setInterval(()=>{if(!document.hidden)setIndex(i=>(i+1)%demoSlides.length);},DEMO_SLIDE_INTERVAL);
    return ()=>window.clearInterval(timer);
  },[paused,reduced,index]);
  const slide=demoSlides[index];
  if(!slide)return null;
  return <section className="cinema demo-cinema" aria-label="Sabores da FH Foods" aria-roledescription="carrossel">
    {demoSlides.map((s,i)=><img key={s.category} src={s.image} alt={s.alt} className={`cinema-photo demo-cinema-photo ${i===index?'is-active':''}`} aria-hidden={i!==index} loading={i===0?'eager':'lazy'} width={1792} height={1008}/>)}
    <div className="cinema-shade"/>
    <div className="cinema-content"><div className="eyebrow"><span className="short-line"/>FH FOODS · {slide.category.toUpperCase()}</div>
      <h1>{slide.title}<br/><em>{slide.accent}</em></h1><p>{slide.description}</p>
      <Button className="hero-cta" onClick={()=>onCategory(slide.category)}>Escolher {slide.category.toLowerCase()} <ArrowRight/></Button>
    </div>
    <div className="cinema-controls">
      <span className="cinema-count">{String(index+1).padStart(2,'0')} / {String(demoSlides.length).padStart(2,'0')}</span>
      <Button variant="outline" size="icon" aria-label="Banner anterior" title="Banner anterior" onClick={()=>setIndex(i=>(i-1+demoSlides.length)%demoSlides.length)}><ChevronLeft/></Button>
      <Button variant="outline" size="icon" aria-label={paused||reduced?'Reproduzir banners':'Pausar banners'} title={paused||reduced?'Reproduzir banners':'Pausar banners'} onClick={()=>{setReduced(false);setPaused(!(paused||reduced));}}>{paused||reduced?<Play/>:<Pause/>}</Button>
      <Button variant="outline" size="icon" aria-label="Próximo banner" title="Próximo banner" onClick={()=>setIndex(i=>(i+1)%demoSlides.length)}><ChevronRight/></Button>
    </div>
  </section>;
}