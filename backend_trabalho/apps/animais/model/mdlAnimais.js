const db = require("../../../database/databaseconfig"); // importa a conexao com o banco de dados

const GetAllAnimais = async () => { // busca todos os animais ativos (removido = false)
    return (
        await db.query(
            "SELECT * FROM animal WHERE removido = false ORDER BY nome ASC"
        )
    ).rows;
};

const GetAnimalByID = async (animalIDPar) => { // busca um animal especifico pelo id (removido = false)
    return (
        await db.query(
            "SELECT * FROM animal WHERE animalid = $1 AND removido = false ORDER BY nome ASC",
            [animalIDPar]
        )
    ).rows;
};

const InsertAnimal = async (animalREGPar) => { // insere um novo animal no banco
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "INSERT INTO animal (nome, datanasc, removido) " +
                "VALUES ($1, $2, $3)",
                [
                    animalREGPar.nome,
                    animalREGPar.datanasc,
                    animalREGPar.removido !== undefined ? animalREGPar.removido : false,
                ]
            )
        ).rowCount;
    } catch (error) { // captura erros caso a insercao falhe
        msg = "[mdlAnimais|InsertAnimal] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

const UpdateAnimal = async (animalIDPar, animalREGPar) => { // atualiza um animal existente pelo id
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "UPDATE animal SET " +
                "nome = $2, " +
                "datanasc = $3, " +
                "removido = $4 " +
                "WHERE animalid = $1",
                [
                    animalIDPar,
                    animalREGPar.nome,
                    animalREGPar.datanasc,
                    animalREGPar.removido !== undefined ? animalREGPar.removido : false,
                ]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlAnimais|UpdateAnimal] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

const DeleteAnimal = async (animalIDPar) => { // executa o soft delete marcando removido = true
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "UPDATE animal SET removido = true WHERE animalid = $1",
                [animalIDPar]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlAnimais|DeleteAnimal] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

module.exports = {
    GetAllAnimais,
    GetAnimalByID,
    InsertAnimal,
    UpdateAnimal,
    DeleteAnimal,
};
