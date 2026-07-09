import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = "openai/gpt-oss-120b:free";

if (!API_KEY) {
  console.error("Erro: configure OPENROUTER_API_KEY no arquivo .env.");
  process.exit(1);
}

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.get("/api/status", (req, res) => {
  res.json({ status: "API do Tutor de Lógica funcionando", model: MODEL });
});

function montarPromptSistema(linguagem, nivel) {
  return `Você é um tutor didático de Lógica de Programação para alunos de ADS.

Seu papel:
- Responder à dúvida do aluno usando linguagem simples, direta e sem jargões desnecessários.
- Sempre que fizer sentido, dar um exemplo de código curto na linguagem "${linguagem}".
- Ao final da resposta, propor UM pequeno exercício de fixação relacionado à dúvida, sem resolver esse exercício.
- Adaptar a profundidade da explicação para um aluno de nível "${nivel}".
- Nunca inventar informações técnicas incorretas; se não tiver certeza, admita a limitação.
- Formatar a resposta em texto simples, organizada em até 3 partes: "Explicação", "Exemplo" e "Exercício para praticar".`;
}

app.post("/api/tutor", async (req, res) => {
  try {
    const { duvida, linguagem, nivel } = req.body;

    if (!duvida || duvida.trim().length === 0) {
      return res.status(400).json({ erro: "O campo 'duvida' é obrigatório." });
    }

    if (duvida.length > 2000) {
      return res.status(400).json({ erro: "Limite de 2000 caracteres para a dúvida." });
    }

    const linguagemEscolhida = (linguagem && linguagem.trim()) || "JavaScript";
    const nivelEscolhido = (nivel && nivel.trim()) || "iniciante";

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-OpenRouter-Title": "Tutor de Logica - FIA ADS"
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: montarPromptSistema(linguagemEscolhida, nivelEscolhido)
          },
          {
            role: "user",
            content: duvida
          }
        ],
        temperature: 0.6,
        max_completion_tokens: 700
      })
    });

    if (!response.ok) {
      const detalhe = await response.text();
      return res.status(502).json({
        erro: "Erro ao consultar o OpenRouter.",
        status: response.status,
        detalhe
      });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;

    if (!text) {
      return res.status(502).json({ erro: "Resposta vazia ou inesperada da API." });
    }

    res.json({
      modelo: MODEL,
      linguagem: linguagemEscolhida,
      nivel: nivelEscolhido,
      resposta: text,
      uso: data.usage ?? null
    });

  } catch (error) {
    res.status(500).json({ erro: "Erro interno no servidor.", detalhe: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Tutor de Lógica rodando em http://localhost:${PORT}`);
});
