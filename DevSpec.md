Fechado. Sem atalho padrão (o usuário escolhe), e **4 provedores**: **Google**, **OpenAI**, **OpenRouter** e **Groq**. Abaixo vai um **Dev Spec** redondo pra você mandar pro dev e ele não inventar moda.

---

# Dev Spec — FlashEdit (Chrome Extension, OSS)

**FlashEdit** é uma extensão Chrome para edição de texto com IA inline, de forma rápida e eficiente.

## 0) Objetivo

Criar o **FlashEdit**, uma extensão Chrome (Manifest V3) que permita:

1. Usuário seleciona texto em qualquer editor web (Notion incluso)
2. Abre painel inline
3. Usuário escreve instrução (“deixa mais conciso…”, “troca para tom X…”, etc.)
4. IA gera uma versão editada
5. Usuário visualiza preview/diff e aplica
6. Texto é substituído **no lugar**, com **undo** o melhor possível

Open-source, com arquitetura limpa e providers plugáveis.

---

## 1) Requisitos de Produto

### 1.1 Fluxo principal (MVP)

* Detectar seleção de texto em:

  * `textarea`, `input[type=text]`
  * elementos `contenteditable="true"` (Notion)
* Ao acionar a extensão (via botão/ícone/menu de contexto):

  * Abre **overlay** perto da seleção com:

    * campo “Instrução”
    * botão **Preview**
    * botão **Apply**
    * botão **Cancel**
    * botão **Regenerate** (opcional no MVP, recomendado)
* Preview:

  * chama IA e mostra resposta
  * exibe **diff** (mínimo: realce inline; ideal: lado a lado)
* Apply:

  * substitui **somente a seleção** pelo texto retornado
  * tenta manter `Ctrl+Z` funcionando

### 1.2 Sem atalho padrão

* **Não definir command com shortcut padrão** no `manifest.json`.
* Se o usuário quiser, ele configura no Chrome:

  * `chrome://extensions/shortcuts`
* (Opcional) Mostrar no Options uma dica/link instrucional “Configure seu atalho no Chrome”.

### 1.3 Provedores suportados (obrigatório)

Usuário escolhe provedor em Options:

* **OpenAI**
* **OpenRouter** (OpenAI-compatible)
* **Groq** (OpenAI-compatible)
* **Google** (Gemini)

Cada provedor tem:

* API Key
* Model (campo livre + lista sugestiva)
* Base URL (quando aplicável)
* Parâmetros comuns (temperature, max tokens, etc.)

---

## 2) UX / UI

### 2.1 Entry points

Escolher **dois** (pra ser prático):

* Clique no ícone da extensão → “Edit selection”
* Menu de contexto (botão direito):

  * “Edit with AI…”
  * (Opcional) submenu de presets (Encurtar, Corrigir, etc.)

### 2.2 Overlay inline

* Renderizar dentro da página, posicionado relativo ao range da seleção:

  * `range.getBoundingClientRect()`
* Comportamento:

  * `Esc` fecha
  * clique fora fecha (configurável)
  * `Enter` não aplica automaticamente (evitar acidente); só aplica via botão
* Estados:

  * idle → loading → preview ready → applied/success → error

### 2.3 Preview/Diff

* MVP aceitável: mostrar “Original” (colapsável) + “Resultado”
* Top: diff lado a lado com highlights.
* Botões:

  * Preview
  * Apply
  * Regenerate (reusa instrução)
  * Copy result
  * Cancel

---

## 3) Requisitos Técnicos

## 3.1 Arquitetura (Manifest V3)

Componentes:

1. **Content Script**

   * captura seleção
   * injeta overlay
   * prepara payload
   * aplica substituição no editor
2. **Service Worker (background)**

   * armazena config em runtime
   * faz requests aos providers (evitar CORS; manter key fora do DOM)
   * padroniza resposta numa interface comum
3. **Options Page**

   * configura provedor, keys, modelos, presets e parâmetros

### 3.2 Permissões mínimas

* `storage`
* `activeTab`
* `contextMenus` (se usar menu de contexto)
* `scripting` (se necessário para injetar script em páginas específicas; ideal evitar)
* `host_permissions`:

  * OpenAI: `https://api.openai.com/*`
  * OpenRouter: `https://openrouter.ai/*` e/ou endpoint compatível configurável
  * Groq: `https://api.groq.com/*`
  * Google Gemini: `https://generativelanguage.googleapis.com/*`

> Se baseUrl for configurável, documentar que o usuário precisa permitir host correspondente (ou usar uma lista ampla controlada — mas isso aumenta superfície e desconfiança).

---

## 4) Integração com editores (ponto crítico)

### 4.1 Extração do texto selecionado

* Para `input/textarea`:

  * usar `selectionStart/selectionEnd`
  * obter `value.substring(start, end)`
* Para `contenteditable`:

  * `const sel = window.getSelection()`
  * garantir `sel && sel.rangeCount > 0`
  * `const range = sel.getRangeAt(0)`
  * obter texto com `range.toString()`

### 4.2 Substituição in-place

#### input/textarea

* substituir mantendo caret:

  * `value = before + newText + after`
  * setar seleção no final do inserted text

#### contenteditable (Notion)

* Estratégia:

  * `range.deleteContents()`
  * inserir `document.createTextNode(newText)`
  * `range.insertNode(node)`
  * reposicionar cursor após node
* Disparar eventos para editor captar mudança:

  * `dispatchEvent(new InputEvent('input', { bubbles: true }))` no elemento editável
  * (Fallback) `document.execCommand('insertText', false, newText)` quando aplicável

### 4.3 Undo/Redo

* Objetivo: permitir `Ctrl+Z` voltar.
* Implementação:

  1. tentar `execCommand('insertText')` quando suportado (ainda funciona em muitos cenários e registra no histórico)
  2. se não der:

     * aplicar via Range + dispatch input
  3. fallback interno (mínimo):

     * guardar `{originalText, selectionDescriptor}` antes do apply
     * se editor não desfizer, overlay oferece “Undo last apply” (um nível)

---

## 5) Engine de Providers

### 5.1 Interface comum

Definir um contrato único:

**Request**

* `instruction: string`
* `selectedText: string`
* `contextText?: string`
* `settings: { provider, model, temperature, maxTokens, ... }`

**Response**

* `outputText: string`
* `raw?: any` (somente para debug local, nunca logar key)

### 5.2 Normalização de prompt

Sempre pedir retorno “texto final apenas”.

**system**

* “Você é um editor. Aplique as instruções ao texto. Preserve nomes, números e intenção. Retorne apenas o texto final.”

**user**

* `INSTRUÇÃO: ...`
* `TEXTO: ...`
* `CONTEXTO (opcional): ...`

### 5.3 Providers: endpoints e payloads (alto nível)

> O dev deve implementar usando as APIs oficiais/compatíveis. Abaixo é o mapeamento de responsabilidades.

#### OpenAI

* endpoint OpenAI (chat/responses dependendo da lib adotada)
* headers com bearer key
* parse para `outputText`

#### OpenRouter (compatível OpenAI)

* endpoint compatível OpenAI
* bearer key
* model pode ser qualquer do catálogo do OpenRouter

#### Groq (compatível OpenAI)

* endpoint compatível OpenAI
* bearer key
* modelos Groq (lista sugestiva, mas input livre)

#### Google (Gemini)

* endpoint Gemini (Generative Language)
* key no header/param conforme API
* mapear resposta Gemini para `outputText`

### 5.4 Lista de modelos

* Campo livre
* Dropdown com “sugestões” por provider (sem travar)

---

## 6) Options / Configurações

### 6.1 Config por provider

* Provider (radio/select)
* API key (masked)
* Model (texto + sugestões)
* Temperature (slider)
* Max output tokens (number)
* Contexto:

  * “Nenhum”
  * “Parágrafo atual”
  * “Parágrafo anterior + atual + próximo” (fase 2)
* Presets (JSON simples ou UI):

  * nome + template do prompt
* Toggle “Plain text only” (default ON no MVP)

### 6.2 Armazenamento

* Preferência: `chrome.storage.local` (default)
* Opção: `sync` (se quiser conveniência)
* Nunca expor key no content script:

  * content script pede ao worker para executar a chamada
  * worker lê key do storage e faz request

---

## 7) Segurança e Privacidade

* **Sem telemetria por padrão**
* Não registrar prompts/outputs em logs (só debug opcional e local)
* Nunca enviar dados para qualquer lugar além do provider escolhido
* Documentar claramente:

  * “Seu texto selecionado será enviado ao provedor de IA configurado.”

---

## 8) Repositório / Stack

### 8.0 Nome e Branding

* **Nome oficial**: FlashEdit
* **Tagline**: "Edit with AI. Instantly."
* **Descrição curta**: Chrome extension for instant AI-powered text editing
* **Cor sugerida**: Azul elétrico/roxo (transmite velocidade e tecnologia)
* **Ícone**: Raio (⚡) + cursor de texto ou caneta

### 8.1 Stack recomendada

* TypeScript
* Vite (build)
* UI overlay: vanilla + CSS (ou framework leve; evitar peso)
* Diff: lib pequena (ex.: diff-match-patch) ou algoritmo simples

### 8.2 Estrutura

* `/extension`

  * `manifest.json`
  * `/content`

    * `overlay.ts`
    * `selection.ts`
    * `apply.ts`
  * `/background`

    * `worker.ts`
    * `/providers`

      * `openai.ts`
      * `openrouter.ts`
      * `groq.ts`
      * `google.ts`
  * `/options`

    * `options.html`
    * `options.ts`
* `/docs`

  * `PRIVACY.md`, `SECURITY.md`, `CONTRIBUTING.md`
* `LICENSE` (MIT)
* `README.md`

---

## 9) Critérios de aceite (Definition of Done)

### MVP (aceite obrigatório)

1. **Notion Web**:

   * selecionar → acionar extensão → instrução → preview → apply → substitui no lugar
2. **Textarea simples** (ex.: GitHub issue, Gmail):

   * funciona e substitui corretamente
3. **Provider switching**:

   * trocar provider e funcionar sem reinstalar
4. **Sem atalho padrão**:

   * manifest sem shortcuts default
5. **Chave segura**:

   * key não aparece no DOM/content script

### Qualidade (aceite recomendado)

6. Pelo menos 1 nível de undo confiável (nativo ou “Undo last apply”)
7. Diff visível
8. Tratamento de erro:

   * rate limit, key inválida, sem seleção, seleção enorme

---

## 10) Roadmap curto (pra entregar “logo”)

### Sprint 1 (MVP)

* overlay + selection + apply (textarea + contenteditable)
* provider OpenAI + Google + OpenRouter + Groq (sem streaming)
* options page
* context menu entry

### Sprint 2 (Top)

* diff lado a lado
* regenerate
* presets
* fallback undo interno
* melhor posicionamento do overlay

---

Se você quiser deixar esse spec ainda mais “à prova de dev preguiçoso”, eu também posso te mandar:

* **checklist de testes** específico pro Notion (edge cases)
* uma **matriz de riscos** (o que costuma quebrar e como mitigar)
* e um **backlog em formato de histórias** (pra colar no Jira/Linear).
