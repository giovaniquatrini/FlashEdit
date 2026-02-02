export class OpenRouterProvider {
  async process(instruction, selectedText, contextText, settings) {
    const apiKey = settings.openrouterKey;
    const model = settings.openrouterModel || 'openai/gpt-3.5-turbo';
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://github.com/manus-ai/inline-ai-editor',
        'X-Title': 'Inline AI Editor'
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: 'You are a helpful editor. Apply the instructions to the text. Preserve names, numbers and intent. Return ONLY the final edited text without any explanations or quotes.' },
          { role: 'user', content: `INSTRUCTION: ${instruction}\n\nTEXT: ${selectedText}` }
        ],
        temperature: parseFloat(settings.temperature) || 0.7
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message || 'OpenRouter error');
    return data.choices[0].message.content.trim();
  }
}
