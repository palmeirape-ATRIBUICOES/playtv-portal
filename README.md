# IPTV Manager Pro - Sistema de Automação

Este projeto permite gerenciar clientes de IPTV e automatizar a captura de DNS do painel `gestor.rs` para sincronização com players como IBO Player.

## Como Iniciar o Projeto

Para ver o sistema funcionando, você precisa de **dois terminais** abertos:

### 1. Iniciar o Painel Visual (Frontend)
No primeiro terminal, execute:
```bash
npm run dev
```
O painel estará disponível em: [http://localhost:5173](http://localhost:5173)

### 2. Iniciar o Motor de Automação (Backend)
No segundo terminal, execute:
```bash
node server.js
```
O servidor de automação estará rodando em: [http://localhost:3001](http://localhost:3001)

---

## Como Usar
1. Abra o site no navegador.
2. No formulário à esquerda, cadastre um cliente.
   - **IMPORTANTE**: O nome do cliente deve ser exatamente igual ao que está no painel `gestor.rs`.
3. Na lista de clientes, clique no ícone da **Lupa**.
4. O sistema irá abrir um navegador invisível, entrar no seu painel, buscar o DNS e salvar automaticamente.
5. Clique no ícone da **Varinha Mágica** para enviar esse DNS para o player IBO.

## Tecnologias Usadas
- **Frontend**: Vite, Vanilla JS, CSS Glassmorphism.
- **Backend**: Node.js, Express, Puppeteer (Automação de navegador).
