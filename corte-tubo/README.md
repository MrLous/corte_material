# Sistema de Otimização de Corte de Tubos - Brutale

Este é um sistema web responsivo para gerenciar e planejar o corte de tubos em sua melhor capacidade (resolvendo o problema de corte unidimensional ou *1D Cutting Stock*), projetado com a identidade visual e cores da **Brutale Implementos Agrícolas** (Ibaté-SP).

## 🚀 Funcionalidades

- **Identidade Visual Brutale**: Cores temáticas (dourado, preto, carvão) e tipografia Bebas Neue/Inter, com alternância rápida entre **Dark Mode** e **Light Mode**.
- **Otimizador Inteligente (Mochila 1D)**:
  - Agrupamento automático por modelo de tubo.
  - Algoritmo de mochila 1D para maximizar o aproveitamento e reduzir retalhos.
  - **Foco em Sustentabilidade**: Consome retalhos e sobras de barras anteriores antes de cortar barras novas.
  - Ajuste de **Espessura da Serra (Kerf)** para considerar o material perdido no corte.
- **Rastreamento de Saldo Disponível**: Painel na tela principal exibindo em tempo real o saldo de tubos em estoque, consumo reservado, demanda pendente e saldo líquido por modelo.
- **Bloqueio de Produção (Fabricados)**: Checkbox para marcar peças já cortadas/fabricadas. Uma vez fabricadas, o estoque da barra correspondente é reduzido e os cortes são travados, impedindo alterações em otimizações futuras.
- **Persistência Completa**: Banco de dados relacional simulado rodando sobre o `localStorage` do navegador.

## 🛠️ Tecnologias Utilizadas

- **Estrutura**: HTML5 Semântico
- **Estilização**: Vanilla CSS (Efeitos modernos de vidro/glassmorphism, animações e layout responsivo para PC e celular)
- **Lógica**: JavaScript ES6 (sem frameworks externos)
- **Armazenamento**: LocalStorage API

---

## 💻 Como Executar

Por ser uma aplicação baseada inteiramente no navegador (SPA), você pode executá-la de duas formas:

1. **Abertura Direta**: Basta dar dois cliques no arquivo `index.html` em qualquer computador ou celular.
2. **Servidor Local (Recomendado)**: Abra a pasta em um editor como VS Code e use extensões como "Live Server", ou rode via terminal:
   ```bash
   npx serve .
   ```

---

## 📦 Estrutura do Banco de Dados

- **Modelo Tubo**: Cadastro de perfis de tubos (ex: Tubo de Aço 1" Parede 2mm).
- **Rosca (Tamanho do Corte)**: Peças finais que serão cortadas do tubo correspondente.
- **Estoque**: Cadastro de barras de tubo disponíveis na fábrica, com rastreamento de tamanho total e tamanho disponível.
- **Produção**: Ordens de corte vinculando roscas às barras de estoque com controle de status (`Pendente` / `Fabricado`).
