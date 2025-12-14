/*
  IARA GAMES — Suporte (Atividade 01: Interação)
  Interações implementadas:
  1) Validação Bootstrap + regras extras (nome/mensagem/pedido/plataforma)
  2) Campos condicionais por categoria (Compra -> Pedido | Técnico -> Plataforma)
  3) Contador de caracteres + progresso do formulário
  4) Autosave de rascunho (localStorage) + botão Limpar
  5) Simulação de envio com spinner + Toast + Modal de resumo (Bootstrap)
  6) FAQ com busca em tempo real
*/

(function () {
  'use strict';

  /** Utilities */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const STORAGE_KEY = 'iara_support_draft_v1';

  function sanitizeText(value) {
    return (value ?? '').toString().replace(/\s+/g, ' ').trim();
  }

  function generateProtocol() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `IG-${yyyy}${mm}${dd}-${rand}`;
  }

  function setLoading(btn, isLoading) {
    const spinner = $('span.spinner-border', btn);
    const label = $('span.btn-label', btn);
    btn.disabled = isLoading;
    if (spinner) spinner.classList.toggle('d-none', !isLoading);
    if (label) label.textContent = isLoading ? 'Enviando…' : 'Enviar';
  }

  function updateSLAText(form) {
    const slaText = $('#slaText');
    const prioridade = ($$('input[name="prioridade"]', form).find(r => r.checked)?.value) || 'normal';
    slaText.textContent = prioridade === 'alta'
      ? 'Resposta estimada: até 4h úteis.'
      : 'Resposta estimada: até 24h úteis.';
  }

  function getVisibleRequiredFields(form) {
    // Campos required que não estão escondidos em wrappers com d-none
    const required = $$('input[required], select[required], textarea[required]', form);
    return required.filter(el => {
      const wrap = el.closest('#pedidoWrap, #plataformaWrap');
      if (wrap && wrap.classList.contains('d-none')) return false;
      return true;
    });
  }

  function updateProgress(form) {
    const fields = getVisibleRequiredFields(form);
    const filled = fields.filter(el => sanitizeText(el.value).length > 0).length;
    const pct = fields.length === 0 ? 0 : Math.round((filled / fields.length) * 100);

    const progressBar = $('#progressBar');
    const progressLabel = $('#progressLabel');
    const progress = progressBar?.closest('.progress');

    if (progressBar) progressBar.style.width = `${pct}%`;
    if (progressLabel) progressLabel.textContent = `${pct}%`;
    if (progress) progress.setAttribute('aria-valuenow', String(pct));
  }

  function updateMessageCounter() {
    const textarea = $('#mensagem');
    const count = $('#msgCount');
    if (!textarea || !count) return;

    const len = textarea.value.length;
    count.textContent = String(len);
  }

  function setCategoryUI(form, category) {
    const pedidoWrap = $('#pedidoWrap');
    const pedido = $('#pedido');
    const plataformaWrap = $('#plataformaWrap');
    const plataforma = $('#plataforma');

    // Reset regras
    if (pedido) {
      pedido.required = false;
      pedido.setCustomValidity('');
    }
    if (plataforma) {
      plataforma.required = false;
      plataforma.setCustomValidity('');
    }

    // Toggle visibilidade
    if (pedidoWrap) pedidoWrap.classList.toggle('d-none', category !== 'compra');
    if (plataformaWrap) plataformaWrap.classList.toggle('d-none', category !== 'tecnico');

    // Regras por categoria
    if (category === 'compra' && pedido) {
      pedido.required = true;
    }
    if (category === 'tecnico' && plataforma) {
      plataforma.required = true;
    }

    // Sugestões de assunto (datalist)
    const datalist = $('#assuntosSugestao');
    if (datalist) {
      const suggestions = {
        compra: ['Cobrança duplicada', 'Pagamento não confirmado', 'Erro no checkout', 'Reembolso'],
        tecnico: ['Jogo travando', 'Erro ao iniciar', 'Problema de performance', 'Bug visual'],
        conta: ['Não consigo entrar', 'Esqueci a senha', 'E-mail não chega', 'Conta bloqueada'],
        sugestao: ['Sugestão de jogo', 'Melhoria no site', 'Novo recurso', 'Feedback geral']
      };
      datalist.innerHTML = '';
      (suggestions[category] || ['Dúvida geral', 'Ajuda com o site']).forEach(text => {
        const opt = document.createElement('option');
        opt.value = text;
        datalist.appendChild(opt);
      });
    }

    updateProgress(form);
  }

  function validateExtraRules(form) {
    const nome = $('#nome');
    const mensagem = $('#mensagem');
    const pedido = $('#pedido');
    const plataforma = $('#plataforma');

    if (nome) {
      const v = sanitizeText(nome.value);
      // Regra simples: mínimo 2 caracteres
      nome.setCustomValidity(v.length >= 2 ? '' : 'Nome muito curto');
    }

    if (mensagem) {
      const v = sanitizeText(mensagem.value);
      // Regra simples: mínimo 10 caracteres
      mensagem.setCustomValidity(v.length >= 10 ? '' : 'Mensagem muito curta');
    }

    // Condicionais
    const categoria = $('#categoria')?.value;
    if (categoria === 'compra' && pedido) {
      const v = sanitizeText(pedido.value);
      pedido.setCustomValidity(v.length >= 5 ? '' : 'Pedido inválido');
    }

    if (categoria === 'tecnico' && plataforma) {
      plataforma.setCustomValidity(plataforma.value ? '' : 'Selecione a plataforma');
    }

    // Não retornar nada; apenas seta validações.
    void form;
  }

  function saveDraft(form) {
    const payload = {
      nome: $('#nome')?.value || '',
      email: $('#email')?.value || '',
      categoria: $('#categoria')?.value || '',
      prioridade: ($$('input[name="prioridade"]', form).find(r => r.checked)?.value) || 'normal',
      pedido: $('#pedido')?.value || '',
      plataforma: $('#plataforma')?.value || '',
      assunto: $('#assunto')?.value || '',
      mensagem: $('#mensagem')?.value || ''
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    const status = $('#draftStatus');
    if (status) status.textContent = 'Rascunho salvo.';

    // apaga o texto depois de um tempo
    window.clearTimeout(saveDraft._t);
    saveDraft._t = window.setTimeout(() => {
      if (status) status.textContent = '';
    }, 1200);
  }

  function loadDraft(form) {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
      const payload = JSON.parse(raw);
      if ($('#nome')) $('#nome').value = payload.nome || '';
      if ($('#email')) $('#email').value = payload.email || '';
      if ($('#categoria')) $('#categoria').value = payload.categoria || '';

      // prior
      const radios = $$('input[name="prioridade"]', form);
      radios.forEach(r => r.checked = (r.value === (payload.prioridade || 'normal')));

      if ($('#pedido')) $('#pedido').value = payload.pedido || '';
      if ($('#plataforma')) $('#plataforma').value = payload.plataforma || '';
      if ($('#assunto')) $('#assunto').value = payload.assunto || '';
      if ($('#mensagem')) $('#mensagem').value = payload.mensagem || '';

      // Ajusta UI conforme categoria
      setCategoryUI(form, payload.categoria || '');
      updateSLAText(form);
      updateMessageCounter();
      updateProgress(form);

      const status = $('#draftStatus');
      if (status) status.textContent = 'Rascunho restaurado.';
      window.setTimeout(() => {
        if (status) status.textContent = '';
      }, 1600);
    } catch {
      // Se der erro, limpa para não quebrar a página
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  function clearDraft(form) {
    localStorage.removeItem(STORAGE_KEY);
    form.reset();
    form.classList.remove('was-validated');

    // volta ao estado default
    setCategoryUI(form, '');
    updateSLAText(form);
    updateMessageCounter();
    updateProgress(form);

    const status = $('#draftStatus');
    if (status) status.textContent = 'Formulário limpo.';
    window.setTimeout(() => {
      if (status) status.textContent = '';
    }, 1200);
  }

  function initFAQSearch() {
    const input = $('#faqSearch');
    const items = $$('.faq-item');
    const empty = $('#faqEmpty');
    if (!input || items.length === 0) return;

    const normalize = (s) => sanitizeText(s).toLowerCase();

    input.addEventListener('input', () => {
      const q = normalize(input.value);
      let visibleCount = 0;

      items.forEach(item => {
        const text = normalize(item.textContent);
        const show = q === '' || text.includes(q);
        item.classList.toggle('d-none', !show);
        if (show) visibleCount++;
      });

      if (empty) empty.classList.toggle('d-none', visibleCount !== 0);
    });
  }

  function showSuccessUI(protocol, form) {
    // Toast
    const protoToast = $('#protocoloToast');
    if (protoToast) protoToast.textContent = protocol;
    const toastEl = $('#toastSucesso');
    if (toastEl && window.bootstrap?.Toast) {
      window.bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 4500 }).show();
    }

    // Modal resumo
    const protoModal = $('#protocoloModal');
    if (protoModal) protoModal.textContent = protocol;

    const categoriaMap = {
      compra: 'Compra / Pagamento',
      tecnico: 'Problema técnico',
      conta: 'Conta / Login',
      sugestao: 'Sugestão'
    };

    const categoria = $('#categoria')?.value || '';
    const prioridade = ($$('input[name="prioridade"]', form).find(r => r.checked)?.value) || 'normal';

    const resCategoria = $('#resCategoria');
    const resPrioridade = $('#resPrioridade');
    const resAssunto = $('#resAssunto');
    const resEmail = $('#resEmail');

    if (resCategoria) resCategoria.textContent = categoriaMap[categoria] || '—';
    if (resPrioridade) resPrioridade.textContent = prioridade === 'alta' ? 'Alta' : 'Normal';
    if (resAssunto) resAssunto.textContent = sanitizeText($('#assunto')?.value) || '—';
    if (resEmail) resEmail.textContent = sanitizeText($('#email')?.value) || '—';

    const modalEl = $('#modalResumo');
    if (modalEl && window.bootstrap?.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  }

  function init() {
    const form = $('#supportForm');
    if (!form) return;

    // Restaura draft se existir
    loadDraft(form);

    // Contador inicial
    updateMessageCounter();
    updateProgress(form);
    updateSLAText(form);

    // Eventos de UI
    const categoria = $('#categoria');
    categoria?.addEventListener('change', () => {
      setCategoryUI(form, categoria.value);
      validateExtraRules(form);
      saveDraft(form);
    });

    $$('input[name="prioridade"]', form).forEach(r => {
      r.addEventListener('change', () => {
        updateSLAText(form);
        saveDraft(form);
      });
    });

    // Autosave + validação em tempo real
    const track = ['#nome', '#email', '#pedido', '#plataforma', '#assunto', '#mensagem'];
    track.forEach(sel => {
      const el = $(sel);
      if (!el) return;
      el.addEventListener('input', () => {
        if (sel === '#mensagem') updateMessageCounter();
        validateExtraRules(form);
        updateProgress(form);
        saveDraft(form);
      });
      el.addEventListener('blur', () => {
        validateExtraRules(form);
        // mantém a experiência do Bootstrap com feedback após interação
        if (form.classList.contains('was-validated')) {
          el.classList.toggle('is-invalid', !el.checkValidity());
          el.classList.toggle('is-valid', el.checkValidity());
        }
      });
    });

    // Botão limpar
    $('#btnLimpar')?.addEventListener('click', () => clearDraft(form));

    // Busca do FAQ
    initFAQSearch();

    // Submit: valida, simula envio e mostra feedback
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      event.stopPropagation();

      validateExtraRules(form);

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        updateProgress(form);
        return;
      }

      const btnEnviar = $('#btnEnviar');
      if (btnEnviar) setLoading(btnEnviar, true);

      // Simula envio (sem backend)
      window.setTimeout(() => {
        const protocol = generateProtocol();

        if (btnEnviar) setLoading(btnEnviar, false);
        form.classList.add('was-validated');

        // Mostra UI de sucesso
        showSuccessUI(protocol, form);

        // Limpa draft (mas mantém o formulário preenchido para o aluno poder tirar print)
        localStorage.removeItem(STORAGE_KEY);

      }, 700);
    }, false);

    // Estado inicial da categoria
    setCategoryUI(form, $('#categoria')?.value || '');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
