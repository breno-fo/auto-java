<?php
declare(strict_types=1);

namespace AutoJava\Dao;

use AutoJava\Config\DatabaseConfig;
use AutoJava\Model\Funcionario;
use AutoJava\Model\Veiculo;
use AutoJava\Security\PasswordHasher;
use Throwable;

/**
 * DAO (Data Access Object): única camada que escreve SQL e conversa com o MySQL.
 *
 * Por que isolar todo o SQL aqui?
 * - Facilita manutenção: se mudar o nome de uma coluna no banco, você corrige só aqui.
 * - Segurança: todas as consultas com entrada de usuário usam Prepared Statements (:param),
 *   eliminando qualquer risco de SQL Injection.
 */
class AutoJavaDao
{
    /**
     * Busca o funcionário por usuário ou e-mail, verifica se está ativo e valida o hash da senha.
     * Retorna uma instância polimórfica (Gerente ou Vendedor), ou null se falhar.
     */
    public function autenticar(string $login, string $senha): ?Funcionario
    {
        $pdo = DatabaseConfig::getConnection();
        $stmt = $pdo->prepare(
            'SELECT id, nome, usuario, email, senha, funcao, is_actived
             FROM funcionarios
             WHERE LOWER(usuario) = LOWER(:u) OR LOWER(email) = LOWER(:e)
             LIMIT 1'
        );
        $stmt->execute([':u' => $login, ':e' => $login]);
        $row = $stmt->fetch();

        if (!$row) {
            return null;
        }

        // Bloqueia funcionários desligados (is_actived = 'n') ou com senha inválida
        $ativo = strtolower((string) $row['is_actived']) === 's';
        if (!$ativo || !PasswordHasher::verify($senha, (string) $row['senha'])) {
            return null;
        }

        return Funcionario::criarPorFuncao(
            (int) $row['id'],
            (string) $row['nome'],
            (string) $row['usuario'],
            $row['email'] !== null ? (string) $row['email'] : null,
            (string) $row['funcao'],
            true
        );
    }

    /**
     * Lista todos os veículos cadastrados convertendo cada linha em Carro, Moto ou Utilitario.
     * @return Veiculo[]
     */
    public function listarVeiculos(): array
    {
        $pdo = DatabaseConfig::getConnection();
        $stmt = $pdo->query(
            'SELECT id, marca, modelo, categoria, ano, numero_de_serie, potencia,
                    valor, km, status, condicao, is_actived
             FROM veiculos
             ORDER BY id DESC'
        );

        return array_map(
            static fn(array $row): Veiculo => Veiculo::criarPorCategoria($row),
            $stmt->fetchAll()
        );
    }

    /**
     * Insere um novo veículo no estoque e retorna o ID gerado pelo AUTO_INCREMENT do MySQL.
     */
    public function inserirVeiculo(array $data): int
    {
        $pdo = DatabaseConfig::getConnection();
        $stmt = $pdo->prepare(
            "INSERT INTO veiculos
                (marca, modelo, categoria, ano, numero_de_serie, potencia, valor, km, status, is_actived, condicao)
             VALUES
                (:marca, :modelo, :categoria, :ano, :chassi, :potencia, :valor, :km, 'disponivel', 's', :condicao)"
        );
        $stmt->execute([
            ':marca'     => $data['marca'] ?? '',
            ':modelo'    => $data['modelo'],
            ':categoria' => strtolower((string) ($data['categoria'] ?? 'carro')),
            ':ano'       => (int) $data['ano'],
            ':chassi'    => strtoupper(trim((string) $data['numero_de_serie'])),
            ':potencia'  => $data['potencia'] ?? '',
            ':valor'     => (float) $data['valor'],
            ':km'        => (float) ($data['km'] ?? 0),
            ':condicao'  => strtolower((string) ($data['condicao'] ?? 'seminovo')),
        ]);

        return (int) $pdo->lastInsertId();
    }

    /**
     * Atualiza dados editáveis de um veículo (modelo, categoria, ano, valor, km, status, ativo).
     */
    public function atualizarVeiculo(int $id, array $data): bool
    {
        $pdo = DatabaseConfig::getConnection();
        $stmt = $pdo->prepare(
            'UPDATE veiculos
             SET modelo = :modelo, categoria = :categoria, ano = :ano,
                 valor = :valor, km = :km, status = :status, is_actived = :ativo
             WHERE id = :id'
        );
        $stmt->execute([
            ':modelo'    => (string) ($data['modelo'] ?? ''),
            ':categoria' => strtolower((string) ($data['categoria'] ?? 'carro')),
            ':ano'       => (int) ($data['ano'] ?? 2024),
            ':valor'     => (float) ($data['valor'] ?? 0),
            ':km'        => (float) ($data['km'] ?? 0),
            ':status'    => strtolower((string) ($data['status'] ?? 'disponivel')),
            ':ativo'     => strtolower((string) ($data['is_actived'] ?? 's')) === 's' ? 's' : 'n',
            ':id'        => $id,
        ]);

        return $stmt->rowCount() > 0;
    }

    /**
     * Exclui permanentemente um veículo — apenas se ele NÃO estiver vendido (protege FK de vendas).
     */
    public function excluirVeiculo(int $id): bool
    {
        $pdo = DatabaseConfig::getConnection();
        $stmt = $pdo->prepare("DELETE FROM veiculos WHERE id = :id AND status <> 'vendido'");
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }

    /**
     * Reserva um veículo por 48h dentro de uma TRANSAÇÃO SQL atômica:
     * 1. Marca o veículo como 'reservado' (somente se ainda estiver 'disponivel')
     * 2. Atualiza a situação do cliente para 'cliente_reserva'
     * 3. Registra o evento automaticamente na linha do tempo de atendimento
     * Se qualquer etapa falhar, o rollBack() desfaz tudo para não deixar dados quebrados.
     */
    public function reservarVeiculo(int $veiculoId, int $clienteId, int $funcionarioId): bool
    {
        $pdo = DatabaseConfig::getConnection();
        $pdo->beginTransaction();

        try {
            $s1 = $pdo->prepare(
                "UPDATE veiculos
                 SET status = 'reservado', reservado_ate = DATE_ADD(NOW(), INTERVAL 48 HOUR)
                 WHERE id = :id AND status = 'disponivel' AND is_actived = 's'"
            );
            $s1->execute([':id' => $veiculoId]);

            // Se nenhum registro foi alterado, outro vendedor já reservou ou vendeu este carro
            if ($s1->rowCount() === 0) {
                $pdo->rollBack();
                return false;
            }

            $s2 = $pdo->prepare(
                "UPDATE clientes SET situacao = 'cliente_reserva'
                 WHERE id = :id AND situacao <> 'cliente_comprou'"
            );
            $s2->execute([':id' => $clienteId]);

            $s3 = $pdo->prepare(
                'INSERT INTO historico_atendimento (funcionarios_id, cliente_id, dt_atend, nota)
                 VALUES (:func, :cli, NOW(), :nota)'
            );
            $s3->execute([
                ':func' => $funcionarioId,
                ':cli'  => $clienteId,
                ':nota' => "Veículo #{$veiculoId} reservado por 48h.",
            ]);

            $pdo->commit();
            return true;
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }

    /**
     * Lista todos os clientes da concessionária (o cliente pertence à loja, não a um vendedor).
     */
    public function listarClientes(): array
    {
        $pdo = DatabaseConfig::getConnection();
        return $pdo->query(
            'SELECT id, nome, email, cpf, numero, situacao, descricao, endereco
             FROM clientes ORDER BY id DESC'
        )->fetchAll();
    }

    /**
     * Cadastra um novo cliente higienizando o telefone para guardar apenas dígitos.
     */
    public function inserirCliente(array $data): int
    {
        $pdo = DatabaseConfig::getConnection();
        $cpf = trim((string) ($data['cpf'] ?? ''));

        $stmt = $pdo->prepare(
            'INSERT INTO clientes (nome, email, cpf, numero, situacao, descricao, endereco)
             VALUES (:nome, :email, :cpf, :numero, :situacao, :descricao, :endereco)'
        );
        $stmt->execute([
            ':nome'      => trim((string) $data['nome']),
            ':email'     => (string) ($data['email'] ?? ''),
            ':cpf'       => $cpf !== '' ? $cpf : null, // NULL evita conflito na constraint UNIQUE quando vazio
            ':numero'    => preg_replace('/\D/', '', (string) $data['numero']),
            ':situacao'  => (string) ($data['situacao'] ?? 'cliente_novo'),
            ':descricao' => (string) ($data['descricao'] ?? ''),
            ':endereco'  => (string) ($data['endereco'] ?? ''),
        ]);

        return (int) $pdo->lastInsertId();
    }

    /**
     * Retorna toda a linha do tempo de atendimentos (mais recentes primeiro).
     */
    public function listarAtendimentos(): array
    {
        $pdo = DatabaseConfig::getConnection();
        return $pdo->query(
            'SELECT id, funcionarios_id, cliente_id, dt_atend, nota
             FROM historico_atendimento ORDER BY dt_atend DESC, id DESC'
        )->fetchAll();
    }

    /**
     * Insere uma nova anotação imutável na linha do tempo de atendimento do cliente.
     */
    public function inserirAtendimento(int $funcionarioId, int $clienteId, string $nota): int
    {
        $pdo = DatabaseConfig::getConnection();
        $stmt = $pdo->prepare(
            'INSERT INTO historico_atendimento (funcionarios_id, cliente_id, dt_atend, nota)
             VALUES (:func, :cli, NOW(), :nota)'
        );
        $stmt->execute([
            ':func' => $funcionarioId,
            ':cli'  => $clienteId,
            ':nota' => $nota,
        ]);

        return (int) $pdo->lastInsertId();
    }

    /**
     * Lista o histórico de vendas concluídas.
     */
    public function listarVendas(): array
    {
        $pdo = DatabaseConfig::getConnection();
        return $pdo->query(
            'SELECT id, dt_venda, valor_total, forma_pagamento, funcionarios_id, cliente_id, veiculos_id
             FROM vendas ORDER BY dt_venda DESC, id DESC'
        )->fetchAll();
    }

    /**
     * Registra uma venda em TRANSAÇÃO SQL atômica (tudo ou nada):
     * 1. Dá baixa no veículo para 'vendido' (impedindo venda duplicada)
     * 2. Cria o registro financeiro/comercial na tabela vendas
     * 3. Atualiza o cliente para 'cliente_comprou'
     * 4. Registra o fechamento na linha do tempo de atendimento
     */
    public function registrarVendaTransacional(
        int $veiculoId,
        int $clienteId,
        int $funcionarioId,
        float $valorTotal,
        string $formaPagamento
    ): int {
        $pdo = DatabaseConfig::getConnection();
        $pdo->beginTransaction();

        try {
            $s1 = $pdo->prepare(
                "UPDATE veiculos SET status = 'vendido', reservado_ate = NULL
                 WHERE id = :id AND status IN ('disponivel', 'reservado') AND is_actived = 's'"
            );
            $s1->execute([':id' => $veiculoId]);
            if ($s1->rowCount() === 0) {
                $pdo->rollBack();
                return -1; // Veículo já foi vendido ou inativado
            }

            $s2 = $pdo->prepare(
                'INSERT INTO vendas (dt_venda, valor_total, forma_pagamento, funcionarios_id, cliente_id, veiculos_id)
                 VALUES (CURDATE(), :valor, :pag, :func, :cli, :veic)'
            );
            $s2->execute([
                ':valor' => $valorTotal,
                ':pag'   => strtolower($formaPagamento),
                ':func'  => $funcionarioId,
                ':cli'   => $clienteId,
                ':veic'  => $veiculoId,
            ]);
            $vendaId = (int) $pdo->lastInsertId();

            $s3 = $pdo->prepare("UPDATE clientes SET situacao = 'cliente_comprou' WHERE id = :id");
            $s3->execute([':id' => $clienteId]);

            $s4 = $pdo->prepare(
                'INSERT INTO historico_atendimento (funcionarios_id, cliente_id, dt_atend, nota)
                 VALUES (:func, :cli, NOW(), :nota)'
            );
            $s4->execute([
                ':func' => $funcionarioId,
                ':cli'  => $clienteId,
                ':nota' => "Venda #{$vendaId} concluída (veículo #{$veiculoId}).",
            ]);

            $pdo->commit();
            return $vendaId;
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }

    /**
     * Lista todos os funcionários (sem selecionar a coluna "senha"!).
     * @return Funcionario[]
     */
    public function listarFuncionarios(): array
    {
        $pdo = DatabaseConfig::getConnection();
        $rows = $pdo->query(
            'SELECT id, nome, usuario, email, funcao, is_actived
             FROM funcionarios ORDER BY id ASC'
        )->fetchAll();

        return array_map(
            static fn(array $r): Funcionario => Funcionario::criarPorFuncao(
                (int) $r['id'],
                (string) $r['nome'],
                (string) $r['usuario'],
                $r['email'] !== null ? (string) $r['email'] : null,
                (string) $r['funcao'],
                strtolower((string) $r['is_actived']) === 's'
            ),
            $rows
        );
    }

    /**
     * Cadastra um novo funcionário já criptografando a senha com PasswordHasher::hash() (BCrypt).
     */
    public function inserirFuncionario(array $data): int
    {
        $pdo = DatabaseConfig::getConnection();
        $email = trim((string) ($data['email'] ?? ''));

        $stmt = $pdo->prepare(
            "INSERT INTO funcionarios (nome, usuario, email, senha, funcao, is_actived)
             VALUES (:nome, :usuario, :email, :senha, :funcao, 's')"
        );
        $stmt->execute([
            ':nome'    => trim((string) $data['nome']),
            ':usuario' => strtolower(trim((string) $data['usuario'])),
            ':email'   => $email !== '' ? strtolower($email) : null,
            ':senha'   => PasswordHasher::hash((string) $data['senha']),
            ':funcao'  => strtolower((string) ($data['funcao'] ?? 'vendedor')) === 'gerente' ? 'gerente' : 'vendedor',
        ]);

        return (int) $pdo->lastInsertId();
    }

    /**
     * Ativa ou desativa um funcionário (soft delete: preserva todo o histórico de vendas/atendimentos).
     */
    public function alternarStatusFuncionario(int $id): bool
    {
        $pdo = DatabaseConfig::getConnection();
        $stmt = $pdo->prepare(
            "UPDATE funcionarios
             SET is_actived = CASE WHEN is_actived = 's' THEN 'n' ELSE 's' END,
                 dt_demissao = CASE WHEN is_actived = 's' THEN NOW() ELSE NULL END
             WHERE id = :id"
        );
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }
}
