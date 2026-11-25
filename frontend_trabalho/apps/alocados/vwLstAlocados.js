//quando entrar na pagina valida o login, busca os elementos da listagem e inicia o carregamento das 
// alocações
document.addEventListener('DOMContentLoaded', function() {
    if (!dw3IsLogged()) {
        return; //sai se não estiver logado
    }
    var listagem = document.getElementById('alocadosListagem');
    var alertBox = document.getElementById('alocadosAlert');
    if (!listagem) {
        return;
    }
    var servidorDw3 = listagem.dataset.servidorDw3;
    configurarOperacoesAlocados(alertBox);
    carregarAlocados(servidorDw3, alertBox);
});

//faz uma requisição GET para buscar todas as alocações cadastradas no servidor
async function carregarAlocados(servidorDw3, alertBox) {
    try {
        if (!servidorDw3) {
            throw new Error('Endereco do servidor backend nao configurado.');
        }
        var response = await fetch(servidorDw3 + '/getAllAlocados', {
            headers: dw3MontarHeadersAutenticacao()
        });
        if (!response.ok) {
            throw new Error('Nao foi possivel carregar a lista de alocados.');
        }
        var data = await response.json();
        if (data.auth === false) {
            throw new Error(data.message || 'Sessao expirada. Faca login novamente.');
        }
        if (data.status !== 'ok' || !Array.isArray(data.registro)) {
            throw new Error('Resposta invalida do servidor backend.');
        }

        //inicializa a tabela com os registros obtidos
        inicializarTabelaAlocados(data.registro);
    } catch (error) {
        exibirErro(alertBox, error.message || 'Erro ao carregar alocados.');
        inicializarTabelaAlocados([]); //tabela vazia em caso de erro
    }
}

//plugin DataTable preenchendo colunas, formatação de datas e botões de ação
function inicializarTabelaAlocados(alocados) {
    new DataTable('#tblAlocados', {
        data: alocados,
        columns: [
            { data: 'alocadoid', defaultContent: '' },
            { data: 'nome_animal', defaultContent: '' },
            { data: 'descricao_piquete', defaultContent: '' },
            {
                data: 'datainicio',
                defaultContent: '',
                render: function(data) {
                    if (!data) {
                        return '';
                    }
                    //formata a data para o padrão brasileiro (DD/MM/AAAA)
                    return new Date(data.slice(0, 10) + 'T00:00:00').toLocaleDateString('pt-BR');
                }
            },
            {
                data: 'datafinal',
                defaultContent: '',
                render: function(data) {
                    if (!data) {
                        return 'Em andamento';
                    }
                    //formata a data para o padrão brasileiro (DD/MM/AAAA)
                    return new Date(data.slice(0, 10) + 'T00:00:00').toLocaleDateString('pt-BR');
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
                    var alocadoId = escaparHtml(row.alocadoid || '');
                    //renderiza os botões de visualizar, atualizar e remover em cada linha
                    return [
                        '<div class="btn-group btn-group-sm" role="group" aria-label="Operacoes da alocacao">',
                        '<button class="btn btn-outline-success" type="button" data-action="visualizar" data-alocadoid="' + alocadoId + '" title="Visualizar" aria-label="Visualizar"><i class="bi bi-eye"></i></button>',
                        '<button class="btn btn-outline-secondary" type="button" data-action="atualizar" data-alocadoid="' + alocadoId + '" title="Atualizar" aria-label="Atualizar"><i class="bi bi-pencil-square"></i></button>',
                        '<button class="btn btn-outline-danger" type="button" data-action="remover" data-alocadoid="' + alocadoId + '" title="Remover" aria-label="Remover"><i class="bi bi-trash"></i></button>',
                        '</div>'
                    ].join('');
                }
            }
        ],
        //traduções da interface do DataTable para o português
        language: {
            emptyTable: 'Nenhuma alocacao cadastrada.',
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

//configura os cliques nos botões da tabela para redirecionar para o formulário com a operação
// correta
function configurarOperacoesAlocados(alertBox) {
    var tabela = document.getElementById('tblAlocados');
    if (!tabela) {
        return;
    }
    tabela.addEventListener('click', function(event) {
        var botao = event.target.closest('button[data-action][data-alocadoid]');
        if (!botao) {
            return;
        }
        var action = botao.dataset.action;
        var alocadoId = botao.dataset.alocadoid;

        //redireciona para visualização ('Re')
        if (action === 'visualizar') {
            window.location.href = '/alocados/form?oper=Re&alocadoId=' + encodeURIComponent(alocadoId);
            return;
        }

        //redireciona para atualização ('Up')
        if (action === 'atualizar') {
            window.location.href = '/alocados/form?oper=Up&alocadoId=' + encodeURIComponent(alocadoId);
            return;
        }

        //redireciona para remoção ('De')
        if (action === 'remover') {
            window.location.href = '/alocados/form?oper=De&alocadoId=' + encodeURIComponent(alocadoId);
        }
    });
}

//exibe uma mensagem de aviso na tela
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
