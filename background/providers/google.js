export class GoogleProvider {
  async process(instruction, selectedText, contextText, settings) {
    const apiKey = settings.googleKey;
    const model = settings.googleModel || 'gemini-1.5-flash';
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are a helpful editor. Apply the instructions to the text. Preserve names, numbers and intent. Return ONLY the final edited text without any explanations or quotes.\n\nINSTRUCTION: ${instruction}\n\nTEXT: ${selectedText}`
          }]
        }],
        generationConfig: {
          temperature: parseFloat(settings.temperature) || 0.7
        }
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    if (!data.candidates || !data.candidates[0].content) throw new Error('Empty response from Gemini');
    return data.candidates[0].content.parts[0].text.trim();
  }
}
