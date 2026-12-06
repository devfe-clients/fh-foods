import {useState} from 'react';
import {Utensils} from 'lucide-react';

/** Missing user-supplied photos render a neutral placeholder, never a different dish. */
export function ProductImage({src,alt,className='',loading='lazy'}:{src:string;alt:string;className?:string;loading?:'lazy'|'eager'}) {
  const [failedSrc,setFailedSrc]=useState<string|null>(null);
  return !src||failedSrc===src
    ? <div className={`product-image-placeholder ${className}`} role="img" aria-label={alt}><Utensils aria-hidden="true"/></div>
    : <img src={src} alt={alt} className={className} loading={loading} width={1024} height={1024} onError={()=>setFailedSrc(src)}/>;
}