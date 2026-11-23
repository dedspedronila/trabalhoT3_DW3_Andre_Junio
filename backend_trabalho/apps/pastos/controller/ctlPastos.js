const mdlPastos = require("../model/mdlPastos"); // importa as funcoes de banco do model de pastos

const GetAllPastos = (req, res) => // rota para listar todos os pastos
    (async () => {
        try {
            let registro = await mdlPastos.GetAllPastos();
            res.json({ status: "ok", registro: registro });
        } catch (error) {
            res.status(500).json({ status: "erro", message: error.message });
        }
    })();

const GetPastoByID = (req, res) => // rota para buscar um pasto pelo id
    (async () => {
        try {
            const pastoID = parseInt(req.params.id || req.params.pastoid);
            let registro = await mdlPastos.GetPastoByID(pastoID);
            res.json({ status: "ok", registro: registro });
        } catch (error) {
            res.status(500).json({ status: "erro", message: error.message });
        }
    })();

const InsertPasto = (request, res) => // rota para cadastrar um novo pasto
    (async () => {
        try {
            const pastoREG = request.body;
            let { msg, linhasAfetadas } = await mdlPastos.InsertPasto(pastoREG);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

const UpdatePasto = (request, res) => // rota para atualizar um pasto existente
    (async () => {
        try {
            const pastoID = parseInt(request.params.id || request.params.pastoid);
            const pastoREG = request.body;
            let { msg, linhasAfetadas } = await mdlPastos.UpdatePasto(pastoID, pastoREG);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

const DeletePasto = (request, res) => // rota para apagar logicamente o pasto (soft delete)
    (async () => {
        try {
            const pastoID = parseInt(request.params.id || request.params.pastoid);
            let { msg, linhasAfetadas } = await mdlPastos.DeletePasto(pastoID);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

module.exports = {
    GetAllPastos,
    GetPastoByID,
    InsertPasto,
    UpdatePasto,
    DeletePasto,
};
