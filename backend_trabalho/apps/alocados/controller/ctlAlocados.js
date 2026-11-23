const mdlAlocados = require("../model/mdlAlocados"); // importa as funcoes de banco do model de alocados

const GetAllAlocados = (req, res) => // rota para listar todas as alocacoes
    (async () => {
        try {
            let registro = await mdlAlocados.GetAllAlocados();
            for (let i = 0; i < registro.length; i++) {
                const row = registro[i];
                if (row.datainicio instanceof Date) {
                    row.datainicio = row.datainicio.toISOString().split('T')[0];
                }
                if (row.datafinal instanceof Date) {
                    row.datafinal = row.datafinal.toISOString().split('T')[0];
                }
            }
            res.json({ status: "ok", registro: registro });
        } catch (error) {
            res.status(500).json({ status: "erro", message: error.message });
        }
    })();

const GetAlocadoByID = (req, res) => // rota para buscar uma alocacao pelo id
    (async () => {
        try {
            const alocadoID = parseInt(req.params.id || req.params.alocadoid);
            let registro = await mdlAlocados.GetAlocadoByID(alocadoID);
            if (registro.length > 0) {
                if (registro[0].datainicio instanceof Date) {
                    registro[0].datainicio = registro[0].datainicio.toISOString().split('T')[0];
                }
                if (registro[0].datafinal instanceof Date) {
                    registro[0].datafinal = registro[0].datafinal.toISOString().split('T')[0];
                }
            }
            res.json({ status: "ok", registro: registro });
        } catch (error) {
            res.status(500).json({ status: "erro", message: error.message });
        }
    })();

const InsertAlocado = (request, res) => // rota para cadastrar uma nova alocacao
    (async () => {
        try {
            const alocadoREG = request.body;
            let { msg, linhasAfetadas } = await mdlAlocados.InsertAlocado(alocadoREG);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

const UpdateAlocado = (request, res) => // rota para atualizar uma alocacao existente
    (async () => {
        try {
            const alocadoID = parseInt(request.params.id || request.params.alocadoid);
            const alocadoREG = request.body;
            let { msg, linhasAfetadas } = await mdlAlocados.UpdateAlocado(alocadoID, alocadoREG);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

const DeleteAlocado = (request, res) => // rota para apagar logicamente a alocacao (soft delete)
    (async () => {
        try {
            const alocadoID = parseInt(request.params.id || request.params.alocadoid);
            let { msg, linhasAfetadas } = await mdlAlocados.DeleteAlocado(alocadoID);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

module.exports = {
    GetAllAlocados,
    GetAlocadoByID,
    InsertAlocado,
    UpdateAlocado,
    DeleteAlocado,
};
