# NurseVerse Backend 🏥

Backend para o sistema de gerenciamento de documentos de enfermagem NurseVerse. Uma API RESTful construída com Node.js, Express e MongoDB para gerenciar protocolos, roteiros e anotações.

## 🚀 Tecnologias

- **Node.js** & **Express**: Servidor e API REST.
- **MongoDB** & **Mongoose**: Banco de dados e ODM.
- **JWT (JSON Web Tokens)**: Autenticação segura.
- **Multer**: Upload de arquivos.
- **Mammoth**: Processamento de documentos .docx.
- **Bcrypt**: Criptografia de senhas.
- **Helmet**: Segurança HTTP headers.

## 🛠️ Pré-requisitos

Antes de começar, certifique-se de ter instalado:
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (Local ou Atlas)

## 📦 Instalação

1. Clone o repositório:
```bash
git clone <url-do- repositorio>
cd nurse-verse/backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
Crie um arquivo `.env` na raiz do projeto copiando o exemplo:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/nurseverse
JWT_SECRET=sua_chave_secreta_aqui
JWT_EXPIRE=7d
MAX_FILE_SIZE=10485760 # 10MB
UPLOAD_PATH=./uploads
```

## ▶️ Scripts Disponíveis

- **`npm start`**: Inicia o servidor em modo de produção.
- **`npm run dev`**: Inicia o servidor em modo de desenvolvimento com `nodemon` (reinício automático).
- **`npm test`**: (Não configurado) Executa testes.

## 📡 Endpoints da API

A API base roda em `http://localhost:3000/api`.

### Verificação de Saúde
- `GET /api/health`: Verifica se a API está online.

### Protocolos, Roteiros e Anotações
A API expõe rotas CRUD para os principais recursos.  
*Nota: A estrutura de rotas é similar para protocolos, roteiros e anotações.*

**Exemplo para Protocolos:**
- `GET /api/protocolos`: Listar protocolos (suporta paginação `?page=1&limit=10`, busca `?search=...`, filtros `?categoria=...`, `?status=...`).
- `GET /api/protocolos/:id`: Obter detalhes de um protocolo.
- `POST /api/protocolos`: Criar novo protocolo.
- `PUT /api/protocolos/:id`: Atualizar protocolo.
- `DELETE /api/protocolos/:id`: Remover protocolo.

**Outros recursos:**
- `/api/roteiros`: Gerenciamento de roteiros.
- `/api/anotacoes`: Gerenciamento de anotações pessoais.

### Uploads
- `POST /api/upload`: Rota para upload de arquivos (ex: imagens, documentos).

### Dashboard
- `GET /api/dashboard`: Dados estatísticos para o painel administrativo.

## 📂 Estrutura de Pastas

```
backend/
├── config/         # Configurações (DB, etc)
├── models/         # Schemas do Mongoose
├── routes/         # Rotas da API
├── uploads/        # Arquivos enviados (criada automaticamente)
├── server.js       # Ponto de entrada da aplicação
└── package.json    # Dependências e scripts
```

## 📝 Licença
Este projeto está sob a licença MIT.
