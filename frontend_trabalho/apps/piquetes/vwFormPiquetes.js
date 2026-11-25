//quando a pagina é carregada valida o login, pega elementos, configura o Select2 e define a operação 
// (criar, ler, atualizar ou deletar)
document.addEventListener('DOMContentLoaded', async function() {
    if (!dw3IsLogged()) {
        return; //sai se não estiver logado
    }
    var form = document.getElementById('frmPiquetes');
    if (!form) {
        return;
    }
    var parametros = new URLSearchParams(window.location.search);
    var oper = parametros.get('oper') || parametros.get('Oper');
    var servidorDw3 = form.dataset.servidorDw3;
    var btnInserir = document.getElementById('btnInserirPiquete');
    var btnAtualizar = document.getElementById('btnAtualizarPiquete');
    var btnRemover = document.getElementById('btnRemoverPiquete');

    //inicializa o componente de seleção de pastos 
    inicializarSelectPastos();

    //se for criar ('Cr')
    if (oper === 'Cr') {
        btnInserir.classList.remove('d-none'); //torna o botão visível
        carregarPastosToPiquetes(servidorDw3); //carrega os pastos no select
    }
    if (btnInserir) {
        btnInserir.addEventListener('click', function() {
            vwInsertPiquete();
        });
    }

    //se for ler('Re')
    if (oper === 'Re') {
        vwGetPiqueteByID();
    }

    //se for atualizar ('Up')
    if (oper === 'Up') {
        btnAtualizar.classList.remove('d-none');
        btnAtualizar.disabled = !(await vwGetPiqueteByID());
        btnAtualizar.addEventListener('click', function() {
            vwUpdatePiquete();
        });
    }

    //se for deletar ('De')
    if (oper === 'De') {
        btnRemover.classList.remove('d-none');
        btnRemover.disabled = !(await vwGetPiqueteByID());
        btnRemover.addEventListener('click', function() {
            vwDeletePiquete();
        });
    }
});

//inicializa o plugin no campo de pastos
function inicializarSelectPastos() {
    $('#pastoidfk').select2({
        theme: 'bootstrap-5',
        placeholder: 'Selecione um pasto',
        width: '100%'
    });
}

//busca os pastos disponíveis no backend para preencher 
async function carregarPastosToPiquetes(servidorDw3) {
    try {
        if (!servidorDw3) {
            throw new Error('Endereço do servidor backend nao configurado.');
        }
        var response = await fetch(servidorDw3 + '/getAllPastos', {
            headers: dw3MontarHeadersAutenticacao() //adiciona os headers de autenticação
        });
        if (!response.ok) {
            throw new Error('Não foi possivel carregar os pastos.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessão expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }
        preencherSelectPastos(data.registro);
    } catch (error) {
        alert(error.message || 'Erro ao carregar pastos.');
    }
}

//preenche o elemento select com as opções de pastos vindas do servidor
function preencherSelectPastos(pastos) {
    var pastoSelect = document.getElementById('pastoidfk');
    if (!pastoSelect) {
        return;
    }
    pastoSelect.innerHTML = '<option value="">Selecione um pasto</option>';
    pastos.forEach(function(pasto) {
        var option = document.createElement('option');
        option.value = pasto.pastoid;
        option.textContent = pasto.descricao + ' (' + pasto.areatotal + ' ha)';
        pastoSelect.appendChild(option);
    });
    $('#pastoidfk').trigger('change');
}

//envia os dados para criar um novo piquete no servidor (POST)
async function vwInsertPiquete() {
    var form = document.getElementById('frmPiquetes');
    var btnInserir = document.getElementById('btnInserirPiquete');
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
        var response = await fetch(servidorDw3 + '/insertPiquete', {
            method: 'POST',
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            }),
            body: JSON.stringify(montarPiqueteDoFormulario())
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel inserir o piquete.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel inserir o piquete.');
        }
        window.location.href = '/piquetes'; //retorna para a listagem
    } catch (error) {
        alert(error.message || 'Erro ao inserir piquete.');
    } finally {
        if (btnInserir) {
            btnInserir.disabled = false; //reativa o botão
        }
    }
}

//puxa os valores preenchidos nos inputs do formulário e retorna um objeto
function montarPiqueteDoFormulario() {
    return {
        descricao: document.getElementById('descricao').value,
        latitude: Number(document.getElementById('latitude').value),
        longitude: Number(document.getElementById('longitude').value),
        pastoidfk: Number(document.getElementById('pastoidfk').value),
        removido: document.getElementById('removido').value === 'true'
    };
}

//busca um piquete específico pelo ID da URL e preenche o formulário (GET)
async function vwGetPiqueteByID() {
    var form = document.getElementById('frmPiquetes');
    try {
        var parametros = new URLSearchParams(window.location.search);
        var piqueteId = parametros.get('piqueteId');
        var servidorDw3 = form.dataset.servidorDw3;
        if (!piqueteId || !/^\d+$/.test(piqueteId) || Number(piqueteId) <= 0) {
            throw new Error('ID do piquete invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        var response = await fetch(servidorDw3 + '/getPiqueteByID/' + encodeURIComponent(piqueteId), {
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            })
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel carregar o piquete.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }
        var piquete = data.registro[0];
        if (!piquete) {
            throw new Error('Piquete nao encontrado.');
        }

        //preenche os campos da tela com os dados retornados
        document.getElementById('piqueteid').value = piquete.piqueteid;
        document.getElementById('descricao').value = piquete.descricao ?? '';
        document.getElementById('latitude').value = piquete.latitude ?? '';
        document.getElementById('longitude').value = piquete.longitude ?? '';
        document.getElementById('removido').value = String(piquete.removido === true);

        await carregarPastosToPiquetes(servidorDw3); //carrega os pastos 
        $('#pastoidfk').val(piquete.pastoidfk).trigger('change'); //seleciona o pasto correto
        return true;
    } catch (error) {
        alert(error.message || 'Erro ao carregar piquete.');
        return false;
    }
}

//atualiza os dados de um piquete existente no servidor (PUT)
async function vwUpdatePiquete() {
    var form = document.getElementById('frmPiquetes');
    var btnAtualizar = document.getElementById('btnAtualizarPiquete');
    if (btnAtualizar.disabled || !form.reportValidity()) {
        return;
    }
    try {
        var piqueteId = new URLSearchParams(window.location.search).get('piqueteId');
        var servidorDw3 = form.dataset.servidorDw3;
        if (!piqueteId || !/^\d+$/.test(piqueteId) || Number(piqueteId) <= 0) {
            throw new Error('ID do piquete invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        btnAtualizar.disabled = true;
        var piquete = montarPiqueteDoFormulario();
        var response = await fetch(servidorDw3 + '/updatePiquete/' + encodeURIComponent(piqueteId), {
            method: 'PUT',
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            }),
            body: JSON.stringify(piquete)
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel atualizar o piquete.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel atualizar o piquete.');
        }
        if (data.linhasAfetadas !== 1) {
            throw new Error('Nenhum piquete foi atualizado.');
        }
        alert('Piquete atualizado com sucesso.');
    } catch (error) {
        alert(error.message || 'Erro ao atualizar piquete.');
    } finally {
        btnAtualizar.disabled = false;
    }
}

//remove um piquete do servidor após confirmação (DELETE)
async function vwDeletePiquete() {
    var form = document.getElementById('frmPiquetes');
    var btnRemover = document.getElementById('btnRemoverPiquete');
    if (btnRemover.disabled) {
        return;
    }

    //exibe caixa de confirmação nativa
    if (!window.confirm('Confirma a remoção deste piquete?')) {
        return;
    }
    try {
        var piqueteId = document.getElementById('piqueteid').value;
        var servidorDw3 = form.dataset.servidorDw3;
        if (!piqueteId || !/^\d+$/.test(piqueteId) || Number(piqueteId) <= 0) {
            throw new Error('ID do piquete invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        btnRemover.disabled = true;
        var response = await fetch(servidorDw3 + '/deletePiquete/' + encodeURIComponent(piqueteId), {
            method: 'DELETE',
            headers: dw3MontarHeadersAutenticacao()
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel remover o piquete.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel remover o piquete.');
        }
        if (data.linhasAfetadas !== 1) {
            throw new Error('Nenhum piquete foi removido.');
        }
        window.location.href = '/piquetes'; //retorna para a listagem
    } catch (error) {
        alert(error.message || 'Erro ao remover piquete.');
    } finally {
        btnRemover.disabled = false;
    }
}
