(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const STORAGE_KEY = 'iara_cadastro_draft_v1';
  const MAX_ADDRESS_OPTIONS = 8;
  const PASSWORD_FIELDS = ['senha', 'confirmarSenha'];

  function onlyDigits(value) {
    return (value || '').replace(/\D/g, '');
  }

  function sanitizeText(value) {
    return (value || '').toString().replace(/\s+/g, ' ').trim();
  }

  function getField(id) {
    return document.getElementById(id);
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function storageRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // O cadastro continua funcionando mesmo se o navegador bloquear storage.
    }
  }

  function getFieldFeedback(field) {
    if (!field) return null;
    if (field.id === 'cep') return $('#cepFeedback');

    const wrapper = field.closest('[class*="col-"], .form-check');
    return wrapper ? $('.invalid-feedback', wrapper) : null;
  }

  function setFieldError(id, message) {
    const field = getField(id);
    if (!field) return false;

    field.setCustomValidity(message || '');
    field.classList.toggle('is-invalid', Boolean(message));
    field.setAttribute('aria-invalid', String(Boolean(message)));

    const feedback = getFieldFeedback(field);
    if (feedback) {
      if (!feedback.id) feedback.id = `${field.id}Feedback`;
      feedback.setAttribute('aria-live', 'polite');
      field.setAttribute('aria-describedby', feedback.id);
      feedback.textContent = message || '';
    }

    return !message;
  }

  function clearFieldError(id) {
    return setFieldError(id, '');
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

  function setButtonLoading(buttonId, isLoading, loadingLabel, defaultLabel) {
    const button = getField(buttonId);
    if (!button) return;

    const spinner = $('.spinner-border', button);
    const label = $('.btn-label', button);

    button.disabled = isLoading;
    button.setAttribute('aria-busy', String(isLoading));
    if (spinner) spinner.classList.toggle('d-none', !isLoading);
    if (label) label.textContent = isLoading ? loadingLabel : defaultLabel;
  }

  function setSearchLoading(kind, isLoading) {
    if (kind === 'cep') {
      setButtonLoading('btnBuscarCep', isLoading, 'Buscando...', 'Buscar');
      return;
    }

    setButtonLoading('btnBuscarEndereco', isLoading, 'Buscando...', 'Buscar CEP pelo endere\u00e7o');
  }

  // Mascaras simples para manter telefone e CEP no formato esperado.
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

  function applyInputMask(event) {
    if (event.target.id === 'cep') event.target.value = formatCep(event.target.value);
    if (event.target.id === 'telefone') event.target.value = formatPhone(event.target.value);
    if (event.target.id === 'estado') event.target.value = event.target.value.toUpperCase().slice(0, 2);
  }

  function validateTextField(id, message, minLength = 1) {
    const value = sanitizeText(getField(id)?.value);
    return setFieldError(id, value.length >= minLength ? '' : message);
  }

  function validateEmail() {
    const field = getField('email');
    const value = sanitizeText(field?.value);
    if (!value) return setFieldError('email', 'Informe seu e-mail.');
    return setFieldError('email', field.checkValidity() ? '' : 'Informe um e-mail v\u00e1lido.');
  }

  function validatePhone() {
    const digits = onlyDigits(getField('telefone')?.value);
    if (!digits) return setFieldError('telefone', 'Informe seu telefone.');
    return setFieldError('telefone', digits.length >= 10 ? '' : 'Informe DDD e telefone completos.');
  }

  function validateCepField() {
    const digits = onlyDigits(getField('cep')?.value);
    if (!digits) return setFieldError('cep', 'Digite um CEP antes de buscar.');
    return setFieldError('cep', digits.length === 8 ? '' : 'O CEP precisa ter 8 n\u00fameros.');
  }

  function validateUf() {
    const value = sanitizeText(getField('estado')?.value).toUpperCase();
    return setFieldError('estado', value.length === 2 ? '' : 'Informe a UF com 2 letras.');
  }

  function updatePasswordHint(password) {
    const hint = $('#passwordHint');
    if (!hint) return;

    const strongEnough = /[A-Za-z]/.test(password) && /\d/.test(password) && password.length >= 6;
    hint.textContent = strongEnough
      ? 'Senha com boa combina\u00e7\u00e3o para este cadastro.'
      : 'Use letras e n\u00fameros para uma senha mais forte.';
    hint.classList.toggle('text-success', strongEnough);
  }

  function validatePasswords() {
    const password = getField('senha')?.value || '';
    const confirm = getField('confirmarSenha')?.value || '';
    updatePasswordHint(password);

    const passwordOk = setFieldError('senha', password.length >= 6 ? '' : 'A senha deve ter ao menos 6 caracteres.');
    let confirmMessage = '';
    if (!confirm) confirmMessage = 'Confirme sua senha.';
    if (confirm && password !== confirm) confirmMessage = 'As senhas precisam ser iguais.';

    const confirmOk = setFieldError('confirmarSenha', confirmMessage);
    return passwordOk && confirmOk;
  }

  // Validacoes principais usadas tanto em tempo real quanto no envio.
  function validateField(id) {
    const rules = {
      nome: () => validateTextField('nome', 'Informe seu nome completo.', 2),
      email: validateEmail,
      telefone: validatePhone,
      plataforma: () => validateTextField('plataforma', 'Escolha uma plataforma.'),
      senha: validatePasswords,
      confirmarSenha: validatePasswords,
      cep: validateCepField,
      estado: validateUf,
      cidade: () => validateTextField('cidade', 'Informe a cidade.', 3),
      bairro: () => validateTextField('bairro', 'Informe o bairro.', 2),
      endereco: () => validateTextField('endereco', 'Informe o logradouro.', 3),
      numero: () => validateTextField('numero', 'Informe o n\u00famero.'),
      termos: () => setFieldError('termos', getField('termos')?.checked ? '' : 'Voc\u00ea precisa aceitar os termos para continuar.')
    };

    return rules[id] ? rules[id]() : true;
  }

  function validateForm(form) {
    const ids = ['nome', 'email', 'telefone', 'plataforma', 'senha', 'confirmarSenha', 'cep', 'estado', 'cidade', 'bairro', 'endereco', 'numero', 'termos'];
    const isValid = ids.map(validateField).every(Boolean);
    form.classList.add('was-validated');
    return isValid && form.checkValidity();
  }

  function getAddressService() {
    if (!window.IaraAddressService) {
      throw new Error('Servi\u00e7o ViaCEP indispon\u00edvel. Tente novamente em instantes.');
    }

    return window.IaraAddressService;
  }

  function clearAddressOptions() {
    const container = $('#addressOptions');
    if (!container) return;

    container.classList.add('d-none');
    container.innerHTML = '';
  }

  function getAddressLabel(data) {
    return [
      data.logradouro,
      data.bairro,
      data.localidade,
      data.uf,
      formatCep(data.cep)
    ].filter(Boolean).join(' - ');
  }

  function renderAddressOptions(results, form) {
    const container = $('#addressOptions');
    if (!container) return;

    const visibleResults = results.slice(0, MAX_ADDRESS_OPTIONS);
    container.innerHTML = '';
    container.classList.remove('d-none');

    const title = document.createElement('p');
    title.className = 'iara-address-results-title';
    title.textContent = results.length > MAX_ADDRESS_OPTIONS
      ? 'Escolha o endere\u00e7o correto. Mostrando os primeiros resultados encontrados.'
      : 'Escolha o endere\u00e7o correto:';
    container.appendChild(title);

    const list = document.createElement('div');
    list.className = 'iara-address-options';
    list.setAttribute('role', 'list');

    visibleResults.forEach((result) => {
      const label = getAddressLabel(result);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'iara-address-option';
      button.textContent = label;
      button.setAttribute('aria-label', `Usar endere\u00e7o: ${label}`);
      button.addEventListener('click', () => {
        fillAddress(result, form);
        clearAddressOptions();
        setStatus('Endere\u00e7o encontrado.', 'success');
      });

      const item = document.createElement('div');
      item.setAttribute('role', 'listitem');
      item.appendChild(button);
      list.appendChild(item);
    });

    container.appendChild(list);
    $('.iara-address-option', container)?.focus();
  }

  // Preenchimento automatico dos campos a partir do retorno do ViaCEP.
  function fillAddress(data, form) {
    if (!data) return;

    if (getField('cep')) getField('cep').value = formatCep(data.cep || getField('cep').value);
    if (getField('endereco')) getField('endereco').value = data.logradouro || getField('endereco').value;
    if (getField('bairro')) getField('bairro').value = data.bairro || getField('bairro').value;
    if (getField('cidade')) getField('cidade').value = data.localidade || getField('cidade').value;
    if (getField('estado')) getField('estado').value = (data.uf || getField('estado').value || '').toUpperCase();

    ['cep', 'estado', 'cidade', 'bairro', 'endereco'].forEach(clearFieldError);
    saveDraft(form);
    updateProgress(form);
  }

  function handleApiError(error, fieldId) {
    const message = error.message || 'N\u00e3o foi poss\u00edvel consultar o endere\u00e7o agora.';
    if (fieldId) setFieldError(fieldId, message);
    setStatus(message, 'danger');
  }

  // Busca por CEP com estados de carregamento e erros amigaveis.
  async function lookupCep(form) {
    clearAddressOptions();
    if (!validateCepField()) {
      setStatus(getField('cep')?.validationMessage || 'Revise o CEP antes de buscar.', 'warning');
      return;
    }

    setSearchLoading('cep', true);
    setStatus('Consultando CEP...', 'warning');

    try {
      const data = await getAddressService().lookupByCep(getField('cep').value);
      fillAddress(data, form);
      setStatus('Endere\u00e7o encontrado.', 'success');
    } catch (error) {
      handleApiError(error, 'cep');
    } finally {
      setSearchLoading('cep', false);
    }
  }

  // Busca reversa: pode retornar varias opcoes para escolha do usuario.
  async function lookupAddress(form) {
    clearAddressOptions();
    const validAddress = [validateUf(), validateField('cidade'), validateField('endereco')].every(Boolean);
    if (!validAddress) {
      setStatus('Revise UF, cidade e logradouro antes de buscar o CEP.', 'warning');
      return;
    }

    setSearchLoading('address', true);
    setStatus('Consultando endere\u00e7o...', 'warning');

    try {
      const results = await getAddressService().lookupByAddress({
        uf: getField('estado').value,
        city: getField('cidade').value,
        street: getField('endereco').value
      });

      if (results.length === 1) {
        fillAddress(results[0], form);
        setStatus('Endere\u00e7o encontrado.', 'success');
        return;
      }

      renderAddressOptions(results, form);
      setStatus(
        results.length > MAX_ADDRESS_OPTIONS
          ? `${results.length} op\u00e7\u00f5es encontradas. Mostrando os primeiros resultados encontrados.`
          : `${results.length} op\u00e7\u00f5es encontradas. Escolha uma para preencher o cadastro.`,
        'success'
      );
    } catch (error) {
      handleApiError(error, 'endereco');
    } finally {
      setSearchLoading('address', false);
    }
  }

  function getDraftPayload() {
    return {
      nome: getField('nome')?.value || '',
      email: getField('email')?.value || '',
      telefone: getField('telefone')?.value || '',
      plataforma: getField('plataforma')?.value || '',
      cep: getField('cep')?.value || '',
      estado: getField('estado')?.value || '',
      cidade: getField('cidade')?.value || '',
      bairro: getField('bairro')?.value || '',
      endereco: getField('endereco')?.value || '',
      numero: getField('numero')?.value || '',
      complemento: getField('complemento')?.value || '',
      newsletter: Boolean(getField('newsletter')?.checked),
      termos: Boolean(getField('termos')?.checked)
    };
  }

  function saveDraft() {
    if (storageSet(STORAGE_KEY, JSON.stringify(getDraftPayload()))) {
      setDraftStatus('Rascunho salvo.');
      return;
    }

    setDraftStatus('Rascunho local indispon\u00edvel.');
  }

  function loadDraft(form) {
    const raw = storageGet(STORAGE_KEY);
    if (!raw) return;

    try {
      const draft = JSON.parse(raw);
      Object.entries(draft).forEach(([key, value]) => {
        const field = getField(key);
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
      storageRemove(STORAGE_KEY);
    }
  }

  function clearDraft(form) {
    storageRemove(STORAGE_KEY);
    form.reset();
    form.classList.remove('was-validated');
    clearAddressOptions();
    ['nome', 'email', 'telefone', 'plataforma', 'senha', 'confirmarSenha', 'cep', 'estado', 'cidade', 'bairro', 'endereco', 'numero', 'termos'].forEach(clearFieldError);
    setStatus('', '');
    setDraftStatus('Formul\u00e1rio limpo.');
    updatePasswordHint('');
    updateProgress(form);
  }

  function setSubmitLoading(isLoading) {
    setButtonLoading('btnCadastro', isLoading, 'Validando...', 'Criar conta');
  }

  function showSuccess(form) {
    const nome = sanitizeText(getField('nome')?.value).split(' ')[0] || 'jogador(a)';
    const enderecoResumo = [
      sanitizeText(getField('endereco')?.value),
      sanitizeText(getField('numero')?.value),
      sanitizeText(getField('bairro')?.value),
      sanitizeText(getField('cidade')?.value),
      sanitizeText(getField('estado')?.value)
    ].filter(Boolean).join(', ');

    const toastName = $('#toastCadastroNome');
    if (toastName) toastName.textContent = nome;

    if ($('#cadastroResumoEmail')) $('#cadastroResumoEmail').textContent = sanitizeText(getField('email')?.value) || '-';
    if ($('#cadastroResumoEndereco')) $('#cadastroResumoEndereco').textContent = enderecoResumo || '-';
    if ($('#cadastroResumoPlataforma')) $('#cadastroResumoPlataforma').textContent = sanitizeText(getField('plataforma')?.value) || '-';

    const toastEl = $('#toastCadastro');
    if (toastEl && window.bootstrap?.Toast) {
      window.bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 4000 }).show();
    }

    const modalEl = $('#modalCadastro');
    if (modalEl && window.bootstrap?.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }

    form.classList.add('was-validated');
    storageRemove(STORAGE_KEY);
  }

  function handleFieldInput(event, form) {
    applyInputMask(event);
    if (event.target.id === 'cep' && event.type === 'input') {
      clearFieldError('cep');
    } else {
      validateField(event.target.id);
    }
    updateProgress(form);
    if (!PASSWORD_FIELDS.includes(event.target.id)) saveDraft();
  }

  function bindFieldEvents(form) {
    ['nome', 'email', 'telefone', 'plataforma', 'senha', 'confirmarSenha', 'cep', 'estado', 'cidade', 'bairro', 'endereco', 'numero', 'complemento', 'newsletter', 'termos'].forEach((id) => {
      const field = getField(id);
      if (!field) return;

      field.addEventListener('input', (event) => handleFieldInput(event, form));
      field.addEventListener('change', (event) => handleFieldInput(event, form));
      if (id === 'cep') {
        field.addEventListener('blur', () => validateCepField());
      }
    });
  }

  function bindActions(form) {
    getField('btnBuscarCep')?.addEventListener('click', () => lookupCep(form));
    getField('btnBuscarEndereco')?.addEventListener('click', () => lookupAddress(form));
    getField('btnLimparCadastro')?.addEventListener('click', () => clearDraft(form));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (!validateForm(form)) {
        updateProgress(form);
        setStatus('Revise os campos obrigat\u00f3rios antes de continuar.', 'warning');
        return;
      }

      setSubmitLoading(true);
      window.setTimeout(() => {
        setSubmitLoading(false);
        setStatus('Cadastro validado com sucesso.', 'success');
        showSuccess(form);
      }, 550);
    });
  }

  function init() {
    const form = $('#cadastroForm');
    if (!form) return;

    loadDraft(form);
    bindFieldEvents(form);
    bindActions(form);
    updateProgress(form);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
