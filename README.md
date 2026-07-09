# Tutor de Lógica de Programação (via OpenRouter)

Atividade prática de LLM - Fundamentos de Inteligência Artificial (ADS)

## Objetivo

Esse projeto é um **tutor de lógica de programação**. O aluno digita uma dúvida sobre lógica de programação (laços, condicionais, variáveis, recursão, etc.), escolhe a linguagem de exemplo e o próprio nível de conhecimento, e recebe do modelo:

1. Uma **explicação** simples da dúvida.
2. Um **exemplo de código** curto na linguagem escolhida.
3. Um **exercício de fixação** relacionado ao tema (sem a resposta), para o aluno praticar sozinho.

Diferente de um chat genérico, o prompt de sistema obriga o modelo a sempre responder nesse formato de 3 partes, com foco pedagógico.

## Entrada

- **Dúvida** (obrigatória): texto livre com a pergunta do aluno.
- **Linguagem de exemplo** (opcional, padrão JavaScript): JavaScript, Python, Java, C ou Pseudocódigo.
- **Nível** (opcional, padrão iniciante): iniciante ou intermediário — ajusta a profundidade da explicação.

## Processamento

O front-end (`public/index.html`) envia esses dados para a API local (`POST /api/tutor`), que:
- Valida se a dúvida foi preenchida e não excede 2000 caracteres.
- Monta um prompt de sistema específico de tutor de lógica, incluindo a linguagem e o nível escolhidos.
- Envia a dúvida do aluno para o modelo `openai/gpt-oss-120b:free` via API do OpenRouter.
- A chave de API (`OPENROUTER_API_KEY`) fica protegida no back-end, dentro do arquivo `.env` — nunca é exposta ao navegador.

## Saída

A resposta do modelo é exibida na página, organizada em Explicação / Exemplo / Exercício para praticar.

---

## Como instalar e executar

### 1. Pré-requisitos

- Node.js instalado (versão 18 ou superior, para o `fetch` nativo funcionar).
- Uma chave de API gratuita do OpenRouter: crie em [openrouter.ai](https://openrouter.ai) (seção "Keys").

### 2. Instalar dependências

Na raiz do projeto:

```bash
npm install
```

### 3. Configurar a chave de API

Copie o arquivo de exemplo e preencha com sua chave real:

```bash
cp .env.example .env
```

Abra o `.env` e substitua:

```
OPENROUTER_API_KEY=sua_chave_aqui
```

pela sua chave real do OpenRouter. **Não coloque aspas, não deixe espaços ao redor do `=`, e nunca suba o `.env` para o GitHub** (ele já está no `.gitignore`).

### 4. Rodar o servidor

```bash
npm start
```

Se tudo estiver certo, o terminal deve mostrar:

```
Tutor de Lógica rodando em http://localhost:3000
```

### 5. Usar a aplicação

Abra o navegador em:

```
http://localhost:3000
```

Digite sua dúvida, escolha a linguagem e o nível, e clique em **"Perguntar ao tutor"**.

### 6. Testar via terminal (opcional, sem abrir o navegador)

```bash
curl -X POST http://localhost:3000/api/tutor \
  -H "Content-Type: application/json" \
  -d '{"duvida":"Qual a diferença entre for e while?","linguagem":"Python","nivel":"iniciante"}'
```

---

## Estrutura do projeto

```txt
tutor-logica-openrouter/
├── package.json
├── server.js
├── .env.example       (copie para .env e preencha sua chave)
├── .gitignore
└── public/
    └── index.html
```

## Observações

- O modelo usado é `openai/gpt-oss-120b:free` (camada gratuita do OpenRouter), que pode ter limites de uso — evite testes repetidos sem necessidade.
- Se aparecer erro `401`, a chave está incorreta ou não configurada. Se aparecer `429`, o limite de requisições gratuitas foi atingido — aguarde um pouco antes de tentar de novo.
