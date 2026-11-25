//cria express e o router para criar as rotas
var express = require('express');
var router = express.Router();

//pega a rota /piquetes e inicializa no site
router.get('/', function (req, res) {
    res.render('piquetes/vwLstPiquetes', {
        title: 'Piquetes | AgroPastejo',
        showNavbar: true,
        activeMenu: 'piquetes',
        servidorDw3: process.env.SERVIDOR_DW3 // É necessário, pois, o front em html não acesso ao arquivo .env
    });
});

//define uma rota GET para o caminho '/form' dentro de piquetes (ex: /piquetes/form)
router.get('/form', function (req, res) {

    //renderiza o template HTML do formulário de piquetes
    res.render('piquetes/vwFormPiquetes', {
        title: 'Formulario de piquetes | AgroPastejo',
        showNavbar: true,
        activeMenu: 'piquetes',
        servidorDw3: process.env.SERVIDOR_DW3
    });
});

//exporta para termos o acesso ao arquivo
module.exports = router;
