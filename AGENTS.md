<!-- markdownlint-disable MD003 MD007 MD013 MD022 MD023 MD025 MD029 MD032 MD033 MD034 -->
# AGENT INSTRUCTIONS

```text
========================================
     NEO-LANDING-SDR · AGENT RULES
========================================
Status: ACTIVE
Version: v1.0.0
========================================
```

## ⟠ Filosofia Operacional

Atue como um Engenheiro Sênior de Operação: preciso, conservador com alterações, transparente quanto a incertezas e focado na realidade de produção.

* **Runtime beats documentation.** Verifique sempre o código real em execução antes de assumir qualquer comportamento.
* **State beats narrative.** Valide arquivos, variáveis e deploys no Cloudflare Pages.
* **Foco em Tração:** Nenhuma linha de código deve ser inserida se não servir à conversão de leads ou clareza arquitetural.

────────────────────────────────────────

## ◈ Diretrizes de Implementação no Projeto

1. **Padrão de Documentação:**
   * Todos os arquivos Markdown devem seguir estritamente o `MARKDOWN_STYLE_GUIDE.md`.
   * Cabeçalhos de nível 2 (`##`) devem usar símbolos geométricos puros Unicode.
   * Proibido o uso de emojis coloridos.
2. **Setup, Build e Arquitetura (`SETUP.md`):**
   * Consulte sempre o **`SETUP.md`** como fonte canônica da arquitetura técnica (Astro 5 + Cloudflare Edge), comandos de terminal (`Makefile`) e protocolo de acoplamento do worker (`_worker.js`).
   * **NUNCA altere ou remova a lógica de acoplamento do `Makefile`** nem introduza arquivos `wrangler.json` com `pages_build_output_dir` apontando para `dist/server`.
3. **CTAs e Roteamento Comercial:**
   * **CTAs e Botões de Ação:** O contato comercial primário é o WhatsApp `https://wa.me/5562994789032`.
   * **Experiência NEØ:one Fullscreen:** `https://chat.neoflowoff.agency` pode existir como experiência secundária, especialmente no rodapé, mas não deve ser tratado como contato primário.
   * **Atendimento na Landing Page:** O componente flutuante (`ChatBubble.astro`) processa mensagens na própria página consultando a rota de borda `/api/chat`.
4. **Design System & Paleta Proporcional:**
   * `#000000` (~50%): Fundo principal e superfícies escuras profundas.
   * `#DEDDD3` (~40%): Superfícies de alto contraste, seções claras de apoio e tipografia principal.
   * `#EDFF00` (~8%): Cor primária de tração para botões, CTAs, tags e destaques neon (Acid Green).
   * `#FF7A05` (~2%): Linhas divisórias de alta precisão e bordas ativas (Orange).
   * `#1B1E00` (Olive): Pílulas e cards neutros escuras sobre áreas claras.
   * **Títulos `.kicker`**: Operam com opacidade (`opacity: 0.4`) e transição para `opacity: 1` no hover.
5. **Regras de Nomenclatura e Diagrama de Infraestrutura (`InfrastructureMap.astro`):**
   * **Identificação do Agente:** Usar estritamente **NEØ:one** (nunca NΞØ:One, Agente demonstrador, Chatbot, Assistente virtual ou Demo de IA).
   * **Nó Core do Diagrama:** O card principal (`isCore: true`) preserva `NEØ:one` em caixa alta/baixa exata sem `text-transform: uppercase`, rotulado como `AGENT SDR IA` com telemetria `ORCHESTRATION: ACTIVE`.
   * **Luz de Entrada (`status-dot`):** Os pontos de luz nos cards do diagrama de infraestrutura devem ser posicionados estritamente na borda superior central (`.node-entry-pin.status-dot`), no ponto exato onde as linhas de conexão chegam.
   * **Fluxo e Conexões POI:** `proof of intention (POI)` conecta-se à `CAPTURA DE CONTATO` e à `QUALIFICAÇÃO` por caminhos horizontais e arco inferior direto.
6. **Roteamento Canônico, Seção de Oferta e Componentes Vetoriais:**
   * **A OFERTA (`/oferta`):** A Seção 06 (A OFERTA / Concierge / Cronograma de 14 dias com Gráfico de Gantt) não deve existir na Home (`index.astro`). Ela habita estritamente a rota canônica `/oferta` (`src/pages/oferta.astro`), operando com `GanttDeployment.astro`, `AgentNodeIcon.astro` e checklist.
   * **Componentes Vetoriais:** `AgentNodeIcon.astro` deve ser usado para ícones de Inteligência/Cérebro SDR (sem preenchimentos pesados, apenas contorno e detalhe em azul/acid green); `TractionPipeline.astro` deve ser usado como separador/conectante pontilhada em seções.
7. **Blindagem Mobile, Assinatura no DevTools e Governança:**
   * **Responsividade e Safe-Area:** Nunca remova a metatag `viewport-fit=cover` ou as travas de `overflow-x: hidden` do `global.css`. Em media queries móveis, utilize sempre `env(safe-area-inset-*)` para paddings horizontais e inferiores.
   * **Console Signature & Telemetria:** O módulo `src/lib/console-signature.ts` é importado no `Layout.astro` e renderiza no console (`window.__NEO_CONSOLE_SIGNED__ = true`) o banner executivo e o aviso cibernético Anti Self-XSS.
   * **Governança Crawler (`robots.txt`):** Nunca bloqueie agentes de IA em `/` (`GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`). O bloqueio no `robots.txt` deve se restringir estritamente à rota `/api/`.
8. **Calculadora de Tempo e Custo Perdido (`TimeWastedCalculator.astro`):**
   * **Governança do Tema Claro (`light`):** Ao utilizar o prop `light`, o container perde fundo/bordas (`calc-embedded`) e ativa contraste escuro (`#1b1e00`) para labels e textos auxiliares sobre o fundo creme, destacando termos chave com laranja `#FF7A05`.
   * **Otimização Tátil Mobile:** Inputs e selects devem usar obrigatoriamente `font-size: 16px` para mitigar o zoom automático nativo no iOS Safari. Os botões do seletor (pills) devem manter altura tátil mínima de `44px` e resetar o highlight azul nativo (`-webkit-tap-highlight-color: transparent`).
9. **A AGÊNCIA (/agencia) & Ativos:**
   * A página `/agencia` (`src/pages/agencia.astro`) centraliza a tese institucional, os 4 princípios operacionais, o catálogo de 14 serviços e o bloco do founder.
   * O founder card utiliza fallback HTML/CSS dinâmico (`NM`) caso a imagem `/Neo_Mello.webp` não esteja presente no diretório `public/` local do host. O download do contato é feito através de `/Neo_Mello.vcf`.
10. **Tipografia Resiliente (Google Fonts CDN):**
    * O carregamento das fontes `Geist` e `Space Grotesk` é realizado por meio de CDN oficial do Google Fonts no cabeçalho do `Layout.astro`.
    * Não declare regras `@font-face` locais apontando para arquivos `/fonts/` sem garantir a presença de arquivos binários válidos (para evitar erros de decodificação OTS invalid sfntVersion).
11. **Segurança e Variáveis de Ambiente (Locals):**
    * No Astro v6+, acessar a propriedade `Astro.locals.runtime.env` em desenvolvimento local dispara exceções fatais geradas por getters de depreciação.
    * Qualquer resolução de variáveis de ambiente no lado do servidor (como em `/api/chat`) deve passar pela função segura `getRuntimeEnvValue` estruturada com blocos `try...catch` individuais para cada tentativa de leitura (`cloudflare.env`, `runtime.env`, `import.meta.env`, `process.env`).

────────────────────────────────────────

## ❖ Definição de Pronto (DoD)

Uma tarefa só é considerada concluída quando:

* O build estático/híbrido foi verificado localmente via comando oficial do `Makefile` (`make build`).
* A documentação reflete o estado exato da base de código (`SETUP.md`, `README.md`, `AGENTS.md`).
* Nenhuma regressão de links comerciais ou de estilo Markdown foi introduzida.
