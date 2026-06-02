# Twitter/X Clone - Backend (Versão Sem Base de Dados)

Este projeto foi adaptado para utilizar **armazenamento local em ficheiros JSON**, eliminando a necessidade de configurar um servidor MySQL.

## 🚀 Tecnologias Utilizadas
- Node.js & Express
- JSON Local Storage (Ficheiros na pasta `/data`)
- JWT (Autenticação)
- Multer (Upload de Imagens)
- Swagger (Documentação)

## 📁 Estrutura do Projeto
- `data/`: **Esta é a sua "Base de Dados"**. Os ficheiros JSON aqui guardam os utilizadores, tweets, etc.
- `config/db.js`: Contém a lógica para ler e escrever nos ficheiros JSON.
- `controllers/`: Lógica de negócio (Registo, Login, Criar Tweet, etc).
- `routes/`: Definição dos endpoints da API.
- `middleware/`: Proteção de rotas e upload.

## 🛠️ Como Instalar e Correr
1. Certifique-se de ter o **Node.js** instalado.
2. Extraia o projeto.
3. No terminal, execute:
   ```bash
   npm install
   npm start
   ```
4. O servidor ligará na porta 5000.
5. Aceda à documentação em: `http://localhost:5000/api-docs`

## 🔐 Como Testar
1. Vá ao Swagger (`/api-docs`).
2. Use o `POST /api/auth/register` para criar uma conta.
3. Use o `POST /api/auth/login` para obter o seu **token**.
4. Clique em **"Authorize"** no topo e cole o token no formato: `Bearer O_SEU_TOKEN`.
5. Agora pode criar tweets e usar todas as outras funcionalidades!

---
*Nota: Como os dados são guardados em ficheiros, se apagar os ficheiros na pasta `/data`, os dados serão perdidos.*
