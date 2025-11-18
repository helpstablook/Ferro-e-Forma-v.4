<?php
require_once 'config.php';

$response = ['success' => false, 'message' => ''];

if (!isset($_SESSION["loggedin"]) || $_SESSION["loggedin"] !== true) {
    $response['message'] = 'Você precisa estar logado para finalizar a compra.';
    $response['redirect'] = 'login.html';
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $user_id = $_SESSION['id'];
    // Em um projeto completo, você processaria endereço e pagamento aqui.

    try {
        $pdo->beginTransaction(); // Iniciar transação: Crucial para atomicidade

        // 1. Buscar itens do carrinho
        // CORREÇÃO: Tabela 'carrinho', colunas 'usuario_id', 'produto_id', 'quantidade'
        $sql_cart = "SELECT p.id as product_id, p.preco, c.quantidade
                     FROM carrinho c
                     JOIN produtos p ON c.produto_id = p.id
                     WHERE c.usuario_id = :user_id";
        $stmt_cart = $pdo->prepare($sql_cart);
        $stmt_cart->bindParam(':user_id', $user_id, PDO::PARAM_INT);
        $stmt_cart->execute();
        $cart_items = $stmt_cart->fetchAll(PDO::FETCH_ASSOC);

        if (count($cart_items) == 0) {
            $response['message'] = 'Seu carrinho está vazio. Não é possível finalizar a compra.';
            $pdo->rollBack();
            header('Content-Type: application/json');
            echo json_encode($response);
            exit;
        }

        // Calcular o valor total
        $total_value = 0;
        foreach ($cart_items as $item) {
            $total_value += $item['preco'] * $item['quantidade'];
        }

        // 2. Criar o Pedido
        // CORREÇÃO: Tabela 'pedidos', colunas 'usuario_id', 'valor_total'
        $sql_order = "INSERT INTO pedidos (usuario_id, valor_total, status) VALUES (:user_id, :total, 'Processando')";
        $stmt_order = $pdo->prepare($sql_order);
        $stmt_order->bindParam(':user_id', $user_id, PDO::PARAM_INT);
        $stmt_order->bindParam(':total', $total_value, PDO::PARAM_STR);
        $stmt_order->execute();
        $order_id = $pdo->lastInsertId(); // Pega o ID do pedido recém-criado

        // 3. Inserir Itens do Pedido
        // CORREÇÃO: Tabela 'itens_pedido', colunas 'pedido_id', 'produto_id', 'quantidade', 'preco_na_compra'
        $sql_order_item = "INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) 
                VALUES (:order_id, :product_id, :quantity, :price_at_purchase)";
        $stmt_order_item = $pdo->prepare($sql_order_item);

        foreach ($cart_items as $item) {
            $stmt_order_item->bindParam(':order_id', $order_id, PDO::PARAM_INT);
            $stmt_order_item->bindParam(':product_id', $item['product_id'], PDO::PARAM_INT);
            $stmt_order_item->bindParam(':quantity', $item['quantidade'], PDO::PARAM_INT);
            $stmt_order_item->bindParam(':price_at_purchase', $item['preco'], PDO::PARAM_STR);
            $stmt_order_item->execute();
        }

        // 4. Limpar o carrinho do usuário
        $sql_clear_cart = "DELETE FROM carrinho WHERE usuario_id = :user_id";
        $stmt_clear_cart = $pdo->prepare($sql_clear_cart);
        $stmt_clear_cart->bindParam(':user_id', $user_id, PDO::PARAM_INT);
        $stmt_clear_cart->execute();

        $pdo->commit(); // Confirmar transação

        $response['success'] = true;
        $response['message'] = 'Pedido realizado com sucesso! ID do Pedido: ' . $order_id;
        $response['order_id'] = $order_id;
        $response['redirect'] = 'checkout.html'; // Redireciona para a página de confirmação (pode ser o próprio checkout.html)

    } catch (PDOException $e) {
        $pdo->rollBack(); // Desfazer transação em caso de erro
        $response['message'] = 'Erro ao processar o pedido. Tente novamente: ' . $e->getMessage();
    }
} else {
    $response['message'] = 'Método de requisição inválido.';
}

header('Content-Type: application/json');
echo json_encode($response);
unset($pdo);
?>