import { createFileRoute, Link } from '@tanstack/react-router';
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { Button } from '@/components/ui/button';
import { head } from '@/lib/pizza';
import {
  ArrowRight,
  Flame,
  ChefHat,
  Receipt,
  Utensils,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Bike,
  QrCode,
  FileSpreadsheet,
  type LucideIcon,
} from 'lucide-react';

export const Route = createFileRoute('/')({
  head: () =>
    head(
      'FH Foods · Sistema para Restaurantes & Pizzarias',
      'Plataforma completa de cardápio digital cinematográfico, gestão financeira e delivery para o seu negócio.',
    ),
  component: ApresentacaoPage,
});

/**
 *cardápio demo
 */
const CARDAPIO_TO = '/cardapio' as const;

/*mockup de celular
 */
function Phone({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={`relative aspect-9/19 shrink-0 rounded-[18%/8.5%] border border-border bg-secondary p-[3.2%] ${className}`}
    >
      <div className="absolute left-1/2 top-[3.6%] z-10 h-[2.4%] w-[27%] -translate-x-1/2 rounded-full bg-(--scrim)" />
      <div className="@container h-full w-full overflow-hidden rounded-[15%/7%] bg-background">
        {children}
      </div>
    </div>
  );
}

/* Tablet (paisagem) — mesma lógica do Phone: conteúdo interno em `cqw`. */
function Tablet({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={`relative aspect-4/3 shrink-0 rounded-[4.5%/6%] border border-border bg-secondary p-[2.4%] ${className}`}
    >
      <div className="absolute left-[0.6%] top-1/2 z-10 h-[1.6%] w-[1.2%] -translate-y-1/2 rounded-full bg-(--scrim)" />
      <div className="@container h-full w-full overflow-hidden rounded-[3%/4%] bg-background">
        {children}
      </div>
    </div>
  );
}

/* ───────────────────────── Animações ─────────────────────────
 * Respeitam "reduzir movimento" do sistema: nesse caso nada se mexe.
 */

/** Escreve em `--p` (0 → 1) conforme a página rola. O CSS lê esse valor para animar. */
function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const range = Math.max(320, window.innerHeight * 0.45);
      const p = Math.min(1, Math.max(0, window.scrollY / range));
      el.style.setProperty('--p', p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/** Entra com fade + subida quando aparece na tela (só para o que está abaixo da dobra). */
function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'init' | 'hidden' | 'shown'>('init');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    setState('hidden');
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState('shown');
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const motion =
    state === 'init'
      ? ''
      : `transition duration-700 ease-out ${state === 'hidden' ? 'translate-y-8 opacity-0' : ''}`;

  return (
    <div ref={ref} className={`${motion} ${className}`}>
      {children}
    </div>
  );
}

function ScreenBody({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[3cqw] px-[5cqw] pt-[11cqw] text-[3.6cqw] leading-tight text-foreground">
      {children}
    </div>
  );
}

function ScreenTitle({ children }: { children: ReactNode }) {
  return <span className="font-display text-[6cqw] leading-none">{children}</span>;
}

function Chip({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={`rounded-full px-[3cqw] py-[1.2cqw] text-[3cqw] ${
        active ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground'
      }`}
    >
      {children}
    </span>
  );
}

function PizzaDot() {
  return (
    <div className="h-[14cqw] w-[14cqw] rounded-full bg-primary/80 p-[2cqw]">
      <div className="h-full w-full rounded-full bg-primary/50" />
    </div>
  );
}

function ScreenButton({ children, outline = false }: { children: ReactNode; outline?: boolean }) {
  return (
    <div
      className={`mt-[1cqw] rounded-[4cqw] py-[3cqw] text-center font-semibold ${
        outline
          ? 'border border-border text-foreground'
          : 'bg-primary text-primary-foreground'
      }`}
    >
      {children}
    </div>
  );
}

function CardapioScreen() {
  const itens = [
    ['Margherita', 'R$ 54'],
    ['Calabresa', 'R$ 58'],
    ['Quatro Queijos', 'R$ 64'],
  ];
  return (
    <ScreenBody>
      <div className="flex items-center justify-between">
        <span className="text-[4.6cqw] font-extrabold">FH FOODS</span>
        <span className="rounded-full border border-border px-[3cqw] py-[1cqw] text-[3cqw] text-muted-foreground">
          Sacola · 2
        </span>
      </div>
      <div className="flex gap-[2cqw]">
        <Chip active>Pizzas</Chip>
        <Chip>Burgers</Chip>
        <Chip>Bebidas</Chip>
      </div>
      {itens.map(([nome, preco]) => (
        <div
          key={nome}
          className="flex flex-col gap-[2cqw] rounded-[5cqw] border border-border bg-card p-[2.5cqw]"
        >
          <div className="flex h-[20cqw] items-center justify-center rounded-[3.5cqw] bg-secondary">
            <PizzaDot />
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">{nome}</span>
            <span className="text-primary">{preco}</span>
          </div>
        </div>
      ))}
    </ScreenBody>
  );
}

function PdvScreen() {
  const itens = [
    ['1× Calabresa G', 'R$ 58,00'],
    ['2× Coca-Cola 2L', 'R$ 24,00'],
    ['1× Borda recheada', 'R$ 10,00'],
  ];
  return (
    <ScreenBody>
      <ScreenTitle>Novo pedido</ScreenTitle>
      <span className="text-[3cqw] text-muted-foreground">Balcão · WhatsApp</span>
      <div className="flex flex-col rounded-[5cqw] border border-border bg-card px-[3.5cqw]">
        {itens.map(([nome, preco]) => (
          <div
            key={nome}
            className="flex justify-between border-b border-border py-[3cqw] last:border-b-0"
          >
            <span>{nome}</span>
            <span className="text-muted-foreground">{preco}</span>
          </div>
        ))}
      </div>
      <div className="flex justify-between px-[1cqw] text-[4.4cqw] font-semibold">
        <span>Total</span>
        <span className="text-primary">R$ 92,00</span>
      </div>
      <div className="flex gap-[2cqw]">
        <Chip active>Pix</Chip>
        <Chip>Crédito</Chip>
        <Chip>Débito</Chip>
      </div>
      <ScreenButton>Finalizar pedido</ScreenButton>
    </ScreenBody>
  );
}

function MontadorScreen() {
  return (
    <ScreenBody>
      <ScreenTitle>Monte sua pizza</ScreenTitle>
      <div className="mx-auto flex aspect-square w-[62cqw] overflow-hidden rounded-full border border-border">
        <div className="flex-1 bg-primary" />
        <div className="flex-1 bg-success" />
      </div>
      <div className="flex flex-col rounded-[5cqw] border border-border bg-card px-[3.5cqw]">
        <div className="flex justify-between border-b border-border py-[2.8cqw]">
          <span>½ Calabresa</span>
          <span className="text-muted-foreground">R$ 58</span>
        </div>
        <div className="flex justify-between py-[2.8cqw]">
          <span>½ Quatro Queijos</span>
          <span className="text-muted-foreground">R$ 64</span>
        </div>
      </div>
      <div className="flex gap-[2cqw]">
        <Chip active>Borda tradicional</Chip>
        <Chip>Recheada</Chip>
      </div>
      <ScreenButton>Adicionar · R$ 64,00</ScreenButton>
    </ScreenBody>
  );
}

function DreScreen() {
  const barras = [40, 55, 35, 70, 60, 85, 75];
  return (
    <ScreenBody>
      <ScreenTitle>DRE · Hoje</ScreenTitle>
      <div className="grid grid-cols-2 gap-[2.5cqw]">
        <div className="flex flex-col gap-[1.5cqw] rounded-[4.5cqw] border border-border bg-card p-[3cqw]">
          <span className="text-[2.8cqw] text-muted-foreground">Faturamento líquido</span>
          <span className="text-[5cqw] font-semibold">R$ 4.280</span>
        </div>
        <div className="flex flex-col gap-[1.5cqw] rounded-[4.5cqw] border border-border bg-card p-[3cqw]">
          <span className="text-[2.8cqw] text-muted-foreground">Lucro</span>
          <span className="text-[5cqw] font-semibold text-success">R$ 1.190</span>
        </div>
      </div>
      <div className="flex h-[28cqw] items-end gap-[2cqw] rounded-[4.5cqw] border border-border bg-card p-[3cqw]">
        {barras.map((h, i) => (
          <div
            key={i}
            style={{ height: `${h}%` }}
            className={`flex-1 rounded-t-[1.5cqw] ${i === barras.length - 1 ? 'bg-primary' : 'bg-primary/50'}`}
          />
        ))}
      </div>
      <div className="flex flex-col gap-[1.5cqw]">
        <div className="flex justify-between text-[3cqw]">
          <span className="text-muted-foreground">Ponto de equilíbrio</span>
          <span>72%</span>
        </div>
        <div className="h-[1.8cqw] overflow-hidden rounded-full bg-secondary">
          <div className="h-full w-[72%] rounded-full bg-success" />
        </div>
      </div>
      <ScreenButton outline>Exportar PDF · CSV</ScreenButton>
    </ScreenBody>
  );
}

function KdsScreen() {
  const pedidos = [
    { n: '#128', origem: 'Salão · Mesa 4', tempo: '04:12', itens: '1× Margherita · 1× Calabresa', atrasado: false },
    { n: '#127', origem: 'Delivery', tempo: '18:40', itens: '2× Quatro Queijos', atrasado: true },
    { n: '#126', origem: 'Balcão', tempo: '07:05', itens: '1× Burger Duplo', atrasado: false },
  ];
  return (
    <ScreenBody>
      <div className="flex items-center justify-between">
        <ScreenTitle>Cozinha</ScreenTitle>
        <Chip active>3 abertos</Chip>
      </div>
      {pedidos.map((p) => (
        <div
          key={p.n}
          className={`flex flex-col gap-[1.8cqw] rounded-[5cqw] border bg-card p-[3.2cqw] ${
            p.atrasado ? 'border-destructive' : 'border-border'
          }`}
        >
          <div className="flex justify-between">
            <span className="font-semibold">{p.n}</span>
            <span className={p.atrasado ? 'text-destructive' : 'text-primary'}>{p.tempo}</span>
          </div>
          <span className="text-[3cqw] text-muted-foreground">{p.origem}</span>
          <span className="text-[3.2cqw]">{p.itens}</span>
        </div>
      ))}
    </ScreenBody>
  );
}

function KdsTabletScreen() {
  type Pedido = { n: string; origem: string; tempo: string; itens: string; atrasado?: boolean };
  const colunas: { titulo: string; pedidos: Pedido[] }[] = [
    {
      titulo: 'Novos',
      pedidos: [
        { n: '#131', origem: 'Delivery', tempo: '00:48', itens: '2× Calabresa G' },
        { n: '#130', origem: 'Salão · Mesa 2', tempo: '01:20', itens: '1× Burger Duplo' },
      ],
    },
    {
      titulo: 'Em preparo',
      pedidos: [
        { n: '#128', origem: 'Salão · Mesa 4', tempo: '04:12', itens: '1× Margherita · 1× Calabresa' },
        { n: '#127', origem: 'Delivery', tempo: '18:40', itens: '2× Quatro Queijos', atrasado: true },
      ],
    },
    {
      titulo: 'Prontos',
      pedidos: [{ n: '#125', origem: 'Balcão', tempo: '09:30', itens: '1× Quatro Queijos' }],
    },
  ];

  return (
    <div className="flex h-full flex-col gap-[1.8cqw] p-[2.4cqw] pl-[3.6cqw] text-[2.5cqw] leading-tight text-foreground">
      <div className="flex items-center justify-between">
        <span className="font-display text-[4.2cqw] leading-none">Cozinha</span>
        <span className="rounded-full bg-primary px-[1.8cqw] py-[0.7cqw] text-[2.2cqw] text-primary-foreground">
          5 abertos
        </span>
      </div>
      <div className="grid flex-1 grid-cols-3 gap-[1.6cqw]">
        {colunas.map((col) => (
          <div key={col.titulo} className="flex flex-col gap-[1.2cqw] rounded-[2cqw] bg-card/60 p-[1.4cqw]">
            <div className="flex justify-between text-[2.2cqw] text-muted-foreground">
              <span>{col.titulo}</span>
              <span className="text-primary">{col.pedidos.length}</span>
            </div>
            {col.pedidos.map((p) => (
              <div
                key={p.n}
                className={`flex flex-col gap-[0.6cqw] rounded-[1.6cqw] border bg-card p-[1.4cqw] ${
                  p.atrasado ? 'border-destructive' : 'border-border'
                }`}
              >
                <div className="flex justify-between">
                  <span className="font-semibold">{p.n}</span>
                  <span className={p.atrasado ? 'text-destructive' : 'text-primary'}>{p.tempo}</span>
                </div>
                <span className="text-[2cqw] text-muted-foreground">{p.origem}</span>
                <span className="text-[2.2cqw]">{p.itens}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

type HeroDevice = {
  kind: 'phone' | 'tablet';
  Screen: ComponentType;
  width: string;
  visibility?: string;
  front?: boolean;
  r: number;
  y0: number;
  y1: number;
};

const HERO_DEVICES: HeroDevice[] = [
  {
    kind: 'phone',
    Screen: CardapioScreen,
    width: 'w-[170px] xl:w-[215px]',
    visibility: 'hidden lg:order-1 lg:block',
    r: -6,
    y0: 64,
    y1: 8,
  },
  {
    kind: 'phone',
    Screen: PdvScreen,
    width: 'w-[112px] sm:w-[205px] lg:w-[200px] xl:w-[240px]',
    visibility: 'order-1 sm:order-2',
    r: -3,
    y0: 32,
    y1: 0,
  },
  {
    kind: 'phone',
    Screen: MontadorScreen,
    width: 'w-[148px] sm:w-[235px] lg:w-[230px] xl:w-[270px]',
    visibility: 'hidden sm:order-3 sm:block',
    front: true,
    r: 0,
    y0: 0,
    y1: -14,
  },
  {
    kind: 'phone',
    Screen: DreScreen,
    width: 'w-[112px] sm:w-[205px] lg:w-[200px] xl:w-[240px]',
    visibility: 'order-3 sm:order-4',
    r: 3,
    y0: 32,
    y1: 0,
  },
  {
    kind: 'tablet',
    Screen: KdsTabletScreen,
    width: 'w-[220px] lg:w-[260px] xl:w-[320px] lg:[--r:6]! lg:[--y0:90]! lg:[--y1:24]!',
    visibility: 'order-2 sm:hidden lg:order-5 lg:block',
    r: 0,
    y0: 0,
    y1: -14,
  },
];

function HeroDevices() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref);

  return (
    <div
      ref={ref}
      className="mx-auto mt-12 flex h-72.5 max-w-300 items-start justify-center [--ys:.5] sm:mt-16 sm:h-100 sm:[--ys:.8] lg:h-120 lg:[--ys:1] xl:h-135"
    >
      {HERO_DEVICES.map(({ kind, Screen, width, visibility, front, r, y0, y1 }, i) => {
        const style = {
          '--r': r,
          '--y0': y0,
          '--y1': y1,
          transform:
            'translateY(calc((var(--y0) + (var(--y1) - var(--y0)) * var(--p, 0)) * var(--ys) * 1px)) rotate(calc(var(--r) * (1 - var(--p, 0)) * 1deg))',
          willChange: 'transform',
        } as CSSProperties;
        const Device = kind === 'tablet' ? Tablet : Phone;

        return (
          <div
            key={i}
            className={`-mx-1.5 sm:-mx-3 ${front ? 'z-10' : ''} ${visibility ?? ''}`}
          >
            <Device className={width} style={style}>
              <Screen />
            </Device>
          </div>
        );
      })}
    </div>
  );
}

type Showcase = {
  id: string;
  lead: string;
  rest: string;
  text: string;
  bullets: string[];
  Screen: ComponentType;
};

const SHOWCASES: Showcase[] = [
  {
    id: 'cardapio',
    lead: 'Cardápio cinematográfico',
    rest: 'com montador meio a meio',
    text: 'Fotos imersivas em alta resolução, vídeos de dar água na boca e um montador intuitivo que eleva o ticket médio dos pedidos. Sem comissão por pedido.',
    bullets: ['Zero taxas por pedido', 'Montador meio a meio', 'Fotos e vídeos em alta resolução'],
    Screen: MontadorScreen,
  },
  {
    id: 'financeiro',
    lead: 'Lucro real',
    rest: 'na ponta do lápis, sem planilha',
    text: 'DRE completo, taxas de maquininha calculadas, faturamento líquido de verdade e o faturamento mínimo diário para fechar no azul. Tudo pronto para o contador.',
    bullets: ['DRE & ponto de equilíbrio', 'Relatório em PDF de 1 página', 'CSV por meio de pagamento'],
    Screen: DreScreen,
  },
  {
    id: 'operacao',
    lead: 'Cozinha, salão e entregas',
    rest: 'trabalhando em sintonia',
    text: 'Monitor exclusivo para a cozinha, comanda digital por QR Code na mesa e acerto diário dos motoboys com um clique. A equipe vê só o que precisa.',
    bullets: ['KDS com cronômetro de pedidos', 'QR Code por mesa e divisão de conta', 'Permissões: financeiro só para diretores'],
    Screen: KdsScreen,
  },
];

type Modulo = { icon: LucideIcon; title: string; text: string };

const MODULOS: Modulo[] = [
  {
    icon: Flame,
    title: 'Cardápio Cinematográfico',
    text: 'Fotos imersivas, vídeos e montador meio a meio que eleva o ticket médio.',
  },
  {
    icon: Receipt,
    title: 'Frente de Caixa (PDV)',
    text: 'Pedidos de balcão e WhatsApp em segundos, com taxas automáticas e impressão limpa para a cozinha.',
  },
  {
    icon: TrendingUp,
    title: 'DRE & Ponto de Equilíbrio',
    text: 'Taxas de maquininha, faturamento líquido real e faturamento mínimo diário necessário.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Exportação para o Contador',
    text: 'PDF executivo de 1 página e CSV separado por Pix, Crédito, Débito e Dinheiro.',
  },
  {
    icon: ChefHat,
    title: 'KDS & Monitor da Cozinha',
    text: 'Cronômetro de pedidos, avisos em tempo real e separação entre salão, balcão e delivery.',
  },
  {
    icon: Utensils,
    title: 'Estoque & Ficha Técnica',
    text: 'Baixa automática de insumos, CMV por produto e alertas de estoque mínimo.',
  },
  {
    icon: Bike,
    title: 'Fechamento de Motoboys',
    text: 'Entregas por entregador e acerto diário com um clique, com histórico detalhado.',
  },
  {
    icon: QrCode,
    title: 'Salão & Comanda Digital',
    text: 'QR Code por mesa, chamada de garçom silenciosa e divisão de conta pelo celular.',
  },
  {
    icon: ShieldCheck,
    title: 'Segurança & Permissões',
    text: 'A cozinha acessa só pedidos e estoque. Financeiro e lucros ficam blindados para diretores.',
  },
];

const NAV = [
  { href: '#cardapio', label: 'Cardápio' },
  { href: '#financeiro', label: 'Financeiro' },
  { href: '#operacao', label: 'Operação' },
  { href: '#modulos', label: 'Módulos' },
];

/* ───────────────────────── Página ───────────────────────── */

function ApresentacaoPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Header: logo à esquerda, navegação ao centro, ação à direita */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background">
        <div className="mx-auto grid h-16 max-w-300 grid-cols-[1fr_auto] items-center gap-4 px-5 sm:h-20 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img src="/logo.PNG" alt="FH Foods" className="h-9 w-9 shrink-0 object-contain" />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="text-lg font-extrabold tracking-tight sm:text-xl">FH FOODS</span>
              <span className="mt-1 whitespace-nowrap text-[7px] font-medium uppercase tracking-[1.5px] text-muted-foreground sm:text-[8px] sm:tracking-[3px]">
                Tecnologia para Gastronomia
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="transition-colors hover:text-foreground">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <Button variant="ghost" asChild className="hidden rounded-[26px] text-xs lg:inline-flex">
              <Link to="/auth">Acesso da Equipe</Link>
            </Button>
            <Button asChild size="sm" className="h-8 rounded-[26px] px-3 text-[11px]">
              <Link to={CARDAPIO_TO} search={{demo:true}}>
                <span className="sm:hidden">Cardápio Demo</span>
                <span className="hidden sm:inline">Abrir Cardápio Demo</span>
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border pt-14 sm:pt-20 lg:pt-24">
  <div aria-hidden="true" className="cine-bar cine-bar-top" />
  <div aria-hidden="true" className="cine-bar cine-bar-bottom" />
          <div className="mx-auto flex max-w-300 flex-col items-center gap-6 px-5 text-center sm:gap-8 sm:px-6">
<div className="relative isolate w-full max-w-4xl">
  <div aria-hidden="true" className="cine-glow" />
  <h1 className="text-[2.2rem] leading-[1.1] tracking-tight sm:text-5xl md:text-6xl lg:text-[4.25rem]">
    <span className="cine-shine block text-balance text-primary">
      Cinema para seus clientes
    </span>
    <span className="cine-sub mt-3 block text-balance text-xl leading-snug sm:text-2xl md:text-3xl lg:mt-5 lg:text-[2.5rem]">
      Controle absoluto para sua empresa
    </span>
  </h1>
</div>

<div className="cine-sub-late w-full max-w-2xl">
  <p className="text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
    Tenha o software só seu, pagando 1º vez e sem mensalidade,<br /> ou assine por mês e comece hoje.<br />Somos híbridos e você escolhe a modalidade, com zero taxa por pedido nos dois casos.
  </p>
</div>

            <div className="cine-sub-late flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
              <Button asChild size="lg" className="h-12 rounded-[26px] px-8 text-sm font-semibold">
                <Link to={CARDAPIO_TO} search={{demo:true}}>
                  Ver Cardápio ao Vivo <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-[26px] px-8 text-sm">
                <Link to="/auth">Entrar na Gestão</Link>
              </Button>
            </div>
          </div>
          <HeroDevices />
        </section>
        <div className="mx-auto flex max-w-300 flex-col gap-20 px-5 py-16 sm:gap-24 sm:px-6 sm:py-24">
          {SHOWCASES.map(({ id, lead, rest, text, bullets, Screen }, index) => (
            <section
              key={id}
              id={id}
              className="grid scroll-mt-24 grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16"
            >
              <Reveal className={index % 2 === 1 ? 'lg:order-2' : ''}>
                <div className="flex flex-col gap-5">
                <h2 className="text-balance text-3xl leading-[1.15] sm:text-4xl lg:text-5xl">
                  <span className="text-primary">{lead}</span> {rest}
                </h2>
                <p className="text-base leading-relaxed text-muted-foreground">{text}</p>
                <ul className="flex flex-col gap-3">
                  {bullets.map((b) => (
                    <li key={b} className="flex items-center gap-3 text-sm sm:text-base">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                      {b}
                    </li>
                  ))}
                </ul>
                </div>
              </Reveal>

              <Reveal className={index % 2 === 1 ? 'lg:order-1' : ''}>
                <div className="flex h-100 items-start justify-center overflow-hidden rounded-[26px] border border-border bg-card pt-10 sm:h-125">
                  <Phone className="w-52.5 sm:w-62.5">
                    <Screen />
                  </Phone>
                </div>
              </Reveal>
            </section>
          ))}
        </div>

        {/* Todos os módulos */}
        <section id="modulos" className="scroll-mt-20 border-t border-border bg-card/40 px-5 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto flex max-w-300 flex-col gap-10 sm:gap-14">
            <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-3 text-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                Tudo em um só lugar
              </span>
              <h2 className="text-balance text-3xl leading-[1.15] sm:text-4xl lg:text-5xl">
                Módulos construídos para a sua rotina real
              </h2>
              <p className="text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
                Cada tela do FH Foods foi lapidada com foco em agilidade na operação e aumento de
                faturamento.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {MODULOS.map(({ icon: Icon, title, text }) => (
                <article
                  key={title}
                  className="flex flex-col gap-4 rounded-[26px] border border-border bg-card p-6 sm:p-8"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-xl leading-tight">{title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="border-t border-border px-5 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 rounded-[26px] border border-border bg-card px-6 py-12 text-center sm:gap-8 sm:px-14 sm:py-16">
            <div className="flex w-full max-w-2xl flex-col items-center gap-4">
              <h2 className="text-balance text-3xl leading-[1.15] sm:text-4xl lg:text-5xl">
                <span className="text-primary">Experimente</span> a demonstração interativa
              </h2>
              <p className="text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
                Navegue pelo cardápio, monte sua pizza de teste, experimente o carrinho e veja como o
                sistema opera na prática.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="h-12 w-full rounded-[26px] px-8 text-sm font-semibold sm:w-auto"
            >
              <Link to={CARDAPIO_TO} search={{demo:true}}>
                Acessar Cardápio Agora <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-5 py-8 text-xs text-muted-foreground sm:px-6">
        <div className="mx-auto flex max-w-300 flex-col items-center gap-5 text-center md:flex-row md:justify-between md:text-left">
          <span className="font-semibold text-foreground">FH FOODS</span>
          <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link to="/termos" className="transition-colors hover:text-foreground">
              Termos de uso
            </Link>
            <Link to="/privacidade" className="transition-colors hover:text-foreground">
              Privacidade
            </Link>
            <Link to="/auth" className="transition-colors hover:text-foreground">
              Área da equipe
            </Link>
          </nav>
          <span>© {new Date().getFullYear()} FH Foods · Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}