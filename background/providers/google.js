export class GoogleProvider {
  async process(instruction, selectedText, contextText, settings) {
    const apiKey = settings.googleKey;
    const model = settings.googleModel || 'gemini-1.5-flash';
    
    // Determine output format instruction
    const formatInstruction = settings.useMarkdown 
      ? 'Format the output using Markdown when appropriate (headings, lists, bold, etc.).'
      : 'Return plain text only. Do NOT use any Markdown formatting (no **, #, -, etc.).';
    
    const systemPrompt = `You are a helpful editor. Apply the instructions to the text. Preserve names, numbers and intent. ${formatInstruction} Return ONLY the final edited text without any explanations or quotes.`;
    
    const userContent = `INSTRUCTION: ${instruction}\n\nTEXT: ${selectedText}${contextText ? `\n\nCONTEXT: ${contextText}` : ''}`;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\n${userContent}`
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
