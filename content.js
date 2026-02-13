/**
 * content.js v1.14 - The "Ghost Buster" Sync
 */

let sidebarVisible = false;
let sidebarRoot = null;

function init() {
  console.log("%c POSTCRAFT: Initializing v1.14 - Ghost Buster ", "background: #0a66c2; color: #fff; font-size: 16px; padding: 5px;");

  const launcherId = 'postcraft-launcher-btn';
  if (document.getElementById(launcherId)) document.getElementById(launcherId).remove();

  const launcher = document.createElement('div');
  launcher.id = launcherId;
  launcher.innerHTML = '✨';
  launcher.style.cssText = `
    position: fixed !important; bottom: 30px !important; right: 30px !important;
    width: 65px !important; height: 65px !important; background: #0a66c2 !important;
    color: white !important; border-radius: 50% !important; display: flex !important;
    align-items: center !important; justify-content: center !important; cursor: pointer !important;
    z-index: 2147483647 !important; font-size: 30px !important; box-shadow: 0 5px 20px rgba(0,0,0,0.4) !important;
  `;
  launcher.onclick = toggleSidebar;
  document.body.appendChild(launcher);
}

async function toggleSidebar() {
  if (!chrome.runtime?.id) return window.location.reload();
  try {
    if (!sidebarRoot) await createSidebar();
    sidebarVisible = !sidebarVisible;
    sidebarRoot.shadowRoot.getElementById('postcraft-sidebar').style.transform = sidebarVisible ? 'translateX(0)' : 'translateX(100%)';
  } catch (e) { window.location.reload(); }
}

async function createSidebar() {
  sidebarRoot = document.createElement('div');
  sidebarRoot.id = 'postcraft-shadow-host';
  document.body.appendChild(sidebarRoot);
  const shadow = sidebarRoot.attachShadow({ mode: 'open' });

  const [html, css] = await Promise.all([
    fetch(chrome.runtime.getURL('sidebar.html')).then(r => r.text()),
    fetch(chrome.runtime.getURL('sidebar.css')).then(r => r.text())
  ]);

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const uiContent = doc.querySelector('.sidebar-wrapper').innerHTML;

  shadow.innerHTML = `
    <style>
      ${css}
      #postcraft-sidebar {
        all: initial; font-family: -apple-system, system-ui, sans-serif;
        position: fixed !important; top: 0 !important; right: 0 !important;
        width: 400px !important; height: 100vh !important; background: white !important;
        z-index: 2147483647 !important; transform: translateX(100%);
        transition: transform 0.3s ease !important; display: flex !important; flex-direction: column !important;
        border-left: 1px solid #ddd !important;
      }
      .sidebar-wrapper { display: flex !important; flex-direction: column !important; height: 100% !important; padding: 20px !important; }
      .editor-section { flex: 1 !important; overflow-y: auto !important; margin-bottom: 15px !important; border: 1px solid #eee; border-radius: 8px; padding: 10px; background: white; }
      #rich-editor { min-height: 200px; outline: none; }
      .toolbar { display: flex; justify-content: space-around; padding: 10px; border: 1px solid #eee; border-radius: 8px; margin-bottom: 15px; }
      .toolbar button { background: none; border: none; font-size: 20px; cursor: pointer; }
      .hidden { display: none !important; }
      .primary-btn { background: #0a66c2; color: white; border: none; border-radius: 20px; padding: 12px; font-weight: bold; cursor: pointer; width: 100%; font-size: 16px; }
      header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
    </style>
    <div id="postcraft-sidebar"><div class="sidebar-wrapper">${uiContent}</div></div>
  `;
  setupSidebarLogic(shadow);
}

function findTheEditor() {
  // 1. Precise Selectors
  let target = document.querySelector('.ql-editor') ||
    document.querySelector('.share-creation-state__text-editor [contenteditable="true"]') ||
    document.querySelector('.editor-content') ||
    document.querySelector('.shimmer-share-box [contenteditable="true"]');

  if (target) return target;

  // 2. Placeholder Search
  const all = document.querySelectorAll('*');
  for (let el of all) {
    const text = (el.getAttribute('aria-placeholder') || el.getAttribute('data-placeholder') || el.innerText || "").toLowerCase();
    if (text.includes('talk about') || text.includes('write a post')) {
      // Find the nearest contenteditable parent or sibling
      let editable = el.hasAttribute('contenteditable') ? el : el.querySelector('[contenteditable="true"]');
      if (editable) return editable;

      // If the element itself isn't editable, maybe its parent is the one we want
      if (el.parentElement && el.parentElement.hasAttribute('contenteditable')) return el.parentElement;
    }
  }

  // 3. Last Resort: Active Element (If user has cursor in the box)
  if (document.activeElement && document.activeElement.hasAttribute('contenteditable')) {
    return document.activeElement;
  }

  return null;
}

function setupSidebarLogic(shadow) {
  const editor = shadow.getElementById('rich-editor');
  const syncBtn = shadow.getElementById('sync-btn');

  shadow.querySelectorAll('[data-format]').forEach(btn => {
    btn.onclick = () => {
      if (btn.dataset.format === 'math') {
        shadow.getElementById('math-panel').classList.toggle('hidden');
        return;
      }
      const sel = shadow.getSelection();
      if (sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        const transformed = transformText(range.toString(), btn.dataset.format);
        range.deleteContents();
        range.insertNode(document.createTextNode(transformed));
      }
    };
  });

  syncBtn.onclick = async () => {
    const target = findTheEditor();

    if (target) {
      target.focus();

      // Force a selection to "pave the way" for the paste
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(target);
      sel.removeAllRanges();
      sel.addRange(range);

      // Inject
      document.execCommand('insertHTML', false, editor.innerHTML);

      // Notify LinkedIn
      ['input', 'change', 'keyup'].forEach(e => target.dispatchEvent(new Event(e, { bubbles: true })));

      syncBtn.innerText = "✅ Done!";
      setTimeout(() => syncBtn.innerText = "Sync to Post", 2000);
    } else {
      // BACKUP: Manual Copy
      try {
        await navigator.clipboard.writeText(editor.innerText);
        alert("AUTOMATION BLOCKED: I couldn't find the editor automatically, but I've COPIED your text to your clipboard! Just right-click and PASTE into the LinkedIn box.");
      } catch (err) {
        alert("Please click inside the LinkedIn 'Start a post' box and try again!");
      }
    }
  };
}

init();
