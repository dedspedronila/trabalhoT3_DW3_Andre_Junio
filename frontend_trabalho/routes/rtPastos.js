//cria express e o router para criar as rotas
var express = require('express');
var router = express.Router();

//pega a rota /pastos e inicializa no site
router.get('/', function (req, res) {
    res.render('pastos/vwLstPastos', {
        title: 'Pastos | AgroPastejo',
        showNavbar: true,
        activeMenu: 'pastos',
        servidorDw3: process.env.SERVIDOR_DW3 //puxa do back a conexão
    });
});

//define uma rota GET para o caminho '/form' (ex: /pastos/form)
router.get('/form', function (req, res) {

    //renderiza o template HTML do formulário de pastos
    res.render('pastos/vwFormPastos', {
        title: 'Formulario de pastos | AgroPastejo',
        showNavbar: true,
        activeMenu: 'pastos',
        servidorDw3: process.env.SERVIDOR_DW3
    });
});

//exporta para termos o acesso ao arquivo
module.exports = router;
