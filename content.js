/**
 * content.js - Responsible for detecting LinkedIn post box and injecting the sidebar.
 */

let sidebarContainer = null;
let currentPostEditor = null;

function init() {
  console.log("PostCraft initialized");
  
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.addedNodes.length) {
        checkForPostBox();
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Initial check
  checkForPostBox();
}

function checkForPostBox() {
  const postBox = document.querySelector('.share-creation-state');
  
  if (postBox && !sidebarContainer) {
    injectSidebar();
  } else if (!postBox && sidebarContainer) {
    removeSidebar();
  }
}

function injectSidebar() {
  console.log("PostCraft: Injecting Sidebar");
  
  sidebarContainer = document.createElement('div');
  sidebarContainer.id = 'postcraft-sidebar-container';
  
  const iframe = document.createElement('iframe');
  iframe.id = 'postcraft-iframe';
  iframe.src = chrome.runtime.getURL('sidebar.html');
  
  sidebarContainer.appendChild(iframe);
  document.body.appendChild(sidebarContainer);
  
  // Trigger animation after a short delay
  setTimeout(() => {
    sidebarContainer.classList.add('active');
  }, 100);

  // Find the editor to sync with
  currentPostEditor = document.querySelector('.ql-editor');
}

function removeSidebar() {
  if (sidebarContainer) {
    sidebarContainer.classList.remove('active');
    setTimeout(() => {
      sidebarContainer.remove();
      sidebarContainer = null;
      currentPostEditor = null;
    }, 300);
  }
}

// Listen for messages from sidebar
window.addEventListener('message', (event) => {
  if (event.data.type === 'POSTCRAFT_SYNC') {
    if (currentPostEditor) {
      // Direct injection into LinkedIn's editor
      currentPostEditor.innerHTML = event.data.content;
      
      // Trigger input event so LinkedIn knows content has changed
      const inputEvent = new Event('input', { bubbles: true });
      currentPostEditor.dispatchEvent(inputEvent);
    }
  }
});

init();
