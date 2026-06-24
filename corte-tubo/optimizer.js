// Algoritmo de Otimização de Corte de Tubo - Brutale
// Resolve o problema de corte unidimensional (1D Cutting Stock) para barras de estoque.

const BrutaleOptimizer = {
  // Executa a otimização de corte para os itens de produção pendentes
  otimizar() {
    // 1. Obter dados do DB
    const db = window.BrutaleDb;
    const modelos = db.getModelos();
    const roscas = db.getRoscas();
    const estoqueOriginal = db.getEstoque();
    const producoesOriginais = db.getProducao();
    const kerf = db.getKerf();

    // Criar cópias profundas para manipulação durante a otimização
    let estoque = JSON.parse(JSON.stringify(estoqueOriginal));
    let producoes = JSON.parse(JSON.stringify(producoesOriginais));

    // 2. Separar produções em Fabricadas (bloqueadas) e Pendentes (a serem otimizadas)
    const fabricadas = producoes.filter(p => p.status === 'Fabricado');
    const pendentes = producoes.filter(p => p.status === 'Pendente');

    // Limpar alocações anteriores de itens pendentes
    pendentes.forEach(p => {
      p.codigo_estoque = null;
    });

    // 3. Agrupar demandas pendentes por modelo de tubo
    // Para simplificar o algoritmo, vamos explodir a quantidade de cada produção pendente em cortes individuais.
    // Ex: Produção de 3 roscas de 600mm vira 3 cortes individuais de 600mm associados àquela produção.
    let cortesPendentes = [];
    pendentes.forEach(p => {
      const rosca = roscas.find(r => r.codigo === p.rosca);
      if (!rosca) return;
      
      for (let i = 0; i < p.quantidade; i++) {
        cortesPendentes.push({
          parentCodigo: p.codigo,
          roscaCodigo: p.rosca,
          modelo_tubo: rosca.modelo_tubo,
          tamanho: rosca.tamanho,
          idUnico: `${p.codigo}_cut_${i}`
        });
      }
    });

    // 4. Executar otimização independente para cada Modelo de Tubo
    let novosItensProducao = [];

    // Manter controle dos cortes alocados por barra
    // Estrutura: { [barraCodigo]: [ cortes... ] }
    let alocacoes = {};
    estoque.forEach(e => {
      alocacoes[e.codigo] = [];
    });

    // Filtros de barra de estoque: as barras utilizáveis são aquelas que têm tamanho_disponivel > 0
    // NOTA: Se uma barra já possui cortes "Fabricado", seu tamanho_disponivel já foi reduzido no DB.
    // Otimizaremos apenas o espaço restante (tamanho_disponivel).

    modelos.forEach(modelo => {
      // Filtrar barras de estoque deste modelo
      let barrasModelo = estoque.filter(e => e.modelo_tubo === modelo.cod && e.tamanho_disponivel > 0);
      
      // Ordenar barras de estoque: Menores primeiro (para reutilizar retalhos/sobras antes de novas)
      barrasModelo.sort((a, b) => a.tamanho_disponivel - b.tamanho_disponivel);

      // Filtrar cortes pendentes deste modelo
      let cortesModelo = cortesPendentes.filter(c => c.modelo_tubo === modelo.cod);

      // Ordenar cortes: Maiores primeiro (heurística clássica LFD - Largest Fit Decreasing para bin packing)
      cortesModelo.sort((a, b) => b.tamanho - a.tamanho);

      // Para cada barra do modelo, encontrar a melhor combinação de cortes
      barrasModelo.forEach(barra => {
        if (cortesModelo.length === 0) return;

        // Encontrar a melhor combinação de cortes que cabem nesta barra
        const combinacao = BrutaleOptimizer.resolverMochila(barra.tamanho_disponivel, cortesModelo, kerf);

        // Alocar os cortes selecionados para esta barra
        combinacao.forEach(corte => {
          alocacoes[barra.codigo].push(corte);
          // Remover o corte dos pendentes
          cortesModelo = cortesModelo.filter(c => c.idUnico !== corte.idUnico);
        });
      });

      // Se sobraram cortes que não couberam em nenhuma barra, eles ficarão como não alocados (sem estoque)
      cortesModelo.forEach(corte => {
        if (!alocacoes['SEM_ESTOQUE']) {
          alocacoes['SEM_ESTOQUE'] = [];
        }
        alocacoes['SEM_ESTOQUE'].push(corte);
      });
    });

    // 5. Reconstruir a tabela de Produção baseado nas alocações feitas
    // Para as ordens que foram distribuídas, precisamos agrupá-las novamente por barra de estoque.
    // Se uma ordem original de quantidade 5 foi dividida em: 3 na Barra A, 2 na Barra B, teremos duas entradas na produção:
    // - Uma de quantidade 3 alocada à Barra A.
    // - Uma de quantidade 2 alocada à Barra B.
    // Isso mantém a conformidade com o modelo relacional simples solicitado.

    // Começamos com as produções que já estavam fabricadas (elas não mexem!)
    novosItensProducao = [...fabricadas];

    // Mapear ordens pendentes originais por código para coletar seus dados
    const pendentesMap = {};
    pendentes.forEach(p => {
      pendentesMap[p.codigo] = {
        codigo: p.codigo,
        rosca: p.rosca,
        status: 'Pendente',
        alocacoesPorBarra: {} // { [barraCodigo]: quantidade }
      };
    });

    // Preencher as alocações feitas
    Object.keys(alocacoes).forEach(barraCodigo => {
      alocacoes[barraCodigo].forEach(corte => {
        const parent = pendentesMap[corte.parentCodigo];
        if (parent) {
          if (!parent.alocacoesPorBarra[barraCodigo]) {
            parent.alocacoesPorBarra[barraCodigo] = 0;
          }
          parent.alocacoesPorBarra[barraCodigo]++;
        }
      });
    });

    // Gerar novas linhas na tabela de Produção
    Object.values(pendentesMap).forEach(p => {
      const barras = Object.keys(p.alocacoesPorBarra);
      
      if (barras.length === 0) {
        // Não foi alocado a nada (sem estoque)
        novosItensProducao.push({
          codigo: p.codigo,
          codigo_estoque: null,
          rosca: p.rosca,
          quantidade: pendentes.find(orig => orig.codigo === p.codigo).quantidade,
          status: 'Pendente'
        });
      } else {
        barras.forEach((barraCodigo, idx) => {
          const qty = p.alocacoesPorBarra[barraCodigo];
          const codEstoque = barraCodigo === 'SEM_ESTOQUE' ? null : barraCodigo;
          
          novosItensProducao.push({
            // Se foi dividida em várias barras, criamos sufixos para chaves primárias únicas.
            // Ex: PROD-15-001 (primeira barra) e PROD-15-001_1 (outras barras)
            codigo: idx === 0 ? p.codigo : `${p.codigo}_${idx}`,
            codigo_estoque: codEstoque,
            rosca: p.rosca,
            quantidade: qty,
            status: 'Pendente'
          });
        });
      }
    });

    // Salvar no DB local
    db.saveProducao(novosItensProducao);
    return {
      alocacoes,
      sucesso: true
    };
  },

  // Algoritmo de Mochila 1D (Knapsack)
  // Retorna a melhor combinação de cortes que cabem na capacidade dada.
  resolverMochila(capacidade, cortesDisponiveis, kerf) {
    // Para evitar lentidão se houverem muitos cortes pendentes (> 15), 
    // usamos uma Heurística de Melhor Ajuste (Best Fit Decreasing) para esta barra.
    // Caso contrário (<= 15), rodamos uma busca exaustiva (backtracking) para o resultado 100% ótimo.
    
    if (cortesDisponiveis.length > 15) {
      return BrutaleOptimizer.resolverBestFitGreedy(capacidade, cortesDisponiveis, kerf);
    } else {
      return BrutaleOptimizer.resolverBacktracking(capacidade, cortesDisponiveis, kerf);
    }
  },

  // Heurística Gulosa (Best Fit Decreasing) para processamento rápido
  resolverBestFitGreedy(capacidade, cortes, kerf) {
    let selecionados = [];
    let espacoUsado = 0;

    for (let i = 0; i < cortes.length; i++) {
      const corte = cortes[i];
      const espacoNecessario = corte.tamanho + kerf;
      
      if (espacoUsado + espacoNecessario <= capacidade) {
        selecionados.push(corte);
        espacoUsado += espacoNecessario;
      }
    }
    return selecionados;
  },

  // Busca Exaustiva por Backtracking (Garante desperdício mínimo)
  resolverBacktracking(capacidade, cortes, kerf) {
    let melhorCombinacao = [];
    let melhorEspacoUsado = 0;

    function buscar(index, espacoAtual, selecionadosAtuais) {
      if (espacoAtual > melhorEspacoUsado) {
        melhorEspacoUsado = espacoAtual;
        melhorCombinacao = [...selecionadosAtuais];
      }

      for (let i = index; i < cortes.length; i++) {
        const corte = cortes[i];
        const espacoNecessario = corte.tamanho + kerf;

        if (espacoAtual + espacoNecessario <= capacidade) {
          selecionadosAtuais.push(corte);
          buscar(i + 1, espacoAtual + espacoNecessario, selecionadosAtuais);
          selecionadosAtuais.pop(); // Backtrack
        }
      }
    }

    buscar(0, 0, []);
    return melhorCombinacao;
  }
};

// Exportar globalmente
window.BrutaleOptimizer = BrutaleOptimizer;
