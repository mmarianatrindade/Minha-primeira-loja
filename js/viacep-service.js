(function () {
  'use strict';

  const BASE_URL = 'https://viacep.com.br/ws';

  function createError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  function onlyDigits(value) {
    return String(value || '').replace(/\D/g, '');
  }

  // Servico isolado para manter as chamadas ViaCEP fora da tela de cadastro.
  async function requestViaCep(path) {
    try {
      const response = await fetch(`${BASE_URL}/${path}`);
      if (!response.ok) {
        throw createError('HTTP_ERROR', 'N\u00e3o foi poss\u00edvel consultar o ViaCEP.');
      }

      return response.json();
    } catch (error) {
      if (error.code) throw error;
      throw createError('NETWORK_ERROR', 'N\u00e3o foi poss\u00edvel conectar ao ViaCEP.');
    }
  }

  async function lookupByCep(cep) {
    const normalizedCep = onlyDigits(cep);
    if (!normalizedCep) {
      throw createError('CEP_EMPTY', 'Digite um CEP antes de buscar.');
    }

    if (normalizedCep.length !== 8) {
      throw createError('CEP_INCOMPLETE', 'O CEP precisa ter 8 n\u00fameros.');
    }

    const data = await requestViaCep(`${normalizedCep}/json/`);
    if (data.erro) {
      throw createError('CEP_NOT_FOUND', 'CEP n\u00e3o encontrado.');
    }

    return data;
  }

  async function lookupByAddress({ uf, city, street }) {
    const normalizedUf = String(uf || '').trim().toUpperCase();
    const normalizedCity = String(city || '').trim();
    const normalizedStreet = String(street || '').trim();

    if (normalizedUf.length !== 2 || normalizedCity.length < 3 || normalizedStreet.length < 3) {
      throw createError('ADDRESS_INCOMPLETE', 'Preencha UF, cidade e pelo menos 3 letras do logradouro.');
    }

    const data = await requestViaCep([
      encodeURIComponent(normalizedUf),
      encodeURIComponent(normalizedCity),
      encodeURIComponent(normalizedStreet),
      'json/'
    ].join('/'));

    if (!Array.isArray(data) || data.length === 0) {
      throw createError('ADDRESS_NOT_FOUND', 'Nenhum CEP foi encontrado para esse endere\u00e7o.');
    }

    return data;
  }

  window.IaraAddressService = {
    createError: createError,
    lookupByAddress: lookupByAddress,
    lookupByCep: lookupByCep,
    onlyDigits: onlyDigits
  };
})();
