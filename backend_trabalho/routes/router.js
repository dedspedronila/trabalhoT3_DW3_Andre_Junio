const express = require("express");
const routerApp = express.Router(); // instancia o roteador do express

const appLogin = require("../apps/login/controller/ctlLogin"); // controller de autenticacao e login
const appPastos = require("../apps/pastos/controller/ctlPastos"); // controller do modulo de pastos
const appPiquetes = require("../apps/piquetes/controller/ctlPiquetes"); // controller do modulo de piquetes
const appAnimais = require("../apps/animais/controller/ctlAnimais"); // controller do modulo de animais
const appAlocados = require("../apps/alocados/controller/ctlAlocados"); // controller do modulo de alocados

routerApp.use((req, res, next) => { // middleware intermediario para interceptar as requisicoes do roteador
    next();
});

// Rota raiz para verificacao de status da API
routerApp.get("/", (req, res) => {
    res.json({
        app: "ERP Pastejo Rotacionado - Backend API",
        status: "online",
        disciplina: "Desenvolvimento Web III",
        rotas_principais: {
            auth: ["/Login", "/Logout"],
            pastos: [
                "GET /getAllPastos",
                "GET /getPastoByID/:id",
                "POST /insertPasto",
                "PUT /updatePasto/:id",
                "DELETE /deletePasto/:id"
            ],
            piquetes: [
                "GET /getAllPiquetes",
                "GET /getPiqueteByID/:id",
                "POST /insertPiquete",
                "PUT /updatePiquete/:id",
                "DELETE /deletePiquete/:id"
            ],
            animais: [
                "GET /getAllAnimais",
                "GET /getAnimalByID/:id",
                "POST /insertAnimal",
                "PUT /updateAnimal/:id",
                "DELETE /deleteAnimal/:id"
            ],
            alocados: [
                "GET /getAllAlocados",
                "GET /getAlocadoByID/:id",
                "POST /insertAlocado",
                "PUT /updateAlocado/:id",
                "DELETE /deleteAlocado/:id"
            ]
        }
    });
});

// ==========================================
// Rotas de Autenticacao (Publicas)
// ==========================================
routerApp.post("/Login", appLogin.Login);
routerApp.post("/Logout", appLogin.Logout);

// ==========================================
// Rotas de Pastos (Protegidas por JWT)
// Suporta camelCase e PascalCase para compatibilidade
// ==========================================
routerApp.get("/getAllPastos", appLogin.AutenticaJWT, appPastos.GetAllPastos);
routerApp.get("/GetAllPastos", appLogin.AutenticaJWT, appPastos.GetAllPastos);

routerApp.get("/getPastoByID/:id", appLogin.AutenticaJWT, appPastos.GetPastoByID);
routerApp.get("/GetPastoByID/:id", appLogin.AutenticaJWT, appPastos.GetPastoByID);

routerApp.post("/insertPasto", appLogin.AutenticaJWT, appPastos.InsertPasto);
routerApp.post("/InsertPasto", appLogin.AutenticaJWT, appPastos.InsertPasto);

routerApp.put("/updatePasto/:id", appLogin.AutenticaJWT, appPastos.UpdatePasto);
routerApp.put("/UpdatePasto/:id", appLogin.AutenticaJWT, appPastos.UpdatePasto);

routerApp.delete("/deletePasto/:id", appLogin.AutenticaJWT, appPastos.DeletePasto);
routerApp.delete("/DeletePasto/:id", appLogin.AutenticaJWT, appPastos.DeletePasto);

// ==========================================
// Rotas de Piquetes (Protegidas por JWT)
// Suporta camelCase e PascalCase para compatibilidade
// ==========================================
routerApp.get("/getAllPiquetes", appLogin.AutenticaJWT, appPiquetes.GetAllPiquetes);
routerApp.get("/GetAllPiquetes", appLogin.AutenticaJWT, appPiquetes.GetAllPiquetes);

routerApp.get("/getPiqueteByID/:id", appLogin.AutenticaJWT, appPiquetes.GetPiqueteByID);
routerApp.get("/GetPiqueteByID/:id", appLogin.AutenticaJWT, appPiquetes.GetPiqueteByID);

routerApp.post("/insertPiquete", appLogin.AutenticaJWT, appPiquetes.InsertPiquete);
routerApp.post("/InsertPiquete", appLogin.AutenticaJWT, appPiquetes.InsertPiquete);

routerApp.put("/updatePiquete/:id", appLogin.AutenticaJWT, appPiquetes.UpdatePiquete);
routerApp.put("/UpdatePiquete/:id", appLogin.AutenticaJWT, appPiquetes.UpdatePiquete);

routerApp.delete("/deletePiquete/:id", appLogin.AutenticaJWT, appPiquetes.DeletePiquete);
routerApp.delete("/DeletePiquete/:id", appLogin.AutenticaJWT, appPiquetes.DeletePiquete);

// ==========================================
// Rotas de Animais (Protegidas por JWT)
// Suporta camelCase e PascalCase para compatibilidade
// ==========================================
routerApp.get("/getAllAnimais", appLogin.AutenticaJWT, appAnimais.GetAllAnimais);
routerApp.get("/GetAllAnimais", appLogin.AutenticaJWT, appAnimais.GetAllAnimais);

routerApp.get("/getAnimalByID/:id", appLogin.AutenticaJWT, appAnimais.GetAnimalByID);
routerApp.get("/GetAnimalByID/:id", appLogin.AutenticaJWT, appAnimais.GetAnimalByID);

routerApp.post("/insertAnimal", appLogin.AutenticaJWT, appAnimais.InsertAnimal);
routerApp.post("/InsertAnimal", appLogin.AutenticaJWT, appAnimais.InsertAnimal);

routerApp.put("/updateAnimal/:id", appLogin.AutenticaJWT, appAnimais.UpdateAnimal);
routerApp.put("/UpdateAnimal/:id", appLogin.AutenticaJWT, appAnimais.UpdateAnimal);

routerApp.delete("/deleteAnimal/:id", appLogin.AutenticaJWT, appAnimais.DeleteAnimal);
routerApp.delete("/DeleteAnimal/:id", appLogin.AutenticaJWT, appAnimais.DeleteAnimal);

// ==========================================
// Rotas de Alocados (Protegidas por JWT)
// Suporta camelCase e PascalCase para compatibilidade
// ==========================================
routerApp.get("/getAllAlocados", appLogin.AutenticaJWT, appAlocados.GetAllAlocados);
routerApp.get("/GetAllAlocados", appLogin.AutenticaJWT, appAlocados.GetAllAlocados);

routerApp.get("/getAlocadoByID/:id", appLogin.AutenticaJWT, appAlocados.GetAlocadoByID);
routerApp.get("/GetAlocadoByID/:id", appLogin.AutenticaJWT, appAlocados.GetAlocadoByID);

routerApp.post("/insertAlocado", appLogin.AutenticaJWT, appAlocados.InsertAlocado);
routerApp.post("/InsertAlocado", appLogin.AutenticaJWT, appAlocados.InsertAlocado);

routerApp.put("/updateAlocado/:id", appLogin.AutenticaJWT, appAlocados.UpdateAlocado);
routerApp.put("/UpdateAlocado/:id", appLogin.AutenticaJWT, appAlocados.UpdateAlocado);

routerApp.delete("/deleteAlocado/:id", appLogin.AutenticaJWT, appAlocados.DeleteAlocado);
routerApp.delete("/DeleteAlocado/:id", appLogin.AutenticaJWT, appAlocados.DeleteAlocado);

module.exports = routerApp;
