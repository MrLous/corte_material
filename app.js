// Lógica de Controle da Aplicação - Corte Tubo

const App = {
  init() {
    // Vincular Eventos de Cabeçalho e Configurações
    document.getElementById('btn-theme').addEventListener('click', this.toggleTheme);
    document.getElementById('btn-settings').addEventListener('click', () => this.showSettingsModal());
    document.getElementById('btn-reset').addEventListener('click', () => this.handleResetDb());
    document.getElementById('btn-print').addEventListener('click', () => this.handlePrint());
    document.getElementById('btn-otimizar').addEventListener('click', () => this.handleOtimizar());

    // Vincular Mudança de Abas (Tabs)
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
      btn.addEventListener('click', (e) => this.switchTab(e));
    });

    // Fechar modais clicando fora
    window.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal')) {
        this.hideModal(e.target.id);
      }
    });

    // Iniciar tema padrão
    this.initTheme();

    // Renderizar dados iniciais
    this.renderAll();
  },

  // RENDERIZAÇÃO GERAL
  renderAll() {
    this.renderModelosDropdowns();
    this.renderPecasDropdowns();
    this.renderTableModelos();
    this.renderTablePecas();
    this.renderTableEstoque();
    this.renderTableProducao();
    this.renderDashboardSaldo();
    this.renderPlanoCorte();
  },

  // TEMA LIGHT / DARK
  initTheme() {
    const savedTheme = localStorage.getItem('corte_theme') || 'dark';
    if (savedTheme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
  },

  toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('corte_theme', 'light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      localStorage.setItem('corte_theme', 'dark');
    }
  },

  // ABAS (TABS)
  switchTab(e) {
    const targetId = e.currentTarget.getAttribute('data-target');
    
    // Desativar todas as abas
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    // Ativar aba selecionada
    e.currentTarget.classList.add('active');
    document.getElementById(targetId).classList.add('active');
  },

  // MODAIS
  showModal(id) {
    document.getElementById(id).classList.add('active');
  },

  hideModal(id) {
    document.getElementById(id).classList.remove('active');
  },

  showSettingsModal() {
    const kerf = window.Db.getKerf();
    document.getElementById('cfg-kerf').value = kerf;
    this.showModal('modal-settings');
  },

  // RESET DATABASE
  handleResetDb() {
    if (confirm('Deseja realmente apagar e restaurar os dados originais de simulação? Todas as alterações serão perdidas.')) {
      window.Db.reset();
      this.renderAll();
      alert('Banco de dados restaurado com dados de sementes originais!');
    }
  },

  handlePrint() {
    try {
      window.print();
    } catch (err) {
      alert(`Erro ao abrir a impressão: ${err.message}`);
    }
  },

  // DROPDOWNS DE FORMULÁRIO
  renderModelosDropdowns() {
    const modelos = window.Db.getModelos();
    const estSelect = document.getElementById('est-modelo');
    const rSelect = document.getElementById('r-modelo');
    
    const html = modelos.map(m => `<option value="${m.cod}">${m.cod} - ${m.descricao}</option>`).join('');
    estSelect.innerHTML = html;
    rSelect.innerHTML = html;
  },

  renderPecasDropdowns() {
    const pecas = window.Db.getPecas();
    const select = document.getElementById('prod-peca');
    select.innerHTML = pecas.map(r => `<option value="${r.codigo}">${r.codigo} (${r.tamanho}mm) - ${r.descricao}</option>`).join('');
  },

  // CADASTRO DE MODELO
  handleSaveModelo(e) {
    e.preventDefault();
    const cod = document.getElementById('m-codigo').value.trim();
    const descricao = document.getElementById('m-descricao').value.trim();

    try {
      window.Db.addModelo({ cod, descricao });
      this.hideModal('modal-modelo');
      document.getElementById('form-modelo').reset();
      this.renderAll();
    } catch (err) {
      alert(err.message);
    }
  },

  handleDeleteModelo(cod) {
    if (confirm(`Deseja excluir o Modelo de Tubo "${cod}"?`)) {
      try {
        window.Db.deleteModelo(cod);
        this.renderAll();
      } catch (err) {
        alert(err.message);
      }
    }
  },

  // CADASTRO DE PEÇAS
  handleSavePeca(e) {
    e.preventDefault();
    const codigo = document.getElementById('r-codigo').value.trim();
    const descricao = document.getElementById('r-descricao').value.trim();
    const modelo_material = document.getElementById('r-modelo').value;
    const tamanho = parseFloat(document.getElementById('r-tamanho').value);

    try {
      window.Db.addPeca({ codigo, descricao, modelo_material, tamanho });
      this.hideModal('modal-peca');
      document.getElementById('form-peca').reset();
      this.renderAll();
    } catch (err) {
      alert(err.message);
    }
  },

  handleDeletePeca(codigo) {
    if (confirm(`Deseja excluir a Peça "${codigo}"?`)) {
      try {
        window.Db.deletePeca(codigo);
        this.renderAll();
      } catch (err) {
        alert(err.message);
      }
    }
  },

  // CADASTRO DE ESTOQUE
  handleSaveEstoque(e) {
    e.preventDefault();
    const codigo = document.getElementById('est-codigo').value.trim();
    const modelo_material = document.getElementById('est-modelo').value;
    const tamanho_total = parseFloat(document.getElementById('est-tamanho').value);

    try {
      window.Db.addEstoque({ codigo, modelo_material, tamanho_total });
      this.hideModal('modal-estoque');
      document.getElementById('form-estoque').reset();
      this.renderAll();
    } catch (err) {
      alert(err.message);
    }
  },

  handleDeleteEstoque(codigo) {
    if (confirm(`Deseja excluir a barra "${codigo}" do estoque?`)) {
      try {
        window.Db.deleteEstoque(codigo);
        this.renderAll();
      } catch (err) {
        alert(err.message);
      }
    }
  },

  // CADASTRO DE PRODUÇÃO
  handleSaveProducao(e) {
    e.preventDefault();
    const codigo = document.getElementById('prod-codigo').value.trim();
    const peca = document.getElementById('prod-peca').value;
    const quantidade = parseInt(document.getElementById('prod-qtd').value, 10);

    try {
      window.Db.addProducao({ codigo, peca, quantidade });
      this.hideModal('modal-producao');
      document.getElementById('form-producao').reset();
      this.renderAll();
    } catch (err) {
      alert(err.message);
    }
  },

  handleDeleteProducao(codigo) {
    if (confirm(`Deseja excluir a ordem de produção "${codigo}"?`)) {
      try {
        window.Db.deleteProducao(codigo);
        this.renderAll();
      } catch (err) {
        alert(err.message);
      }
    }
  },

  // CONFIGURAÇÕES (KERF)
  handleSaveSettings(e) {
    e.preventDefault();
    const val = document.getElementById('cfg-kerf').value;
    if (window.Db.setKerf(val)) {
      this.hideModal('modal-settings');
      this.renderAll();
    } else {
      alert('Valor de serra inválido.');
    }
  },

  // OTIMIZAÇÃO E PLANO DE CORTE
  handleOtimizar() {
    try {
      if (!window.CorteOptimizer || typeof window.CorteOptimizer.otimizar !== 'function') {
        throw new Error('O otimizador não está disponível. Verifique se o arquivo optimizer.js foi carregado corretamente.');
      }
      const res = window.CorteOptimizer.otimizar();
      if (res.sucesso) {
        this.renderAll();
        // Focar a aba de planos de corte
        document.getElementById('plano-corte-container').scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      alert(`Erro na otimização: ${err.message}`);
    }
  },

  // RENDERIZAR TABELAS DE DADOS
  renderTableModelos() {
    const modelos = window.Db.getModelos();
    const body = document.getElementById('table-modelos-body');
    body.innerHTML = modelos.map(m => `
      <tr>
        <td><strong>${m.cod}</strong></td>
        <td>${m.descricao}</td>
        <td>
          <button class="btn-danger-sm" onclick="App.handleDeleteModelo('${m.cod}')">Excluir</button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="3" class="text-center">Nenhum modelo cadastrado.</td></tr>';
  },

  renderTablePecas() {
    const pecas = window.Db.getPecas();
    const body = document.getElementById('table-pecas-body');
    body.innerHTML = pecas.map(r => `
      <tr>
        <td><strong>${r.codigo}</strong></td>
        <td>${r.descricao}</td>
        <td><span class="tag-modelo">${r.modelo_material}</span></td>
        <td>${r.tamanho} mm</td>
        <td>
          <button class="btn-danger-sm" onclick="App.handleDeletePeca('${r.codigo}')">Excluir</button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="5" class="text-center">Nenhuma peça cadastrada.</td></tr>';
  },

  renderTableEstoque() {
    const estoque = window.Db.getEstoque();
    const body = document.getElementById('table-estoque-body');
    body.innerHTML = estoque.map(e => {
      const isRetalho = e.tamanho_total < 6000;
      return `
        <tr>
          <td><strong>${e.codigo}</strong></td>
          <td><span class="tag-modelo">${e.modelo_material}</span></td>
          <td>${e.tamanho_total} mm</td>
          <td>${e.tamanho_disponivel} mm</td>
          <td>
            <span class="badge ${isRetalho ? 'badge-orange' : 'badge-green'}">
              ${isRetalho ? 'Retalho' : 'Barra Padrão'}
            </span>
          </td>
          <td>
            <button class="btn-danger-sm" onclick="App.handleDeleteEstoque('${e.codigo}')">Excluir</button>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="6" class="text-center">Estoque vazio. Adicione barras ou retalhos.</td></tr>';
  },

  renderTableProducao() {
    const producoes = window.Db.getProducao();
    const pecas = window.Db.getPecas();
    const body = document.getElementById('table-producao-body');

    body.innerHTML = producoes.map(p => {
      const peca = pecas.find(r => r.codigo === p.peca);
      const modelo = peca ? peca.modelo_material : 'Desconhecido';
      const tamanho = peca ? `${peca.tamanho}mm` : 'N/A';
      const isFabricado = p.status === 'Fabricado';
      
      return `
        <tr>
          <td><strong>${p.codigo}</strong></td>
          <td>${p.peca} (${tamanho})</td>
          <td><span class="tag-modelo">${modelo}</span></td>
          <td>${p.quantidade}</td>
          <td>${p.codigo_estoque ? `<span class="badge badge-gray">${p.codigo_estoque}</span>` : '<em>Não alocada</em>'}</td>
          <td>
            <span class="cut-item-status-tag ${p.status.toLowerCase()}">
              ${p.status}
            </span>
          </td>
          <td>
            <button class="btn-danger-sm" onclick="App.handleDeleteProducao('${p.codigo}')">Excluir</button>
          </td>
        </tr>
      `;
    }).join('') || '<tr><td colspan="7" class="text-center">Nenhuma ordem de produção cadastrada.</td></tr>';
  },

  // RENDERIZAR DASHBOARD DE DISPONIBILIDADE (SALDO)
  renderDashboardSaldo() {
    const modelos = window.Db.getModelos();
    const estoque = window.Db.getEstoque();
    const producoes = window.Db.getProducao();
    const pecas = window.Db.getPecas();
    const kerf = window.Db.getKerf();
    const container = document.getElementById('saldo-container');

    if (modelos.length === 0) {
      container.innerHTML = '<div class="text-center text-muted">Cadastre modelos de tubo para ver o saldo.</div>';
      return;
    }

    let html = '';

    modelos.forEach(modelo => {
      // Filtrar estoque deste modelo
      const barras = estoque.filter(e => e.modelo_material === modelo.cod);
      const totalEstoque = barras.reduce((acc, curr) => acc + curr.tamanho_total, 0);
      const disponivelEstoque = barras.reduce((acc, curr) => acc + curr.tamanho_disponivel, 0);

      // Calcular demanda pendente de produção deste modelo
      let demandaPendente = 0;
      producoes.filter(p => p.status === 'Pendente').forEach(p => {
        const peca = pecas.find(r => r.codigo === p.peca);
        if (peca && peca.modelo_material === modelo.cod) {
          demandaPendente += p.quantidade * (peca.tamanho + kerf);
        }
      });

      const saldoLiquido = disponivelEstoque - demandaPendente;
      const pctUtilizado = totalEstoque > 0 ? ((totalEstoque - disponivelEstoque) / totalEstoque) * 100 : 0;
      
      const isNegativo = saldoLiquido < 0;

      html += `
        <div class="saldo-card">
          <div class="saldo-card-header" title="${modelo.descricao}">
            ${modelo.cod}
          </div>
          
          <div class="saldo-progress-container">
            <div class="saldo-progress-bar ${pctUtilizado > 90 ? 'danger' : ''}" style="width: ${Math.min(100, pctUtilizado)}%"></div>
          </div>
          
          <div class="saldo-details">
            <div class="saldo-row">
              <span class="saldo-label">Estoque Total</span>
              <span class="saldo-val">${(totalEstoque / 1000).toFixed(1)}m</span>
            </div>
            <div class="saldo-row">
              <span class="saldo-label">Disponível Real</span>
              <span class="saldo-val">${(disponivelEstoque / 1000).toFixed(1)}m</span>
            </div>
            <div class="saldo-row">
              <span class="saldo-label">Falta / Demanda</span>
              <span class="saldo-val">${(demandaPendente / 1000).toFixed(1)}m</span>
            </div>
            <div class="saldo-row">
              <span class="saldo-label">Saldo Líquido</span>
              <span class="saldo-val ${isNegativo ? 'highlight-danger' : 'highlight-success'}">
                ${(saldoLiquido / 1000).toFixed(1)}m
              </span>
            </div>
          </div>
          
          ${isNegativo ? `
            <div class="warning-indicator" style="color: var(--color-danger); font-size: 0.72rem; font-weight: 700; margin-top: 0.8rem; display: flex; align-items: center; gap: 4px;">
              ⚠️ ESTOQUE INSUFICIENTE PARA ATENDER A PRODUÇÃO!
            </div>
          ` : ''}
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // RENDERIZAR PLANO DE CORTE VISUAL
  renderPlanoCorte() {
    const db = window.Db;
    const estoque = db.getEstoque();
    const producoes = db.getProducao();
    const pecas = db.getPecas();
    const kerf = db.getKerf();
    const container = document.getElementById('plano-corte-container');

    // Mapear alocações reais no momento
    // Estrutura: { [barraCodigo]: [ ordens de produção alocadas ] }
    const alocacoesMap = {};
    estoque.forEach(e => {
      alocacoesMap[e.codigo] = [];
    });
    const semEstoque = [];

    producoes.forEach(p => {
      if (p.codigo_estoque) {
        if (!alocacoesMap[p.codigo_estoque]) {
          alocacoesMap[p.codigo_estoque] = [];
        }
        alocacoesMap[p.codigo_estoque].push(p);
      } else if (p.status === 'Pendente') {
        semEstoque.push(p);
      }
    });

    // Se não há alocações ativas no momento, e nada sem estoque, exibe estado vazio
    const totalAlocacoes = Object.values(alocacoesMap).reduce((acc, curr) => acc + curr.length, 0);
    if (totalAlocacoes === 0 && semEstoque.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg>
          <h3>Nenhum plano ativo</h3>
          <p>Adicione ordens de produção e estoque de tubos, depois clique em "Calcular Combinações" para planejar os cortes.</p>
        </div>
      `;
      return;
    }

    let html = '';

    // 1. Mostrar Alerta se houver ordens sem estoque alocado
    if (semEstoque.length > 0) {
      html += `
        <div class="alert-warning-card animate-slide-down">
          <h4>⚠️ Alerta de Falta de Estoque</h4>
          <p>Os seguintes cortes não possuem material em estoque suficiente e não puderam ser programados:</p>
          <ul>
            ${semEstoque.map(p => {
              const peca = pecas.find(r => r.codigo === p.peca);
              const desc = peca ? `${p.peca} (${peca.tamanho}mm) - ${peca.modelo_material}` : p.peca;
              return `<li><strong>OP ${p.codigo}</strong>: ${p.quantidade}x ${desc}</li>`;
            }).join('')}
          </ul>
          <p style="margin-top: 0.6rem; font-weight: 600;">Adicione mais barras do modelo correspondente no estoque e clique em "Calcular Combinações" novamente.</p>
        </div>
      `;
    }

    // 2. Renderizar cada Barra e seu plano
    estoque.forEach(barra => {
      const items = alocacoesMap[barra.codigo] || [];
      if (items.length === 0) return; // Barra sem planos de corte

      // Calcular aproveitamento e sobras
      let comprimentoCortado = 0;
      let totalCortesQty = 0;
      items.forEach(p => {
        const peca = pecas.find(r => r.codigo === p.peca);
        if (peca) {
          comprimentoCortado += p.quantidade * (peca.tamanho + kerf);
          totalCortesQty += p.quantidade;
        }
      });

      // Sobra da barra (no plano atual)
      // Nota: o espaço disponível físico na barra já diminuiu se os cortes forem de fato fabricados.
      // Se a barra estiver pendente de fabricação, o desperdício é calculado sobre o tamanho_disponivel atual.
      const sobraPlan = Math.max(0, barra.tamanho_disponivel - (barra.tamanho_total === barra.tamanho_disponivel ? comprimentoCortado : 0));
      const sobraCalculada = Math.max(0, barra.tamanho_total - comprimentoCortado);
      
      // Eficiência de corte
      // O aproveitamento real é: (comprimento total de peças úteis / tamanho total da barra) * 100
      let pecasUteisLength = 0;
      items.forEach(p => {
        const peca = pecas.find(r => r.codigo === p.peca);
        if (peca) {
          pecasUteisLength += p.quantidade * peca.tamanho;
        }
      });
      
      const aproveitamentoPct = barra.tamanho_total > 0 ? (pecasUteisLength / barra.tamanho_total) * 100 : 0;

      // Definir cores da tag de eficiência
      let efficiencyClass = 'success';
      if (aproveitamentoPct < 75) efficiencyClass = 'danger';
      else if (aproveitamentoPct < 90) efficiencyClass = 'warning';

      // Gerar a estrutura visual segmentada do tubo
      // Nós multiplicamos a largura dos segmentos proporcionalmente ao comprimento da barra original (porcentagem)
      let segmentosHtml = '';
      items.forEach(p => {
        const peca = pecas.find(r => r.codigo === p.peca);
        if (!peca) return;

        const segmentWidth = (peca.tamanho / barra.tamanho_total) * 100;
        
        // Renderizar um segmento para cada corte individual desta ordem
        for (let i = 0; i < p.quantidade; i++) {
          segmentosHtml += `
            <div class="bar-segment" style="width: ${segmentWidth}%" title="OP: ${p.codigo}\nPeça: ${peca.codigo}\nTamanho: ${peca.tamanho}mm">
              ${peca.codigo}
            </div>
          `;
        }
      });

      // Se restar espaço livre, preencher com o segmento de sobra (sobra plan é calculada)
      const sobraWidth = (sobraCalculada / barra.tamanho_total) * 100;
      if (sobraWidth > 0.5) {
        segmentosHtml += `
          <div class="bar-waste-segment" style="width: ${sobraWidth}%" title="Espaço de Desperdício / Sobra">
            Sobra: ${sobraCalculada.toFixed(0)}mm
          </div>
        `;
      }

      // Renderizar o card da barra
      html += `
        <div class="bar-plan-card animate-fade-in">
          <div class="bar-plan-header">
            <span class="bar-title">Barra ${barra.codigo} (${barra.modelo_material})</span>
            <div style="display: flex; gap: 0.8rem; align-items: center;">
              <span class="bar-metrics">Cortes: ${totalCortesQty} | Sobra: ${sobraCalculada.toFixed(0)}mm</span>
              <span class="bar-efficiency ${efficiencyClass}">${aproveitamentoPct.toFixed(1)}% Útil</span>
            </div>
          </div>

          <!-- O Tubo Físico Visual -->
          <div class="physical-bar">
            ${segmentosHtml}
          </div>

          <!-- Lista de Ordens associadas a esta barra com checkbox de fabricação -->
          <div class="bar-cuts-list">
            ${items.map(p => {
              const peca = pecas.find(r => r.codigo === p.peca);
              const tamanho = peca ? peca.tamanho : 0;
              const isFabricado = p.status === 'Fabricado';
              
              return `
                <div class="cut-item-row">
                  <div class="cut-item-left">
                    <label class="checkbox-container">
                      <input type="checkbox" ${isFabricado ? 'checked' : ''} onchange="App.handleToggleFabricado('${p.codigo}', this.checked)">
                      <span class="checkmark"></span>
                    </label>
                    <span class="cut-item-code ${isFabricado ? 'highlight-strike' : ''}">${p.codigo}</span>
                    <span class="cut-item-desc">${p.quantidade}x ${p.peca} (${tamanho}mm)</span>
                  </div>
                  <span class="cut-item-status-tag ${p.status.toLowerCase()}">${p.status}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // AÇÃO DE MARCAR COMO FABRICADO (CHECKBOX)
  handleToggleFabricado(codigoProducao, isChecked) {
    try {
      window.Db.toggleFabricado(codigoProducao, isChecked);
      this.renderAll();
    } catch (err) {
      alert(`Erro ao atualizar status: ${err.message}`);
      this.renderAll(); // Re-renderizar para resetar o checkbox na UI se der erro
    }
  }
};

// Carregar App ao iniciar a página
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    App.init();
  });
} else {
  App.init();
}

// Exportar globalmente
window.App = App;
