//ao entrar na pagina carrega a listagem de pastos
document.addEventListener('DOMContentLoaded', function() {
    if (!dw3IsLogged()) {
        return; //sai se não estiver logado
    }
    var listagem = document.getElementById('pastosListagem');
    var alertBox = document.getElementById('pastosAlert');
    if (!listagem) {
        return;
    }
    var servidorDw3 = listagem.dataset.servidorDw3;
    configurarOperacoesPastos(alertBox);
    carregarPastos(servidorDw3, alertBox);
});

//requisição GET para buscar todos os pastos cadastrados no servidor
async function carregarPastos(servidorDw3, alertBox) {
    try {
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        var response = await fetch(servidorDw3 + '/getAllPastos', {
            headers: dw3MontarHeadersAutenticacao()
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel carregar a lista de pastos.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }

        //inicializa a tabela com os registros obtidos
        inicializarTabelaPastos(data.registro);
    } catch (error) {
        exibirErro(alertBox, error.message || 'Erro ao carregar pastos.');
        inicializarTabelaPastos([]); //inicializa tabela vazia em caso de erro
    }
}

//configura o plugin DataTable preenchendo as colunas, formatação numérica e botões de ação
function inicializarTabelaPastos(pastos) {
    new DataTable('#tblPastos', {
        data: pastos,
        columns: [
            { data: 'pastoid', defaultContent: '' },
            { data: 'descricao', defaultContent: '' },
            {
                data: 'areatotal',
                defaultContent: '',
                render: function(data) {
                    if (data === null || data === undefined || data === '') {
                        return '';
                    }
                    //formata a área total com duas casas decimais
                    return Number(data).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    });
                }
            },
            {
                data: null,
                orderable: false,
                searchable: false,
                render: function(data, type, row) {
                    if (type !== 'display') {
                        return '';
                    }
                    var pastoId = escaparHtml(row.pastoid || '');
                    //renderiza os botões de visualizar, atualizar e remover em cada linha da tabela
                    return [
                        '<div class="btn-group btn-group-sm" role="group" aria-label="Operacoes do pasto">',
                        '<button class="btn btn-outline-success" type="button" data-action="visualizar" data-pastoid="' + pastoId + '" title="Visualizar" aria-label="Visualizar"><i class="bi bi-eye"></i></button>',
                        '<button class="btn btn-outline-secondary" type="button" data-action="atualizar" data-pastoid="' + pastoId + '" title="Atualizar" aria-label="Atualizar"><i class="bi bi-pencil-square"></i></button>',
                        '<button class="btn btn-outline-danger" type="button" data-action="remover" data-pastoid="' + pastoId + '" title="Remover" aria-label="Remover"><i class="bi bi-trash"></i></button>',
                        '</div>'
                    ].join('');
                }
            }
        ],

        //traduções da interface do DataTable para o português
        language: {
            emptyTable: 'Nenhum pasto cadastrado.',
            info: 'Mostrando _START_ ate _END_ de _TOTAL_ registros',
            infoEmpty: 'Mostrando 0 ate 0 de 0 registros',
            infoFiltered: '(filtrado de _MAX_ registros no total)',
            lengthMenu: 'Mostrar _MENU_ registros',
            loadingRecords: 'Carregando...',
            processing: 'Processando...',
            search: 'Pesquisar:',
            zeroRecords: 'Nenhum registro encontrado',
            paginate: {
                first: 'Primeiro',
                last: 'Ultimo',
                next: 'Proximo',
                previous: 'Anterior'
            }
        }
    });
}

//configura os cliques nos botões da tabela para redirecionar para o formulário com a operação correta
function configurarOperacoesPastos(alertBox) {
    var tabela = document.getElementById('tblPastos');
    if (!tabela) {
        return;
    }
    tabela.addEventListener('click', function(event) {
        var botao = event.target.closest('button[data-action][data-pastoid]');
        if (!botao) {
            return;
        }
        var action = botao.dataset.action;
        var pastoId = botao.dataset.pastoid;

        //redireciona para visualização ('Re')
        if (action === 'visualizar') {
            window.location.href = '/pastos/form?oper=Re&pastoId=' + encodeURIComponent(pastoId);
            return;
        }

        //redireciona para atualização ('Up')
        if (action === 'atualizar') {
            window.location.href = '/pastos/form?oper=Up&pastoId=' + encodeURIComponent(pastoId);
            return;
        }

        //redireciona para remoção ('De')
        if (action === 'remover') {
            window.location.href = '/pastos/form?oper=De&pastoId=' + encodeURIComponent(pastoId);
        }
    });
}

//exibe uma mensagem de aviso/informação na tela
function exibirAviso(alertBox, mensagem) {
    if (!alertBox) {
        return;
    }
    alertBox.textContent = mensagem;
    alertBox.classList.remove('alert-danger');
    alertBox.classList.add('alert-info');
    alertBox.classList.remove('d-none');
}

//escapa caracteres especiais do HTML para evitar falhas de segurança
function escaparHtml(valor) {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

//exibe uma mensagem de erro na tela
function exibirErro(alertBox, mensagem) {
    if (!alertBox) {
        return;
    }
    alertBox.textContent = mensagem;
    alertBox.classList.remove('alert-info');
    alertBox.classList.add('alert-danger');
    alertBox.classList.remove('d-none');
}
