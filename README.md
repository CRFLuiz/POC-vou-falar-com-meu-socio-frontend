# Vou Falar Com Meu Sócio - Frontend

> **Nota:** Este repositório contém uma **Prova de Conceito (PoC)**. Ele serve como base exploratória e experimental para o desenvolvimento do projeto final "Vou Falar Com Meu Sócio", que também será disponibilizado em repositórios públicos futuramente.
>
> **Repositórios Relacionados:**
> - [Frontend](https://github.com/CRFLuiz/POC-vou-falar-com-meu-socio-frontend)
> - [Backend](https://github.com/CRFLuiz/POC-vou-falar-com-meu-socio-backend)
> - [Infraestrutura](https://github.com/CRFLuiz/POC-vou-falar-com-meu-socio-infra)

Bem-vindo ao repositório do Frontend da aplicação "Vou Falar Com Meu Sócio".
Esta é uma Single Page Application (SPA) construída com React e Vite.

## 📋 Pré-requisitos
- Node.js (v18+)

## 🚀 Instalação e Execução Local

1.  **Clone o repositório**:
    ```bash
    git clone <URL_DO_REPOSITORIO>
    cd poc-frontend
    ```

2.  **Instale as dependências**:
    ```bash
    npm install
    ```

3.  **Configuração de Ambiente**:
    Copie o arquivo de exemplo:
    ```bash
    cp .env.example .env
    ```
    Configure a variável `VITE_API_URL` para apontar para o seu backend (ex: `http://localhost:3000`).

4.  **Inicie o Servidor de Desenvolvimento**:
    ```bash
    npm run dev
    ```
    Acesse: `http://localhost:5173`

5.  **Build de Produção**:
    ```bash
    npm run build
    ```
    Os arquivos estáticos serão gerados na pasta `dist/`.

## 📚 Documentação
- [Arquitetura](docs/ARCHITECTURE.md)
- [Setup Detalhado](docs/SETUP.md)

## 🛠️ Stack Tecnológico
- **React 19**: Biblioteca de UI.
- **Vite**: Build tool e dev server.
- **CSS Modules**: Estilização.
