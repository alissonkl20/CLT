# Guia de Instalação - Sistema de Gerenciamento de Escalas

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** 18 ou superior ([Download](https://nodejs.org/))
- **PostgreSQL** 14 ou superior ([Download](https://www.postgresql.org/download/))
- **npm** ou **yarn** (vem com Node.js)

## Passo 1: Configurar o Banco de Dados

1. Inicie o PostgreSQL e crie um novo banco de dados:

```sql
CREATE DATABASE escala_trabalho;
```

2. Anote as credenciais do seu PostgreSQL (host, porta, usuário, senha)

## Passo 2: Configurar o Backend

1. Navegue até a pasta do backend:
```bash
cd backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
   - Copie o arquivo `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
   - Edite o arquivo `.env` com suas credenciais do PostgreSQL:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=escala_trabalho
   DB_USER=seu_usuario
   DB_PASSWORD=sua_senha
   JWT_SECRET=seu-secret-jwt-aqui
   ```

4. Execute as migrations para criar as tabelas:
```bash
npm run migrate
```

5. (Opcional) Execute o seed para criar usuários de exemplo:
```bash
npm run seed
```

   Isso criará:
   - **Admin**: admin@escala.com / admin123
   - **Funcionário**: joao@escala.com / func123

## Passo 3: Configurar o Frontend

1. Navegue até a pasta do frontend:
```bash
cd ../frontend
```

2. Instale as dependências:
```bash
npm install
```

## Passo 4: Executar o Projeto

### Opção 1: Executar separadamente

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
O backend estará disponível em `http://localhost:3000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
O frontend estará disponível em `http://localhost:5173`

### Opção 2: Executar ambos simultaneamente (raiz do projeto)

```bash
# Na raiz do projeto
npm run dev
```

## Passo 5: Acessar o Sistema

1. Abra seu navegador e acesse: `http://localhost:5173`
2. Faça login com:
   - Email: `admin@escala.com`
   - Senha: `admin123`

## Documentação da API

Após iniciar o backend, a documentação Swagger estará disponível em:
`http://localhost:3000/api-docs`

## Estrutura do Projeto

```
CLT/
├── backend/              # API REST (Node.js + Express + TypeScript)
│   ├── src/
│   │   ├── controllers/  # Lógica de negócio
│   │   ├── routes/       # Rotas da API
│   │   ├── middleware/   # Middlewares (auth, etc)
│   │   ├── database/     # Configuração e migrations
│   │   └── types/        # Tipos TypeScript
│   └── package.json
├── frontend/             # Aplicação React
│   ├── src/
│   │   ├── api/          # Clientes da API
│   │   ├── components/   # Componentes React
│   │   ├── pages/        # Páginas da aplicação
│   │   ├── store/        # Estado global (Zustand)
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## Funcionalidades Implementadas

### ✅ Autenticação
- Login com JWT
- Registro de novos usuários (apenas admin)
- Proteção de rotas

### ✅ Módulo Administrativo
- CRUD de usuários
- CRUD de escalas
- Aprovação/rejeição de horas extras
- Visualização de relatórios

### ✅ Módulo do Funcionário
- Visualização de escalas pessoais
- Solicitação de horas extras
- Registro de ponto
- Acompanhamento de horas trabalhadas

### ✅ Dashboard
- Estatísticas mensais
- Resumo de escalas do dia
- Horas extras pendentes

## Solução de Problemas

### Erro de conexão com o banco de dados
- Verifique se o PostgreSQL está rodando
- Confirme as credenciais no arquivo `.env`
- Verifique se o banco de dados foi criado

### Erro ao executar migrations
- Certifique-se de que o banco de dados existe
- Verifique as permissões do usuário do PostgreSQL

### Erro CORS no frontend
- Verifique se o `FRONTEND_URL` no `.env` do backend está correto
- Certifique-se de que ambos os servidores estão rodando

## Próximos Passos

Após a instalação, você pode:
1. Criar novos usuários através da interface admin
2. Criar escalas para os funcionários
3. Gerenciar solicitações de horas extras
4. Acompanhar registros de ponto

## Suporte

Para problemas ou dúvidas, consulte a documentação da API em `/api-docs` ou verifique os logs do servidor.

