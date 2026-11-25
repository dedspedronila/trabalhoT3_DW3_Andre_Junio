//quando a pagina é carregada valida o login, pega elementos, configura o Select2 e define a operação 
// (criar, ler, atualizar ou deletar)
document.addEventListener('DOMContentLoaded', async function() {
    if (!dw3IsLogged()) {
        return; //sai se não estiver logado
    }
    var form = document.getElementById('frmAlocados');
    if (!form) {
        return;
    }
    var parametros = new URLSearchParams(window.location.search);
    var oper = parametros.get('oper') || parametros.get('Oper');
    var servidorDw3 = form.dataset.servidorDw3;
    var btnInserir = document.getElementById('btnInserirAlocado');
    var btnAtualizar = document.getElementById('btnAtualizarAlocado');
    var btnRemover = document.getElementById('btnRemoverAlocado');

    //inicializa os componentes de seleção de animais e piquetes
    inicializarSelectsAlocado();

    //se for criar ('Cr')
    if (oper === 'Cr') {
        btnInserir.classList.remove('d-none'); //torna o botão visível
        carregarAnimaisToAlocados(servidorDw3); //carrega os animais no select
        carregarPiquetesToAlocados(servidorDw3); //carrega os piquetes no select
    }
    if (btnInserir) {
        btnInserir.addEventListener('click', function() {
            vwInsertAlocado();
        });
    }

    //se for ler('Re')
    if (oper === 'Re') {
        vwGetAlocadoByID();
    }

    //se for atualizar ('Up')
    if (oper === 'Up') {
        btnAtualizar.classList.remove('d-none');
        btnAtualizar.disabled = !(await vwGetAlocadoByID());
        btnAtualizar.addEventListener('click', function() {
            vwUpdateAlocado();
        });
    }

    //se for deletar ('De')
    if (oper === 'De') {
        btnRemover.classList.remove('d-none');
        btnRemover.disabled = !(await vwGetAlocadoByID());
        btnRemover.addEventListener('click', function() {
            vwDeleteAlocado();
        });
    }
});

//inicializa o plugin Select2 nos campos de animal e piquete
function inicializarSelectsAlocado() {
    $('#animalidifk').select2({
        theme: 'bootstrap-5',
        placeholder: 'Selecione um animal',
        width: '100%'
    });
    $('#piqueteidfk').select2({
        theme: 'bootstrap-5',
        placeholder: 'Selecione um piquete',
        width: '100%'
    });
}

//busca os animais disponíveis no backend para preencher 
async function carregarAnimaisToAlocados(servidorDw3) {
    try {
        if (!servidorDw3) {
            throw new Error('Endereço do servidor backend nao configurado.');
        }
        var response = await fetch(servidorDw3 + '/getAllAnimais', {
            headers: dw3MontarHeadersAutenticacao() //adiciona os headers de autenticação
        });
        if (!response.ok) {
            throw new Error('Não foi possivel carregar os animais.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessão expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }
        preencherSelectAnimais(data.registro);
    } catch (error) {
        alert(error.message || 'Erro ao carregar animais.');
    }
}

//preenche o elemento select com as opções de animais vindas do servidor
function preencherSelectAnimais(animais) {
    var animalSelect = document.getElementById('animalidifk');
    if (!animalSelect) {
        return;
    }
    animalSelect.innerHTML = '<option value="">Selecione um animal</option>';
    animais.forEach(function(animal) {
        var option = document.createElement('option');
        option.value = animal.animalid;
        option.textContent = animal.nome;
        animalSelect.appendChild(option);
    });
    $('#animalidifk').trigger('change');
}

//busca os piquetes disponíveis no backend para preencher 
async function carregarPiquetesToAlocados(servidorDw3) {
    try {
        if (!servidorDw3) {
            throw new Error('Endereço do servidor backend nao configurado.');
        }
        var response = await fetch(servidorDw3 + '/getAllPiquetes', {
            headers: dw3MontarHeadersAutenticacao() //adiciona os headers de autenticação
        });
        if (!response.ok) {
            throw new Error('Não foi possivel carregar os piquetes.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessão expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }
        preencherSelectPiquetes(data.registro);
    } catch (error) {
        alert(error.message || 'Erro ao carregar piquetes.');
    }
}

//preenche o elemento select com as opções de piquetes vindas do servidor
function preencherSelectPiquetes(piquetes) {
    var piqueteSelect = document.getElementById('piqueteidfk');
    if (!piqueteSelect) {
        return;
    }
    piqueteSelect.innerHTML = '<option value="">Selecione um piquete</option>';
    piquetes.forEach(function(piquete) {
        var option = document.createElement('option');
        option.value = piquete.piqueteid;
        option.textContent = piquete.descricao + (piquete.descricao_pasto ? ' (' + piquete.descricao_pasto + ')' : '');
        piqueteSelect.appendChild(option);
    });
    $('#piqueteidfk').trigger('change');
}

//envia os dados para criar uma nova alocação no servidor (POST)
async function vwInsertAlocado() {
    var form = document.getElementById('frmAlocados');
    var btnInserir = document.getElementById('btnInserirAlocado');
    try {
        if (!form.reportValidity()) {
            return; //valida os campos obrigatórios
        }
        var servidorDw3 = form.dataset.servidorDw3;
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        if (btnInserir) {
            btnInserir.disabled = true; //desativa o botão para evitar cliques duplos
        }
        var response = await fetch(servidorDw3 + '/insertAlocado', {
            method: 'POST',
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            }),
            body: JSON.stringify(montarAlocadoDoFormulario())
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel inserir a alocacao.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel inserir a alocacao.');
        }
        window.location.href = '/alocados'; //retorna para a listagem
    } catch (error) {
        alert(error.message || 'Erro ao inserir alocacao.');
    } finally {
        if (btnInserir) {
            btnInserir.disabled = false; //reativa o botão
        }
    }
}

//puxa os valores preenchidos nos inputs do formulário e retorna um objeto
function montarAlocadoDoFormulario() {
    var dataFinal = document.getElementById('datafinal').value;
    return {
        animalidifk: Number(document.getElementById('animalidifk').value),
        piqueteidfk: Number(document.getElementById('piqueteidfk').value),
        datainicio: document.getElementById('datainicio').value,
        datafinal: dataFinal ? dataFinal : null,
        removido: document.getElementById('removido').value === 'true'
    };
}

//busca uma alocação específica pelo ID da URL e preenche o formulário (GET)
async function vwGetAlocadoByID() {
    var form = document.getElementById('frmAlocados');
    try {
        var parametros = new URLSearchParams(window.location.search);
        var alocadoId = parametros.get('alocadoId');
        var servidorDw3 = form.dataset.servidorDw3;
        if (!alocadoId || !/^\d+$/.test(alocadoId) || Number(alocadoId) <= 0) {
            throw new Error('ID da alocacao invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        var response = await fetch(servidorDw3 + '/getAlocadoByID/' + encodeURIComponent(alocadoId), {
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            })
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel carregar a alocacao.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }
        var alocado = data.registro[0];
        if (!alocado) {
            throw new Error('Alocacao nao encontrada.');
        }

        //preenche os campos da tela com os dados retornados
        document.getElementById('alocadoid').value = alocado.alocadoid;
        document.getElementById('datainicio').value = alocado.datainicio ? alocado.datainicio.slice(0, 10) : '';
        document.getElementById('datafinal').value = alocado.datafinal ? alocado.datafinal.slice(0, 10) : '';
        document.getElementById('removido').value = String(alocado.removido === true);

        await Promise.all([
            carregarAnimaisToAlocados(servidorDw3),
            carregarPiquetesToAlocados(servidorDw3)
        ]);
        $('#animalidifk').val(alocado.animalidifk).trigger('change'); //seleciona o animal correto
        $('#piqueteidfk').val(alocado.piqueteidfk).trigger('change'); //seleciona o piquete correto
        return true;
    } catch (error) {
        alert(error.message || 'Erro ao carregar alocacao.');
        return false;
    }
}

//atualiza os dados de uma alocação existente no servidor (PUT)
async function vwUpdateAlocado() {
    var form = document.getElementById('frmAlocados');
    var btnAtualizar = document.getElementById('btnAtualizarAlocado');
    if (btnAtualizar.disabled || !form.reportValidity()) {
        return;
    }
    try {
        var alocadoId = new URLSearchParams(window.location.search).get('alocadoId');
        var servidorDw3 = form.dataset.servidorDw3;
        if (!alocadoId || !/^\d+$/.test(alocadoId) || Number(alocadoId) <= 0) {
            throw new Error('ID da alocacao invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        btnAtualizar.disabled = true;
        var alocado = montarAlocadoDoFormulario();
        var response = await fetch(servidorDw3 + '/updateAlocado/' + encodeURIComponent(alocadoId), {
            method: 'PUT',
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            }),
            body: JSON.stringify(alocado)
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel atualizar a alocacao.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel atualizar a alocacao.');
        }
        if (data.linhasAfetadas !== 1) {
            throw new Error('Nenhuma alocacao foi atualizada.');
        }
        alert('Alocacao atualizada com sucesso.');
    } catch (error) {
        alert(error.message || 'Erro ao atualizar alocacao.');
    } finally {
        btnAtualizar.disabled = false;
    }
}

//remove uma alocação do servidor após confirmação (DELETE)
async function vwDeleteAlocado() {
    var form = document.getElementById('frmAlocados');
    var btnRemover = document.getElementById('btnRemoverAlocado');
    if (btnRemover.disabled) {
        return;
    }

    //exibe caixa de confirmação nativa
    if (!window.confirm('Confirma a remoção desta alocacao?')) {
        return;
    }
    try {
        var alocadoId = document.getElementById('alocadoid').value;
        var servidorDw3 = form.dataset.servidorDw3;
        if (!alocadoId || !/^\d+$/.test(alocadoId) || Number(alocadoId) <= 0) {
            throw new Error('ID da alocacao invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        btnRemover.disabled = true;
        var response = await fetch(servidorDw3 + '/deleteAlocado/' + encodeURIComponent(alocadoId), {
            method: 'DELETE',
            headers: dw3MontarHeadersAutenticacao()
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel remover a alocacao.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel remover a alocacao.');
        }
        if (data.linhasAfetadas !== 1) {
            throw new Error('Nenhuma alocacao foi removida.');
        }
        window.location.href = '/alocados'; //retorna para a listagem
    } catch (error) {
        alert(error.message || 'Erro ao remover alocacao.');
    } finally {
        btnRemover.disabled = false;
    }
}
