const db = require("../../../database/databaseconfig"); // importa a conexao com o banco de dados

const GetAllPastos = async () => { // busca todos os pastos ativos (removido = false)
    return (
        await db.query(
            "SELECT * FROM pasto WHERE removido = false ORDER BY descricao ASC"
        )
    ).rows;
};

const GetPastoByID = async (pastoIDPar) => { // busca um pasto especifico pelo id (removido = false)
    return (
        await db.query(
            "SELECT * FROM pasto WHERE pastoid = $1 AND removido = false ORDER BY descricao ASC",
            [pastoIDPar]
        )
    ).rows;
};

const InsertPasto = async (pastoREGPar) => { // insere um novo pasto no banco
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "INSERT INTO pasto (descricao, areatotal, removido) " +
                "VALUES ($1, $2, $3)",
                [
                    pastoREGPar.descricao,
                    pastoREGPar.areatotal !== undefined ? pastoREGPar.areatotal : 0.00,
                    pastoREGPar.removido !== undefined ? pastoREGPar.removido : false,
                ]
            )
        ).rowCount;
    } catch (error) { // captura erros caso a insercao falhe
        msg = "[mdlPastos|InsertPasto] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

const UpdatePasto = async (pastoIDPar, pastoREGPar) => { // atualiza um pasto existente pelo id
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "UPDATE pasto SET " +
                "descricao = $2, " +
                "areatotal = $3, " +
                "removido = $4 " +
                "WHERE pastoid = $1",
                [
                    pastoIDPar,
                    pastoREGPar.descricao,
                    pastoREGPar.areatotal !== undefined ? pastoREGPar.areatotal : 0.00,
                    pastoREGPar.removido !== undefined ? pastoREGPar.removido : false,
                ]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlPastos|UpdatePasto] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

const DeletePasto = async (pastoIDPar) => { // executa o soft delete marcando removido = true
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "UPDATE pasto SET removido = true WHERE pastoid = $1",
                [pastoIDPar]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlPastos|DeletePasto] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

module.exports = {
    GetAllPastos,
    GetPastoByID,
    InsertPasto,
    UpdatePasto,
    DeletePasto,
};
