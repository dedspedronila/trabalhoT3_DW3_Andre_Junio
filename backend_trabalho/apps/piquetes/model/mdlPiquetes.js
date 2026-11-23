const db = require("../../../database/databaseconfig"); // importa a conexao com o banco de dados

const GetAllPiquetes = async () => { // busca todos os piquetes ativos (removido = false)
    return (
        await db.query(
            "SELECT piquete.*, " +
            "(SELECT descricao FROM pasto WHERE pastoid = piquete.pastoidfk) AS descricao_pasto " +
            "FROM piquete WHERE removido = false ORDER BY descricao ASC"
        )
    ).rows;
};

const GetPiqueteByID = async (piqueteIDPar) => { // busca um piquete especifico pelo id (removido = false)
    return (
        await db.query(
            "SELECT piquete.*, " +
            "(SELECT descricao FROM pasto WHERE pastoid = piquete.pastoidfk) AS descricao_pasto " +
            "FROM piquete WHERE piqueteid = $1 AND removido = false",
            [piqueteIDPar]
        )
    ).rows;
};

const InsertPiquete = async (piqueteREGPar) => { // insere um novo piquete no banco
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "INSERT INTO piquete (descricao, latitude, longitude, pastoidfk, removido) " +
                "VALUES ($1, $2, $3, $4, $5)",
                [
                    piqueteREGPar.descricao,
                    piqueteREGPar.latitude,
                    piqueteREGPar.longitude,
                    piqueteREGPar.pastoidfk,
                    piqueteREGPar.removido !== undefined ? piqueteREGPar.removido : false,
                ]
            )
        ).rowCount;
    } catch (error) { // captura erros caso a insercao falhe
        msg = "[mdlPiquetes|InsertPiquete] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

const UpdatePiquete = async (piqueteIDPar, piqueteREGPar) => { // atualiza um piquete existente pelo id
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "UPDATE piquete SET " +
                "descricao = $2, " +
                "latitude = $3, " +
                "longitude = $4, " +
                "pastoidfk = $5, " +
                "removido = $6 " +
                "WHERE piqueteid = $1",
                [
                    piqueteIDPar,
                    piqueteREGPar.descricao,
                    piqueteREGPar.latitude,
                    piqueteREGPar.longitude,
                    piqueteREGPar.pastoidfk,
                    piqueteREGPar.removido !== undefined ? piqueteREGPar.removido : false,
                ]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlPiquetes|UpdatePiquete] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

const DeletePiquete = async (piqueteIDPar) => { // executa o soft delete marcando removido = true
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "UPDATE piquete SET removido = true WHERE piqueteid = $1",
                [piqueteIDPar]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlPiquetes|DeletePiquete] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

module.exports = {
    GetAllPiquetes,
    GetPiqueteByID,
    InsertPiquete,
    UpdatePiquete,
    DeletePiquete,
};
