import {useQuery} from '@tanstack/react-query';
import {getCatalog} from '@/lib/pizzeria.functions';
type BrandSettings={establishment_name:string;logo_url:string};
type BrandCatalog={settings:BrandSettings};
export function useBrand(demo=false){const {data}=useQuery<BrandCatalog>({queryKey:['catalog'],queryFn:()=>getCatalog() as unknown as Promise<BrandCatalog>,enabled:!demo});return {name:demo?'FH Foods':data?.settings.establishment_name||'FH Foods',logo:demo?'/logo.PNG':data?.settings.logo_url||'/logo.PNG'};}
