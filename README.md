# 📚 Plataforma Escolar

Sistema web desenvolvido para auxiliar professores no **gerenciamento de turmas, alunos, presença e calendário de aulas**.

A aplicação permite cadastrar turmas, adicionar alunos, registrar presença nas aulas e gerar relatórios de frequência, facilitando o acompanhamento do desempenho dos alunos.

---

# 🚀 Tecnologias Utilizadas

## 🖥 Frontend
- React
- React Router
- Axios
- CSS

## ⚙️ Backend
- Node.js
- Express
- PostgreSQL
- JWT (autenticação)

## 🛠 Ferramentas
- Thunder Client (testes da API)
- VS Code
- Git

---

# 📋 Funcionalidades do Sistema

## 🔐 Autenticação
- Cadastro de usuário
- Login com autenticação **JWT**
- Proteção de rotas

## 👨‍🏫 Gerenciamento de Turmas
- Criar turma
- Listar turmas
- Excluir turma

## 👨‍🎓 Gerenciamento de Alunos
- Cadastrar aluno
- Listar alunos por turma
- Excluir aluno

## 📅 Calendário de Aulas
- Registrar aula
- Definir título e descrição da aula
- Visualizar aulas do mês
- Excluir aula

## ✔ Controle de Presença
- Marcar presença dos alunos
- Marcar todos presentes
- Salvar presença no banco de dados

## 📊 Relatório de Frequência
Permite visualizar a frequência dos alunos com base em um período selecionado.

Informações exibidas:

- Total de dias
- Número de presenças
- Número de faltas
- Percentual de frequência

---

# 📁 Estrutura do Projeto

``` 
plataforma-escolar

backend
│
├── src
│   ├── routes
│   │   ├── auth.js
│   │   ├── turmas.js
│   │   ├── alunos.js
│   │   ├── aulas.js
│   │   ├── presencas.js
│   │   └── relatorios.js
│   │
│   ├── middlewares
│   │   └── authMiddleware.js
│   │
│   ├── db
│   │   └── database.js
│   │
│   └── server.js
│
frontend
│
├── src
│   ├── pages
│   │   ├── DashboardProfessor.jsx
│   │   ├── TurmasCalendario.jsx
│   │   ├── LancarPresencaPage.jsx
│   │   ├── LancarNotasPage.jsx
│   │   ├── AcompanharAlunosPage.jsx
│   │   ├── RelatorioPresencaPage.jsx
│   │   └── MensagensPage.jsx
│   │
│   ├── components
│   │   ├── Login.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── styles.css
│   └── App.jsx
```

---

# ⚙️ Como Executar o Projeto

## 1️⃣ Instalar dependências do backend

Dentro da pasta **backend**:

```bash
npm install
```

## 2️⃣ Configurar o banco de dados

Criar um banco PostgreSQL.

```sql
CREATE DATABASE escola;
```

## 3️⃣ Rodar o backend

```bash
npm run dev
```

Servidor iniciará em:

```
http://localhost:5000
```

## 4️⃣ Instalar dependências do frontend

Dentro da pasta **frontend**:

```bash
npm install
```

## 5️⃣ Rodar o frontend

```bash
npm run dev
```

A aplicação abrirá em:

```
http://localhost:5173
```

---

# 🎯 Objetivo do Projeto

Este projeto foi desenvolvido como **atividade acadêmica** com o objetivo de aplicar conceitos de:

- Desenvolvimento Web
- APIs REST
- Autenticação com JWT
- Integração entre frontend e backend
- Manipulação de banco de dados

---

# 👥 Colaboradores

- Erick Ferreira de Melo
- Thalita Karine Lucas
- Julia Marques de Oliveira Fonseca
