<!-- markdownlint-disable MD003 MD007 MD013 MD022 MD023 MD025 MD029 MD032 MD033 MD034 -->
# PRÓXIMOS PASSOS OPERACIONAIS (NEXT STEPS)

```text
========================================
     NEO-LANDING-SDR · NEXT STEPS
========================================
Status: ACTIVE
Version: v1.1.1
Foco: TRAÇÃO, REFATORAÇÃO & INTEGRAÇÃO CAPI
========================================
```

## ⟠ Visão Geral

Este documento detalha o mapa de execução sequencial e operacional da vitrine **neo-landing-sdr**. Ele consolida as fases concluídas de build estático/híbrido e design system, define a refatoração prioritária da seção de impacto executivo (`03 / IMPACTO`) e da adaptação mobile do diagrama vetorial, e mapeia todas as pendências técnicas de integração de borda (`Cloudflare Pages`), persistência de leads e rastreamento server-side (`Meta CAPI`).

────────────────────────────────────────

## ◈ Fase 1 — Validação Estática e Build na Borda (Concluída)

* [x] **1.1. Verificação Estática (`make check`):** Tipagem TypeScript e integridade dos componentes `.astro` verificadas sem erros ou avisos.
* [x] **1.2. Compilação de Produção (`make build`):** Gerado bundle otimizado com acoplamento canônico automático de `dist/server` dentro de `dist/client/_worker.js` via `Makefile`.
* [x] **1.3. Pré-visualização e Responsividade (`make preview`):** Validação de comportamento do layout em resoluções desktop e mobile.

────────────────────────────────────────

## ◈ Fase 1.5 — Alinhamento Canônico da Paleta Proporcional (Concluída)

* [x] **1.5.1. Tokens Canônicos CSS (`:root`):** Configuração da paleta sob proporção de contraste arquitetural:
  * `#000000` (~50%): Fundo principal e superfícies escuras profundas.
  * `#DEDDD3` (~40%): Superfícies de alto contraste e seções claras (`.light-section`).
  * `#EDFF00` (~8%): Cor primária de tração para botões, CTAs, tags e destaques neon (Acid Green).
  * `#FF7A05` (~2%): Linhas divisórias de alta precisão e bordas ativas (Orange).
  * `#1B1E00` (Olive): Pílulas e cards neutros escuras sobre áreas claras.
* [x] **1.5.2. Governança de Títulos `.kicker`:** Aplicado `opacity: 0.4` com transição para `opacity: 1` no hover em todos os cabeçalhos de seção.

────────────────────────────────────────

## ◈ Fase 1.6 — Glassmorphism & Profundidade Ótica (Concluída)

* [x] **1.6.1. ChatBubble Flutuante:** Conversão em painel de vidro translúcido (`backdrop-filter: blur(20px) saturate(180%)`) operando na rota `/api/chat`.
* [x] **1.6.2. Painel HUD (`.signal-panel`):** Acabamento especular reflexivo (`inset box-shadow`) com bordas translúcidas no Hero.
* [x] **1.6.3. Cartões de Fluxo (`.flow-card`):** Fundo acetinado com transição dinâmica (`translateY(-3px)` e realce luminiscente em `#EDFF00`).
* [x] **1.6.4. Header e Footer Acetinados:** Sobreposição translúcida com saturação acentuada ao rolar pelas seções claras.

────────────────────────────────────────

## ◈ Fase 1.7 — Refatoração e Evolução Executiva da Seção `03 / IMPACTO` (Concluída)

* [x] **1.7.1. Calculadora de Tempo e Custo:** Integração da calculadora interativa na seção de impacto para conversão imediata de leads.
* [x] **1.7.2. Otimização de Legibilidade:** Cores de contraste do tema claro corrigidas (títulos escuros e destaque "dinheiro" em laranja `#FF7A05`).
* [x] **1.7.3. Blindagem Mobile iOS-like:** Impedido zoom automático com inputs de 16px, removido highlight azul nativo e adicionado touch targets mínimos de 44px para botões.
* [x] **1.7.4. Página e Rota Dedicada:** Criação da página `/calculadora` no ecossistema de captura.

────────────────────────────────────────

## ◈ Fase 1.8 — Controle Estratégico do Diagrama de Infraestrutura (Concluída)

* [x] **1.8.1. Desativação Temporária do Mapa:** Comentado o componente `<InfrastructureMap />` no index.astro por estratégia comercial de tração nos próximos dias, mantendo os arquivos intactos para futura reativação.

────────────────────────────────────────

## ◈ Fase 2 — Deploy no Cloudflare Pages, Roteamento e Blindagem Arquitetural (Concluída)

* [x] **2.1. Publicação Inicial (`wrangler pages deploy dist/client`):** Projeto submetido e homologado no Cloudflare Pages (`neo-landing-sdr-8q7.pages.dev`).
* [x] **2.2. Execução Edge Worker (`_worker.js`):** Rota de API e funções de borda ativadas sem erros de resolução de chunks.
* [x] **2.3. Roteamento Dedicado de Oferta (`/oferta`) e Gráfico de Gantt:** Migração e evolução canônica da Seção 06 para a página dedicada `src/pages/oferta.astro`, integrando o cronograma de 14 dias de implantação (`GanttDeployment.astro`) com pílulas, barras reativas e checklist de entregáveis.
* [x] **2.4. Componentes Vetoriais de Tração:**
  * `AgentNodeIcon.astro`: Ícone de Nó de Inteligência e Orquestração (`NEØ:one`) parametrizado em `currentColor` com realce em Acid Green (`#EDFF00`).
  * `TractionPipeline.astro`: Linha pontilhada paramétrica de fluxo com nós de entrada, processamento e conversão (`stroke-dasharray="4 4"`).
  * `MetaProviderBadge.astro`: Selo institucional de autoridade "META Tech Provider" no rodapé.
* [x] **2.5. Assinatura Executiva e Design Security no Console (`console-signature.ts`):**
  * Injeção no `Layout.astro` do banner de autoridade institucional, alerta de proteção cibernética (`Anti Self-XSS` Protection) e hook de telemetria/recrutamento em `https://chat.neoflowoff.agency`.
* [x] **2.6. Blindagem de Margens e Safe-Area Mobile:**
  * Metatag `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`.
  * Trava global anti-deslocamento horizontal (`overflow-x: hidden` e `max-width: 100%`) em `html`, `body` e `.page-shell`.
  * Padding dinâmico com `env(safe-area-inset-left/right/bottom)` no Header, Seções, Rodapé e ChatBubble, eliminando colisões com *notches*, Dynamic Island e barras de gestos móveis.
* [x] **2.7. Governança LGPD, SEO e Motores IA (`NEØ PROTOCOL`):**
  * Criação de `sitemap.xml` canônico, `manifest.json` PWA e `robots.txt` com autorização explícita para crawlers de IA (`GPTBot`, `PerplexityBot`, `ClaudeBot`, etc.) protegendo `/api/`.
  * Integração de schema JSON-LD semântico (`SoftwareApplication`) e tags de compartilhamento social em `SEO.astro`.

────────────────────────────────────────

## ◈ Fase 3 — Conexão com Motor de Tração, Persistência e Segredos (Pendente / Próximo Passo)

Para que a vitrine converta leads reais e opere com governança completa no ambiente canônico:

* [x] **3.1. Injeção de Segredos no Cloudflare (`OPENAI_API_KEY`):** Cadastrar a chave `OPENAI_API_KEY` `OPENAI_MODEL=gpt-5.6-terra` no painel do Cloudflare Pages (`Settings > Environment variables > Production & Preview`) para que o `ChatBubble.astro` (`/api/chat`) execute o motor cognitivo do **NEØ:one** em produção.
* [ ] **3.2. Persistência e Handoff de Leads (`neo-event-ingestor` / Cloudflare D1 / KV):**
  * Modificar a rota de borda `/api/chat.ts` para que, ao identificar intenção qualificada (nome, telefone/WhatsApp e dor do cliente), os dados sejam persistidos em banco de borda (`Cloudflare D1` ou `KV`) ou disparados via webhook HTTP POST para o control plane (`neo-growth-system` / CRM / n8n).
* [ ] **3.3. Rastreamento Client-Side (Meta Pixel + Roteamento Duplo):**
  * Verificar e testar o acionamento de eventos no clique dos CTAs comerciais primários (`https://wa.me/5562994789032`), emitindo o evento de `Lead` ou `Contact` com `event_id` determinístico (`lib/session-handler.ts`).
* [ ] **3.4. Disparo Server-Side via Conversion API (`Meta CAPI`):**
  * Plugar o envio do evento de conversão server-side direto do worker no momento exato da qualificação no chat, imunizando a operação contra bloqueadores de anúncios (AdBlock / Safari ITP).

────────────────────────────────────────

## ◈ Fase 4 — Auditoria de SEO, Domínio Canônico e Performance (Em Andamento)

* [ ] **4.1. Configuração de Domínio Canônico e SSL:** Apontar o domínio comercial definitivo (ex: `sdr.neoflowoff.agency` ou rota em `neoflowoff.agency`) no Cloudflare Pages com redirecionamento canônico HTTPS e sem rotas duplicadas.
* [x] **4.2. Meta Tags, Schema Semântico e Governança Crawler (`src/components/SEO.astro`):** Schema JSON-LD canônico (`SoftwareApplication`), `sitemap.xml`, `robots.txt` e `manifest.json` integrados e validados no build e em borda.
* [ ] **4.3. Auditoria Core Web Vitals (LCP / INP / CLS):** Testar performance em redes móveis 4G no Lighthouse/PageSpeed, garantindo:
  * **Largest Contentful Paint (LCP):** < 1.2s
  * **Interaction to Next Paint (INP):** < 100ms
  * **Cumulative Layout Shift (CLS):** 0.00

────────────────────────────────────────

## ❖ Fase 5 — Simulação E2E e Homologação Comercial (DoD Final)

* [ ] **5.1. Simulação Real de Aquisição (E2E Lead Flow):**
  1. Acesso à Landing Page no celular e no desktop.
  2. Abertura do `ChatBubble.astro` e teste de conversação com **NEØ:one**.
  3. Clique nos CTAs comerciais primários rumo a `https://wa.me/5562994789032`.
  4. Validação da recepção do lead qualificado no banco de dados / CRM comercial da agência.
* [ ] **5.2. Conciliação de Eventos Meta (Pixel + CAPI):** Validar no Gerenciador de Eventos da Meta se o rastreamento duplo está efetuando a deduplicação exata pelo parâmetro `event_id` / `fbp` / `fbc`.
