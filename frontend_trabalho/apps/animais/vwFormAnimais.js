//quando carregar a página: valida o login e define qual operação será feita 
//(criar, ler, atualizar ou deletar)
document.addEventListener('DOMContentLoaded', async function () {

    //verifica se o usuario está logado, se não, interrompe o cookie
    if (!dw3IsLogged()) {
        return;
    }
    //verifica o form. pelo id, se não encontrar, interrompe a sessão
    var form = document.getElementById('frmAnimais');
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
    var btnInserir = document.getElementById('btnInserirAnimal');
    var btnAtualizar = document.getElementById('btnAtualizarAnimal');
    var btnRemover = document.getElementById('btnRemoverAnimal');

    //se for operação para criar
    if (oper === 'Cr') {
        btnInserir.classList.remove('d-none'); //botao fica visivel
    }
    if (btnInserir) {
        btnInserir.addEventListener('click', function () {
            vwInsertAnimal();
        });
    }
    //se for operação para ler
    if (oper === 'Re') {
        vwGetAnimalByID();
    }

    //se for operação para atualizar
    if (oper === 'Up') {
        btnAtualizar.classList.remove('d-none');
        btnAtualizar.disabled = !(await vwGetAnimalByID());
        btnAtualizar.addEventListener('click', function () {
            vwUpdateAnimal();
        });
    }

    //se for operação para deletar
    if (oper === 'De') {
        btnRemover.classList.remove('d-none');
        btnRemover.disabled = !(await vwGetAnimalByID());
        btnRemover.addEventListener('click', function () {
            vwDeleteAnimal();
        });
    }
});

//função para inserir um novo animal no servidor via POST
async function vwInsertAnimal() {
    var form = document.getElementById('frmAnimais');
    var btnInserir = document.getElementById('btnInserirAnimal');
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
        var response = await fetch(servidorDw3 + '/insertAnimal', {
            method: 'POST',
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            }),
            body: JSON.stringify(montarAnimalDoFormulario())
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel inserir o animal.');
        }
        var data = await response.json();

        //verifica se a sessão expirou
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel inserir o animal.');
        }

        //redireciona para a listagem após o sucesso
        window.location.href = '/animais';
    } catch (error) {
        alert(error.message || 'Erro ao inserir animal.');
    } finally {
        //reativa o botão ao finalizar
        if (btnInserir) {
            btnInserir.disabled = false;
        }
    }
}

//monta o objeto do animal a partir dos campos do formulário
function montarAnimalDoFormulario() {
    return {
        nome: document.getElementById('nome').value,
        datanasc: document.getElementById('datanasc').value,
        removido: document.getElementById('removido').value === 'true'
    };
}

//busca um animal pelo ID e preenche o formulário com os dados retornados do backend
async function vwGetAnimalByID() {
    var form = document.getElementById('frmAnimais');
    try {
        var parametros = new URLSearchParams(window.location.search);
        var animalId = parametros.get('animalId');
        var servidorDw3 = form.dataset.servidorDw3;

        //verifica se o ID do animal é um numero válido
        if (!animalId || !/^\d+$/.test(animalId) || Number(animalId) <= 0) {
            throw new Error('ID do animal invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }

        //faz a requisição GET para buscar o animal no servidor
        var response = await fetch(servidorDw3 + '/getAnimalByID/' + encodeURIComponent(animalId), {
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            })
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel carregar o animal.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }
        var animal = data.registro[0];
        if (!animal) {
            throw new Error('Animal nao encontrado.');
        }

        //preenche os campos do formulário com os dados obtidos
        document.getElementById('animalid').value = animal.animalid;
        document.getElementById('nome').value = animal.nome ?? '';
        document.getElementById('datanasc').value = animal.datanasc ? animal.datanasc.slice(0, 10) : '';
        document.getElementById('removido').value = String(animal.removido === true);
        return true;
    } catch (error) {
        alert(error.message || 'Erro ao carregar animal.');
        return false;
    }
}

//atualiza os dados de um animal existente no servidor via PUT
async function vwUpdateAnimal() {
    var form = document.getElementById('frmAnimais');
    var btnAtualizar = document.getElementById('btnAtualizarAnimal');
    if (btnAtualizar.disabled || !form.reportValidity()) {
        return;
    }
    try {
        var animalId = new URLSearchParams(window.location.search).get('animalId');
        var servidorDw3 = form.dataset.servidorDw3;

        //verifica se o botão esta desativado ou se o formulário é invalido
        if (!animalId || !/^\d+$/.test(animalId) || Number(animalId) <= 0) {
            throw new Error('ID do animal invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        btnAtualizar.disabled = true;
        var animal = montarAnimalDoFormulario();

        //envia a requisição PUT com os novos dados
        var response = await fetch(servidorDw3 + '/updateAnimal/' + encodeURIComponent(animalId), {
            method: 'PUT',
            headers: dw3MontarHeadersAutenticacao({
                'content-type': 'application/json'
            }),
            body: JSON.stringify(animal)
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel atualizar o animal.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel atualizar o animal.');
        }
        if (data.linhasAfetadas !== 1) {
            throw new Error('Nenhum animal foi atualizado.');
        }
        alert('Animal atualizado com sucesso.');
    } catch (error) {
        alert(error.message || 'Erro ao atualizar animal.');
    } finally {
        btnAtualizar.disabled = false;
    }
}

//remove um animal do servidor via DELETE após confirmação
async function vwDeleteAnimal() {
    var form = document.getElementById('frmAnimais');
    var btnRemover = document.getElementById('btnRemoverAnimal');
    if (btnRemover.disabled) {
        return;
    }

    //exibe alerta de confirmação antes de excluir
    if (!window.confirm('Confirma a remoção deste animal?')) {
        return;
    }
    try {
        var animalId = document.getElementById('animalid').value;
        var servidorDw3 = form.dataset.servidorDw3;
        if (!animalId || !/^\d+$/.test(animalId) || Number(animalId) <= 0) {
            throw new Error('ID do animal invalido.');
        }
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        btnRemover.disabled = true;

        //envia a requisição DELETE para apagar o registro
        var response = await fetch(servidorDw3 + '/deleteAnimal/' + encodeURIComponent(animalId), {
            method: 'DELETE',
            headers: dw3MontarHeadersAutenticacao()
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel remover o animal.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok') {
            throw new Error(data.status || 'Nao foi possivel remover o animal.');
        }
        if (data.linhasAfetadas !== 1) {
            throw new Error('Nenhum animal foi removido.');
        }
        window.location.href = '/animais';
    } catch (error) {
        alert(error.message || 'Erro ao remover animal.');
    } finally {
        btnRemover.disabled = false;
    }
}
