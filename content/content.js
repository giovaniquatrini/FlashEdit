let activeOverlay = null;
let lastSelection = null;
let useExpandedContext = false;
let currentLang = 'pt';
let useMarkdown = false; // Default, will be updated from settings

// Translations for the overlay
const overlayI18n = {
  pt: {
    select_text: 'Por favor, selecione algum texto primeiro.',
    instruction_placeholder: 'O que devo fazer com este texto? (ex: deixe mais conciso)',
    expand_context: 'Expandir contexto (ler página inteira)',
    preview_label: 'Prévia:',
    btn_preview: 'Prévia',
    btn_apply: 'Aplicar',
    btn_cancel: 'Cancelar',
    processing: 'Processando...',
    reading_context: 'Lendo contexto da página...',
    error_prefix: 'Erro: ',
    use_markdown: 'Markdown'
  },
  en: {
    select_text: 'Please select some text first.',
    instruction_placeholder: 'What should I do with this text? (e.g. make it concise)',
    expand_context: 'Expand context (read full page)',
    preview_label: 'Preview:',
    btn_preview: 'Preview',
    btn_apply: 'Apply',
    btn_cancel: 'Cancel',
    processing: 'Processing...',
    reading_context: 'Reading page context...',
    error_prefix: 'Error: ',
    use_markdown: 'Markdown'
  }
};

function t(key) {
  return overlayI18n[currentLang]?.[key] || overlayI18n.pt[key] || key;
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "open-overlay") {
    // Load settings before showing overlay
    chrome.storage.local.get('settings', (data) => {
      currentLang = data.settings?.language || 'pt';
      useMarkdown = data.settings?.useMarkdown || false;
      showOverlay();
    });
  }
});

function getSelectionData() {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    const text = range.toString().trim();
    if (text) {
      return {
        text: text,
        range: range,
        isContentEditable: true,
        element: range.commonAncestorContainer.parentElement
      };
    }
  }

  const activeEl = document.activeElement;
  if (activeEl && (activeEl.tagName === 'TEXTAREA' || (activeEl.tagName === 'INPUT' && activeEl.type === 'text'))) {
    const start = activeEl.selectionStart;
    const end = activeEl.selectionEnd;
    const text = activeEl.value.substring(start, end).trim();
    if (text) {
      return {
        text: text,
        start: start,
        end: end,
        isContentEditable: false,
        element: activeEl
      };
    }
  }
  return null;
}

function showOverlay() {
  const selection = getSelectionData();
  if (!selection) {
    alert(t('select_text'));
    return;
  }
  lastSelection = selection;

  if (activeOverlay) activeOverlay.remove();

  const container = document.createElement('div');
  container.id = 'inline-ai-editor-overlay';
  
  // Position near selection with viewport checking
  let rect;
  if (selection.isContentEditable) {
    rect = selection.range.getBoundingClientRect();
  } else {
    rect = selection.element.getBoundingClientRect();
  }

  const overlayWidth = 350; // Approximated width from CSS
  const overlayHeight = 300; // Approximated max height
  
  let top = window.scrollY + rect.bottom + 10;
  let left = window.scrollX + rect.left;

  // Check right edge
  if ((left + overlayWidth) > window.innerWidth) {
    left = window.innerWidth - overlayWidth - 20;
  }
  
  // Check bottom edge - if not enough space, put it above
  if ((rect.bottom + overlayHeight) > window.innerHeight) {
    top = window.scrollY + rect.top - overlayHeight - 10;
  }

  // Ensure positive values
  top = Math.max(10, top);
  left = Math.max(10, left);

  container.style.top = `${top}px`;
  container.style.left = `${left}px`;

  container.innerHTML = `
    <div class="iai-header" id="iai-header-drag">FlashEdit</div>
    <textarea id="iai-instruction" placeholder="${t('instruction_placeholder')}"></textarea>
    <div class="iai-context-toggle">
      <label title="Read full page text for better context">
        <input type="checkbox" id="iai-expand-context"> ${t('expand_context')}
      </label>
      <label title="Enable Markdown formatting in response">
        <input type="checkbox" id="iai-use-markdown" ${useMarkdown ? 'checked' : ''}> ${t('use_markdown')}
      </label>
    </div>
    <div id="iai-preview-container" style="display:none;">
      <div class="iai-label">${t('preview_label')}</div>
      <div id="iai-preview-text"></div>
    </div>
    <div class="iai-actions">
      <button id="iai-btn-preview">${t('btn_preview')}</button>
      <button id="iai-btn-apply" disabled>${t('btn_apply')}</button>
      <button id="iai-btn-cancel">${t('btn_cancel')}</button>
    </div>
    <div id="iai-status"></div>
  `;

  document.body.appendChild(container);
  activeOverlay = container;

  // Draggable logic
  const header = document.getElementById('iai-header-drag');
  let isDragging = false;
  let offsetX, offsetY;

  header.onmousedown = function(e) {
    isDragging = true;
    offsetX = e.clientX - container.getBoundingClientRect().left;
    offsetY = e.clientY - container.getBoundingClientRect().top;
    header.style.cursor = 'grabbing';
  };

  document.onmousemove = function(e) {
    if (isDragging) {
      container.style.left = (e.clientX - offsetX) + 'px';
      container.style.top = (e.clientY - offsetY) + 'px';
    }
  };

  document.onmouseup = function() {
    isDragging = false;
    if(header) header.style.cursor = 'move';
  };

  document.getElementById('iai-btn-preview').onclick = handlePreview;
  document.getElementById('iai-btn-apply').onclick = handleApply;
  document.getElementById('iai-btn-cancel').onclick = () => {
    container.remove();
    activeOverlay = null;
  };

  const instructionInput = document.getElementById('iai-instruction');
  
  // Prevent keyboard events from leaking to the page (Notion, etc.)
  // and ensure text expanders work correctly within the modal
  const stopPropagation = (e) => {
    e.stopPropagation();
    e.stopImmediatePropagation();
  };
  
  ['keydown', 'keyup', 'keypress', 'input', 'textInput', 'paste', 'compositionstart', 'compositionend', 'mousedown', 'mouseup', 'click'].forEach(eventType => {
    instructionInput.addEventListener(eventType, stopPropagation);
  });
  
  // Close on Escape
  instructionInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      container.remove();
      activeOverlay = null;
    }
  });

  // Aggressively keep focus when interacting with the modal
  // This helps with text expanders that might momentarily lose focus
  const focusInterval = setInterval(() => {
    if (!activeOverlay) {
      clearInterval(focusInterval);
      return;
    }
    // If focus is lost to body or outside container, pull it back
    if (document.activeElement === document.body || (document.activeElement && !container.contains(document.activeElement))) {
      // Don't steal focus if user explicitly clicked outside (which would close modal, but just in case)
      // We only want to trap focus if the modal is meant to be active
      instructionInput.focus();
    }
  }, 50);

  // Cleanup interval when closed
  const originalRemove = container.remove.bind(container);
  container.remove = function() {
    clearInterval(focusInterval);
    originalRemove();
  };

  instructionInput.focus();
}

function getPageContext() {
  // Get visible text content from the page, limited to avoid token overflow
  const bodyText = document.body.innerText || '';
  // Limit to ~8000 chars to avoid overwhelming the AI
  const maxLength = 8000;
  if (bodyText.length > maxLength) {
    return bodyText.substring(0, maxLength) + '\n... [truncated]';
  }
  return bodyText;
}

async function handlePreview() {
  const instruction = document.getElementById('iai-instruction').value;
  if (!instruction) return;

  const expandContextCheckbox = document.getElementById('iai-expand-context');
  useExpandedContext = expandContextCheckbox?.checked || false;
  
  const useMarkdownCheckbox = document.getElementById('iai-use-markdown');
  const shouldUseMarkdown = useMarkdownCheckbox?.checked || false;

  const status = document.getElementById('iai-status');
  const previewContainer = document.getElementById('iai-preview-container');
  const previewText = document.getElementById('iai-preview-text');
  const applyBtn = document.getElementById('iai-btn-apply');

  status.innerText = useExpandedContext ? t('reading_context') : t('processing');
  applyBtn.disabled = true;

  const contextText = useExpandedContext ? getPageContext() : null;

  chrome.runtime.sendMessage({
    action: "process-text",
    payload: {
      instruction: instruction,
      selectedText: lastSelection.text,
      contextText: contextText,
      useMarkdown: shouldUseMarkdown // Override global setting with local preference
    }
  }, (response) => {
    if (response.error) {
      status.innerText = t('error_prefix') + response.error;
    } else {
      status.innerText = "";
      previewContainer.style.display = 'block';
      previewText.innerText = response.outputText;
      applyBtn.disabled = false;
      lastSelection.newText = response.outputText;
    }
  });
}

function handleApply() {
  const newText = lastSelection.newText;
  if (!newText) return;

  if (lastSelection.isContentEditable) {
    const range = lastSelection.range;
    const element = lastSelection.element;
    
    // Focus the element first
    if (element && element.focus) {
      element.focus();
    }
    
    // Restore the selection
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    
    // Try execCommand first (better undo support for editors like Notion)
    const success = document.execCommand('insertText', false, newText);
    
    if (!success) {
      // Fallback to manual replacement
      range.deleteContents();
      const textNode = document.createTextNode(newText);
      range.insertNode(textNode);
      
      // Trigger input event for frameworks like React/Notion
      element.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
    }
  } else {
    const el = lastSelection.element;
    el.focus();
    el.setSelectionRange(lastSelection.start, lastSelection.end);
    
    // Try execCommand first
    const success = document.execCommand('insertText', false, newText);
    
    if (!success) {
      const val = el.value;
      el.value = val.substring(0, lastSelection.start) + newText + val.substring(lastSelection.end);
      el.dispatchEvent(new InputEvent('input', { bubbles: true }));
    }
  }

  activeOverlay.remove();
  activeOverlay = null;
}
