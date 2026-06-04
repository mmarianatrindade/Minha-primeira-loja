(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const STORAGE_KEY = 'iara_cadastro_draft_v1';

  function onlyDigits(value) {
    return (value || '').replace(/\D/g, '');
  }

  function sanitizeText(value) {
    return (value || '').toString().replace(/\s+/g, ' ').trim();
  }

  function setStatus(message, tone) {
    const status = $('#cadastroStatus');
    if (!status) return;

    status.textContent = message || '';
    status.classList.toggle('text-success', tone === 'success');
    status.classList.toggle('text-warning', tone === 'warning');
    status.classList.toggle('text-danger', tone === 'danger');
  }

  function setDraftStatus(message) {
    const status = $('#draftCadastroStatus');
    if (!status) return;

    status.textContent = message || '';
    window.clearTimeout(setDraftStatus._timer);
    if (message) {
      setDraftStatus._timer = window.setTimeout(() => {
        status.textContent = '';
      }, 1400);
    }
  }

  function formatCep(value) {
    const digits = onlyDigits(value).slice(0, 8);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }

  function formatPhone(value) {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function updateProgress(form) {
    const fields = $$('input[required], select[required], textarea[required]', form);
    const filled = fields.filter((field) => {
      if (field.type === 'checkbox') return field.checked;
      return sanitizeText(field.value).length > 0;
    }).length;
    const percent = fields.length ? Math.round((filled / fields.length) * 100) : 0;

    const bar = $('#cadastroProgressBar');
    const label = $('#cadastroProgressLabel');
    const progress = bar?.closest('.progress');

    if (bar) bar.style.width = `${percent}%`;
    if (label) label.textContent = `${percent}%`;
    if (progress) progress.setAttribute('aria-valuenow', String(percent));
  }

  function validatePasswords() {
    const password = $('#senha');
    const confirm = $('#confirmarSenha');
    const hint = $('#passwordHint');
    if (!password || !confirm) return;

    const strongEnough = /[A-Za-z]/.test(password.value) && /\d/.test(password.value) && password.value.length >= 6;
    if (hint) {
      hint.textContent = strongEnough
        ? 'Senha com boa combina\u00e7\u00e3o para este cadastro.'
        : 'Use letras e n\u00fameros para uma senha mais forte.';
      hint.classList.toggle('text-success', strongEnough);
    }

    if (confirm.value && password.value !== confirm.value) {
      confirm.setCustomValidity('As senhas precisam ser iguais.');
      return;
    }

    confirm.setCustomValidity('');
  }

  function fillAddress(data) {
    if (!data) return;

    if ($('#cep')) $('#cep').value = formatCep(data.cep || $('#cep').value);
    if ($('#endereco')) $('#endereco').value = data.logradouro || $('#endereco').value;
    if ($('#bairro')) $('#bairro').value = data.bairro || $('#bairro').value;
    if ($('#cidade')) $('#cidade').value = data.localidade || $('#cidade').value;
    if ($('#estado')) $('#estado').value = (data.uf || $('#estado').value || '').toUpperCase();

    const cep = $('#cep');
    if (cep) cep.setCustomValidity('');
    const feedback = $('#cepFeedback');
    if (feedback) feedback.textContent = '';
  }

  async function fetchViaCep(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('N\u00e3o foi poss\u00edvel consultar o endere\u00e7o agora.');
    }
    return response.json();
  }

  async function lookupCep(form) {
    const cepInput = $('#cep');
    const feedback = $('#cepFeedback');
    const cep = onlyDigits(cepInput?.value);

    if (!cepInput || cep.length !== 8) {
      if (cepInput) cepInput.setCustomValidity('CEP inv\u00e1lido.');
      if (feedback) feedback.textContent = 'Digite um CEP com 8 n\u00fameros.';
      updateProgress(form);
      return;
    }

    setStatus('Consultando CEP...', 'warning');

    try {
      const data = await fetchViaCep(`https://viacep.com.br/ws/${cep}/json/`);
      if (data.erro) {
        cepInput.setCustomValidity('CEP n\u00e3o encontrado.');
        if (feedback) feedback.textContent = 'CEP n\u00e3o encontrado.';
        setStatus('CEP n\u00e3o encontrado. Confira os n\u00fameros ou busque pelo endere\u00e7o.', 'danger');
        updateProgress(form);
        return;
      }

      fillAddress(data);
      setStatus('Endere\u00e7o preenchido pelo CEP.', 'success');
      saveDraft(form);
      updateProgress(form);
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  }

  async function lookupAddress(form) {
    const uf = sanitizeText($('#estado')?.value).toUpperCase();
    const cidade = sanitizeText($('#cidade')?.value);
    const endereco = sanitizeText($('#endereco')?.value);

    if (uf.length !== 2 || cidade.length < 3 || endereco.length < 3) {
      setStatus('Preencha UF, cidade e pelo menos 3 letras do endere\u00e7o para buscar o CEP.', 'warning');
      return;
    }

    setStatus('Buscando CEP pelo endere\u00e7o...', 'warning');

    try {
      const data = await fetchViaCep(`https://viacep.com.br/ws/${encodeURIComponent(uf)}/${encodeURIComponent(cidade)}/${encodeURIComponent(endereco)}/json/`);

      if (!Array.isArray(data) || data.length === 0) {
        setStatus('Nenhum CEP encontrado para esse endere\u00e7o.', 'danger');
        return;
      }

      fillAddress(data[0]);
      setStatus(data.length === 1 ? 'CEP encontrado pelo endere\u00e7o.' : `${data.length} CEPs encontrados. Usando o primeiro resultado.`, 'success');
      saveDraft(form);
      updateProgress(form);
    } catch (error) {
      setStatus(error.message, 'danger');
    }
  }

  function getDraftPayload(form) {
    void form;
    return {
      nome: $('#nome')?.value || '',
      email: $('#email')?.value || '',
      telefone: $('#telefone')?.value || '',
      plataforma: $('#plataforma')?.value || '',
      cep: $('#cep')?.value || '',
      estado: $('#estado')?.value || '',
      cidade: $('#cidade')?.value || '',
      bairro: $('#bairro')?.value || '',
      endereco: $('#endereco')?.value || '',
      numero: $('#numero')?.value || '',
      complemento: $('#complemento')?.value || '',
      newsletter: Boolean($('#newsletter')?.checked),
      termos: Boolean($('#termos')?.checked)
    };
  }

  function saveDraft(form) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getDraftPayload(form)));
    setDraftStatus('Rascunho salvo.');
  }

  function loadDraft(form) {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
      const draft = JSON.parse(raw);
      Object.entries(draft).forEach(([key, value]) => {
        const field = $(`#${key}`);
        if (!field) return;

        if (field.type === 'checkbox') {
          field.checked = Boolean(value);
          return;
        }

        field.value = value || '';
      });

      setDraftStatus('Rascunho restaurado.');
      updateProgress(form);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  function clearDraft(form) {
    localStorage.removeItem(STORAGE_KEY);
    form.reset();
    form.classList.remove('was-validated');
    setStatus('', '');
    setDraftStatus('Formul\u00e1rio limpo.');
    validatePasswords();
    updateProgress(form);
  }

  function setLoading(isLoading) {
    const button = $('#btnCadastro');
    if (!button) return;

    const spinner = $('.spinner-border', button);
    const label = $('.btn-label', button);
    button.disabled = isLoading;
    if (spinner) spinner.classList.toggle('d-none', !isLoading);
    if (label) label.textContent = isLoading ? 'Validando...' : 'Criar conta';
  }

  function showSuccess(form) {
    const nome = sanitizeText($('#nome')?.value).split(' ')[0] || 'jogador(a)';
    const enderecoResumo = [
      sanitizeText($('#endereco')?.value),
      sanitizeText($('#numero')?.value),
      sanitizeText($('#bairro')?.value),
      sanitizeText($('#cidade')?.value),
      sanitizeText($('#estado')?.value)
    ].filter(Boolean).join(', ');

    const toastName = $('#toastCadastroNome');
    if (toastName) toastName.textContent = nome;

    if ($('#cadastroResumoEmail')) $('#cadastroResumoEmail').textContent = sanitizeText($('#email')?.value) || '-';
    if ($('#cadastroResumoEndereco')) $('#cadastroResumoEndereco').textContent = enderecoResumo || '-';
    if ($('#cadastroResumoPlataforma')) $('#cadastroResumoPlataforma').textContent = sanitizeText($('#plataforma')?.value) || '-';

    const toastEl = $('#toastCadastro');
    if (toastEl && window.bootstrap?.Toast) {
      window.bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 4000 }).show();
    }

    const modalEl = $('#modalCadastro');
    if (modalEl && window.bootstrap?.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }

    form.classList.add('was-validated');
    localStorage.removeItem(STORAGE_KEY);
  }

  function init() {
    const form = $('#cadastroForm');
    if (!form) return;

    loadDraft(form);
    updateProgress(form);

    $('#cep')?.addEventListener('input', (event) => {
      event.target.value = formatCep(event.target.value);
      const digits = onlyDigits(event.target.value);
      if (digits.length === 8) lookupCep(form);
      updateProgress(form);
      saveDraft(form);
    });

    $('#telefone')?.addEventListener('input', (event) => {
      event.target.value = formatPhone(event.target.value);
      updateProgress(form);
      saveDraft(form);
    });

    $('#estado')?.addEventListener('input', (event) => {
      event.target.value = event.target.value.toUpperCase().slice(0, 2);
    });

    ['#nome', '#email', '#plataforma', '#senha', '#confirmarSenha', '#estado', '#cidade', '#bairro', '#endereco', '#numero', '#complemento', '#newsletter', '#termos'].forEach((selector) => {
      const field = $(selector);
      if (!field) return;

      field.addEventListener('input', () => {
        validatePasswords();
        updateProgress(form);
        if (selector !== '#senha' && selector !== '#confirmarSenha') saveDraft(form);
      });

      field.addEventListener('change', () => {
        validatePasswords();
        updateProgress(form);
        if (selector !== '#senha' && selector !== '#confirmarSenha') saveDraft(form);
      });
    });

    $('#btnBuscarCep')?.addEventListener('click', () => lookupCep(form));
    $('#btnBuscarEndereco')?.addEventListener('click', () => lookupAddress(form));
    $('#btnLimparCadastro')?.addEventListener('click', () => clearDraft(form));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      event.stopPropagation();
      validatePasswords();

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        updateProgress(form);
        setStatus('Revise os campos obrigat\u00f3rios antes de continuar.', 'warning');
        return;
      }

      setLoading(true);
      window.setTimeout(() => {
        setLoading(false);
        setStatus('Cadastro validado com sucesso.', 'success');
        showSuccess(form);
      }, 550);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
