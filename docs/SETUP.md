# Guia de Instalação e Configuração

## Pré-requisitos
- Node.js 18+
- npm ou yarn

## Passos

1.  **Navegue até a pasta frontend**:
    ```bash
    cd poc-frontend
    ```

2.  **Instale as dependências**:
    ```bash
    npm install
    ```

3.  **Configuração de Ambiente**:
    Crie um arquivo `.env` na raiz do poc-frontend com o seguinte conteúdo:
    ```env
    VITE_API_URL=http://localhost:3000
    ```
    *Nota: Se estiver rodando via Docker, a variável `VITE_API_URL` será sobrescrita no docker-compose.yml para apontar para o domínio de produção/staging.*

4.  **Rodar em Desenvolvimento**:
    ```bash
    npm run dev
    ```
    Acesse: `http://localhost:5173`

5.  **Build de Produção**:
    ```bash
    npm run build
    ```
    Os arquivos estáticos serão gerados na pasta `dist/`.
