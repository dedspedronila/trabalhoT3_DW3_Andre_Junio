const mdlAnimais = require("../model/mdlAnimais"); // importa as funcoes de banco do model de animais

const GetAllAnimais = (req, res) => // rota para listar todos os animais
    (async () => {
        try {
            let registro = await mdlAnimais.GetAllAnimais();
            for (let i = 0; i < registro.length; i++) {
                const row = registro[i];
                if (row.datanasc instanceof Date) {
                    row.datanasc = row.datanasc.toISOString().split('T')[0];
                }
            }
            res.json({ status: "ok", registro: registro });
        } catch (error) {
            res.status(500).json({ status: "erro", message: error.message });
        }
    })();

const GetAnimalByID = (req, res) => // rota para buscar um animal pelo id
    (async () => {
        try {
            const animalID = parseInt(req.params.id || req.params.animalid);
            let registro = await mdlAnimais.GetAnimalByID(animalID);
            if (registro.length > 0 && registro[0].datanasc instanceof Date) {
                registro[0].datanasc = registro[0].datanasc.toISOString().split('T')[0];
            }
            res.json({ status: "ok", registro: registro });
        } catch (error) {
            res.status(500).json({ status: "erro", message: error.message });
        }
    })();

const InsertAnimal = (request, res) => // rota para cadastrar um novo animal
    (async () => {
        try {
            const animalREG = request.body;
            let { msg, linhasAfetadas } = await mdlAnimais.InsertAnimal(animalREG);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

const UpdateAnimal = (request, res) => // rota para atualizar um animal existente
    (async () => {
        try {
            const animalID = parseInt(request.params.id || request.params.animalid);
            const animalREG = request.body;
            let { msg, linhasAfetadas } = await mdlAnimais.UpdateAnimal(animalID, animalREG);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

const DeleteAnimal = (request, res) => // rota para apagar logicamente o animal (soft delete)
    (async () => {
        try {
            const animalID = parseInt(request.params.id || request.params.animalid);
            let { msg, linhasAfetadas } = await mdlAnimais.DeleteAnimal(animalID);
            res.json({ status: msg, linhasAfetadas: linhasAfetadas });
        } catch (error) {
            res.status(500).json({ status: error.message, linhasAfetadas: -1 });
        }
    })();

module.exports = {
    GetAllAnimais,
    GetAnimalByID,
    InsertAnimal,
    UpdateAnimal,
    DeleteAnimal,
};
