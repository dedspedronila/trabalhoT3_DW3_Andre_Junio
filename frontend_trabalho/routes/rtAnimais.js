//cria express e o router para criar as rotas
var express = require('express');
var router = express.Router();

//pega a rota /animais e inicializa no site
router.get('/', function (req, res) {
    res.render('animais/vwLstAnimais', {
        title: 'Animais | AgroPastejo',
        showNavbar: true,
        activeMenu: 'animais',
        servidorDw3: process.env.SERVIDOR_DW3 //puxa do back a conexão
    });
});

//define uma rota GET para o caminho '/form' (ex: /animais/form)
router.get('/form', function (req, res) {

    //renderiza o template HTML do formulário de animais
    res.render('animais/vwFormAnimais', {
        title: 'Formulario de animais | AgroPastejo',
        showNavbar: true,
        activeMenu: 'animais',
        servidorDw3: process.env.SERVIDOR_DW3
    });
});

//exporta para termos o acesso ao arquivo
module.exports = router;
