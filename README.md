# ShareText — Armazenador de Textos Premium 🚀

Bem-vindo ao **ShareText**, um aplicativo web moderno, elegante e de alta performance projetado para armazenar, editar e compartilhar textos e notas estruturados em Markdown.

Esta aplicação foi desenvolvida focando em **experiência do usuário (UX) premium**, incorporando conceitos visuais modernos como Glassmorphism, paleta de cores inspirada em temas Obsidian escuros, transições fluidas e compatibilidade mobile completa.

---

## ✨ Principais Recursos

### 📝 Editor Markdown de Alta Qualidade
- **Suporte Total a Markdown**: Edite seus textos usando sintaxe Markdown padrão (títulos, listas, blocos de código, tabelas, citações, links, etc.).
- **Live Preview**: Alterne instantaneamente entre os modos **Editor** (focado), **Visualização** (renderizado completo) ou **Dividido** (lado a lado).
- **Atalhos do Editor**: Barra de ferramentas superior para inserção rápida de tags Markdown comuns.

### ⏱️ Estatísticas em Tempo Real
- Acompanhamento dinâmico de **quantidade de palavras**, **número de caracteres** e **tempo estimado de leitura** do texto em edição.

### 💾 Persistência com Salvamento Automático
- O aplicativo utiliza `localStorage` no seu navegador. Suas notas são salvas de forma **100% segura e automática** enquanto você digita.
- Suporta criação de categorias personalizadas (Pessoal, Trabalho, Estudo, Ideias e Outros) para manter seus textos organizados.
- Filtro de busca inteligente na barra lateral que realiza pesquisas em tempo real no título e conteúdo das notas.

### 🔗 Compartilhamento Instantâneo Dinâmico
- Clique no botão **Compartilhar** para gerar um link único para a sua nota.
- O link armazena toda a nota (título, conteúdo e categoria) de forma compacta e codificada na própria URL (em Base64).
- Qualquer pessoa que acessar esse link importará a nota automaticamente e poderá visualizá-la ou salvá-la em seu próprio navegador!

---

## 🛠️ Como Executar o Projeto

Como o aplicativo é construído puramente com HTML, CSS e JavaScript Vanilla (sem a necessidade de compilação complexa), ele pode ser executado de duas maneiras simples:

### Opção 1: Abrir diretamente no Navegador
Basta abrir a pasta do projeto e dar um duplo clique no arquivo `index.html`. Ele será aberto no seu navegador padrão e funcionará perfeitamente.

### Opção 2: Usar um servidor local (Recomendado para testar compartilhamento de URL)
Para testar a importação de links compartilhados de forma ideal, você pode rodar um servidor web local na pasta do projeto:

**Usando Node.js (se instalado):**
```bash
npx -y live-server
```
*ou*
**Usando Python (se instalado):**
```bash
python -m http.server 8000
```
Em seguida, abra o endereço correspondente (ex: `http://localhost:8000` ou `http://127.0.0.1:8000`) em seu navegador.

---

## 📂 Estrutura do Projeto

```
c:\Users\emanu\OneDrive\Desktop\projeto\
├── index.html      # Estrutura HTML5 semântica e importações de recursos
├── style.css       # Estilização completa com CSS customizado e variáveis de design
├── app.js          # Lógica da aplicação, gerenciamento de estado e interações
└── README.md       # Guia de uso (Este documento)
```

Desenvolvido com carinho para simplificar e estilizar o armazenamento de textos! 🌟
