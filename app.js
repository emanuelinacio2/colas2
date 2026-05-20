/**
 * ShareText - Lógica Principal do Aplicativo
 */

// --- CONFIGURAÇÃO E CONSTANTES ---
const STORAGE_KEY = 'sharetext_notes';
const THEME_KEY = 'sharetext_theme';
const DEFAULT_CATEGORIES = ['Pessoal', 'Trabalho', 'Estudo', 'Ideias', 'Outros'];

const WELCOME_NOTE = {
  id: 'welcome-note-id',
  title: 'Bem-vindo ao ShareText! 🚀',
  content: `# Bem-vindo ao ShareText! 🚀

Este é um editor de Markdown e armazenador de textos premium desenvolvido para ser rápido, bonito e extremamente funcional.

## Recursos Disponíveis:
- **Editor Markdown**: Suporte total a formatação de textos em tempo real.
- **Estatísticas**: Acompanhe o número de palavras, caracteres e tempo de leitura.
- **Modos de Visualização**: Edite em modo focado, veja o resultado em tela cheia ou use a tela dividida.
- **Persistência**: Suas alterações são salvas no seu navegador pelo \`localStorage\`.
- **Compartilhamento**: Clique em **Compartilhar** para gerar um link dinâmico contendo o texto completo!

### Bloco de Código de Exemplo:
\`\`\`javascript
// Função para saudar o usuário
function saudar() {
  console.log("Bem-vindo ao ShareText!");
}
saudar();
\`\`\`

### Tabelas:
| Recurso | Status |
| :--- | :--- |
| LocalStorage | Ativo ✅ |
| Markdown Preview | Ativo ✅ |
| Compartilhamento URL | Ativo ✅ |

> Crie uma nova nota usando o botão **Nova Nota** no painel lateral para começar a escrever seus próprios textos.

Divirta-se escrevendo!`,
  category: 'Ideias',
  updatedAt: new Date().toISOString()
};

// --- CLASSE DO ESTADO DO APP ---
class AppState {
  constructor() {
    this.notes = [];
    this.currentNoteId = null;
    this.searchQuery = '';
    this.selectedCategoryFilter = 'all';
    this.theme = 'dark';

    this.init();
  }

  init() {
    // Carrega notas do LocalStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.notes = JSON.parse(stored);
      } else {
        this.notes = [WELCOME_NOTE];
        this.saveToStorage();
      }
    } catch (e) {
      console.error('Erro ao ler notas do localStorage', e);
      this.notes = [WELCOME_NOTE];
    }

    // Carrega tema
    const storedTheme = localStorage.getItem(THEME_KEY);
    if (storedTheme) {
      this.theme = storedTheme;
    } else {
      this.theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.notes));
    } catch (e) {
      console.error('Erro ao salvar notas no localStorage', e);
    }
  }

  saveTheme() {
    localStorage.setItem(THEME_KEY, this.theme);
  }

  getFilteredNotes() {
    return this.notes.filter(note => {
      const matchesSearch = 
        note.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(this.searchQuery.toLowerCase());
      
      const matchesCategory = 
        this.selectedCategoryFilter === 'all' || 
        note.category === this.selectedCategoryFilter;

      return matchesSearch && matchesCategory;
    }).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  getCategoryCounts() {
    const counts = {};
    DEFAULT_CATEGORIES.forEach(cat => counts[cat] = 0);
    this.notes.forEach(note => {
      if (counts[note.category] !== undefined) {
        counts[note.category]++;
      } else {
        counts[note.category] = 1;
      }
    });
    return counts;
  }

  getCurrentNote() {
    return this.notes.find(n => n.id === this.currentNoteId) || null;
  }

  addNote(title = 'Sem título', content = '', category = 'Outros') {
    const newNote = {
      id: 'note-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
      title,
      content,
      category,
      updatedAt: new Date().toISOString()
    };
    this.notes.push(newNote);
    this.currentNoteId = newNote.id;
    this.saveToStorage();
    return newNote;
  }

  updateCurrentNote(title, content, category) {
    const note = this.getCurrentNote();
    if (note) {
      note.title = title || 'Sem título';
      note.content = content;
      note.category = category;
      note.updatedAt = new Date().toISOString();
      this.saveToStorage();
      return true;
    }
    return false;
  }

  deleteNote(id) {
    const index = this.notes.findIndex(n => n.id === id);
    if (index !== -1) {
      this.notes.splice(index, 1);
      this.saveToStorage();
      if (this.currentNoteId === id) {
        this.currentNoteId = this.notes.length > 0 ? this.notes[0].id : null;
      }
      return true;
    }
    return false;
  }
}

// --- INSTÂNCIA DO ESTADO ---
const state = new AppState();

// --- ELEMENTOS DO DOM ---
const DOM = {
  sidebar: document.getElementById('sidebar'),
  btnSidebarTrigger: document.getElementById('btn-sidebar-trigger'),
  btnSidebarCloseMobile: document.getElementById('toggle-sidebar-mobile'),
  btnNewNote: document.getElementById('btn-new-note'),
  searchInput: document.getElementById('search-input'),
  categoryFilterList: document.getElementById('category-filter-list'),
  notesList: document.getElementById('notes-list'),
  btnThemeToggle: document.getElementById('btn-theme-toggle'),
  themeIconDark: document.querySelector('.theme-icon-dark'),
  themeIconLight: document.querySelector('.theme-icon-light'),
  btnThemeText: document.querySelector('#btn-theme-toggle span'),

  noteTitleInput: document.getElementById('note-title-input'),
  noteCategorySelect: document.getElementById('note-category-select'),
  btnSave: document.getElementById('btn-save'),
  btnShare: document.getElementById('btn-share'),
  btnDownload: document.getElementById('btn-download'),
  btnDelete: document.getElementById('btn-delete'),

  workspace: document.querySelector('.workspace'),
  welcomeScreen: document.getElementById('welcome-screen'),
  welcomeBtnNewNote: document.getElementById('welcome-btn-new-note'),
  welcomeBtnOpenRecent: document.getElementById('welcome-btn-open-recent'),

  editorCanvas: document.getElementById('editor-canvas'),
  editorTextarea: document.getElementById('editor'),
  previewContainer: document.getElementById('preview'),
  viewModeButtons: document.querySelectorAll('.mode-btn'),
  toolButtons: document.querySelectorAll('.tool-btn'),

  statWords: document.getElementById('stat-words'),
  statChars: document.getElementById('stat-chars'),
  statReadTime: document.getElementById('stat-readtime'),
  toastContainer: document.getElementById('toast-container')
};

// --- CRIAÇÃO DE BACKDROP PARA DISPOSITIVOS MÓVEIS ---
const mobileBackdrop = document.createElement('div');
mobileBackdrop.className = 'sidebar-backdrop';
document.body.appendChild(mobileBackdrop);

// --- INICIALIZAÇÃO DE BIBLIOTECAS ---
if (typeof marked !== 'undefined') {
  marked.setOptions({
    gfm: true,
    breaks: true,
    headerIds: true,
    mangle: false
  });
}

// --- FUNÇÕES DE INTERFACE (UI) ---

// Mensagens Toast
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconName = 'check-circle';
  if (type === 'danger') iconName = 'alert-triangle';
  if (type === 'info') iconName = 'info';
  
  toast.innerHTML = `
    <i data-lucide="${iconName}"></i>
    <span>${message}</span>
  `;
  
  DOM.toastContainer.appendChild(toast);
  lucide.createIcons();
  
  // Slide out and remove
  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }, 3000);
}

// Alternância de Temas
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  if (state.theme === 'light') {
    DOM.themeIconDark.classList.add('hidden');
    DOM.themeIconLight.classList.remove('hidden');
    DOM.btnThemeText.textContent = 'Tema Claro';
  } else {
    DOM.themeIconDark.classList.remove('hidden');
    DOM.themeIconLight.classList.add('hidden');
    DOM.btnThemeText.textContent = 'Tema Escuro';
  }
}

// Estatísticas de Texto
function updateStats() {
  const text = DOM.editorTextarea.value || '';
  const charCount = text.length;
  
  // Word count algorithm
  const words = text.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  
  // Estimated Reading time (200 words per minute average)
  const readTime = Math.max(1, Math.ceil(wordCount / 200));
  
  DOM.statChars.textContent = charCount;
  DOM.statWords.textContent = wordCount;
  DOM.statReadTime.textContent = readTime;
}

// Renderizar Preview Markdown
function updatePreview() {
  const text = DOM.editorTextarea.value || '';
  let renderedHTML = '';
  
  if (typeof marked !== 'undefined') {
    renderedHTML = marked.parse(text);
  } else {
    // Fallback caso marked.js não esteja disponível
    renderedHTML = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
  }
  
  // Sanitizar HTML
  if (typeof DOMPurify !== 'undefined') {
    DOM.previewContainer.innerHTML = DOMPurify.sanitize(renderedHTML);
  } else {
    DOM.previewContainer.innerHTML = renderedHTML;
  }
}

// Renderizar Categorias na Sidebar
function renderCategories() {
  const counts = state.getCategoryCounts();
  const totalNotes = state.notes.length;
  
  // Atualiza contagem total
  document.getElementById('count-all').textContent = totalNotes;

  // Renderizar filtros de categorias adicionais
  const container = DOM.categoryFilterList;
  // Limpar botões dinâmicos (manter apenas o primeiro "Todas")
  const allBtn = container.querySelector('[data-category="all"]');
  container.innerHTML = '';
  container.appendChild(allBtn);

  // Define cores para cada categoria para dar visual moderno
  const colors = {
    'Pessoal': '#10b981', // green
    'Trabalho': '#3b82f6', // blue
    'Estudo': '#f59e0b', // amber
    'Ideias': '#8b5cf6', // violet
    'Outros': '#6b7280'   // gray
  };

  DEFAULT_CATEGORIES.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `category-btn ${state.selectedCategoryFilter === cat ? 'active' : ''}`;
    btn.dataset.category = cat;
    
    btn.innerHTML = `
      <span class="category-dot" style="background-color: ${colors[cat] || '#6b7280'};"></span>
      <span class="category-name">${cat}</span>
      <span class="category-count">${counts[cat] || 0}</span>
    `;
    
    btn.addEventListener('click', () => {
      // Toggle active states
      container.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedCategoryFilter = cat;
      renderNotesList();
    });
    
    container.appendChild(btn);
  });
}

// Renderizar Lista de Notas
function renderNotesList() {
  const filtered = state.getFilteredNotes();
  const container = DOM.notesList;
  container.innerHTML = '';

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i data-lucide="folder-open"></i>
        <p>Nenhuma nota encontrada</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  filtered.forEach(note => {
    const card = document.createElement('button');
    card.className = `note-card ${note.id === state.currentNoteId ? 'active' : ''}`;
    card.dataset.id = note.id;

    const date = new Date(note.updatedAt).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });

    const excerpt = note.content ? note.content.replace(/[#*`_-]/g, '').substring(0, 80) : 'Sem conteúdo adicional';

    card.innerHTML = `
      <div class="note-card-title">${note.title || 'Sem título'}</div>
      <div class="note-card-excerpt">${excerpt}</div>
      <div class="note-card-meta">
        <span>${date}</span>
        <span class="note-card-tag">${note.category}</span>
      </div>
    `;

    card.addEventListener('click', () => {
      selectNote(note.id);
      // Fecha a sidebar no mobile ao clicar em um card
      closeMobileSidebar();
    });

    container.appendChild(card);
  });
  
  lucide.createIcons();
}

// Carregar Nota selecionada no Editor
function selectNote(noteId) {
  state.currentNoteId = noteId;
  const note = state.getCurrentNote();
  
  if (note) {
    DOM.noteTitleInput.value = note.title;
    DOM.noteCategorySelect.value = note.category;
    DOM.editorTextarea.value = note.content;
    
    // Atualiza a seleção visual dos cards
    document.querySelectorAll('.note-card').forEach(card => {
      card.classList.toggle('active', card.dataset.id === noteId);
    });
    
    updateStats();
    updatePreview();

    // Ocultar tela de boas-vindas e mostrar o editor
    if (DOM.workspace) {
      DOM.workspace.classList.remove('welcome-active');
    }
  } else {
    // Limpa campos se nenhuma nota for encontrada/selecionada
    DOM.noteTitleInput.value = '';
    DOM.editorTextarea.value = '';

    // Remove a seleção de todos os cards
    document.querySelectorAll('.note-card').forEach(card => {
      card.classList.remove('active');
    });

    // Exibir tela de boas-vindas
    if (DOM.workspace) {
      DOM.workspace.classList.add('welcome-active');
    }
  }
}

// Manipulação móvel da Sidebar
function openMobileSidebar() {
  DOM.sidebar.classList.add('active');
  mobileBackdrop.classList.add('active');
}

function closeMobileSidebar() {
  DOM.sidebar.classList.remove('active');
  mobileBackdrop.classList.remove('active');
}

// --- FUNÇÕES UTILITÁRIAS DE EDITOR ---

// Inserir Markdown
function insertMarkdown(type) {
  const textarea = DOM.editorTextarea;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = textarea.value;
  const selectedText = text.substring(start, end);
  
  let replacement = '';
  let cursorOffset = 0;
  
  switch(type) {
    case 'bold':
      replacement = `**${selectedText || 'texto'}**`;
      cursorOffset = selectedText ? 0 : 2;
      break;
    case 'italic':
      replacement = `*${selectedText || 'texto'}*`;
      cursorOffset = selectedText ? 0 : 1;
      break;
    case 'heading':
      replacement = `\n## ${selectedText || 'Título'}\n`;
      cursorOffset = selectedText ? 0 : 3;
      break;
    case 'link':
      replacement = `[${selectedText || 'Link'}](https://exemplo.com)`;
      cursorOffset = selectedText ? 0 : 1;
      break;
    case 'code':
      if (selectedText.includes('\n')) {
        replacement = `\n\`\`\`javascript\n${selectedText || '// código'}\n\`\`\`\n`;
      } else {
        replacement = `\`${selectedText || 'código'}\``;
      }
      cursorOffset = selectedText ? 0 : 1;
      break;
    case 'quote':
      replacement = `\n> ${selectedText || 'Citação'}\n`;
      cursorOffset = selectedText ? 0 : 2;
      break;
    case 'list':
      replacement = `\n- ${selectedText || 'item'}`;
      cursorOffset = selectedText ? 0 : 2;
      break;
  }
  
  textarea.value = text.substring(0, start) + replacement + text.substring(end);
  textarea.focus();
  
  // Posiciona cursor
  if (selectedText) {
    textarea.setSelectionRange(start, start + replacement.length);
  } else {
    textarea.setSelectionRange(start + replacement.length - cursorOffset, start + replacement.length - cursorOffset);
  }
  
  updateStats();
  updatePreview();
}

// Compartilhar nota codificando o estado em Base64
function generateShareLink() {
  const note = state.getCurrentNote();
  if (!note) return;
  
  try {
    const payload = {
      title: note.title,
      content: note.content,
      category: note.category
    };
    
    // Codificação segura para UTF-8 em base64
    const jsonStr = JSON.stringify(payload);
    const b64 = btoa(unescape(encodeURIComponent(jsonStr)));
    
    const shareUrl = `${window.location.origin}${window.location.pathname}#share=${b64}`;
    
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        showToast('Link de compartilhamento copiado!', 'success');
      })
      .catch(err => {
        console.error('Falha ao copiar link', err);
        showToast('Não foi possível copiar link automaticamente.', 'danger');
      });
  } catch(e) {
    console.error(e);
    showToast('Erro ao gerar link de compartilhamento.', 'danger');
  }
}

// Carregar nota da URL caso exista o hash de compartilhamento
function checkURLHash() {
  const hash = window.location.hash;
  if (hash && hash.startsWith('#share=')) {
    try {
      const b64 = hash.replace('#share=', '');
      const decodedJSON = decodeURIComponent(escape(atob(b64)));
      const sharedNoteData = JSON.parse(decodedJSON);
      
      // Cria uma nova nota baseada no conteúdo compartilhado
      const importedNote = state.addNote(
        sharedNoteData.title + ' (Compartilhado)',
        sharedNoteData.content,
        sharedNoteData.category || 'Outros'
      );
      
      // Limpa a URL hash para evitar reinserções indesejadas
      history.replaceState(null, null, ' ');
      
      state.currentNoteId = importedNote.id;
      showToast('Nota recebida importada com sucesso!', 'success');
      
      // Atualiza interface
      renderCategories();
      renderNotesList();
      selectNote(importedNote.id);
    } catch(e) {
      console.error('Erro ao descriptografar nota compartilhada', e);
      showToast('Falha ao carregar nota compartilhada.', 'danger');
    }
  }
}

// Download da nota como arquivo
function downloadNoteFile() {
  const note = state.getCurrentNote();
  if (!note) return;
  
  const blob = new Blob([note.content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  // Limpa caracteres especiais do título para salvar
  const fileName = note.title.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'nota';
  a.download = `${fileName}.md`;
  
  document.body.appendChild(a);
  a.click();
  
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Download iniciado!', 'success');
}


// --- CONFIGURAÇÃO DE EVENT LISTENERS ---

function setupEventListeners() {
  // Criar Nova Nota
  DOM.btnNewNote.addEventListener('click', () => {
    const newNote = state.addNote('Nota Sem Título', '', 'Outros');
    renderCategories();
    renderNotesList();
    selectNote(newNote.id);
    showToast('Nova nota criada!', 'success');
    DOM.noteTitleInput.focus();
  });

  // Salvar Nota Atual
  DOM.btnSave.addEventListener('click', () => {
    const title = DOM.noteTitleInput.value.trim();
    const content = DOM.editorTextarea.value;
    const category = DOM.noteCategorySelect.value;
    
    if (state.updateCurrentNote(title, content, category)) {
      renderCategories();
      renderNotesList();
      showToast('Nota salva com sucesso!', 'success');
    } else {
      // Se não há nota ativa (lista vazia), cria uma
      const newNote = state.addNote(title, content, category);
      renderCategories();
      renderNotesList();
      selectNote(newNote.id);
      showToast('Nota salva como nova!', 'success');
    }
  });

  // Salvar nota automaticamente ao digitar (com debounce sutil)
  let autoSaveTimeout;
  DOM.editorTextarea.addEventListener('input', () => {
    updateStats();
    updatePreview();
    
    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = setTimeout(() => {
      const title = DOM.noteTitleInput.value.trim();
      const content = DOM.editorTextarea.value;
      const category = DOM.noteCategorySelect.value;
      
      if (state.updateCurrentNote(title, content, category)) {
        renderNotesList(); // Atualiza preview na barra lateral
      }
    }, 1000); // 1 segundo após o último caractere
  });

  DOM.noteTitleInput.addEventListener('input', () => {
    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = setTimeout(() => {
      const title = DOM.noteTitleInput.value.trim();
      const content = DOM.editorTextarea.value;
      const category = DOM.noteCategorySelect.value;
      
      if (state.updateCurrentNote(title, content, category)) {
        renderNotesList();
      }
    }, 1000);
  });

  DOM.noteCategorySelect.addEventListener('change', () => {
    const title = DOM.noteTitleInput.value.trim();
    const content = DOM.editorTextarea.value;
    const category = DOM.noteCategorySelect.value;
    
    if (state.updateCurrentNote(title, content, category)) {
      renderCategories();
      renderNotesList();
      showToast('Categoria atualizada!', 'info');
    }
  });

  // Excluir Nota
  DOM.btnDelete.addEventListener('click', () => {
    if (!state.currentNoteId) return;
    
    if (confirm('Tem certeza de que deseja excluir esta nota?')) {
      const deletedId = state.currentNoteId;
      if (state.deleteNote(deletedId)) {
        renderCategories();
        renderNotesList();
        
        if (state.currentNoteId) {
          selectNote(state.currentNoteId);
        } else {
          selectNote(null);
        }
        showToast('Nota removida com sucesso!', 'info');
      }
    }
  });

  // Ações de compartilhamento e exportação
  DOM.btnShare.addEventListener('click', generateShareLink);
  DOM.btnDownload.addEventListener('click', downloadNoteFile);

  // Pesquisa
  DOM.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderNotesList();
  });

  // Categorias (Filtro 'Todas')
  DOM.categoryFilterList.querySelector('[data-category="all"]').addEventListener('click', (e) => {
    DOM.categoryFilterList.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
    e.currentTarget.classList.add('active');
    state.selectedCategoryFilter = 'all';
    renderNotesList();
  });

  // Modo de Layout (Editor / Split / Preview)
  DOM.viewModeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      DOM.viewModeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      DOM.editorCanvas.dataset.layout = mode;
      
      // Ajusta renderização se o preview for focado
      if (mode === 'preview' || mode === 'split') {
        updatePreview();
      }
    });
  });

  // Botões de Formatação Markdown na Barra de Ferramentas
  DOM.toolButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.markdown;
      insertMarkdown(type);
    });
  });

  // Tema Escuro / Claro
  DOM.btnThemeToggle.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    state.saveTheme();
    applyTheme();
    showToast(`Modo ${state.theme === 'dark' ? 'Escuro' : 'Claro'} ativado!`, 'info');
  });

  // Mobile Handlers
  DOM.btnSidebarTrigger.addEventListener('click', openMobileSidebar);
  DOM.btnSidebarCloseMobile.addEventListener('click', closeMobileSidebar);
  mobileBackdrop.addEventListener('click', closeMobileSidebar);

  // Welcome Screen Handlers
  if (DOM.welcomeBtnNewNote) {
    DOM.welcomeBtnNewNote.addEventListener('click', () => {
      DOM.btnNewNote.click();
    });
  }
  if (DOM.welcomeBtnOpenRecent) {
    DOM.welcomeBtnOpenRecent.addEventListener('click', () => {
      openMobileSidebar();
    });
  }
}

// --- BOOTSTRAP DA APLICAÇÃO ---

window.addEventListener('DOMContentLoaded', () => {
  // 1. Aplica Tema Inicial
  applyTheme();

  // 2. Registra Listeners
  setupEventListeners();

  // 3. Checa Compartilhamento na URL antes de carregar padrão
  checkURLHash();

  // 4. Carrega Estado Inicial de Notas na UI
  renderCategories();
  renderNotesList();

  // Abre a nota compartilhada se existir, caso contrário exibe tela de boas-vindas
  if (!state.currentNoteId) {
    selectNote(null);
  } else {
    selectNote(state.currentNoteId);
  }

  // 5. Inicializa Lucide Icons
  lucide.createIcons();
});
