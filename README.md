# Aplicativo de Gerenciamento de Escalas de Trabalho

Sistema completo para gerenciamento de escalas de trabalho com controle de horas extras.

## 🚀 Tecnologias

- **Backend**: Node.js + Express + TypeScript + PostgreSQL
- **Frontend**: React + TypeScript + Tailwind CSS + Vite
- **Autenticação**: JWT (JSON Web Tokens)
- **Estado Global**: Zustand
- **Validação**: Zod
- **UI**: Tailwind CSS + Lucide Icons

## 📋 Pré-requisitos

- Node.js 18+ 
- PostgreSQL 14+
- npm ou yarn

## 🔧 Instalação Rápida

Para instruções detalhadas, consulte [INSTALL.md](./INSTALL.md)

1. **Instale as dependências:**
```bash
npm run install:all
```

2. **Configure o banco de dados:**
   - Crie um banco PostgreSQL chamado `escala_trabalho`
   - Copie `backend/.env.example` para `backend/.env` e configure suas credenciais

3. **Execute as migrations:**
```bash
cd backend
npm run migrate
npm run seed  # Opcional: cria usuários de exemplo
```

4. **Inicie o servidor:**
```bash
# Na raiz do projeto
npm run dev
```

Ou execute separadamente:
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
cd frontend && npm run dev
```

## 🔐 Usuários Padrão (após seed)

- **Admin**: admin@escala.com / admin123
- **Funcionário**: joao@escala.com / func123

## 📁 Estrutura do Projeto

```
CLT/
├── backend/                    # API REST
│   ├── src/
│   │   ├── controllers/        # Lógica de negócio
│   │   ├── routes/             # Rotas da API
│   │   ├── middleware/         # Auth middleware
│   │   ├── database/           # Migrations e seed
│   │   └── types/              # Tipos TypeScript
│   └── package.json
├── frontend/                   # Aplicação React
│   ├── src/
│   │   ├── api/                # Clientes da API
│   │   ├── components/         # Componentes reutilizáveis
│   │   ├── pages/              # Páginas da aplicação
│   │   ├── store/              # Estado global (Zustand)
│   │   └── App.tsx
│   └── package.json
├── README.md
└── INSTALL.md                  # Guia de instalação detalhado
```

## ✨ Funcionalidades

### 🔐 Autenticação e Autorização
- ✅ Login com JWT
- ✅ Registro de usuários (apenas admin)
- ✅ Proteção de rotas por tipo de usuário
- ✅ Perfil do usuário

### 👨‍💼 Módulo Administrativo
- ✅ CRUD completo de usuários
- ✅ CRUD completo de escalas
- ✅ Aprovação/rejeição de horas extras
- ✅ Visualização de todos os registros
- ✅ Dashboard com estatísticas

### 👷 Módulo do Funcionário
- ✅ Visualização de escalas pessoais
- ✅ Solicitação de horas extras
- ✅ Registro de ponto (entrada/saída)
- ✅ Acompanhamento de horas trabalhadas
- ✅ Histórico de horas extras

### 📊 Dashboard
- ✅ Estatísticas mensais
- ✅ Escalas do dia
- ✅ Horas extras pendentes
- ✅ Resumo de horas trabalhadas

## 📝 Documentação da API

A documentação Swagger está disponível em:
**http://localhost:3000/api-docs**

## 🔌 Endpoints Principais

### Autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registrar usuário (admin)
- `GET /api/auth/profile` - Perfil do usuário

### Escalas
- `GET /api/escalas` - Listar escalas
- `POST /api/escalas` - Criar escala (admin)
- `GET /api/escalas/periodo` - Escalas por período

### Horas Extras
- `GET /api/horas-extras` - Listar horas extras
- `POST /api/horas-extras` - Solicitar hora extra
- `POST /api/horas-extras/:id/approve` - Aprovar/rejeitar (admin)

### Registros de Ponto
- `GET /api/registros-ponto` - Listar registros
- `POST /api/registros-ponto` - Criar registro

### Usuários
- `GET /api/usuarios` - Listar usuários (admin)
- `PUT /api/usuarios/:id` - Atualizar usuário (admin)
- `DELETE /api/usuarios/:id` - Deletar usuário (admin)

## 🛠️ Scripts Disponíveis

### Backend
- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Compila TypeScript
- `npm run migrate` - Executa migrations
- `npm run seed` - Popula banco com dados de exemplo

### Frontend
- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Build de produção
- `npm run preview` - Preview do build

## 🔒 Segurança

- Senhas hasheadas com bcrypt
- Tokens JWT com expiração
- Validação de dados com Zod
- Middleware de autenticação em todas as rotas protegidas
- Controle de acesso baseado em tipo de usuário

## 📱 Responsividade

O frontend é totalmente responsivo e funciona em:
- Desktop
- Tablet
- Mobile

## 🚀 Próximas Melhorias

- [ ] Calendário interativo para visualização de escalas
- [ ] Notificações em tempo real
- [ ] Exportação de relatórios (PDF/Excel)
- [ ] Integração com sistemas de RH
- [ ] App mobile (React Native)
- [ ] Sistema de notificações por email
- [ ] Dashboard com gráficos avançados

## 📄 Licença

Este projeto foi criado para fins educacionais e de demonstração.

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou pull requests.

