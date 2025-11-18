<?php
// products.php - APENAS RETORNA DADOS JSON

require_once 'config.php'; // Inclua seu arquivo de configuração do PDO

// 1. Coleta e sanitiza o filtro de categoria da URL
$category_filter = isset($_GET['category']) ? trim($_GET['category']) : '';
$response = ['success' => false, 'products' => [], 'message' => ''];

try {
    // 2. Consulta SQL base
    // Use aliases 'p.nome', 'p.descricao', 'p.preco', 'p.imagem' para consistência
    $sql = "SELECT p.id, p.nome, p.descricao, p.preco, p.imagem, c.nome as category_name
            FROM produtos p
            JOIN categorias c ON p.categoria_id = c.id";

    $params = [];
    
    // 3. Adiciona a cláusula WHERE para filtrar por categoria
    if (!empty($category_filter) && $category_filter !== 'todos') { 
        $sql .= " WHERE c.nome = :category_name"; 
        $params[':category_name'] = $category_filter;
    }
    
    // 4. Finaliza a query
    $sql .= " ORDER BY p.id DESC"; 

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 5. Prepara a resposta
    if ($products) {
        $response['success'] = true;
        
        // Formata os produtos para o JS (garantindo que 'price' seja float)
        $response['products'] = array_map(function($p) {
            return [
                'id' => $p['id'],
                'name' => $p['nome'],
                'description' => $p['descricao'],
                'price' => (float)$p['preco'],
                'image' => $p['imagem'],
                'category_name' => $p['category_name']
            ];
        }, $products);
        
    } else {
        $response['success'] = true; // Sucesso, mas lista vazia
        $response['message'] = 'Nenhum produto encontrado para o filtro.';
    }


} catch (PDOException $e) {
    // Tratamento de erro do banco de dados
    $response['message'] = 'Erro ao buscar produtos: ' . $e->getMessage();
}

// 6. Define o cabeçalho e retorna o JSON
header('Content-Type: application/json');
echo json_encode($response);
unset($pdo);
?>