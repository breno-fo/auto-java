-- Auto Java — Script MySQL Oficial (v2.0 - Alinhado ao Backend POO e Frontend Vue)
SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

CREATE SCHEMA IF NOT EXISTS `conserc_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `conserc_db`;

-- -----------------------------------------------------
-- Table `conserc_db`.`funcionarios`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `conserc_db`.`funcionarios` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(80) NOT NULL,
  `usuario` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NULL DEFAULT NULL,
  `senha` VARCHAR(255) NOT NULL COMMENT 'Armazenar apenas hash PBKDF2/BCrypt',
  `funcao` ENUM('gerente', 'vendedor') NOT NULL DEFAULT 'vendedor',
  `is_actived` ENUM('s', 'n') NOT NULL DEFAULT 's',
  `dt_admissao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `dt_demissao` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `usuario_UNIQUE` (`usuario` ASC),
  UNIQUE INDEX `email_UNIQUE` (`email` ASC)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `conserc_db`.`clientes`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `conserc_db`.`clientes` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(80) NOT NULL,
  `email` VARCHAR(100) NULL DEFAULT NULL,
  `cpf` VARCHAR(14) NULL DEFAULT NULL,
  `numero` VARCHAR(15) NOT NULL,
  `situacao` ENUM('cliente_novo', 'cliente_reserva', 'cliente_comprou') NOT NULL DEFAULT 'cliente_novo',
  `descricao` TEXT NULL DEFAULT NULL,
  `endereco` VARCHAR(150) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `cpf_UNIQUE` (`cpf` ASC)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `conserc_db`.`veiculos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `conserc_db`.`veiculos` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `marca` VARCHAR(40) NULL DEFAULT NULL,
  `modelo` VARCHAR(50) NOT NULL,
  `categoria` ENUM('carro', 'moto', 'utilitario') NOT NULL DEFAULT 'carro',
  `ano` INT NOT NULL,
  `cor` VARCHAR(30) NULL DEFAULT NULL,
  `numero_de_serie` VARCHAR(17) NOT NULL COMMENT 'Chassi oficial (17 caracteres)',
  `placa` VARCHAR(7) NULL DEFAULT NULL COMMENT 'Nulo para veículos 0 km',
  `renavam` VARCHAR(11) NULL DEFAULT NULL COMMENT 'Nulo para veículos 0 km',
  `codigo_chave` VARCHAR(10) NULL DEFAULT NULL COMMENT 'Etiqueta física do claviculário',
  `potencia` VARCHAR(40) NULL DEFAULT NULL,
  `valor` DECIMAL(10,2) NOT NULL,
  `km` DECIMAL(10,1) NOT NULL DEFAULT 0.0,
  `status` ENUM('reservado', 'vendido', 'disponivel') NOT NULL DEFAULT 'disponivel',
  `reservado_ate` DATETIME NULL DEFAULT NULL,
  `is_actived` ENUM('s', 'n') NOT NULL DEFAULT 's',
  `condicao` ENUM('novo', 'seminovo', 'usado') NOT NULL DEFAULT 'seminovo',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `numero_de_serie_UNIQUE` (`numero_de_serie` ASC),
  INDEX `idx_veiculos_modelo_ano` (`modelo`, `ano`),
  INDEX `idx_veiculos_status` (`status`)
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `conserc_db`.`vendas`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `conserc_db`.`vendas` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `dt_venda` DATE NOT NULL,
  `valor_total` DECIMAL(10,2) NOT NULL,
  `forma_pagamento` ENUM('pix', 'cartao_credito', 'dinheiro', 'financiamento', 'consorcio') NOT NULL,
  `funcionarios_id` INT NOT NULL,
  `cliente_id` INT NOT NULL,
  `veiculos_id` INT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `fk_vendas_funcionarios1_idx` (`funcionarios_id` ASC),
  INDEX `fk_vendas_cliente1_idx` (`cliente_id` ASC),
  UNIQUE INDEX `fk_vendas_veiculos1_idx` (`veiculos_id` ASC),
  CONSTRAINT `fk_vendas_funcionarios1`
    FOREIGN KEY (`funcionarios_id`)
    REFERENCES `conserc_db`.`funcionarios` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_vendas_cliente1`
    FOREIGN KEY (`cliente_id`)
    REFERENCES `conserc_db`.`clientes` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_vendas_veiculos1`
    FOREIGN KEY (`veiculos_id`)
    REFERENCES `conserc_db`.`veiculos` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE = InnoDB;

-- -----------------------------------------------------
-- Table `conserc_db`.`historico_atendimento`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `conserc_db`.`historico_atendimento` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `funcionarios_id` INT NOT NULL,
  `cliente_id` INT NOT NULL,
  `dt_atend` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `nota` TEXT NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `fk_funcionarios_has_cliente_cliente1_idx` (`cliente_id` ASC),
  INDEX `fk_funcionarios_has_cliente_funcionarios_idx` (`funcionarios_id` ASC),
  CONSTRAINT `fk_funcionarios_has_cliente_funcionarios`
    FOREIGN KEY (`funcionarios_id`)
    REFERENCES `conserc_db`.`funcionarios` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_funcionarios_has_cliente_cliente1`
    FOREIGN KEY (`cliente_id`)
    REFERENCES `conserc_db`.`clientes` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE = InnoDB;

SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;

-- -----------------------------------------------------
-- Dados iniciais de teste (Funcionários + 12 Veículos variados: Carros, Motos e Utilitários)
-- (Em produção, cadastre senhas usando PasswordHasher.hash() no backend)
-- -----------------------------------------------------
INSERT IGNORE INTO `conserc_db`.`funcionarios` (`nome`, `usuario`, `email`, `senha`, `funcao`, `is_actived`) VALUES
  ('Carlos Eduardo Mendes', 'gerente', 'gerente@autojava.com.br', '1234', 'gerente', 's'),
  ('Rafael Souza', 'vendedor', 'rafael.vendedor@autojava.com.br', '1234', 'vendedor', 's');

INSERT IGNORE INTO `conserc_db`.`veiculos`
  (`marca`, `modelo`, `categoria`, `ano`, `cor`, `numero_de_serie`, `potencia`, `valor`, `km`, `status`, `is_actived`, `condicao`)
VALUES
  ('Volkswagen', 'VW Gol 1.0 Trend', 'carro', 2018, 'Prata', '9BWAA05W8JP012345', '82 cv (1.0 Flex)', 42900.00, 68400.0, 'disponivel', 's', 'seminovo'),
  ('Chevrolet', 'Chevrolet Onix LT Turbo', 'carro', 2023, 'Branco', '9BGKS48U0PG445566', '116 cv (1.0 Turbo)', 84900.00, 24500.0, 'disponivel', 's', 'seminovo'),
  ('Honda', 'Honda Civic EXL', 'carro', 2022, 'Cinza Chumbo', '93HFC2650NZ104512', '155 cv (2.0 i-VTEC)', 132900.00, 34500.0, 'disponivel', 's', 'seminovo'),
  ('Toyota', 'Toyota Corolla XEi', 'carro', 2025, 'Preto', '9BRB29BE0S2054321', '175 cv (2.0 Dynamic)', 158900.00, 0.0, 'disponivel', 's', 'novo'),
  ('Hyundai', 'Hyundai HB20 Comfort', 'carro', 2024, 'Azul', '9BHBG51CAP2112233', '80 cv (1.0 Kappa)', 79500.00, 14200.0, 'disponivel', 's', 'seminovo'),
  ('Honda', 'Honda CG 160 Titan', 'moto', 2025, 'Vermelha', '9C2KC2200SR100001', '162 cc (15,1 cv)', 18900.00, 0.0, 'disponivel', 's', 'novo'),
  ('Yamaha', 'Yamaha Fazer FZ25 ABS', 'moto', 2024, 'Azul Racing', '9C6RG4110R0200002', '249 cc (21,3 cv)', 23500.00, 6800.0, 'disponivel', 's', 'seminovo'),
  ('Honda', 'Honda CB 500F ABS', 'moto', 2025, 'Preta', '9C2PC4500SR300003', '471 cc (50,2 cv)', 44900.00, 0.0, 'disponivel', 's', 'novo'),
  ('Yamaha', 'Yamaha MT-03 ABS', 'moto', 2023, 'Cinza Fosco', '9C6RH1210P0400004', '321 cc (42 cv)', 31800.00, 9400.0, 'disponivel', 's', 'seminovo'),
  ('Fiat', 'Fiat Strada Freedom Cab. Dupla', 'utilitario', 2026, 'Branco', '9BD281B9PT1230001', '107 cv (1.3 Firefly)', 118990.00, 0.0, 'disponivel', 's', 'novo'),
  ('Toyota', 'Toyota Hilux SRX 4x4 Diesel', 'utilitario', 2023, 'Prata', '8AJBA3CD0P1500005', '204 cv (2.8 Turbo Diesel)', 269000.00, 41000.0, 'disponivel', 's', 'seminovo'),
  ('Volkswagen', 'VW Saveiro Robust CS', 'utilitario', 2022, 'Branco', '9BWKB45U0NP600006', '116 cv (1.6 MSI)', 74900.00, 52300.0, 'disponivel', 's', 'seminovo');
