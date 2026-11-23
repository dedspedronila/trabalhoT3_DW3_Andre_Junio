-- Habilita a extensao pgcrypto para uso de funcoes de hash/criptografia
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ========================================================
-- Tabela de Autenticacao: usuarios
-- ========================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id bigserial CONSTRAINT pk_usuarios PRIMARY KEY,
    username varchar(20) UNIQUE NOT NULL,
    password text NOT NULL,
    removido boolean DEFAULT false
);

-- Insere usuarios padrao de teste (senhas criptografadas com blowfish / bcrypt)
INSERT INTO usuarios (username, password, removido) VALUES
    ('admin', crypt('admin', gen_salt('bf')), false),
    ('qwe', crypt('qwe', gen_salt('bf')), false)
ON CONFLICT (username) DO NOTHING;

-- ========================================================
-- Tabela 1: pasto
-- ========================================================
CREATE TABLE IF NOT EXISTS pasto (
    pastoid bigserial CONSTRAINT pk_pasto PRIMARY KEY,
    descricao varchar(100) NOT NULL,
    areatotal numeric(10,2) NOT NULL DEFAULT 0.00,
    removido boolean DEFAULT false
);

INSERT INTO pasto (descricao, areatotal, removido) VALUES
    ('Pasto Norte - Mombaça', 15.50, false),
    ('Pasto Sul - Braquiária', 22.00, false),
    ('Pasto Colina - Tifton 85', 8.75, false)
ON CONFLICT DO NOTHING;

-- ========================================================
-- Tabela 2: piquete
-- Relacionamento 1:N com pasto
-- ========================================================
CREATE TABLE IF NOT EXISTS piquete (
    piqueteid bigserial CONSTRAINT pk_piquete PRIMARY KEY,
    descricao varchar(100) NOT NULL,
    latitude numeric(10,7) NOT NULL,
    longitude numeric(10,7) NOT NULL,
    pastoidfk bigint NOT NULL CONSTRAINT fk_piquete_pasto REFERENCES pasto(pastoid),
    removido boolean DEFAULT false
);

INSERT INTO piquete (descricao, latitude, longitude, pastoidfk, removido) VALUES
    ('Piquete N1', -20.4231500, -49.9712300, 1, false),
    ('Piquete N2', -20.4245000, -49.9725000, 1, false),
    ('Piquete S1', -20.4310000, -49.9801000, 2, false),
    ('Piquete S2', -20.4325000, -49.9818000, 2, false)
ON CONFLICT DO NOTHING;

-- ========================================================
-- Tabela 3: animal
-- ========================================================
CREATE TABLE IF NOT EXISTS animal (
    animalid bigserial CONSTRAINT pk_animal PRIMARY KEY,
    nome varchar(100) NOT NULL,
    datanasc date NOT NULL,
    removido boolean DEFAULT false
);

INSERT INTO animal (nome, datanasc, removido) VALUES
    ('Touro Nelore Barão 01', '2022-03-15', false),
    ('Vaca Holandesa Estrela 12', '2021-08-20', false),
    ('Novilha Angus Mimosa 07', '2023-01-10', false),
    ('Bezerro Nelore Campeão 45', '2024-05-02', false)
ON CONFLICT DO NOTHING;

-- ========================================================
-- Tabela 4: alocado (Relacionamento N:N entre animal e piquete)
-- ========================================================
CREATE TABLE IF NOT EXISTS alocado (
    alocadoid bigserial CONSTRAINT pk_alocado PRIMARY KEY,
    animalidifk bigint NOT NULL CONSTRAINT fk_alocado_animal REFERENCES animal(animalid),
    piqueteidfk bigint NOT NULL CONSTRAINT fk_alocado_piquete REFERENCES piquete(piqueteid),
    datainicio date NOT NULL,
    datafinal date,
    removido boolean DEFAULT false
);

INSERT INTO alocado (animalidifk, piqueteidfk, datainicio, datafinal, removido) VALUES
    (1, 1, '2026-03-01', '2026-03-10', false),
    (2, 1, '2026-03-01', '2026-03-10', false),
    (1, 2, '2026-03-11', NULL, false),
    (3, 3, '2026-03-05', NULL, false)
ON CONFLICT DO NOTHING;
