// Banco de Dados Local do Sistema de Corte - Brutale
// Utiliza LocalStorage para persistência de dados.

const DB_KEYS = {
  MODELOS: 'brutale_modelos_tubo',
  ROSCAS: 'brutale_roscas',
  ESTOQUE: 'brutale_estoque',
  PRODUCAO: 'brutale_producao',
  KERF: 'brutale_espessura_corte'
};

const DEFAULT_SEEDS = {
  modelos: [
    { cod: 'TUBO-1.5IN-2MM', descricao: 'Tubo de Aço Carbono 1.1/2" - Parede 2.00mm' },
    { cod: 'TUBO-2.0IN-3MM', descricao: 'Tubo de Aço Carbono 2" - Parede 3.00mm' }
  ],
  roscas: [
    { codigo: 'R-15-450', descricao: 'Rosca Acoplador 1.1/2" (450mm)', modelo_tubo: 'TUBO-1.5IN-2MM', tamanho: 450 },
    { codigo: 'R-15-720', descricao: 'Rosca Misturador MHB 1.1/2" (720mm)', modelo_tubo: 'TUBO-1.5IN-2MM', tamanho: 720 },
    { codigo: 'R-15-1100', descricao: 'Rosca Distribuidor DRB 1.1/2" (1100mm)', modelo_tubo: 'TUBO-1.5IN-2MM', tamanho: 1100 },
    { codigo: 'R-20-600', descricao: 'Rosca Misturador MVB 2" (600mm)', modelo_tubo: 'TUBO-2.0IN-3MM', tamanho: 600 },
    { codigo: 'R-20-1250', descricao: 'Rosca Eixo Principal 2" (1250mm)', modelo_tubo: 'TUBO-2.0IN-3MM', tamanho: 1250 },
    { codigo: 'R-20-1800', descricao: 'Rosca Tombador MTB 2" (1800mm)', modelo_tubo: 'TUBO-2.0IN-3MM', tamanho: 1800 }
  ],
  estoque: [
    { codigo: 'EST-15-001', modelo_tubo: 'TUBO-1.5IN-2MM', tamanho_total: 6000, tamanho_disponivel: 6000 },
    { codigo: 'EST-15-002', modelo_tubo: 'TUBO-1.5IN-2MM', tamanho_total: 6000, tamanho_disponivel: 6000 },
    { codigo: 'EST-15-003', modelo_tubo: 'TUBO-1.5IN-2MM', tamanho_total: 6000, tamanho_disponivel: 6000 },
    { codigo: 'EST-15-RET-01', modelo_tubo: 'TUBO-1.5IN-2MM', tamanho_total: 2100, tamanho_disponivel: 2100 }, // Sobra/Retalho
    { codigo: 'EST-20-001', modelo_tubo: 'TUBO-2.0IN-3MM', tamanho_total: 6000, tamanho_disponivel: 6000 },
    { codigo: 'EST-20-002', modelo_tubo: 'TUBO-2.0IN-3MM', tamanho_total: 6000, tamanho_disponivel: 6000 },
    { codigo: 'EST-20-RET-01', modelo_tubo: 'TUBO-2.0IN-3MM', tamanho_total: 1550, tamanho_disponivel: 1550 } // Sobra/Retalho
  ],
  producao: [
    // Tubo 1.1/2" pendentes
    { codigo: 'PROD-15-001', codigo_estoque: null, rosca: 'R-15-450', quantidade: 4, status: 'Pendente' },
    { codigo: 'PROD-15-002', codigo_estoque: null, rosca: 'R-15-720', quantidade: 3, status: 'Pendente' },
    { codigo: 'PROD-15-003', codigo_estoque: null, rosca: 'R-15-1100', quantidade: 2, status: 'Pendente' },
    // Tubo 2" pendentes e um já fabricado de teste
    { codigo: 'PROD-20-001', codigo_estoque: null, rosca: 'R-20-600', quantidade: 3, status: 'Pendente' },
    { codigo: 'PROD-20-002', codigo_estoque: null, rosca: 'R-20-1250', quantidade: 2, status: 'Pendente' }
  ],
  kerf: 3 // Espessura da serra padrão (3mm)
};

const db = {
  // Inicialização do Banco de Dados
  init(force = false) {
    if (force || !localStorage.getItem(DB_KEYS.MODELOS)) {
      localStorage.setItem(DB_KEYS.MODELOS, JSON.stringify(DEFAULT_SEEDS.modelos));
      localStorage.setItem(DB_KEYS.ROSCAS, JSON.stringify(DEFAULT_SEEDS.roscas));
      localStorage.setItem(DB_KEYS.ESTOQUE, JSON.stringify(DEFAULT_SEEDS.estoque));
      localStorage.setItem(DB_KEYS.PRODUCAO, JSON.stringify(DEFAULT_SEEDS.producao));
      localStorage.setItem(DB_KEYS.KERF, JSON.stringify(DEFAULT_SEEDS.kerf));
    }
  },

  // RESET
  reset() {
    this.init(true);
  },

  // CONFIGURAÇÕES (Kerf)
  getKerf() {
    const kerf = localStorage.getItem(DB_KEYS.KERF);
    return kerf ? JSON.parse(kerf) : 3;
  },

  setKerf(val) {
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed >= 0) {
      localStorage.setItem(DB_KEYS.KERF, JSON.stringify(parsed));
      return true;
    }
    return false;
  },

  // MODELOS DE TUBO
  getModelos() {
    return JSON.parse(localStorage.getItem(DB_KEYS.MODELOS) || '[]');
  },

  addModelo(modelo) {
    const modelos = this.getModelos();
    if (modelos.some(m => m.cod === modelo.cod)) {
      throw new Error(`Modelo com código "${modelo.cod}" já existe.`);
    }
    modelos.push(modelo);
    localStorage.setItem(DB_KEYS.MODELOS, JSON.stringify(modelos));
    return modelo;
  },

  deleteModelo(cod) {
    // Verificar integridade: se está sendo usado em roscas ou estoque
    const roscas = this.getRoscas();
    const estoque = this.getEstoque();
    if (roscas.some(r => r.modelo_tubo === cod)) {
      throw new Error(`Não é possível excluir o modelo "${cod}" pois existem Roscas cadastradas para ele.`);
    }
    if (estoque.some(e => e.modelo_tubo === cod)) {
      throw new Error(`Não é possível excluir o modelo "${cod}" pois existem barras em estoque cadastradas para ele.`);
    }

    const modelos = this.getModelos().filter(m => m.cod !== cod);
    localStorage.setItem(DB_KEYS.MODELOS, JSON.stringify(modelos));
    return true;
  },

  // ROSCAS (TAMANHOS DE CORTE)
  getRoscas() {
    return JSON.parse(localStorage.getItem(DB_KEYS.ROSCAS) || '[]');
  },

  addRosca(rosca) {
    const roscas = this.getRoscas();
    if (roscas.some(r => r.codigo === rosca.codigo)) {
      throw new Error(`Rosca com código "${rosca.codigo}" já existe.`);
    }
    // Validar se o modelo de tubo existe
    const modelos = this.getModelos();
    if (!modelos.some(m => m.cod === rosca.modelo_tubo)) {
      throw new Error(`Modelo de tubo "${rosca.modelo_tubo}" não encontrado.`);
    }
    rosca.tamanho = parseFloat(rosca.tamanho);
    if (isNaN(rosca.tamanho) || rosca.tamanho <= 0) {
      throw new Error(`Tamanho de corte inválido.`);
    }
    roscas.push(rosca);
    localStorage.setItem(DB_KEYS.ROSCAS, JSON.stringify(roscas));
    return rosca;
  },

  deleteRosca(codigo) {
    // Verificar integridade: se está em produção
    const producoes = this.getProducao();
    if (producoes.some(p => p.rosca === codigo)) {
      throw new Error(`Não é possível excluir a Rosca "${codigo}" pois ela possui ordens de Produção vinculadas.`);
    }

    const roscas = this.getRoscas().filter(r => r.codigo !== codigo);
    localStorage.setItem(DB_KEYS.ROSCAS, JSON.stringify(roscas));
    return true;
  },

  // ESTOQUE
  getEstoque() {
    return JSON.parse(localStorage.getItem(DB_KEYS.ESTOQUE) || '[]');
  },

  addEstoque(item) {
    const estoque = this.getEstoque();
    if (estoque.some(e => e.codigo === item.codigo)) {
      throw new Error(`Barra com código "${item.codigo}" já existe.`);
    }
    // Validar se o modelo de tubo existe
    const modelos = this.getModelos();
    if (!modelos.some(m => m.cod === item.modelo_tubo)) {
      throw new Error(`Modelo de tubo "${item.modelo_tubo}" não encontrado.`);
    }
    item.tamanho_total = parseFloat(item.tamanho_total);
    if (isNaN(item.tamanho_total) || item.tamanho_total <= 0) {
      throw new Error(`Comprimento total inválido.`);
    }
    item.tamanho_disponivel = item.tamanho_total; // Inicialmente tudo disponível
    estoque.push(item);
    localStorage.setItem(DB_KEYS.ESTOQUE, JSON.stringify(estoque));
    return item;
  },

  deleteEstoque(codigo) {
    // Verificar integridade: se está vinculado à produção
    const producoes = this.getProducao();
    if (producoes.some(p => p.codigo_estoque === codigo)) {
      throw new Error(`Não é possível excluir a Barra "${codigo}" pois existem ordens de Produção vinculadas ou fabricadas nela.`);
    }

    const estoque = this.getEstoque().filter(e => e.codigo !== codigo);
    localStorage.setItem(DB_KEYS.ESTOQUE, JSON.stringify(estoque));
    return true;
  },

  // PRODUÇÃO
  getProducao() {
    return JSON.parse(localStorage.getItem(DB_KEYS.PRODUCAO) || '[]');
  },

  addProducao(item) {
    const producoes = this.getProducao();
    if (producoes.some(p => p.codigo === item.codigo)) {
      throw new Error(`Ordem de Produção "${item.codigo}" já existe.`);
    }
    // Validar se a Rosca existe
    const roscas = this.getRoscas();
    if (!roscas.some(r => r.codigo === item.rosca)) {
      throw new Error(`Rosca "${item.rosca}" não cadastrada.`);
    }
    item.quantidade = parseInt(item.quantidade, 10);
    if (isNaN(item.quantidade) || item.quantidade <= 0) {
      throw new Error(`Quantidade inválida.`);
    }
    item.status = item.status || 'Pendente';
    item.codigo_estoque = item.codigo_estoque || null;
    producoes.push(item);
    localStorage.setItem(DB_KEYS.PRODUCAO, JSON.stringify(producoes));
    return item;
  },

  deleteProducao(codigo) {
    const producoes = this.getProducao();
    const item = producoes.find(p => p.codigo === codigo);
    if (!item) return false;

    // Se estiver fabricada, liberar o estoque correspondente antes de deletar!
    if (item.status === 'Fabricado' && item.codigo_estoque) {
      this.revertEstoqueUsage(item.codigo_estoque, item.rosca, item.quantidade);
    }

    const filtrado = producoes.filter(p => p.codigo !== codigo);
    localStorage.setItem(DB_KEYS.PRODUCAO, JSON.stringify(filtrado));
    return true;
  },

  // Salvar produções atualizadas após otimização (apenas as pendentes são reorganizadas)
  saveProducao(producoes) {
    localStorage.setItem(DB_KEYS.PRODUCAO, JSON.stringify(producoes));
  },

  // Atualizar status de fabricação e recalcular tamanho_disponivel no estoque
  toggleFabricado(codigoProducao, isFabricado) {
    const producoes = this.getProducao();
    const estoque = this.getEstoque();
    const roscas = this.getRoscas();
    
    const prod = producoes.find(p => p.codigo === codigoProducao);
    if (!prod) throw new Error(`Ordem de produção "${codigoProducao}" não encontrada.`);
    
    if (isFabricado) {
      if (prod.status === 'Fabricado') return; // já está fabricado
      if (!prod.codigo_estoque) throw new Error('Não é possível marcar como Fabricado sem uma barra de estoque alocada. Execute a otimização primeiro.');
      
      const barra = estoque.find(e => e.codigo === prod.codigo_estoque);
      if (!barra) throw new Error(`Barra de estoque "${prod.codigo_estoque}" não encontrada.`);
      
      const rosca = roscas.find(r => r.codigo === prod.rosca);
      if (!rosca) throw new Error(`Rosca "${prod.rosca}" não encontrada.`);
      
      const kerf = this.getKerf();
      const consumo = prod.quantidade * (rosca.tamanho + kerf);
      
      // Checar se a barra tem tamanho disponível suficiente
      if (barra.tamanho_disponivel < prod.quantidade * rosca.tamanho) {
        // Tolerância de kerf no final: a última peça não precisaria de kerf se for no limite da barra, 
        // mas vamos manter validação estrita.
        throw new Error(`Espaço insuficiente na Barra "${barra.codigo}". Necessário: ${consumo}mm, Disponível: ${barra.tamanho_disponivel}mm.`);
      }
      
      // Deduzir comprimento do estoque
      barra.tamanho_disponivel = Math.max(0, barra.tamanho_disponivel - consumo);
      prod.status = 'Fabricado';
    } else {
      if (prod.status === 'Pendente') return; // já está pendente
      
      // Reverter o consumo da barra de estoque
      const barra = estoque.find(e => e.codigo === prod.codigo_estoque);
      const rosca = roscas.find(r => r.codigo === prod.rosca);
      if (barra && rosca) {
        const kerf = this.getKerf();
        const consumo = prod.quantidade * (rosca.tamanho + kerf);
        barra.tamanho_disponivel = Math.min(barra.tamanho_total, barra.tamanho_disponivel + consumo);
      }
      prod.status = 'Pendente';
      // NOTA: Não removemos o codigo_estoque automaticamente para manter a indicação de onde estava alocado, 
      // mas na próxima otimização ele será recalculado se continuar pendente.
    }
    
    localStorage.setItem(DB_KEYS.PRODUCAO, JSON.stringify(producoes));
    localStorage.setItem(DB_KEYS.ESTOQUE, JSON.stringify(estoque));
  },

  // Auxiliar para liberar estoque ao deletar itens
  revertEstoqueUsage(codigoEstoque, roscaCodigo, quantidade) {
    const estoque = this.getEstoque();
    const roscas = this.getRoscas();
    const barra = estoque.find(e => e.codigo === codigoEstoque);
    const rosca = roscas.find(r => r.codigo === roscaCodigo);
    
    if (barra && rosca) {
      const kerf = this.getKerf();
      const consumo = quantidade * (rosca.tamanho + kerf);
      barra.tamanho_disponivel = Math.min(barra.tamanho_total, barra.tamanho_disponivel + consumo);
      localStorage.setItem(DB_KEYS.ESTOQUE, JSON.stringify(estoque));
    }
  }
};

// Exportar globalmente para o navegador
window.BrutaleDb = db;
// Inicializar banco
db.init();
