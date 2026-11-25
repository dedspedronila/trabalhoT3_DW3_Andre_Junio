//quando carregar a página: valida o login e define qual operação será feita 
//(criar, ler, atualizar ou deletar)
document.addEventListener('DOMContentLoaded', async function () {

    //verifica se o usuario está logado, se não, interrompe o cookie
    if (!dw3IsLogged()) {
        return;
    }
    //verifica o form. pelo id, se não encontrar, interrompe a sessão
    var form = document.getElementById('frmPastos');
    if (!form) {
        return;
    }

    //verifica os parametros 
    var parametros = new URLSearchParams(window.location.search);

    //verifica qual operação será feita
    var oper = parametros.get('oper') || parametros.get('Oper');

    //puxa a url do servidor backend
    var servidorDw3 = form.dataset.servidorDw3;

    //armazena os botões
    var btnInserir = document.getElementById('btnInserirPasto');
    var btnAtualizar = document.getElementById('btnAtualizarPasto');
    var btnRemover = document.getElementById('btnRemoverPasto');

    //se for operação para criar
    if (oper === 'Cr') {
        btnInserir.classList.remove('d-none'); //botao fica visivel
    }
    if (btnInserir) {
        btnInserir.addEventListener('click', function () {
            vwInsertPasto();
        });
    }
    //se for operação para ler
    if (oper === 'Re') {
        vwGetPastoByID();
    }

    //se for operação para atualizar
    if (oper === 'Up') {
        btnAtualizar.classList.remove('d-none');
        btnAtualizar.disabled = !(await vwGetPastoByID());
        btnAtualizar.addEventListener('click', function () {
            vwUpdatePasto();
        });
    }

    //se for operação para deletar
    if (oper === 'De') {
        btnRemover.classList.remove('d-none');
        btnRemover.disabled = !(await vwGetPastoByID());
        btnRemover.addEventListener('click', function () {
            vwDeletePasto();
        });
    }
});

//função para inserir um novo pasto no servidor via POST
async function vwInsertPasto() {
    var form = document.getElementById('frmPastos');
    var btnInserir = document.getElementById('btnInserirPasto');
    try {
        //valida se os campos obrigatórios do formulário foram preenchidos
        if (!form.reportValidity()) {
            return;
        }
        var servidorDw3 = form.dataset.servidorDw3;
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        //desativa o botão para evitar cliques duplos
        if (btnInserir) {
            btnInserir.disabled = true;
        }
        //envia os dados do formulário para o backend
        var response = await fetch(servidorDw3 + '/insertPasto', {
            method: 'POST',
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            }),
            body: JSON.stringify(montarPastoDoFormulario())
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel inserir o pasto.');
        }
        var data = await response.json();

        //verifica se a sessão expirou
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel inserir o pasto.');
        }

        //redireciona para a listagem após o sucesso
        window.location.href = '/pastos';
    } catch (error) {
        alert(error.message || 'Erro ao inserir pasto.');
    } finally {
        //reativa o botão ao finalizar
        if (btnInserir) {
            btnInserir.disabled = false;
        }
    }
}

//monta o objeto do pasto a partir dos campos do formulário
function montarPastoDoFormulario() {
    return {
        descricao: document.getElementById('descricao').value,
        areatotal: Number(document.getElementById('areatotal').value),
        removido: document.getElementById('removido').value === 'true'
    };
}

//busca um pasto pelo ID e preenche o formulário com os dados retornados do backend
async function vwGetPastoByID() {
    var form = document.getElementById('frmPastos');
    try {
        var parametros = new URLSearchParams(window.location.search);
        var pastoId = parametros.get('pastoId');
        var servidorDw3 = form.dataset.servidorDw3;

        //verifica se o ID do pasto é um numero válido
        if (!pastoId || !/^\d+$/.test(pastoId) || Number(pastoId) <= 0) {
            throw new Error('ID do pasto invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }

        //faz a requisição GET para buscar o pasto no servidor
        var response = await fetch(servidorDw3 + '/getPastoByID/' + encodeURIComponent(pastoId), {
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            })
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel carregar o pasto.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }
        var pasto = data.registro[0];
        if (!pasto) {
            throw new Error('Pasto nao encontrado.');
        }

        //preenche os campos do formulário com os dados obtidos
        document.getElementById('pastoid').value = pasto.pastoid;
        document.getElementById('descricao').value = pasto.descricao ?? '';
        document.getElementById('areatotal').value = pasto.areatotal ?? '';
        document.getElementById('removido').value = String(pasto.removido === true);
        return true;
    } catch (error) {
        alert(error.message || 'Erro ao carregar pasto.');
        return false;
    }
}

//atualiza os dados de um pasto existente no servidor via PUT
async function vwUpdatePasto() {
    var form = document.getElementById('frmPastos');
    var btnAtualizar = document.getElementById('btnAtualizarPasto');
    if (btnAtualizar.disabled || !form.reportValidity()) {
        return;
    }
    try {
        var pastoId = new URLSearchParams(window.location.search).get('pastoId');
        var servidorDw3 = form.dataset.servidorDw3;

        //verifica se o botão esta desativado ou se o formulário é invalido
        if (!pastoId || !/^\d+$/.test(pastoId) || Number(pastoId) <= 0) {
            throw new Error('ID do pasto invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        btnAtualizar.disabled = true;
        var pasto = montarPastoDoFormulario();

        //envia a requisição PUT com os novos dados
        var response = await fetch(servidorDw3 + '/updatePasto/' + encodeURIComponent(pastoId), {
            method: 'PUT',
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            }),
            body: JSON.stringify(pasto)
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel atualizar o pasto.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel atualizar o pasto.');
        }
        if (data.linhasAfetadas !== 1) {
            throw new Error('Nenhum pasto foi atualizado.');
        }
        alert('Pasto atualizado com sucesso.');
    } catch (error) {
        alert(error.message || 'Erro ao atualizar pasto.');
    } finally {
        btnAtualizar.disabled = false;
    }
}

//remove um pasto do servidor via DELETE após confirmação
async function vwDeletePasto() {
    var form = document.getElementById('frmPastos');
    var btnRemover = document.getElementById('btnRemoverPasto');
    if (btnRemover.disabled) {
        return;
    }

    //exibe alerta de confirmação antes de excluir
    if (!window.confirm('Confirma a remoção deste pasto?')) {
        return;
    }
    try {
        var pastoId = document.getElementById('pastoid').value;
        var servidorDw3 = form.dataset.servidorDw3;
        if (!pastoId || !/^\d+$/.test(pastoId) || Number(pastoId) <= 0) {
            throw new Error('ID do pasto invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        btnRemover.disabled = true;

        //envia a requisição DELETE para apagar o registro
        var response = await fetch(servidorDw3 + '/deletePasto/' + encodeURIComponent(pastoId), {
            method: 'DELETE',
            headers: dw3MontarHeadersAutenticacao()
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel remover o pasto.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel remover o pasto.');
        }
        if (data.linhasAfetadas !== 1) {
            throw new Error('Nenhum pasto foi removido.');
        }
        window.location.href = '/pastos';
    } catch (error) {
        alert(error.message || 'Erro ao remover pasto.');
    } finally {
        btnRemover.disabled = false;
    }
}
