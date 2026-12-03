USE facas_db;

-- -----------------------------------------------------
-- Table `Usuario`
-- -----------------------------------------------------
CREATE TABLE `Usuario` (
  `idUsuario` INT NOT NULL AUTO_INCREMENT,
  `Nome` VARCHAR(150) NOT NULL,
  `email` VARCHAR(200) NOT NULL,
  `telefone` VARCHAR(15) NOT NULL,
  PRIMARY KEY (`idUsuario`),
  UNIQUE INDEX `Nome_UNIQUE` (`Nome` ASC) VISIBLE
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `Departamento`
-- -----------------------------------------------------
CREATE TABLE `Departamento` (
  `idDepartamento` INT NOT NULL AUTO_INCREMENT,
  `Nome` VARCHAR(100) NOT NULL,
  `Descricao` VARCHAR(200) NOT NULL,
  PRIMARY KEY (`idDepartamento`)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `Funcionario`
-- -----------------------------------------------------
CREATE TABLE `Funcionario` (
  `idFuncionario` INT NOT NULL AUTO_INCREMENT,
  `idDepartamento` INT NOT NULL,
  `Nome` VARCHAR(150) NOT NULL,
  `CPF` VARCHAR(15) NOT NULL,
  `Email` VARCHAR(200) NOT NULL,
  `Telefone` VARCHAR(15) NOT NULL,
  `registroProf` INT NOT NULL,
  `formacao` VARCHAR(60) NOT NULL,
  `profissao` VARCHAR(60) NOT NULL,
  `salario` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`idFuncionario`),
  UNIQUE INDEX `CPF_UNIQUE` (`CPF` ASC) VISIBLE,
  UNIQUE INDEX `registroProf_UNIQUE` (`registroProf` ASC) VISIBLE,
  INDEX `fk_Funcionario_Departamento_idx` (`idDepartamento` ASC) VISIBLE,
  CONSTRAINT `fk_Funcionario_Departamento`
    FOREIGN KEY (`idDepartamento`)
    REFERENCES `Departamento` (`idDepartamento`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `ClasseContensao`
-- -----------------------------------------------------
CREATE TABLE `ClasseContensao` (
  `idclasseContensao` INT NOT NULL AUTO_INCREMENT,
  `Nome` VARCHAR(150) NOT NULL,
  `Descricao` VARCHAR(200) NOT NULL,
  PRIMARY KEY (`idclasseContensao`)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `Relato` (Agora igual ao diagrama: depende apenas do Usuario)
-- -----------------------------------------------------
CREATE TABLE `Relato` (
  `idRelato` INT NOT NULL AUTO_INCREMENT,
  `idUsuario` INT NOT NULL,
  `localEncontro` VARCHAR(100) NOT NULL,
  `descricaoDetail` VARCHAR(200) NOT NULL,
  `Dia` DATE NULL,
  `Hora` TIME NULL,
  `fotovideo` LONGTEXT NULL, -- Alterado para LONGTEXT para suportar imagens em Base64 do seu JS
  `nometemp` VARCHAR(200) NOT NULL,
  `Relatocol` VARCHAR(45) NULL,
  PRIMARY KEY (`idRelato`),
  INDEX `fk_Relato_Usuario_idx` (`idUsuario` ASC) VISIBLE,
  CONSTRAINT `fk_Relato_Usuario`
    FOREIGN KEY (`idUsuario`)
    REFERENCES `Usuario` (`idUsuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `Anomalia` (Igual ao diagrama: liga Relato, Usuario e ClasseContensao)
-- -----------------------------------------------------
CREATE TABLE `Anomalia` (
  `idAnomalia` INT NOT NULL AUTO_INCREMENT,
  `idclasseContensao` INT NOT NULL,
  `idRelato` INT NOT NULL,
  `idUsuario` INT NOT NULL,
  `Nome` VARCHAR(150) NOT NULL,
  `Descricao` VARCHAR(200) NOT NULL,
  PRIMARY KEY (`idAnomalia`),
  INDEX `fk_Anomalia_ClasseContensao_idx` (`idclasseContensao` ASC) VISIBLE,
  INDEX `fk_Anomalia_Relato_idx` (`idRelato` ASC) VISIBLE,
  INDEX `fk_Anomalia_Usuario_idx` (`idUsuario` ASC) VISIBLE,
  CONSTRAINT `fk_Anomalia_ClasseContensao`
    FOREIGN KEY (`idclasseContensao`)
    REFERENCES `ClasseContensao` (`idclasseContensao`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_Anomalia_Relato`
    FOREIGN KEY (`idRelato`)
    REFERENCES `Relato` (`idRelato`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_Anomalia_Usuario`
    FOREIGN KEY (`idUsuario`)
    REFERENCES `Usuario` (`idUsuario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `Sala` (Igual ao diagrama: liga Anomalia e Funcionario)
-- -----------------------------------------------------
CREATE TABLE `Sala` (
  `idSala` INT NOT NULL AUTO_INCREMENT,
  `idAnomalia` INT NOT NULL,
  `idclasseContensao` INT NOT NULL,
  `idFuncionario` INT NOT NULL,
  `idDepartamento` INT NOT NULL,
  `Descricao` VARCHAR(200) NULL,
  PRIMARY KEY (`idSala`),
  INDEX `fk_Sala_Anomalia_idx` (`idAnomalia` ASC) VISIBLE,
  INDEX `fk_Sala_Funcionario_idx` (`idFuncionario` ASC) VISIBLE,
  CONSTRAINT `fk_Sala_Anomalia`
    FOREIGN KEY (`idAnomalia`)
    REFERENCES `Anomalia` (`idAnomalia`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_Sala_Funcionario`
    FOREIGN KEY (`idFuncionario`)
    REFERENCES `Funcionario` (`idFuncionario`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE = InnoDB;


insert into Departamento (Nome , Descricao) values ('Diretoria','Área que administra as contas da FACAS');
select * from Departamento;
insert into Departamento (Nome , Descricao) values ('Secretaria','Administra as contratações e faz a ponte entre o usuario comum e os funcionários');
insert into Departamento (Nome , Descricao) values ('Informática','Administra os sites e bancos de dados da fundação');
insert into Departamento (Nome , Descricao) values ('Combate','A força tarefa, quem tem o dever encontrar as anomalias e leva-las até a FACAS sem machucar nenhum civil');
insert into Departamento (Nome , Descricao) values ('Segurança','Faz a patrulha pelos prédios e cuida para que nenhuma anomalia cause problema');
insert into Departamento (Nome , Descricao) values ('Pesquisa','Faz pesquisas sobre essas anomalias e como pode ser contidas');
insert into Departamento (Nome , Descricao) values ('Enfermaria','Cuida dos feridos');
insert into Departamento (Nome , Descricao) values ('Alimentação','Alimenta todo o batalhão de funcionarios da FACAS');

select * from Usuario;

ALTER TABLE Funcionario ADD COLUMN foto LONGTEXT NULL;

select * from Funcionario;

select * from Relato;

select * from Anomalia;

select * from ClasseContensao;

insert into ClasseContensao (Nome, Descricao) values ('Capivara', 'Anomalias que não oferecem muito risco, porém devem ser evitadas');
insert into ClasseContensao (Nome, Descricao) values ('Lobo-Guará','Anomalias que causam danos consideraveis,mas não mortais');
insert into ClasseContensao (Nome, Descricao) values ('Onça Pintada', 'Anomalias que causam danos que podem ser mortais');
insert into ClasseContensao (Nome, Descricao) values ('Boitatá', 'Anomalias que causam morte de uma ou mais pessoas em um periodo de tempo (curto,médio ou longo)');
insert into ClasseContensao (Nome, Descricao) values ('Abaçaí', 'Anomalias que ofercem risco a um território (independente do tamanho)');
insert into ClasseContensao (Nome, Descricao) values ('Xandoré', 'Anomalias que oferecem riscos severes a todo o planeta');

ALTER TABLE Usuario ADD COLUMN senha VARCHAR(255) NOT NULL;
ALTER TABLE Funcionario ADD COLUMN senha VARCHAR(255) NOT NULL;
Alter table Funcionario add column idade varchar(3) not null;

ALTER TABLE Relato MODIFY COLUMN descricaoDetail TEXT NOT NULL;
ALTER TABLE Relato MODIFY COLUMN fotovideo LONGTEXT;
ALTER TABLE Anomalia MODIFY COLUMN Descricao TEXT NOT NULL;

-- Apaga o Setor #9 duplicado (só funciona se nenhum funcionário estiver ligado ao ID 9)
-- DELETE FROM Departamento WHERE idDepartamento = 9;

-- Impede que departamentos com o mesmo nome sejam inseridos duas vezes no futuro
-- LTER TABLE Departamento ADD UNIQUE (Nome);

-- Vê os IDs dos relatos repetidos
-- SELECT idRelato, nometemp, idUsuario FROM Relato;

-- Apaga os repetidos (troca 2, 3, 4, 5... pelos IDs extras que aparecerem)
-- DELETE FROM Relato WHERE idRelato IN (2, 3, 4, 5, 6, 7, 8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32);

ALTER USER 'root'@'localhost' IDENTIFIED BY 'ifsp';
