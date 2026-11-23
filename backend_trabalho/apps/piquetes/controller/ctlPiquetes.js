const mdlPiquetes = require("../model/mdlPiquetes"); // importa as funcoes de banco do model de piquetes

const GetAllPiquetes = (req, res) => // rota para listar todos os piquetes
    (async () => {
        try {
            let registro = await mdlPiquetes.GetAllPiquetes();
            res.json({ status: "ok", registro: registro });
        } catch (error) {
            res.status(500).json({ status: "erro", message: error.message });
        }
    })();

const GetPiqueteByID = (req, res) => // rota para buscar um piquete pelo id
    (async () => {
        try {
            const piqueteID = parseInt(req.params.id || req.params.piqueteid);
            let registro = await mdlPiquetes.GetPiqueteByID(piqueteID);
            res.json({ status: "ok", registro: registro });
        } catch (error) {
            res.status(500).json({ status: "erro", message: error.message });
        }
    })();

const InsertPiquete = (request, res) => // rota para cadastrar um novo piquete
    (async () => {
        try {
            const piqueteREG = request.body;
            let { msg, linhasAfetadas } = await mdlPiquetes.InsertPiquete(piqueteREG);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

const UpdatePiquete = (request, res) => // rota para atualizar um piquete existente
    (async () => {
        try {
            const piqueteID = parseInt(request.params.id || request.params.piqueteid);
            const piqueteREG = request.body;
            let { msg, linhasAfetadas } = await mdlPiquetes.UpdatePiquete(piqueteID, piqueteREG);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

const DeletePiquete = (request, res) => // rota para apagar logicamente o piquete (soft delete)
    (async () => {
        try {
            const piqueteID = parseInt(request.params.id || request.params.piqueteid);
            let { msg, linhasAfetadas } = await mdlPiquetes.DeletePiquete(piqueteID);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

module.exports = {
    GetAllPiquetes,
    GetPiqueteByID,
    InsertPiquete,
    UpdatePiquete,
    DeletePiquete,
};
