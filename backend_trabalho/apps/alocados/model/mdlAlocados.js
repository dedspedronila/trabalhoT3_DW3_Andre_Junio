const db = require("../../../database/databaseconfig"); // importa o modulo de conexao com o banco de dados

const GetAllAlocados = async () => { // busca todas as alocacoes ativas (removido = false)
    return (
        await db.query(
            "SELECT alocado.*, " +
            "(SELECT nome FROM animal WHERE animalid = alocado.animalidifk) AS nome_animal, " +
            "(SELECT descricao FROM piquete WHERE piqueteid = alocado.piqueteidfk) AS descricao_piquete " +
            "FROM alocado WHERE removido = false ORDER BY datainicio DESC, alocadoid DESC"
        )
    ).rows;
};

const GetAlocadoByID = async (alocadoIDPar) => { // busca uma alocacao especifica pelo id (removido = false)
    return (
        await db.query(
            "SELECT alocado.*, " +
            "(SELECT nome FROM animal WHERE animalid = alocado.animalidifk) AS nome_animal, " +
            "(SELECT descricao FROM piquete WHERE piqueteid = alocado.piqueteidfk) AS descricao_piquete " +
            "FROM alocado WHERE alocadoid = $1 AND removido = false",
            [alocadoIDPar]
        )
    ).rows;
};

const InsertAlocado = async (alocadoREGPar) => { // cadastra uma nova alocacao de animal em piquete
    let linhasAfetadas;
    let msg = "ok";
    try {
        const animalId = alocadoREGPar.animalidifk !== undefined ? alocadoREGPar.animalidifk : alocadoREGPar.animalidfk;
        const piqueteId = alocadoREGPar.piqueteidfk;

        linhasAfetadas = (
            await db.query(
                "INSERT INTO alocado (animalidifk, piqueteidfk, datainicio, datafinal, removido) " +
                "VALUES ($1, $2, $3, $4, $5)",
                [
                    animalId,
                    piqueteId,
                    alocadoREGPar.datainicio,
                    alocadoREGPar.datafinal || null,
                    alocadoREGPar.removido !== undefined ? alocadoREGPar.removido : false,
                ]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlAlocados|InsertAlocado] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

const UpdateAlocado = async (alocadoIDPar, alocadoREGPar) => { // atualiza uma alocacao existente pelo id
    let linhasAfetadas;
    let msg = "ok";
    try {
        const animalId = alocadoREGPar.animalidifk !== undefined ? alocadoREGPar.animalidifk : alocadoREGPar.animalidfk;
        const piqueteId = alocadoREGPar.piqueteidfk;

        linhasAfetadas = (
            await db.query(
                "UPDATE alocado SET " +
                "animalidifk = $2, " +
                "piqueteidfk = $3, " +
                "datainicio = $4, " +
                "datafinal = $5, " +
                "removido = $6 " +
                "WHERE alocadoid = $1",
                [
                    alocadoIDPar,
                    animalId,
                    piqueteId,
                    alocadoREGPar.datainicio,
                    alocadoREGPar.datafinal || null,
                    alocadoREGPar.removido !== undefined ? alocadoREGPar.removido : false,
                ]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlAlocados|UpdateAlocado] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

const DeleteAlocado = async (alocadoIDPar) => { // efetua o soft delete marcando removido = true
    let linhasAfetadas;
    let msg = "ok";
    try {
        linhasAfetadas = (
            await db.query(
                "UPDATE alocado SET removido = true WHERE alocadoid = $1",
                [alocadoIDPar]
            )
        ).rowCount;
    } catch (error) {
        msg = "[mdlAlocados|DeleteAlocado] " + (error.detail || error.message);
        linhasAfetadas = -1;
    }
    return { msg, linhasAfetadas };
};

module.exports = {
    GetAllAlocados,
    GetAlocadoByID,
    InsertAlocado,
    UpdateAlocado,
    DeleteAlocado,
};
