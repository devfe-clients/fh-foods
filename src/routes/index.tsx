import { createFileRoute, Link } from '@tanstack/react-router';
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
  Sparkles,
  QrCode,
  FileSpreadsheet,
} from 'lucide-react';

export const Route = createFileRoute('/cardapio')({
('/')({
  head: () => head('FH Foods · Sistema para Restaurantes & Pizzarias', 'Plataforma completa de cardápio digital cinematográfico, gestão financeira e delivery para o seu negócio.'),
  component: ApresentacaoPage,
});

function ApresentacaoPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border/60 bg-background/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src="/logo.PNG" alt="FH Foods" className="w-9 h-9 object-contain" />
            <span className="font-extrabold text-xl tracking-tight">
              FH FOODS
              <span className="block text-[8px] font-medium tracking-[3px] text-muted-foreground uppercase">
                Tecnologia para Gastronomia
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="hidden sm:inline-flex text-xs">
              <Link to="/auth">Acesso da Equipe</Link>
            </Button>
            <Button asChild size="sm" className="text-xs">
              <Link to="/">
                Abrir Cardápio Demo <ArrowRight className="ml-1 w-3.5 h-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative py-20 sm:py-28 px-6 overflow-hidden border-b border-border">
          <div className="max-w-5xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Apresentação Oficial da Plataforma
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif leading-[1.08] tracking-tight">
              O cardápio que vende sozinho.<br />
              <em className="text-primary not-italic">A gestão que devolve o seu tempo.</em>
            </h1>
            <p className="max-w-2xl mx-auto text-muted-foreground text-base sm:text-lg leading-relaxed">
              Desenvolvido sob medida para pizzarias e hamburguerias de alto padrão. Experiência cinematográfica para o cliente, controle cirúrgico de custos e lucro real no bolso.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <Button asChild size="lg" className="h-12 px-7 text-sm font-semibold shadow-lg">
                <Link to="/">
                  Ver Cardápio ao Vivo <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-7 text-sm">
                <Link to="/auth">Entrar na Gestão</Link>
              </Button>
            </div>
            <div className="pt-8 flex flex-wrap items-center justify-center gap-8 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Zero taxas por pedido
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Montador meio a meio
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Exportação para contador
              </span>
            </div>
          </div>
        </section>

        {/* Pilares / Módulos do Sistema */}
        <section className="py-20 px-6 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-semibold tracking-widest text-primary uppercase">Tudo em um só lugar</span>
            <h2 className="text-3xl sm:text-4xl font-serif">Módulos construídos para a sua rotina real</h2>
            <p className="text-sm text-muted-foreground">Cada tela do FH Foods foi lapidada com foco em agilidade na operação e aumento de faturamento.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">Cardápio Cinematográfico</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Fotos imersivas em alta resolução, vídeos de dar água na boca e um montador meio a meio intuitivo que eleva o ticket médio dos pedidos.
              </p>
            </article>

            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">Frente de Caixa (PDV)</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Lançamento rápido de pedidos de balcão e WhatsApp em segundos, com cálculo automático de taxas e impressão limpa para a cozinha.
              </p>
            </article>

            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">DRE & Ponto de Equilíbrio</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Demonstrativo financeiro completo, cálculo exato das taxas de maquininhas, faturamento líquido real e faturamento mínimo diário necessário.
              </p>
            </article>

            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">Exportação para o Contador</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Relatório executivo em PDF de 1 página e planilha CSV com separação por meio de pagamento (Pix, Crédito, Débito, Dinheiro) pronto para o fisco.
              </p>
            </article>

            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <ChefHat className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">KDS & Monitor da Cozinha</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Tela exclusiva para a cozinha com cronômetro de pedidos, avisos em tempo real e separação visual entre salão, balcão e delivery.
              </p>
            </article>

            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Utensils className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">Estoque & Ficha Técnica</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Baixa automática de insumos a cada pizza assada, cálculo de CMV por produto e alertas visuais automáticos de estoque mínimo.
              </p>
            </article>

            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <Bike className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">Fechamento de Motoboys</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Atribuição de entregas por entregador e acerto diário com um clique, com histórico detalhado e controle de repasse sem atritos.
              </p>
            </article>

            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">Salão & Comanda Digital</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                QR Code individual por mesa, chamada de garçom silenciosa e divisão inteligente de conta entre amigos diretamente pelo celular.
              </p>
            </article>

            <article className="p-7 rounded-xl border border-border bg-card/60 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl">Segurança & Permissões</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                A equipe da cozinha tem acesso apenas aos pedidos e estoque de insumos. Números financeiros, relatórios e lucros são 100% blindados para diretores.
              </p>
            </article>
          </div>
        </section>
        <section className="py-20 px-6 bg-card/40 border-t border-border text-center">
          <div className="max-w-3xl mx-auto space-y-5">
            <h2 className="text-3xl sm:text-5xl font-serif">Experimente a demonstração interativa</h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Navegue pelo cardápio, monte sua pizza de teste, experimente o carrinho e veja como o sistema opera na prática.
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="h-12 px-8 text-sm font-semibold">
                <Link to="/">
                  Acessar Cardápio Agora <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-border py-8 px-6 text-xs text-muted-foreground">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-semibold text-foreground">FH FOODS</span>
          <div className="flex gap-6">
            <Link to="/termos" className="hover:text-foreground transition-colors">Termos de uso</Link>
            <Link to="/privacidade" className="hover:text-foreground transition-colors">Privacidade</Link>
            <Link to="/auth" className="hover:text-foreground transition-colors">Área da equipe</Link>
          </div>
          <span>© {new Date().getFullYear()} FH Foods · Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}
