/**
 * sidebar.js - UI logic for the PostCraft editor.
 */

const richEditor = document.getElementById('rich-editor');
const formatPopup = document.getElementById('format-popup');
const mathPanel = document.getElementById('math-panel');
const syncBtn = document.getElementById('sync-btn');
const aiRewriteBtn = document.getElementById('ai-rewrite-btn');

// --- Event Listeners ---

// Handle toolbar buttons
document.querySelectorAll('.toolbar button').forEach(btn => {
    btn.addEventListener('click', () => {
        const format = btn.dataset.format;
        if (format === 'math') {
            mathPanel.classList.toggle('hidden');
        } else if (format === 'bold' || format === 'italic') {
            applyFormatToSelection(format);
        }
    });
});

// Handle math symbol insertion
document.querySelectorAll('.math-grid span').forEach(span => {
    span.addEventListener('click', () => {
        insertAtCursor(span.innerText);
    });
});

// Handle popup transformations
document.querySelectorAll('#format-popup button').forEach(btn => {
    btn.addEventListener('click', () => {
        const transformType = btn.dataset.transform;
        applyFormatToSelection(transformType);
        formatPopup.classList.add('hidden');
    });
});

// Show format popup on text selection
richEditor.addEventListener('mouseup', (e) => {
    const selection = window.getSelection();
    if (selection.toString().length > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        formatPopup.style.left = `${rect.left}px`;
        formatPopup.style.top = `${rect.top - 40}px`;
        formatPopup.classList.remove('hidden');
    } else {
        formatPopup.classList.add('hidden');
    }
});

// Sync to LinkedIn
syncBtn.addEventListener('click', () => {
    const content = richEditor.innerText;
    window.parent.postMessage({
        type: 'POSTCRAFT_SYNC',
        content: content
    }, '*');
});

// AI Rewrite Mock
aiRewriteBtn.addEventListener('click', () => {
    const text = richEditor.innerText;
    if (!text) return;

    aiRewriteBtn.innerText = "Rewriting...";
    aiRewriteBtn.disabled = true;

    // Simulated AI delay
    setTimeout(() => {
        const variations = [
            `🚀 ${text} #LinkedInTips #Growth`,
            `Did you know? ${text}`,
            `I've been thinking about ${text.toLowerCase()}. Here is why it matters:`
        ];
        richEditor.innerText = variations[Math.floor(Math.random() * variations.length)];
        aiRewriteBtn.innerText = "AI Rewrite";
        aiRewriteBtn.disabled = false;
    }, 1500);
});

// --- Helper Functions ---

function applyFormatToSelection(type) {
    const selection = window.getSelection();
    if (selection.rangeCount) {
        const range = selection.getRangeAt(0);
        const selectedText = range.toString();
        const transformedText = transformText(selectedText, type);

        range.deleteContents();
        range.insertNode(document.createTextNode(transformedText));

        // Clear selection
        selection.removeAllRanges();
    }
}

function insertAtCursor(text) {
    const selection = window.getSelection();
    if (selection.rangeCount) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(document.createTextNode(text));

        // Move cursor after the inserted text
        range.collapse(false);
    } else {
        richEditor.appendChild(document.createTextNode(text));
    }
}
