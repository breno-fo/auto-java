/* =========================================================
   Horizonte Veículos - Cliente API REST (Java 21 / PHP 8)
   Compartilhado entre Vitrine Simples, Login, Gerente e Vendedor
   ========================================================= */

(function () {
  const cfg = window.HORIZON_CONFIG || {
    backendTag: 'java',
    backendLabel: 'Backend em Java',
    apiUrl: 'http://localhost:8085',
  };

  const STORAGE_SESSAO_KEY = 'horizon_simples_sessao_' + cfg.backendTag;
  const STORAGE_API_KEY = 'horizon_simples_api_' + cfg.backendTag;

  function obterApiBase() {
    const params = new URLSearchParams(window.location.search);
    const paramApi = params.get('api');
    if (paramApi) {
      const limpa = paramApi.trim().replace(/\/$/, '');
      if (limpa === 'reset') {
        sessionStorage.removeItem(STORAGE_API_KEY);
      } else {
        sessionStorage.setItem(STORAGE_API_KEY, limpa);
        return limpa;
      }
    }
    const salva = sessionStorage.getItem(STORAGE_API_KEY);
    return (salva || cfg.apiUrl || 'http://localhost:8085').replace(/\/$/, '');
  }

  const API_BASE = obterApiBase();

  const FALLBACK_VITRINE = [
    {
      id: 1,
      marca: 'Volkswagen',
      modelo: 'Volkswagen Polo',
      categoria: 'carro',
      condicao: 'seminovo',
      ano: 2023,
      potencia: '116 cv (170 TSI)',
      km: 24500,
      valor: 84900,
      status: 'disponivel',
    },
    {
      id: 2,
      marca: 'Toyota',
      modelo: 'Toyota Corolla XEi',
      categoria: 'carro',
      condicao: 'novo',
      ano: 2025,
      potencia: '175 cv (2.0 Dynamic)',
      km: 0,
      valor: 158900,
      status: 'disponivel',
    },
    {
      id: 3,
      marca: 'Hyundai',
      modelo: 'Hyundai Creta Platinum',
      categoria: 'carro',
      condicao: 'seminovo',
      ano: 2023,
      potencia: '120 cv (1.0 TGDI)',
      km: 18900,
      valor: 112900,
      status: 'disponivel',
    },
  ];

  // Estado carregado da API
  let estadoVeiculos = [];
  let estadoClientes = [];
  let estadoAtendimentos = [];
  let estadoFuncionarios = [];

  function obterSessao() {
    try {
      const raw = sessionStorage.getItem(STORAGE_SESSAO_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function salvarSessao(sessao) {
    sessionStorage.setItem(STORAGE_SESSAO_KEY, JSON.stringify(sessao));
  }

  function limparSessao() {
    sessionStorage.removeItem(STORAGE_SESSAO_KEY);
  }

  async function apiFetch(endpoint, options = {}) {
    const sessao = obterSessao();
    const headers = Object.assign(
      { 'Content-Type': 'application/json' },
      options.headers || {}
    );
    if (sessao && sessao.token) {
      headers.Authorization = 'Bearer ' + sessao.token;
    }

    const res = await fetch(API_BASE + endpoint, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (res.status === 401 && endpoint !== '/api/auth/login') {
      limparSessao();
      window.location.href = 'login.html';
      throw new Error('Sessão expirada.');
    }

    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await res.json() : null;

    if (!res.ok) {
      throw new Error((data && (data.erro || data.message)) || 'Erro HTTP ' + res.status);
    }
    return data;
  }

  function aplicarRotuloBackend() {
    document.querySelectorAll('[data-backend-label]').forEach(function (el) {
      el.textContent = '(' + cfg.backendLabel + ')';
    });
    document.querySelectorAll('[data-backend-api]').forEach(function (el) {
      el.textContent = cfg.backendLabel + ' · ' + API_BASE;
    });
  }

  function formatMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 2,
    });
  }

  function formatKm(km) {
    const num = Number(km || 0);
    return num === 0 ? '0 km' : num.toLocaleString('pt-BR') + ' km';
  }

  function parseNumeroInput(texto) {
    if (typeof texto === 'number') return texto;
    const raw = String(texto || '').trim();
    if (!raw) return 0;
    const limpo = raw.replace(/[^\d.,-]/g, '');
    if (limpo.includes(',') && limpo.includes('.')) {
      return Number(limpo.replace(/\./g, '').replace(',', '.')) || 0;
    }
    if (limpo.includes(',')) {
      return Number(limpo.replace(',', '.')) || 0;
    }
    // Se tiver ponto como separador de milhar (ex.: 24.500 ou 132.900)
    if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
      return Number(limpo.replace(/\./g, '')) || 0;
    }
    return Number(limpo) || 0;
  }

  function escaparHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function imagemVeiculo(v) {
    const modelo = String(v.modelo || '').toLowerCase();
    const cat = String(v.categoria || 'carro').toLowerCase();
    if (modelo.includes('polo') || modelo.includes('gol')) return 'img/polo.png';
    if (modelo.includes('corolla') || modelo.includes('civic')) return 'img/corolla.png';
    if (modelo.includes('creta') || modelo.includes('hb20') || modelo.includes('onix')) return 'img/creta.png';
    if (cat === 'moto') return 'img/cat-moto.jpg';
    if (cat === 'utilitario') return 'img/cat-utilitario.jpg';
    return 'img/hero-suv.png';
  }

  function mostrarFeedback(mensagem, tipo) {
    const el = document.getElementById('feedbackBanner');
    if (!el) return;
    el.className = 'feedback-banner ' + (tipo === 'err' ? 'err' : 'ok');
    el.textContent = mensagem;
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.className = 'feedback-banner';
      el.textContent = '';
    }, 5000);
  }

  function atualizarStatusApi(online) {
    const badge = document.getElementById('apiStatusPill');
    if (!badge) return;
    if (online) {
      badge.className = 'api-status-pill';
      badge.textContent = cfg.backendLabel + ' · Conectado ao MySQL';
    } else {
      badge.className = 'api-status-pill offline';
      badge.textContent = cfg.backendLabel + ' · API offline (' + API_BASE + ')';
    }
  }

  // ---------- 1. LANDING PAGE PÚBLICA (index.html) ----------
  let filtroCatVitrine = 'todos';

  window.iniciarVitrine = async function () {
    aplicarRotuloBackend();
    const buscaEl = document.getElementById('buscaVitrine');
    if (buscaEl) {
      buscaEl.addEventListener('input', renderizarVitrine);
    }

    try {
      const lista = await apiFetch('/api/public/veiculos');
      estadoVeiculos = Array.isArray(lista) ? lista : [];
      atualizarStatusVitrine(true);
    } catch {
      estadoVeiculos = FALLBACK_VITRINE;
      atualizarStatusVitrine(false);
    }
    renderizarVitrine();
  };

  function atualizarStatusVitrine(online) {
    const pill = document.getElementById('livePill');
    if (!pill) return;
    if (online) {
      pill.className = 'live-pill';
      pill.textContent = 'Ao vivo · ' + cfg.backendLabel;
    } else {
      pill.className = 'live-pill offline';
      pill.textContent = 'Demonstração (API ' + API_BASE + ' offline)';
    }
  }

  window.filtrarVitrine = function (categoria, btn) {
    filtroCatVitrine = categoria;
    document.querySelectorAll('.filter-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    if (btn) btn.classList.add('active');
    renderizarVitrine();
  };

  function renderizarVitrine() {
    const grid = document.getElementById('vitrineGrid');
    const countEl = document.getElementById('countPill');
    if (!grid) return;

    const termo = (document.getElementById('buscaVitrine')?.value || '').trim().toLowerCase();
    const filtrados = estadoVeiculos.filter(function (v) {
      const cat = String(v.categoria || 'carro').toLowerCase();
      if (filtroCatVitrine !== 'todos' && cat !== filtroCatVitrine) return false;
      if (termo) {
        const txt = (
          (v.marca || '') + ' ' + (v.modelo || '') + ' ' + (v.ano || '') + ' ' + (v.potencia || '')
        ).toLowerCase();
        if (!txt.includes(termo)) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = filtrados.length + (filtrados.length === 1 ? ' veículo' : ' veículos');
    }

    if (!filtrados.length) {
      grid.innerHTML = '<p style="color:#64748b;grid-column:1/-1">Nenhum veículo encontrado para este filtro.</p>';
      return;
    }

    grid.innerHTML = filtrados
      .map(function (v) {
        const catRotulo =
          v.categoria === 'moto' ? 'MOTO' : v.categoria === 'utilitario' ? 'UTILITÁRIO' : 'CARRO';
        const condRotulo = v.condicao === 'novo' ? '0 km' : 'Seminovo';
        return `
          <article class="car-card">
            <img src="${imagemVeiculo(v)}" alt="${escaparHtml(v.modelo)}" />
            <div class="car-body">
              <div class="car-cat">${catRotulo} · ${condRotulo}</div>
              <h3>${escaparHtml(v.modelo)}</h3>
              <p class="car-sub">${escaparHtml(v.marca || 'Horizonte')} · ${escaparHtml(v.potencia || 'Consulte')}</p>
              <div class="car-specs">
                <div><span>Ano</span><strong>${escaparHtml(v.ano)}</strong></div>
                <div><span>KM</span><strong>${formatKm(v.km)}</strong></div>
                <div><span>Status</span><strong>Disponível</strong></div>
              </div>
              <div class="car-price">${formatMoeda(v.valor)}</div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // ---------- 2. LOGIN (login.html) ----------
  window.iniciarLogin = function () {
    aplicarRotuloBackend();
    const sessao = obterSessao();
    if (sessao && sessao.usuario) {
      window.location.href = sessao.usuario.funcao === 'gerente' ? 'gerente.html' : 'vendedor.html';
      return;
    }

    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', async function (evento) {
      evento.preventDefault();
      const usuario = document.getElementById('usuario').value.trim();
      const senha = document.getElementById('senha').value.trim();
      const erro = document.getElementById('erroLogin');
      erro.style.display = 'none';

      try {
        const res = await apiFetch('/api/auth/login', {
          method: 'POST',
          body: { usuario: usuario, senha: senha },
        });
        salvarSessao(res);
        window.location.href = res.usuario.funcao === 'gerente' ? 'gerente.html' : 'vendedor.html';
      } catch (e) {
        erro.style.display = 'block';
        erro.textContent = e.message || 'Falha ao conectar em ' + API_BASE;
      }
    });
  };

  window.preencherDemo = function (perfil) {
    document.getElementById('usuario').value = perfil;
    document.getElementById('senha').value = '1234';
  };

  window.sairSistema = function () {
    limparSessao();
    window.location.href = 'login.html';
  };

  // ---------- 3. PAINÉIS INTERNOS (gerente.html / vendedor.html) ----------
  window.iniciarPainelGerente = async function () {
    aplicarRotuloBackend();
    const sessao = obterSessao();
    if (!sessao || !sessao.token || sessao.usuario?.funcao !== 'gerente') {
      limparSessao();
      window.location.href = 'login.html';
      return;
    }

    const nomeEl = document.getElementById('usuarioLogadoNome');
    if (nomeEl) nomeEl.textContent = sessao.usuario.nome;

    iniciarFormulariosGerente();
    await carregarDadosPainel(true);
  };

  window.iniciarPainelVendedor = async function () {
    aplicarRotuloBackend();
    const sessao = obterSessao();
    if (!sessao || !sessao.token) {
      limparSessao();
      window.location.href = 'login.html';
      return;
    }

    const nomeEl = document.getElementById('usuarioLogadoNome');
    if (nomeEl) nomeEl.textContent = sessao.usuario.nome;

    iniciarFormularioClienteVendedor();
    await carregarDadosPainel(false);
  };

  async function carregarDadosPainel(modoGerente) {
    try {
      const requests = [
        apiFetch('/api/veiculos'),
        apiFetch('/api/clientes'),
        apiFetch('/api/atendimentos'),
      ];
      if (modoGerente) {
        requests.push(apiFetch('/api/funcionarios'));
      }
      const results = await Promise.all(requests);
      estadoVeiculos = results[0] || [];
      estadoClientes = results[1] || [];
      estadoAtendimentos = results[2] || [];
      if (modoGerente) {
        estadoFuncionarios = results[3] || [];
      }
      atualizarStatusApi(true);
    } catch (e) {
      atualizarStatusApi(false);
      mostrarFeedback('Erro ao carregar dados de ' + API_BASE + ': ' + e.message, 'err');
    }

    renderizarVeiculos(modoGerente);
    renderizarClientes(modoGerente);
    if (modoGerente) renderizarVendedores();
  }

  function atualizarContadores() {
    const tv = document.getElementById('totalVeiculos');
    const tc = document.getElementById('totalClientes');
    const tvend = document.getElementById('totalVendedores');
    if (tv) tv.textContent = estadoVeiculos.length;
    if (tc) tc.textContent = estadoClientes.length;
    if (tvend) {
      tvend.textContent = estadoFuncionarios.filter(function (f) {
        return f.is_actived === 's';
      }).length;
    }
  }

  function formatarSituacao(sit) {
    if (sit === 'cliente_reserva') return '<span class="status-pill warn">Em Reserva</span>';
    if (sit === 'cliente_comprou') return '<span class="status-pill info">Comprou</span>';
    return '<span class="status-pill">Novo</span>';
  }

  function formatarStatusVeiculo(st) {
    if (st === 'reservado') return '<span class="status-pill warn">Reservado</span>';
    if (st === 'vendido') return '<span class="status-pill info">Vendido</span>';
    return '<span class="status-pill">Disponível</span>';
  }

  function renderizarVeiculos(modoGerente) {
    const tabela = document.getElementById('tabelaVeiculos');
    if (!tabela) return;
    tabela.innerHTML = '';

    estadoVeiculos.forEach(function (v) {
      const tr = document.createElement('tr');
      const acoes = modoGerente
        ? `<td class="actions-cell">
             <button class="btn btn-sm btn-edit" onclick="editarVeiculo(${v.id})">Editar</button>
             <button class="btn btn-sm btn-danger" onclick="excluirVeiculo(${v.id})">Excluir</button>
           </td>`
        : `<td class="actions-cell">
             <button class="btn btn-sm btn-outline" onclick="abrirDetalhesVeiculo(${v.id})">Ver tudo</button>
             ${
               v.status === 'disponivel'
                 ? `<button class="btn btn-sm btn-amber" onclick="abrirReservaModal(${v.id})">Reservar 48h</button>`
                 : ''
             }
           </td>`;

      tr.innerHTML = `
        <td><strong>${escaparHtml(v.modelo)}</strong><br><small style="color:#64748b">${escaparHtml(v.marca || '—')} · ${escaparHtml(v.numero_de_serie && modoGerente ? 'Chassi: ' + v.numero_de_serie : 'Pátio')}</small></td>
        <td style="text-transform:capitalize">${escaparHtml(v.categoria)} (${escaparHtml(v.condicao)})</td>
        <td>${escaparHtml(v.ano)}</td>
        <td>${escaparHtml(v.potencia || '—')} · ${formatKm(v.km)}</td>
        <td><strong>${formatMoeda(v.valor)}</strong></td>
        <td>${formatarStatusVeiculo(v.status)}</td>
        ${acoes}
      `;
      tabela.appendChild(tr);
    });

    atualizarContadores();
  }

  function renderizarClientes(modoGerente) {
    const tabela = document.getElementById('tabelaClientes');
    if (!tabela) return;
    tabela.innerHTML = '';

    estadoClientes.forEach(function (c) {
      const notas = estadoAtendimentos.filter(function (a) {
        return Number(a.cliente_id) === Number(c.id);
      });
      const ultima = notas.length ? notas[0].nota : c.descricao || 'Sem atendimentos registrados.';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${escaparHtml(c.nome)}</strong></td>
        <td>${escaparHtml(c.numero)}</td>
        <td>${escaparHtml(c.cpf || '—')}</td>
        <td>${formatarSituacao(c.situacao)}</td>
        <td>
          <div class="atendimento-preview">
            <span class="atendimento-texto">${escaparHtml(ultima)}</span>
            <button class="btn-dots" title="Ver e registrar atendimento" onclick="abrirAtendimento(${c.id})">...</button>
          </div>
        </td>
      `;
      tabela.appendChild(tr);
    });

    atualizarContadores();
  }

  function renderizarVendedores() {
    const tabela = document.getElementById('tabelaVendedores');
    if (!tabela) return;
    tabela.innerHTML = '';

    estadoFuncionarios.forEach(function (f) {
      const ativo = f.is_actived === 's';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${escaparHtml(f.nome)}</strong></td>
        <td>${escaparHtml(f.usuario)}</td>
        <td>${escaparHtml(f.email || '—')}</td>
        <td style="text-transform:capitalize">${escaparHtml(f.funcao)}</td>
        <td><span class="status-pill ${ativo ? '' : 'off'}">${ativo ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <button class="btn btn-sm ${ativo ? 'btn-danger' : 'btn-edit'}" onclick="alternarStatusFunc(${f.id})">
            ${ativo ? 'Desativar' : 'Ativar'}
          </button>
        </td>
      `;
      tabela.appendChild(tr);
    });

    atualizarContadores();
  }

  window.gerarChassiAleatorio = function () {
    const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
    let out = '9BR';
    for (let i = 0; i < 14; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    const el = document.getElementById('vChassi');
    if (el) el.value = out;
  };

  window.editarVeiculo = function (id) {
    const v = estadoVeiculos.find(function (item) {
      return Number(item.id) === Number(id);
    });
    if (!v) return;

    document.getElementById('vEditId').value = v.id;
    document.getElementById('vMarca').value = v.marca || '';
    document.getElementById('vModelo').value = v.modelo || '';
    document.getElementById('vCategoria').value = v.categoria || 'carro';
    document.getElementById('vCondicao').value = v.condicao || 'seminovo';
    document.getElementById('vAno').value = v.ano || 2024;
    document.getElementById('vChassi').value = v.numero_de_serie || '';
    document.getElementById('vChassi').readOnly = true;
    document.getElementById('vPotencia').value = v.potencia || '';
    document.getElementById('vKm').value = v.km || 0;
    document.getElementById('vValor').value = v.valor || 0;
    document.getElementById('vStatus').value = v.status || 'disponivel';

    document.getElementById('tituloFormVeiculo').textContent = 'Editar Veículo #' + v.id;
    document.getElementById('btnSalvarVeiculo').textContent = 'Salvar Alterações';
    document.getElementById('btnCancelarEdicao').style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.cancelarEdicaoVeiculo = function () {
    document.getElementById('formVeiculo').reset();
    document.getElementById('vEditId').value = '';
    document.getElementById('vChassi').readOnly = false;
    document.getElementById('tituloFormVeiculo').textContent = 'Cadastrar Novo Veículo';
    document.getElementById('btnSalvarVeiculo').textContent = '+ Adicionar Veículo';
    document.getElementById('btnCancelarEdicao').style.display = 'none';
  };

  window.excluirVeiculo = async function (id) {
    if (!window.confirm('Tem certeza? A exclusão permanente do veículo #' + id + ' é irreversível.')) {
      return;
    }
    try {
      await apiFetch('/api/veiculos/' + id, { method: 'DELETE' });
      mostrarFeedback('Veículo #' + id + ' excluído do banco MySQL (' + cfg.backendLabel + ').', 'ok');
      await carregarDadosPainel(true);
    } catch (e) {
      mostrarFeedback(e.message, 'err');
    }
  };

  window.alternarStatusFunc = async function (id) {
    try {
      await apiFetch('/api/funcionarios/' + id + '/status', { method: 'PUT' });
      mostrarFeedback('Status do funcionário atualizado.', 'ok');
      await carregarDadosPainel(true);
    } catch (e) {
      mostrarFeedback(e.message, 'err');
    }
  };

  function iniciarFormulariosGerente() {
    const formVeiculo = document.getElementById('formVeiculo');
    const formCliente = document.getElementById('formCliente');
    const formVendedor = document.getElementById('formVendedor');

    if (formVeiculo) {
      formVeiculo.addEventListener('submit', async function (e) {
        e.preventDefault();
        const editId = document.getElementById('vEditId').value;
        const chassi = document.getElementById('vChassi').value.trim().toUpperCase();

        if (!editId && chassi.length !== 17) {
          mostrarFeedback('O Chassi deve ter exatamente 17 caracteres (clique em Gerar Chassi se quiser).', 'err');
          return;
        }

        const payload = {
          marca: document.getElementById('vMarca').value.trim(),
          modelo: document.getElementById('vModelo').value.trim(),
          categoria: document.getElementById('vCategoria').value,
          condicao: document.getElementById('vCondicao').value,
          ano: Number(document.getElementById('vAno').value),
          numero_de_serie: chassi,
          potencia: document.getElementById('vPotencia').value.trim(),
          km: parseNumeroInput(document.getElementById('vKm').value),
          valor: parseNumeroInput(document.getElementById('vValor').value),
          status: document.getElementById('vStatus').value,
          is_actived: 's',
        };

        try {
          if (editId) {
            await apiFetch('/api/veiculos/' + editId, { method: 'PUT', body: payload });
            cancelarEdicaoVeiculo();
            mostrarFeedback('Veículo atualizado no MySQL via ' + cfg.backendLabel + '!', 'ok');
          } else {
            const res = await apiFetch('/api/veiculos', { method: 'POST', body: payload });
            formVeiculo.reset();
            mostrarFeedback('Veículo #' + res.id + ' inserido no MySQL via ' + cfg.backendLabel + '!', 'ok');
          }
          await carregarDadosPainel(true);
        } catch (err) {
          mostrarFeedback(err.message, 'err');
        }
      });
    }

    if (formCliente) {
      formCliente.addEventListener('submit', async function (e) {
        e.preventDefault();
        await cadastrarClienteApi(true);
      });
    }

    if (formVendedor) {
      formVendedor.addEventListener('submit', async function (e) {
        e.preventDefault();
        const payload = {
          nome: document.getElementById('fNome').value.trim(),
          usuario: document.getElementById('fUsuario').value.trim(),
          email: document.getElementById('fEmail').value.trim(),
          senha: document.getElementById('fSenha').value.trim(),
          funcao: 'vendedor',
        };
        try {
          await apiFetch('/api/funcionarios', { method: 'POST', body: payload });
          formVendedor.reset();
          mostrarFeedback('Vendedor cadastrado com senha criptografada via ' + cfg.backendLabel + '!', 'ok');
          await carregarDadosPainel(true);
        } catch (err) {
          mostrarFeedback(err.message, 'err');
        }
      });
    }
  }

  function iniciarFormularioClienteVendedor() {
    const formCliente = document.getElementById('formCliente');
    if (formCliente) {
      formCliente.addEventListener('submit', async function (e) {
        e.preventDefault();
        await cadastrarClienteApi(false);
      });
    }
  }

  async function cadastrarClienteApi(modoGerente) {
    const nota = document.getElementById('cNota')?.value.trim() || '';
    const payload = {
      nome: document.getElementById('cNome').value.trim(),
      numero: document.getElementById('cNumero').value.trim(),
      cpf: document.getElementById('cCpf').value.trim(),
      email: document.getElementById('cEmail').value.trim(),
      situacao: document.getElementById('cSituacao').value,
      descricao: nota,
      endereco: '',
    };
    try {
      const cli = await apiFetch('/api/clientes', { method: 'POST', body: payload });
      if (nota && cli && cli.id) {
        await apiFetch('/api/atendimentos', {
          method: 'POST',
          body: { cliente_id: cli.id, nota: nota },
        });
      }
      document.getElementById('formCliente').reset();
      mostrarFeedback('Cliente cadastrado no MySQL via ' + cfg.backendLabel + '!', 'ok');
      await carregarDadosPainel(modoGerente);
    } catch (err) {
      mostrarFeedback(err.message, 'err');
    }
  }

  // ---------- 4. MODAIS ----------
  window.abrirDetalhesVeiculo = function (id) {
    const v = estadoVeiculos.find(function (item) {
      return Number(item.id) === Number(id);
    });
    if (!v) return;

    // Tudo do banco, EXCETO chassi para o vendedor
    document.getElementById('modalVeiculoBody').innerHTML = `
      <div class="detail-item"><span>Marca</span><strong>${escaparHtml(v.marca || '—')}</strong></div>
      <div class="detail-item"><span>Modelo</span><strong>${escaparHtml(v.modelo)}</strong></div>
      <div class="detail-item"><span>Categoria</span><strong style="text-transform:capitalize">${escaparHtml(v.categoria)}</strong></div>
      <div class="detail-item"><span>Condição</span><strong style="text-transform:capitalize">${escaparHtml(v.condicao)}</strong></div>
      <div class="detail-item"><span>Ano</span><strong>${escaparHtml(v.ano)}</strong></div>
      <div class="detail-item"><span>Potência</span><strong>${escaparHtml(v.potencia || '—')}</strong></div>
      <div class="detail-item"><span>Quilometragem</span><strong>${formatKm(v.km)}</strong></div>
      <div class="detail-item"><span>Valor</span><strong>${formatMoeda(v.valor)}</strong></div>
      <div class="detail-item"><span>Doc. Estimada</span><strong>${formatMoeda(v.taxa_documentacao)}</strong></div>
      <div class="detail-item"><span>Status</span><strong style="text-transform:capitalize">${escaparHtml(v.status)}</strong></div>
    `;
    document.getElementById('modalVeiculo').classList.add('open');
  };

  let reservaVeiculoId = null;

  window.abrirReservaModal = function (veiculoId) {
    reservaVeiculoId = veiculoId;
    const select = document.getElementById('reservaClienteSelect');
    if (!select) return;
    if (!estadoClientes.length) {
      mostrarFeedback('Cadastre um cliente primeiro antes de reservar.', 'err');
      return;
    }
    select.innerHTML = estadoClientes
      .map(function (c) {
        return `<option value="${c.id}">${escaparHtml(c.nome)} (${escaparHtml(c.numero)})</option>`;
      })
      .join('');
    document.getElementById('modalReserva').classList.add('open');
  };

  window.confirmarReserva48h = async function () {
    const clienteId = document.getElementById('reservaClienteSelect')?.value;
    if (!reservaVeiculoId || !clienteId) return;
    try {
      await apiFetch('/api/veiculos/' + reservaVeiculoId + '/reservar', {
        method: 'POST',
        body: { cliente_id: Number(clienteId) },
      });
      fecharModal('modalReserva');
      mostrarFeedback('Reserva de 48h registrada no MySQL!', 'ok');
      await carregarDadosPainel(false);
    } catch (e) {
      mostrarFeedback(e.message, 'err');
    }
  };

  let clienteAtendimentoAtual = null;

  window.abrirAtendimento = function (clienteId) {
    const c = estadoClientes.find(function (item) {
      return Number(item.id) === Number(clienteId);
    });
    if (!c) return;
    clienteAtendimentoAtual = c.id;

    document.getElementById('modalAtendimentoTitulo').textContent = 'Atendimento — ' + c.nome;
    const corpo = document.getElementById('modalAtendimentoBody');
    const notas = estadoAtendimentos.filter(function (a) {
      return Number(a.cliente_id) === Number(c.id);
    });

    if (!notas.length) {
      corpo.innerHTML = "<p style='color:#64748b'>Nenhum atendimento registrado na linha do tempo.</p>";
    } else {
      corpo.innerHTML = notas
        .map(function (h) {
          return `
            <div class="chat-item">
              <div class="chat-meta">Funcionário #${escaparHtml(h.funcionarios_id)} · ${escaparHtml(h.dt_atend)}</div>
              <div>${escaparHtml(h.nota)}</div>
            </div>
          `;
        })
        .join('');
    }
    document.getElementById('modalAtendimento').classList.add('open');
  };

  window.salvarNovoAtendimento = async function (evento) {
    evento.preventDefault();
    const input = document.getElementById('novaNotaAtendimento');
    const nota = input ? input.value.trim() : '';
    if (!clienteAtendimentoAtual || !nota) return;

    const sessao = obterSessao();
    const modoGerente = sessao && sessao.usuario?.funcao === 'gerente';
    try {
      await apiFetch('/api/atendimentos', {
        method: 'POST',
        body: { cliente_id: clienteAtendimentoAtual, nota: nota },
      });
      input.value = '';
      await carregarDadosPainel(modoGerente);
      abrirAtendimento(clienteAtendimentoAtual);
    } catch (e) {
      mostrarFeedback(e.message, 'err');
    }
  };

  window.fecharModal = function (idModal) {
    const el = document.getElementById(idModal);
    if (el) el.classList.remove('open');
  };

  window.abrirAba = function (nomeAba, botaoClicado) {
    document.querySelectorAll('.tab-panel').forEach(function (p) {
      p.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(function (b) {
      b.classList.remove('active');
    });
    document.getElementById('aba-' + nomeAba).classList.add('active');
    botaoClicado.classList.add('active');
  };

  // ---------- 5. ASSISTENTE IA SIMPLES (POST /api/ai/chat) ----------
  window.toggleAiChat = function () {
    const box = document.getElementById('aiBox');
    if (box) box.classList.toggle('open');
  };

  window.enviarPerguntaAiSimples = async function (evento) {
    evento.preventDefault();
    const input = document.getElementById('aiInput');
    const msgs = document.getElementById('aiMessages');
    const pergunta = input ? input.value.trim() : '';
    if (!pergunta || !msgs) return;

    const divUser = document.createElement('div');
    divUser.className = 'ai-msg user';
    divUser.textContent = pergunta;
    msgs.appendChild(divUser);
    input.value = '';
    msgs.scrollTop = msgs.scrollHeight;

    const divWait = document.createElement('div');
    divWait.className = 'ai-msg bot';
    divWait.textContent = 'Consultando ' + cfg.backendLabel + '...';
    msgs.appendChild(divWait);
    msgs.scrollTop = msgs.scrollHeight;

    try {
      const res = await apiFetch('/api/ai/chat', {
        method: 'POST',
        body: { mensagem: pergunta },
      });
      divWait.textContent = res.resposta || 'Sem resposta no momento.';
      const statusAi = document.getElementById('aiOriginLabel');
      if (statusAi) {
        statusAi.textContent =
          res.origem === 'google_ai_studio'
            ? cfg.backendLabel + ' · Gemini ao vivo'
            : cfg.backendLabel + ' · Estoque em tempo real';
      }
    } catch (e) {
      divWait.textContent = 'Não foi possível consultar ' + API_BASE + ': ' + e.message;
    }
    msgs.scrollTop = msgs.scrollHeight;
  };
})();
