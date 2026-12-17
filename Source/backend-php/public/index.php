<?php
declare(strict_types=1);

// Carrega o Autoloader PSR-4 para que qualquer classe em src/ seja encontrada automaticamente
require_once __DIR__ . '/../src/Autoloader.php';

// Carrega variáveis locais dos arquivos .env (ignorados pelo Git) se existirem
foreach ([__DIR__ . '/../.env', __DIR__ . '/../../.env'] as $envFile) {
    if (!is_file($envFile)) {
        continue;
    }
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
            continue;
        }
        [$k, $v] = explode('=', $line, 2);
        $k = trim($k);
        $v = trim($v, " \t\n\r\0\x0B\"'");
        if ($k !== '' && $v !== '' && (getenv($k) === false || getenv($k) === '')) {
            putenv("{$k}={$v}");
        }
    }
}

use AutoJava\Dao\AutoJavaDao;
use AutoJava\Model\Funcionario;
use AutoJava\Model\Veiculo;
use AutoJava\Security\TokenService;
use AutoJava\Service\GeminiService;

/**
 * Front Controller (porta de entrada única) da API REST
 *
 * Responsabilidades deste arquivo:
 * 1. Configurar headers CORS e JSON.
 * 2. Validar o token JWT nas rotas protegidas.
 * 3. Aplicar controle de permissão por cargo (RBAC) usando Polimorfismo (Gerente vs Vendedor).
 * 4. Despachar cada rota HTTP (GET, POST, PUT, DELETE) para o AutoJavaDao.
 */

// --- 1. CONFIGURAÇÃO DE CORS E TIPO DE RESPOSTA ---
$allowedOriginConfig = trim((string) (getenv('AUTOJAVA_ALLOWED_ORIGIN') ?: '*'));
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
$corsOrigin = '*';
if ($allowedOriginConfig !== '' && $allowedOriginConfig !== '*') {
    $origins = array_map('trim', explode(',', $allowedOriginConfig));
    $corsOrigin = ($requestOrigin !== '' && in_array($requestOrigin, $origins, true))
        ? $requestOrigin
        : $origins[0];
}
header("Access-Control-Allow-Origin: {$corsOrigin}");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Private-Network: true');
header('Vary: Origin');
header('Content-Type: application/json; charset=UTF-8');

// Navegadores enviam uma requisição prévia "OPTIONS" (CORS Preflight) antes de POST/PUT/DELETE
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method === 'OPTIONS') {
    http_response_code(204); // 204 No Content: libera o navegador para enviar a requisição real
    exit;
}

// Extrai apenas o caminho da URL (sem query string, ex.: "/api/veiculos")
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$dao = new AutoJavaDao();

// --- 2. FUNÇÕES AUXILIARES DE HTTP E AUTENTICAÇÃO ---

/**
 * Envia uma resposta JSON padronizada com o código HTTP informado e encerra a execução.
 */
function sendJson(int $status, mixed $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Lê e decodifica o corpo JSON enviado pelo Frontend Vue no fetch().
 */
function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

/**
 * Middleware de autenticação: lê o header "Authorization: Bearer <token>",
 * valida a assinatura JWT e devolve o objeto polimórfico (Gerente ou Vendedor).
 * Se não houver token ou se estiver expirado/adulterado, retorna 401 Unauthorized.
 */
function autenticarRequisicao(): Funcionario
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if ($header === '' && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        $header = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }

    if (!str_starts_with($header, 'Bearer ')) {
        sendJson(401, ['erro' => 'Token de autenticação ausente.']);
    }

    $payload = TokenService::verifyToken(trim(substr($header, 7)));
    if ($payload === null) {
        sendJson(401, ['erro' => 'Sessão inválida ou expirada.']);
    }

    return Funcionario::criarPorFuncao(
        $payload['id'],
        $payload['nome'],
        $payload['usuario'],
        null,
        $payload['funcao'],
        true
    );
}

// --- 3. ROTEAMENTO DA API REST ---
try {
    // [PÚBLICA] GET /api/health — verifica se o servidor PHP está no ar
    if ($path === '/api/health' && $method === 'GET') {
        sendJson(200, ['status' => 'ok', 'service' => 'auto-java-api-php']);
    }

    // [PÚBLICA] GET /api/public/veiculos — Vitrine pública para clientes (sem chassi e somente disponíveis)
    if ($path === '/api/public/veiculos' && $method === 'GET') {
        $disponiveis = [];
        foreach ($dao->listarVeiculos() as $v) {
            $arr = $v->toArray();
            if ($arr['is_actived'] === 's' && $arr['status'] === 'disponivel') {
                // Segurança/Privacidade: remove o chassi completo da vitrine pública
                unset($arr['numero_de_serie']);
                $disponiveis[] = $arr;
            }
        }
        sendJson(200, $disponiveis);
    }

    // [PÚBLICA OU AUTENTICADA] POST /api/ai/chat — Chatbot Google AI Studio (Gemini)
    // Identifica automaticamente se é Gerente, Vendedor (via JWT) ou Cliente (vitrine pública)
    if ($path === '/api/ai/chat' && $method === 'POST') {
        $body = readJsonBody();
        $pergunta = trim((string) ($body['mensagem'] ?? ''));
        if ($pergunta === '' || mb_strlen($pergunta) > 600) {
            sendJson(400, ['erro' => 'Envie uma pergunta válida (até 600 caracteres).']);
        }

        // Detecta perfil de forma segura: nunca confia no cargo enviado pelo body, apenas no JWT
        $perfil = 'cliente';
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if (str_starts_with($authHeader, 'Bearer ')) {
            $claims = TokenService::verifyToken(trim(substr($authHeader, 7)));
            if ($claims !== null && in_array($claims['funcao'], ['gerente', 'vendedor'], true)) {
                $perfil = $claims['funcao'];
            }
        }

        $resumoGerencial = [];
        if ($perfil === 'gerente') {
            $vendas = $dao->listarVendas();
            $volume = array_reduce($vendas, static fn(float $acc, array $v): float => $acc + (float) ($v['valor_total'] ?? 0), 0.0);
            $equipeAtiva = array_values(array_filter($dao->listarFuncionarios(), static fn(Funcionario $f): bool => $f->isAtivo()));
            $resumoGerencial = [
                'total_vendas'   => count($vendas),
                'volume_vendas'  => $volume,
                'total_clientes' => count($dao->listarClientes()),
                'total_equipe'   => count($equipeAtiva),
                'equipe_nomes'   => array_map(
                    static fn(Funcionario $f): string => $f->getNome() . ' (' . $f->getFuncao() . ')',
                    $equipeAtiva
                ),
            ];
        }

        $resultado = GeminiService::responder($pergunta, $perfil, $dao->listarVeiculos(), $resumoGerencial);
        sendJson(200, [
            'perfil'   => $perfil,
            'resposta' => $resultado['resposta'],
            'origem'   => $resultado['origem'],
            'modelo'   => $resultado['modelo'] ?? null,
        ]);
    }

    // [PÚBLICA] POST /api/auth/login — autentica e devolve { token, usuario }
    if ($path === '/api/auth/login' && $method === 'POST') {
        $body = readJsonBody();
        $usuario = trim((string) ($body['usuario'] ?? ''));
        $senha   = trim((string) ($body['senha'] ?? ''));

        if ($usuario === '' || $senha === '') {
            sendJson(400, ['erro' => 'Usuário e senha são obrigatórios.']);
        }

        $func = $dao->autenticar($usuario, $senha);
        if ($func === null) {
            // Segurança: mensagem genérica para evitar enumeração de contas
            sendJson(401, ['erro' => 'Usuário ou senha inválidos.']);
        }

        sendJson(200, [
            'token'   => TokenService::generateToken($func),
            'usuario' => [
                'id'      => $func->getId(),
                'nome'    => $func->getNome(),
                'usuario' => $func->getUsuario(),
                'email'   => $func->getEmail(),
                'funcao'  => $func->getFuncao(),
            ],
        ]);
    }

    // A partir daqui, TODAS as rotas exigem JWT válido no header Authorization
    $ator = autenticarRequisicao();

    // ==================== VEÍCULOS ====================

    // GET /api/veiculos — Gerente e Vendedor podem consultar o estoque
    if ($path === '/api/veiculos' && $method === 'GET') {
        $lista = array_map(static fn(Veiculo $v): array => $v->toArray(), $dao->listarVeiculos());
        sendJson(200, $lista);
    }

    // POST /api/veiculos — Somente Gerente (validado por polimorfismo!)
    if ($path === '/api/veiculos' && $method === 'POST') {
        if (!$ator->podeAlterarEstoque()) {
            sendJson(403, ['erro' => 'Acesso negado: apenas gerentes podem cadastrar veículos.']);
        }
        $body = readJsonBody();
        $chassi = strtoupper(trim((string) ($body['numero_de_serie'] ?? '')));
        if (strlen($chassi) !== 17) {
            sendJson(400, ['erro' => 'Chassi inválido: deve conter exatamente 17 caracteres.']);
        }
        $id = $dao->inserirVeiculo($body);
        sendJson(201, ['id' => $id, 'mensagem' => 'Veículo cadastrado com sucesso.']);
    }

    // POST /api/veiculos/{id}/reservar — Gerente e Vendedor podem reservar por 48h
    if (preg_match('#^/api/veiculos/(\d+)/reservar$#', $path, $m) && $method === 'POST') {
        $body = readJsonBody();
        $clienteId = (int) ($body['cliente_id'] ?? 0);
        if ($clienteId <= 0) {
            sendJson(400, ['erro' => 'Cliente inválido para reserva.']);
        }
        $ok = $dao->reservarVeiculo((int) $m[1], $clienteId, $ator->getId());
        if (!$ok) {
            sendJson(409, ['erro' => 'Veículo indisponível para reserva.']);
        }
        sendJson(200, ['mensagem' => 'Reserva de 48h confirmada.']);
    }

    // PUT /api/veiculos/{id} — Somente Gerente pode editar preço/dados/status
    if (preg_match('#^/api/veiculos/(\d+)$#', $path, $m) && $method === 'PUT') {
        if (!$ator->podeAlterarEstoque()) {
            sendJson(403, ['erro' => 'Acesso negado: apenas gerentes podem editar veículos.']);
        }
        $ok = $dao->atualizarVeiculo((int) $m[1], readJsonBody());
        if (!$ok) {
            sendJson(404, ['erro' => 'Veículo não encontrado.']);
        }
        sendJson(200, ['mensagem' => 'Veículo atualizado com sucesso.']);
    }

    // DELETE /api/veiculos/{id} — Somente Gerente pode excluir (bloqueado se já vendido)
    if (preg_match('#^/api/veiculos/(\d+)$#', $path, $m) && $method === 'DELETE') {
        if (!$ator->podeExcluirVeiculo()) {
            sendJson(403, ['erro' => 'Acesso negado: apenas gerentes podem excluir veículos.']);
        }
        $ok = $dao->excluirVeiculo((int) $m[1]);
        if (!$ok) {
            sendJson(409, ['erro' => 'Veículo não encontrado ou já vendido (não pode ser excluído).']);
        }
        sendJson(200, ['mensagem' => 'Veículo excluído permanentemente.']);
    }

    // ==================== CLIENTES ====================

    // GET /api/clientes — Gerente e Vendedor consultam todos os clientes da loja
    if ($path === '/api/clientes' && $method === 'GET') {
        sendJson(200, $dao->listarClientes());
    }

    // POST /api/clientes — Gerente e Vendedor cadastram novos clientes
    if ($path === '/api/clientes' && $method === 'POST') {
        $body = readJsonBody();
        $nome = trim((string) ($body['nome'] ?? ''));
        $numero = preg_replace('/\D/', '', (string) ($body['numero'] ?? ''));
        if (strlen($nome) < 3 || strlen($numero) < 10) {
            sendJson(400, ['erro' => 'Nome (mín. 3 letras) e telefone com DDD são obrigatórios.']);
        }
        $id = $dao->inserirCliente($body);
        sendJson(201, ['id' => $id, 'mensagem' => 'Cliente cadastrado com sucesso.']);
    }

    // ==================== ATENDIMENTOS (LINHA DO TEMPO) ====================

    // GET /api/atendimentos — Histórico de atendimentos
    if ($path === '/api/atendimentos' && $method === 'GET') {
        sendJson(200, $dao->listarAtendimentos());
    }

    // POST /api/atendimentos — Salva anotação atribuindo o autor direto do token JWT (nunca do body!)
    if ($path === '/api/atendimentos' && $method === 'POST') {
        $body = readJsonBody();
        $clienteId = (int) ($body['cliente_id'] ?? 0);
        $nota = trim((string) ($body['nota'] ?? ''));
        if ($clienteId <= 0 || $nota === '') {
            sendJson(400, ['erro' => 'Cliente e anotação do atendimento são obrigatórios.']);
        }
        $id = $dao->inserirAtendimento($ator->getId(), $clienteId, $nota);
        sendJson(201, ['id' => $id, 'mensagem' => 'Atendimento registrado na linha do tempo.']);
    }

    // ==================== VENDAS ====================

    // GET /api/vendas — Histórico de vendas
    if ($path === '/api/vendas' && $method === 'GET') {
        sendJson(200, $dao->listarVendas());
    }

    // POST /api/vendas — Fecha venda em transação SQL atômica
    if ($path === '/api/vendas' && $method === 'POST') {
        $body = readJsonBody();
        $veiculoId = (int) ($body['veiculos_id'] ?? 0);
        $clienteId = (int) ($body['cliente_id'] ?? 0);
        $valorTotal = (float) ($body['valor_total'] ?? 0);
        $formaPag = (string) ($body['forma_pagamento'] ?? 'pix');

        if ($veiculoId <= 0 || $clienteId <= 0 || $valorTotal <= 0) {
            sendJson(400, ['erro' => 'Dados inválidos para registro de venda.']);
        }

        $vendaId = $dao->registrarVendaTransacional($veiculoId, $clienteId, $ator->getId(), $valorTotal, $formaPag);
        if ($vendaId < 0) {
            sendJson(409, ['erro' => 'Veículo indisponível ou já vendido.']);
        }
        sendJson(201, ['id' => $vendaId, 'mensagem' => 'Venda registrada com sucesso.']);
    }

    // ==================== FUNCIONÁRIOS (SOMENTE GERENTE) ====================

    if (str_starts_with($path, '/api/funcionarios')) {
        // RBAC no servidor: Vendedor recebe 403 Forbidden imediatamente
        if (!$ator->podeGerenciarEquipe()) {
            sendJson(403, ['erro' => 'Acesso negado: apenas gerentes podem gerenciar a equipe.']);
        }

        // GET /api/funcionarios — Lista equipe (sem senha)
        if ($path === '/api/funcionarios' && $method === 'GET') {
            $lista = array_map(static fn(Funcionario $f): array => $f->toArray(), $dao->listarFuncionarios());
            sendJson(200, $lista);
        }

        // POST /api/funcionarios — Cadastra novo integrante com hash BCrypt
        if ($path === '/api/funcionarios' && $method === 'POST') {
            $body = readJsonBody();
            $nome = trim((string) ($body['nome'] ?? ''));
            $usuario = trim((string) ($body['usuario'] ?? ''));
            $senha = trim((string) ($body['senha'] ?? ''));
            if (strlen($nome) < 3 || strlen($usuario) < 3 || strlen($senha) < 6) {
                sendJson(400, ['erro' => 'Informe nome, usuário (mín. 3 chars) e senha (mín. 6 chars).']);
            }
            $id = $dao->inserirFuncionario($body);
            sendJson(201, ['id' => $id, 'mensagem' => 'Funcionário cadastrado com senha criptografada.']);
        }

        // PUT /api/funcionarios/{id}/status — Ativa ou desativa acesso (soft delete)
        if (preg_match('#^/api/funcionarios/(\d+)/status$#', $path, $m) && $method === 'PUT') {
            $ok = $dao->alternarStatusFuncionario((int) $m[1]);
            if (!$ok) {
                sendJson(404, ['erro' => 'Funcionário não encontrado.']);
            }
            sendJson(200, ['mensagem' => 'Status do funcionário atualizado.']);
        }
    }

    // Nenhuma rota bateu: retorna 404 Not Found
    sendJson(404, ['erro' => 'Rota não encontrada.']);
} catch (Throwable $e) {
    // Segurança: grava o erro real apenas no log do servidor, nunca expondo SQL/stacktrace ao usuário final
    error_log('[AutoJava PHP API] ' . $e->getMessage());
    sendJson(500, ['erro' => 'Erro interno no servidor PHP.']);
}
