export class GroqProvider {
  async process(instruction, selectedText, contextText, settings) {
    const apiKey = settings.groqKey;
    const model = settings.groqModel || 'llama3-8b-8192';
    
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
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
    if (data.error) throw new Error(data.error.message);
    return data.choices[0].message.content.trim();
  }
}
