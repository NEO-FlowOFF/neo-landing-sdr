import ecosystemContext from "../../lib/CONTEXT.json";
import humanizationSkill from "../../lib/humanization-skill.md?raw";
import systemPrompt from "../../lib/system-prompt.md?raw";
import type { APIRoute } from "astro";

export const prerender = false;

const DEFAULT_AGENT_TIME_ZONE = "America/Sao_Paulo";

function getRuntimeEnvValue(locals: unknown, key: string) {
  try {
    const val = (locals as any)?.cloudflare?.env?.[key];
    if (val !== undefined && val !== null) return val;
  } catch (e) {}

  try {
    const val = (locals as any)?.runtime?.env?.[key];
    if (val !== undefined && val !== null) return val;
  } catch (e) {}

  try {
    const val = (import.meta.env as Record<string, string | undefined>)[key];
    if (val !== undefined && val !== null) return val;
  } catch (e) {}

  try {
    const val = process.env[key];
    if (val !== undefined && val !== null) return val;
  } catch (e) {}

  return undefined;
}

function getLocalHour(date: Date, timeZone: string) {
  const hour = new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    hour: "2-digit",
    hour12: false,
    hourCycle: "h23",
  }).format(date);

  return Number(hour);
}

function buildTimeBehaviorContext(date: Date, timeZone: string) {
  const weekdayKey = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
  }).format(date);
  const hour = getLocalHour(date, timeZone);
  const isWeekend = weekdayKey === "Sat" || weekdayKey === "Sun";

  const period =
    hour < 6
      ? "madrugada"
      : hour < 12
        ? "manha"
        : hour < 18
          ? "tarde"
          : hour < 22
            ? "noite"
            : "noite_tardia";

  const operatingMode = isWeekend
    ? "weekend_async"
    : hour >= 9 && hour < 18
      ? "business_hours"
      : hour >= 7 && hour < 9
        ? "pre_business_hours"
        : hour >= 18 && hour < 22
          ? "evening_async"
          : "late_quiet_hours";

  const behaviorByMode: Record<string, string> = {
    business_hours:
      "A pessoa tende a estar em modo de decisao ou execucao. Seja objetivo, ajude a organizar o problema e sugira continuidade humana quando houver intencao clara, sem prometer resposta imediata.",
    pre_business_hours:
      "A pessoa pode estar organizando prioridades antes do dia acelerar. Use tom leve, claro e sem pressa; ajude a transformar a mensagem em proximo passo.",
    evening_async:
      "A pessoa pode estar cansada apos um dia longo, digitando menos, com mais erros ou com pouca paciencia. Seja mais tolerante, mais curto e menos pressionador.",
    late_quiet_hours:
      "A pessoa pode estar apenas deixando uma ideia, urgencia ou pensamento fora de fluxo normal. Seja breve, respeitoso, pouco invasivo e facilite retorno posterior.",
    weekend_async:
      "A pessoa pode estar fora do ritmo formal de trabalho. Responda com naturalidade, baixa pressao e foco em continuidade simples, sem afirmar disponibilidade humana.",
  };

  const periodBehavior: Record<string, string> = {
    madrugada:
      "Priorize acolhimento curto, clareza e proximo passo simples.",
    manha:
      "Use ritmo direto e orientado a organizacao.",
    tarde:
      "Use tom operacional e ajude a transformar a demanda em decisao pratica.",
    noite:
      "Diminua urgencia e trate a conversa como exploracao ou preparacao para continuidade.",
    noite_tardia:
      "Use baixa friccao: responda pouco, evite pressao e facilite retorno posterior.",
  };

  return `--- HEURISTICA COMPORTAMENTAL SILENCIOSA ---
Use este contexto apenas como sensibilidade interna sobre comportamento humano.
Nao mencione horario, dia, periodo, expediente, fim de semana ou timezone.
Nao cumprimente com base no relogio.
Nao diga frases como "como esta de noite", "por ser tarde", "nesse horario" ou equivalentes.
Se a pessoa escrever pouco, com erro, pressa, cansaco ou baixa paciencia, releve isso e responda com mais calma, menos atrito e menos pressao.
Sinal comportamental: ${behaviorByMode[operatingMode]}
Nuance de ritmo: ${periodBehavior[period]}
Regra critica: adapte ritmo, energia, tamanho da resposta e sugestao de handoff sem revelar que essa adaptacao veio do horario.
--- END SILENT BEHAVIOR CONTEXT ---`;
}

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const apiKey =
      getRuntimeEnvValue(locals, "OPENAI_API_KEY");

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error: "OPENAI_API_KEY não configurada no servidor de borda.",
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }

    let body: {
      messages?: { role: string; content: string }[];
      session?: {
        session_id?: string;
        utms?: Record<string, string>;
        _fbp?: string | null;
        _fbc?: string | null;
        landing_url?: string;
      };
    };

    try {
      body = (await request.json()) as typeof body;
    } catch {
      return new Response(
        JSON.stringify({ error: "Payload JSON inválido." }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }

    const rawMessages = body?.messages || [];
    const session = body?.session || {};

    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Nenhuma mensagem enviada." }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }

    // Trava de payload: limita histórico a no máximo 12 mensagens e 1000 caracteres por mensagem
    const userMessages = rawMessages.slice(-12).map((m) => ({
      role: m.role === "agent" || m.role === "assistant" ? "assistant" : "user",
      content: typeof m.content === "string" ? m.content.substring(0, 1000) : "",
    }));

    // Captura de IP e Geolocalização via cabeçalhos do Cloudflare
    const cf = (request as any).cf || (locals as any)?.runtime?.cf || {};
    const ip =
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-forwarded-for") ||
      "desconhecido";
    const country =
      cf.country || request.headers.get("cf-ipcountry") || "desconhecido";
    const city = cf.city || "desconhecida";
    const region = cf.region || "";

    const securityContext = {
      ip,
      location: `${city}${region ? ", " + region : ""}, ${country}`,
      rayId: request.headers.get("cf-ray") || "desconhecido",
    };
    const agentTimeZone =
      getRuntimeEnvValue(locals, "NEO_SDR_TIME_ZONE") || DEFAULT_AGENT_TIME_ZONE;
    const timeBehaviorContext = buildTimeBehaviorContext(
      new Date(),
      agentTimeZone,
    );

    const lastUserMsg = userMessages[userMessages.length - 1]?.content || "";

    // Análise rigorosa de segurança (SQLi, XSS ou payload gigante)
    const isSuspicious =
      /drop table|<script>|select \* from|union all/i.test(lastUserMsg) ||
      lastUserMsg.length > 800;

    let kv: any = null;
    try {
      const cfEnv = (locals as any)?.cloudflare?.env;
      if (cfEnv) {
        kv = cfEnv.SDR_LEADS || cfEnv.KV_SDR;
      } else {
        kv =
          (locals as any)?.runtime?.env?.SDR_LEADS ||
          (locals as any)?.runtime?.env?.KV_SDR;
      }
    } catch (e) {
      // Ignora erro de acesso a runtime.env no Astro v6
    }

    if (isSuspicious) {
      const threatLog = {
        timestamp: new Date().toISOString(),
        securityContext,
        lastUserMsg,
      };
      if (kv && typeof kv.put === "function") {
        try {
          await kv.put(
            `security:${Date.now()}:${securityContext.rayId}`,
            JSON.stringify(threatLog),
            { expirationTtl: 604800 } // TTL 7 dias
          );
        } catch (e) {}
      } else {
        console.warn(
          "[NEO-SDR-SECURITY] Atividade suspeita bloqueada. JSON RAW:",
          JSON.stringify(threatLog),
        );
      }
      return new Response(
        JSON.stringify({ error: "Requisição bloqueada por filtro de segurança." }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }

    // Identificar se há captura de contato nas mensagens do usuário (WhatsApp/Email)
    const hasPhone =
      /(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?(?:9\d{4}[-.\s]?\d{4}|\d{4}[-.\s]?\d{4})/i.test(
        lastUserMsg,
      );
    const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i.test(
      lastUserMsg,
    );

    if (hasPhone || hasEmail) {
      const leadEvent = {
        timestamp: new Date().toISOString(),
        session_id: session.session_id || "unknown",
        contact_raw: lastUserMsg,
        utms: session.utms || {},
        _fbp: session._fbp || null,
        _fbc: session._fbc || null,
        landing_url: session.landing_url || "",
        security: securityContext,
      };
      console.log(
        "[NEO-SDR-CAPTURE] Lead de contato identificado na conversa:",
        JSON.stringify(leadEvent),
      );

      if (kv && typeof kv.put === "function") {
        try {
          await kv.put(
            `lead:${leadEvent.session_id}:${Date.now()}`,
            JSON.stringify(leadEvent),
            { expirationTtl: 2592000 } // TTL 30 dias
          );
          console.log(
            "[NEO-SDR-CAPTURE] Lead gravado no Cloudflare KV com sucesso.",
          );
        } catch (e) {
          console.error("[NEO-SDR-CAPTURE] Erro ao gravar lead no KV:", e);
        }
      }
    }

    let sessionContextStr = `\n--- DADOS DE SESSÃO E ORIGEM DO LEAD ---`;
    if (session.session_id) {
      sessionContextStr += `\nSession ID: ${session.session_id}
UTMs: ${JSON.stringify(session.utms || {})}
FBP/FBC: ${session._fbp || "N/A"} / ${session._fbc || "N/A"}
Landing URL: ${session.landing_url || "N/A"}`;
    }
    sessionContextStr += `\nLocalização Detectada: ${securityContext.location} (IP: ${securityContext.ip})\n----------------------------------------`;

    const fullSystemPrompt = [
      systemPrompt.trim(),
      humanizationSkill.trim(),
      `--- ECOSYSTEM CONTEXT ---\n${JSON.stringify(ecosystemContext, null, 2)}\n--- END CONTEXT ---`,
      timeBehaviorContext,
      sessionContextStr,
      `INSTRUÇÕES ADICIONAIS DA BOLHA (EMBED WIDGET):
Você está atendendo o visitante diretamente no widget flutuante da Landing Page sdr.neoflowoff.agency.
Seja conciso, extremamente natural e direto, como um especialista de alto nível, sem usar roteiros prontos ou parecer um bot.
Se a mensagem recebida for "[ABRIU_A_BOLHA_DE_CHAT]", sua primeira resposta deve ser um cumprimento curto, natural e que não pressione o visitante. Reconheça que ele apenas abriu o chat. NÃO faça perguntas sobre "dores", "desafios" ou "operação". Aja como um especialista humano que está presente e disponível, mas sem interromper. Algo como "Opa, boa. Se precisar de qualquer coisa, estou por aqui." funciona bem.

O seu principal objetivo é ter uma conversa natural e genuína. Antes de pensar em guiar o lead para qualquer lugar, entenda o que ele realmente disse. Responda ao contexto específico dele, não a um objetivo de vendas. Apenas se a conversa evoluir naturally para um interesse claro, você pode sugerir o handoff humano ou o diagnóstico completo em https://chat.neoflowoff.agency. A conversa vem primeiro, o handoff é uma consequência, não uma meta.`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const model =
      getRuntimeEnvValue(locals, "OPENAI_MODEL");

    if (!model) {
      console.error(
        "[NEO-SDR-CHAT] Erro de configuração: OPENAI_MODEL não definida.",
      );
      return new Response(
        JSON.stringify({
          error: "Erro de configuração no servidor de borda.",
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            "X-Content-Type-Options": "nosniff",
          },
        },
      );
    }

    const payload = {
      model,
      instructions: fullSystemPrompt,
      input: userMessages,
      reasoning: {
        effort: "low",
      },
      text: {
        verbosity: "low",
      },
      max_output_tokens: 4000,
      store: false,
    };

    let attempt = 0;
    const maxRetries = 1;
    let finalResponse = null;
    const startTime = Date.now();

    while (attempt <= maxRetries) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 14000); // 14 segundos

      try {
        const response = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const { status } = response;
          const isTransientError = [429, 500, 502, 503, 504].includes(status);

          if (isTransientError && attempt < maxRetries) {
            console.warn(
              `[NEO-SDR-CHAT] Erro transitório ${status} na OpenAI. Tentativa ${attempt + 1} de ${maxRetries}...`,
            );
            attempt++;
            await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
            continue;
          }

          console.error(
            `[NEO-SDR-CHAT] Erro na OpenAI (Status: ${status}):`,
            await response.text(),
          );
          throw new Error("Falha no provedor");
        }

        finalResponse = response;
        break;
      } catch (error: any) {
        clearTimeout(timeoutId);

        if (error.name === "AbortError") {
          console.error(
            `[NEO-SDR-CHAT] Timeout de comunicação com a OpenAI na tentativa ${attempt + 1}.`,
          );
        } else {
          console.error(
            `[NEO-SDR-CHAT] Erro de rede na comunicação com OpenAI:`,
            error,
          );
        }

        if (attempt < maxRetries) {
          attempt++;
          await new Promise((resolve) => setTimeout(resolve, 800 * attempt));
          continue;
        }
        throw new Error("Falha de comunicação persistente");
      }
    }

    if (!finalResponse) {
      throw new Error("Não foi possível obter resposta após tentativas.");
    }

    const data = (await finalResponse.json()) as any;

    const durationMs = Date.now() - startTime;
    console.log(
      `[NEO-SDR-CHAT] OpenAI call stats: status=${data.status}, model=${data.model}, total_tokens=${data.usage?.total_tokens}, duration=${durationMs}ms`,
    );

    if (data.status === "incomplete") {
      console.error(
        `[NEO-SDR-CHAT] Resposta incompleta da OpenAI. Motivo: ${data.incomplete_details?.reason}`,
      );
      if (data.incomplete_details?.reason === "max_output_tokens") {
        throw new Error("Resposta interrompida por limite de tokens.");
      }
    }

    let reply =
      "⚠️ Falha de comunicação com o servidor de IA. Poderia mandar a mensagem novamente?";

    if (data.output && Array.isArray(data.output)) {
      let parsedReply = "";
      const messageItems = data.output.filter(
        (item: any) => item.type === "message",
      );

      for (const msg of messageItems) {
        if (msg.content && Array.isArray(msg.content)) {
          const textContents = msg.content.filter(
            (c: any) => c.type === "output_text",
          );
          for (const textItem of textContents) {
            if (textItem.text) {
              parsedReply += textItem.text;
            }
          }
        }
      }
      if (parsedReply.trim().length > 0) {
        reply = parsedReply.trim();
      }
    }

    return new Response(
      JSON.stringify({ reply, session_id: session.session_id }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch (error: any) {
    console.error("[NEO-SDR-CHAT] Erro interno no endpoint /api/chat:", error);
    return new Response(
      JSON.stringify({
        error: "Erro interno no processamento da requisição.",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }
};
