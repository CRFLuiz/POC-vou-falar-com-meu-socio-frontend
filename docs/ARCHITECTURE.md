# Arquitetura Frontend

## Visão Geral
A aplicação segue uma arquitetura de Componentes Funcionais React, utilizando Hooks para gerenciamento de estado e efeitos colaterais. O design é focado em "Single Page Application" (SPA).

## 🧩 Componentes Principais

### `App.jsx`
O componente raiz que orquestra toda a aplicação.
- **Responsabilidades**:
  - Gerenciar o estado global da sessão (input do usuário, resultados da análise).
  - Controlar a renderização condicional das abas (Análise vs Plano).
  - Comunicar-se com o Backend via `fetch`.

### Estrutura de Diretórios
```
poc-frontend/
├── src/
│   ├── assets/       # Imagens e ícones estáticos
│   ├── App.jsx       # Lógica principal e Layout
│   ├── App.css       # Estilos globais e do componente App
│   ├── main.jsx      # Ponto de entrada (Mount do React)
│   └── index.css     # Reset CSS e variáveis globais
├── public/           # Arquivos públicos estáticos
└── vite.config.js    # Configuração do Vite
```

## 🔄 Fluxo de Dados
1.  **Entrada**: Usuário insere URL no input.
2.  **Processamento**: `App.jsx` envia POST para o backend.
3.  **Estado**:
    - `loading`: Controla UI de carregamento.
    - `analysis`: Armazena o JSON de análise de necessidades.
    - `actionPlan`: Armazena o JSON do plano de ação.
4.  **Renderização**: Dados são passados para renderizadores condicionais (listas, cards).

## 🎨 Design System
- **CSS**: Utiliza CSS puro com variáveis CSS para temas.
- **Responsividade**: Layout flexbox adaptável para Mobile e Desktop.
