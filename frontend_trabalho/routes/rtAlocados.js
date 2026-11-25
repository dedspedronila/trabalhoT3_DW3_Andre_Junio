//cria express e o router para criar as rotas
var express = require('express');
var router = express.Router();

//pega a rota /alocados e inicializa no site
router.get('/', function (req, res) {
    res.render('alocados/vwLstAlocados', {
        title: 'Alocados | AgroPastejo',
        showNavbar: true,
        activeMenu: 'alocados',
        servidorDw3: process.env.SERVIDOR_DW3 // É necessário, pois, o front em html não acesso ao arquivo .env
    });
});

//define uma rota GET para o caminho '/form' dentro de alocados (ex: /alocados/form)
router.get('/form', function (req, res) {

    //renderiza o template HTML do formulário de alocados
    res.render('alocados/vwFormAlocados', {
        title: 'Formulario de alocados | AgroPastejo',
        showNavbar: true,
        activeMenu: 'alocados',
        servidorDw3: process.env.SERVIDOR_DW3
    });
});

//exporta para termos o acesso ao arquivo
module.exports = router;
