// js/script.js - CÓDIGO FINAL, COMPLETO E CORRIGIDO

// ----------------------------------------------------
// --- 1. CONFIGURAÇÃO GLOBAL (DADOS E URLs) ---
// ----------------------------------------------------
const BASE_API_URL = 'http://localhost/Ferro-e-Forma/frontend/'; 
const LOGIN_API_URL = BASE_API_URL + 'login.php'; 
const REGISTER_API_URL = BASE_API_URL + 'register.php';
const PRODUCTS_API_URL = BASE_API_URL + 'products.php'; 

// Lista de produtos SIMULADA (Unificada e Padronizada)
// NOTA: Adicionei 'category_name' para permitir filtragem local em caso de falha da API.
const productsSimulated = [
    { id: 1, name: "Mesa de Jantar Industrial", price: 1250.00, image: "Mesa.png", description: "Mesa robusta com tampo em madeira maciça e estrutura metálica.", category_name: "Sala de Estar" },
    { id: 2, name: "Cadeira Industrial", price: 320.00, image: "Cadeira.png", description: "Combinando conforto e estilo industrial, nossa cadeira é perfeita para escritórios.", category_name: "Assentos" },
    { id: 3, name: "Escrivaninha Industrial", price: 526.00, image: "Escrivaninha.png", description: "Funcional e cheia de estilo, ideal para home offices.", category_name: "Escritório" },
    { id: 4, name: "Estante de Ferro", price: 750.00, image: "Prateleira.png", description: "Estante com prateleiras de madeira e acabamento rústico.", category_name: "Armazenamento" },
    { id: 5, name: "Aparador Industrial", price: 424.00, image: "Aparador.png", description: "Aparador que combina madeira maciça e estrutura metálica.", category_name: "Sala de Estar" },
    { id: 6, name: "Luminária", price: 250.00, image: "Luminaria.png", description: "Luminária de teto com um toque industrial e único.", category_name: "Iluminação" }, 
    { id: 7, name: "Rack de TV Industrial", price: 798.00, image: "RackTV.png", description: "Rack com estrutura metálica e prateleiras de madeira.", category_name: "Sala de Estar" },
    { id: 8, name: "Armário de Cozinha Industrial", price: 860.00, image: "ArmarioCozinha.png", description: "Armário com estrutura de aço e portas de madeira, ideal para cozinhas.", category_name: "Cozinha" },
    { id: 9, name: "Banco Baixo Industrial", price: 139.00, image: "BancoBaixo.png", description: "Banco compacto com estrutura em aço e assento de madeira maciça.", category_name: "Assentos" },
    { id: 10, name: "Banqueta Alta Industrial", price: 198.00, image: "BanquetaAlta.png", description: "Banqueta alta com encosto, acabamento em aço e madeira rústica.", category_name: "Cozinha" },
];
let currentProductsData = productsSimulated; 

// ----------------------------------------------------
// --- 2. FUNÇÕES GLOBAIS DE AUTENTICAÇÃO E TEMA ---
// ----------------------------------------------------

/**
 * Verifica se o usuário está logado usando 'userLoggedIn' ou 'usuario' do localStorage.
 * @returns {boolean}
 */
function isUserLoggedIn() {
    return localStorage.getItem('userLoggedIn') === 'true' || localStorage.getItem('usuario') !== null;
}

/**
 * Define o status de login no localStorage.
 * @param {boolean} isLoggedIn
 * @param {string} [userName='Usuário']
 * @param {object} [userObject=null]
 */
function setUserLoggedIn(isLoggedIn, userName = 'Usuário', userObject = null) {
    localStorage.setItem('userLoggedIn', isLoggedIn ? 'true' : 'false');
    if (isLoggedIn) {
        localStorage.setItem('userName', userName);
        if (userObject) {
             localStorage.setItem('usuario', JSON.stringify(userObject));
        } else if (!localStorage.getItem('usuario')) {
             localStorage.setItem('usuario', JSON.stringify({ nome: userName, email: '' }));
        }
    } else {
        localStorage.removeItem('userName');
        localStorage.removeItem('usuario');
    }
}

/**
 * Atualiza a interface (nav-auth vs nav-user) com base no status de login.
 */
function updateAuthUI() {
    const navAuth = document.getElementById("nav-auth");
    const navUser = document.getElementById("nav-user");
    const userNameSpan = document.getElementById("user-name");
    
    let userName = 'Usuário';
    const userJson = localStorage.getItem('usuario');
    if (userJson) {
        try {
            const user = JSON.parse(userJson);
            userName = user.nome || localStorage.getItem('userName') || 'Usuário';
        } catch (e) {
             userName = localStorage.getItem('userName') || 'Usuário';
        }
    } else {
        userName = localStorage.getItem('userName') || 'Usuário';
    }

    if (isUserLoggedIn()) {
        if (navAuth) navAuth.style.display = "none";
        if (navUser) {
            navUser.style.display = "flex";
            if (userNameSpan) userNameSpan.textContent = `Olá, ${userName.split(' ')[0]}`;
        }
    } else {
        if (navAuth) navAuth.style.display = "flex";
        if (navUser) navUser.style.display = "none";
    }
}

/**
 * Aplica e salva o tema (dark/light).
 * @param {string} theme - 'dark' ou 'light'.
 */
function applyTheme(theme) {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn ? themeToggleBtn.querySelector('.material-symbols-outlined') : null;

    if (!themeIcon) return;
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        themeIcon.textContent = 'light_mode';
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.classList.remove('dark');
        themeIcon.textContent = 'dark_mode';
        localStorage.setItem('theme', 'light');
    }
}


// ----------------------------------------------------
// --- 3. FUNÇÕES DE CARRINHO E NAVEGAÇÃO ---
// ----------------------------------------------------

/**
 * Exibe uma notificação de carrinho temporária.
 * @param {string} message 
 */
function showCartNotification(message) {
    const notification = document.getElementById('cart-notification');
    if (!notification) return;
    notification.textContent = message;
    notification.classList.remove('translate-x-full');
    notification.classList.add('translate-x-0');
    setTimeout(() => {
        notification.classList.remove('translate-x-0');
        notification.classList.add('translate-x-full');
    }, 3000);
}

/**
 * Lida com a navegação para o checkout, redirecionando para o login se não estiver logado.
 * @param {Event} e 
 */
function handleCheckoutNavigation(e) {
    if (e) e.preventDefault();
    if (isUserLoggedIn()) {
        window.location.href = 'checkout.html';
    } else {
        localStorage.setItem('redirectAfterLogin', 'checkout.html'); 
        window.location.href = 'login.html'; 
    }
}

/**
 * Renderiza o conteúdo do carrinho na página.
 */
function renderCart() {
    const cartContainer = document.getElementById("cart-items-container");
    const emptyMessage = document.getElementById("empty-cart-message");
    const checkoutBtn = document.getElementById('checkout-btn');
    const cartTotalSpan = document.getElementById("cart-total");

    if (!cartContainer) return;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cartContainer.innerHTML = "";
    
    if (cart.length === 0) {
        if (emptyMessage) emptyMessage.style.display = "block";
        if (checkoutBtn) checkoutBtn.style.display = "none";
        if (cartTotalSpan) cartTotalSpan.textContent = "0,00";
        return;
    }

    if (emptyMessage) emptyMessage.style.display = "none";
    if (checkoutBtn) checkoutBtn.style.display = "inline-block";

    let total = 0;
    cart.forEach((item, index) => {
        const quantity = item.quantity || 1;
        total += item.price * quantity;
        
        const itemDiv = document.createElement("div");
        itemDiv.className = "cart-item bg-white/5 dark:bg-black/10 shadow-lg rounded-lg p-4 flex items-center space-x-4";
        itemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="w-20 h-20 object-cover rounded-md">
            <div class="flex-1">
                <h4 class="font-bold">${item.name}</h4>
                <p class="text-sm text-[#221810]/70 dark:text-[#f8f7f6]/70">R$ ${item.price.toFixed(2).replace('.', ',')} x ${quantity}</p>
                <p class="font-bold text-primary">Subtotal: R$ ${(item.price * quantity).toFixed(2).replace('.', ',')}</p>
            </div>
            <button data-index="${index}" class="remove-item rounded-lg bg-red-500/20 p-2 text-sm font-bold text-red-500 transition-colors hover:bg-red-500/30">
                Remover
            </button>
        `;
        cartContainer.appendChild(itemDiv);
    });

    if (cartTotalSpan) cartTotalSpan.textContent = total.toFixed(2).replace('.', ',');

    document.querySelectorAll(".remove-item").forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = parseInt(btn.getAttribute("data-index"));
            cart.splice(idx, 1);
            localStorage.setItem("cart", JSON.stringify(cart));
            renderCart();
        });
    });
}


// ----------------------------------------------------
// --- 4. FUNÇÕES DE PRODUTOS ---
// ----------------------------------------------------

/**
 * Renderiza e ordena a lista de produtos.
 * @param {Array<Object>} productsToDisplay - Lista de produtos a serem exibidos.
 * @param {string} sortBy - Critério de ordenação ('price-asc', 'price-desc', 'relevance').
 */
function sortAndRenderProducts(productsToDisplay, sortBy) {
    let sortedProducts = [...productsToDisplay]; 
    const productsContainer = document.getElementById("products-container") || document.getElementById("products-grid"); // Suporte a ID antigo/novo
    
    switch (sortBy) {
        case 'price-asc':
            sortedProducts.sort((a, b) => parseFloat(a.price) - parseFloat(b.price)); 
            break;
        case 'price-desc':
            sortedProducts.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
            break;
        case 'relevance':
        default:
            break; 
    }
    
    if (!productsContainer) return;

    productsContainer.innerHTML = "";
    sortedProducts.forEach((product) => {
        const priceValue = parseFloat(product.price);
        const imageName = product.image;

        const card = document.createElement("article");
        card.className = "rounded-lg bg-white/5 dark:bg-black/10 shadow-lg transition-transform hover:-translate-y-2 w-full flex flex-col justify-between";
        
        card.innerHTML = `
            <a href="product-detail.html?id=${product.id}" class="block">
                <div class="aspect-h-3 aspect-w-4 bg-cover bg-center h-48 rounded-t-lg" style='background-image: url("images/${imageName}");'></div>
            </a>
            <div class="p-4 flex flex-col flex-grow">
                <h3 class="text-lg font-bold text-[#221810] dark:text-[#f8f7f6]">${product.name}</h3>
                <p class="text-sm text-[#221810]/70 dark:text-[#f8f7f6]/70 mt-2 flex-grow">${product.description || ''}</p>
                <div class="mt-4 flex items-center justify-between">
                    <span class="text-xl font-bold text-primary">R$ ${priceValue.toFixed(2).replace('.', ',')}</span>
                    <button class="rounded-lg bg-primary/20 px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary/30 add-to-cart" data-id="${product.id}" data-price="${priceValue}" data-name="${product.name}" data-image="images/${imageName}">Adicionar ao Carrinho</button>
                </div>
            </div>
        `;
        productsContainer.appendChild(card);
    });
    
    // Adiciona o event listener do carrinho após a renderização
    document.querySelectorAll(".add-to-cart").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = parseInt(btn.getAttribute("data-id"));
            const productToAdd = {
                id: id,
                name: btn.getAttribute("data-name"),
                price: parseFloat(btn.getAttribute("data-price")),
                image: btn.getAttribute("data-image")
            };

            let cart = JSON.parse(localStorage.getItem("cart")) || [];
            const existingProduct = cart.find(p => p.id === id);

            if (existingProduct) {
                existingProduct.quantity = (existingProduct.quantity || 1) + 1;
            } else {
                cart.push({ ...productToAdd, quantity: 1 });
            }

            localStorage.setItem("cart", JSON.stringify(cart));
            showCartNotification(`${productToAdd.name} adicionado ao carrinho!`);
            if (document.getElementById("cart-items-container")) {
                 renderCart();
            }
        });
    });
}

/**
 * Carrega a lista de produtos (do PHP ou simulada) e renderiza com filtro.
 * @param {string} [category='todos'] - Nome da categoria para filtrar.
 */
async function loadAndRenderProducts(category = 'todos') {
    const productsContainer = document.getElementById("products-container") || document.getElementById("products-grid");
    const errorMsg = document.getElementById("erro-produtos");
    const loadingMsg = document.getElementById("loading-message"); 

    if (!productsContainer) return;
    
    // 1. Mostrar loading
    if (loadingMsg) loadingMsg.style.display = 'block';
    if (errorMsg) errorMsg.style.display = 'none';
    productsContainer.innerHTML = ''; // Limpa antes de carregar

    try {
        // 2. Faz a chamada incluindo o filtro de categoria na URL
        const apiUrlWithFilter = `${PRODUCTS_API_URL}?category=${encodeURIComponent(category)}`;
        const response = await fetch(apiUrlWithFilter);
        const data = await response.json();

        if (data.success && data.products) {
            currentProductsData = data.products.map(p => ({
                id: p.id,
                name: p.nome || p.name,
                price: parseFloat(p.preco || p.price),
                image: p.imagem || p.image,
                description: p.descricao || p.description,
                category_name: p.category_name 
            }));
        } else {
             throw new Error(data.message || "API retornou sucesso falso ou sem produtos.");
        }
    } catch (error) {
        console.error("Erro ao buscar produtos da API:", error);
        if (errorMsg) { 
            errorMsg.textContent = "Erro de conexão com o PHP. Usando produtos simulados.";
            errorMsg.style.display = "block";
        }
        // Usa a lista simulada caso a chamada falhe, aplicando filtro local
        currentProductsData = productsSimulated
            .filter(p => category === 'todos' || p.category_name === category); 
    } finally {
        if (loadingMsg) loadingMsg.style.display = 'none';
    }

    // 3. Renderiza a lista (mantendo a ordenação atual, se houver)
    const currentSort = document.getElementById('sort-by')?.value || 'relevance';
    sortAndRenderProducts(currentProductsData, currentSort);
}


/**
 * Configura a página de detalhes do produto.
 */
function setupProductDetailPage() {
    const detailContent = document.getElementById('product-detail-content');
    const loading = document.getElementById('product-detail-loading');
    const mainImage = document.getElementById('main-product-image');
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id'); 

    if (!detailContent) return; 

    // Deve buscar o produto da lista global ou fazer um fetch único se necessário
    const product = currentProductsData.find(p => p.id == productId); 
    
    if (loading) loading.style.display = 'none';

    if (product) {
        // Prepara os dados
        const name = product.name;
        const description = product.description;
        const imageName = product.image;
        const price = parseFloat(product.price);

        // Preenche os dados na página
        if (document.getElementById('product-name-mobile')) document.getElementById('product-name-mobile').textContent = name;
        if (document.getElementById('product-name-desktop')) document.getElementById('product-name-desktop').textContent = name;
        if (mainImage) {
            mainImage.src = `images/${imageName}`;
            mainImage.alt = name;
        }
        if (document.getElementById('product-price')) document.getElementById('product-price').textContent = `R$ ${price.toFixed(2).replace('.', ',')}`;
        if (document.getElementById('product-description')) document.getElementById('product-description').textContent = description;
        
        // --- LÓGICA DO ZOOM (LUPA) ---
        const imageContainer = document.getElementById('image-container');
        const qtyInput = document.getElementById('product-qty');
        let zoomLevel = 1;

        if (imageContainer && mainImage) {
            imageContainer.addEventListener('click', () => {
                zoomLevel = zoomLevel === 1 ? 1.5 : 1; 
                mainImage.style.transform = `scale(${zoomLevel})`;
                mainImage.style.cursor = zoomLevel === 1.5 ? 'zoom-out' : 'zoom-in';

                if (zoomLevel === 1) {
                    mainImage.style.transformOrigin = 'center center';
                } else {
                    mainImage.style.transformOrigin = '0% 0%'; 
                }
            });
        }
        
        // --- LÓGICA DE QUANTIDADE ---
        if (document.getElementById('qty-plus') && qtyInput) {
            document.getElementById('qty-plus').addEventListener('click', () => { qtyInput.stepUp(); });
        }
        if (document.getElementById('qty-minus') && qtyInput) {
            document.getElementById('qty-minus').addEventListener('click', () => { qtyInput.stepDown(); });
        }
        
        // --- BOTÕES DE COMPRA ---
        if (document.getElementById('add-to-cart-btn') && qtyInput) {
            document.getElementById('add-to-cart-btn').addEventListener('click', () => {
                const qty = parseInt(qtyInput.value);
                const productToAdd = {
                    id: product.id,
                    name: name,
                    price: price,
                    image: `images/${imageName}`,
                    quantity: qty 
                };

                let cart = JSON.parse(localStorage.getItem("cart")) || [];
                const existingProduct = cart.find(p => p.id === product.id);

                if (existingProduct) { existingProduct.quantity = (existingProduct.quantity || 0) + qty; } 
                else { cart.push(productToAdd); }

                localStorage.setItem("cart", JSON.stringify(cart));
                showCartNotification(`${qty}x ${name} adicionado ao carrinho!`);
            });
        }

        if (document.getElementById('buy-now-btn')) {
            document.getElementById('buy-now-btn').addEventListener('click', () => {
                window.location.href = isUserLoggedIn() ? 'checkout.html' : 'login.html'; 
            });
        }

    } else {
        // Se o produto não for encontrado (ID inválido)
        detailContent.innerHTML = `<p class="text-center text-red-500">Produto não encontrado para o ID: ${productId}.</p>`;
    }
}


// ----------------------------------------------------
// --- 5. FUNÇÃO DE PEDIDO PERSONALIZADO (WHATSAPP) ---
// ----------------------------------------------------

/**
 * Configura o formulário de pedido personalizado para enviar a solicitação via WhatsApp.
 */
function setupCustomOrder() {
    const form = document.getElementById('custom-order-form');
    
    // NÚMERO DE WHATSAPP DO VENDEDOR (apenas números, com código do país/DDD)
    const SELLER_WHATSAPP_NUMBER = '5515981173879'; 

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('client-name').value;
            const phone = document.getElementById('client-phone').value;
            const productType = document.getElementById('product-type').value;
            const description = document.getElementById('description').value;

            // 1. Montar a mensagem
            let message = `Olá! Meu nome é ${name} (${phone}) e tenho um pedido de móvel sob medida da Ferro e Forma.\n\n`;
            message += `*Tipo de Móvel:* ${productType}\n`;
            message += `*Detalhes da Especificação:* ${description}\n\n`;
            message += `Aguardo o orçamento!`;
            
            // 2. Codificar a mensagem para o URL do WhatsApp
            const encodedMessage = encodeURIComponent(message);
            
            // 3. Montar o link completo
            const whatsappUrl = `https://api.whatsapp.com/send?phone=${SELLER_WHATSAPP_NUMBER}&text=${encodedMessage}`;
            
            // 4. Abrir o WhatsApp (em uma nova janela ou aba)
            window.open(whatsappUrl, '_blank');

            // Opcional: Limpar o formulário após o envio
            form.reset();
        });
    }
}


// ----------------------------------------------------
// --- 6. INICIALIZAÇÃO DO DOM (DOMContentLoaded) ---
// ----------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {

    // --- CONFIGURAÇÃO DE TEMA ---
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme) { applyTheme(savedTheme); } 
    else { applyTheme(prefersDark ? 'dark' : 'light'); }

    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(newTheme);
        });
    }

    // --- VARIÁVEIS DO DOM ---
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById('register-form');
    const checkoutBtn = document.getElementById('checkout-btn');
    const logoutButton = document.getElementById("logout-button");
    const checkoutForm = document.getElementById('checkout-form');
    
    // --- LÓGICA DE LOGIN (Integração com PHP) ---
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const emailInput = loginForm.querySelector('#login-email') || loginForm.querySelector('#email');
            const passwordInput = loginForm.querySelector('#login-password') || loginForm.querySelector('#senha');
            const loginMessage = document.getElementById("login-message");

            const email = (emailInput?.value || '').trim();
            const password = (passwordInput?.value || '').trim();

            if (!email || !password) {
                if (loginMessage) { loginMessage.style.color = "red"; loginMessage.textContent = 'Por favor, preencha o e-mail e a senha.'; } return;
            }

            try {
                // Tenta o formato JSON
                let bodyData = JSON.stringify({ email, senha: password });
                let headers = { 'Content-Type': 'application/json' };
                let response = await fetch(LOGIN_API_URL, { method: 'POST', headers, body: bodyData });

                // Tenta o formato URL-encoded se a primeira falhar
                if (!response.ok) { 
                    const formData = new URLSearchParams();
                    formData.append('email', email);
                    formData.append('password', password);
                    bodyData = formData;
                    headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
                    response = await fetch(LOGIN_API_URL, { method: 'POST', headers, body: bodyData });
                }

                const data = await response.json();

                if (data.success) {
                    const userName = data.user?.name || data.usuario?.nome || 'Usuário';
                    const userObject = data.user || data.usuario;
                    setUserLoggedIn(true, userName, userObject); 
                    
                    if (loginMessage) { loginMessage.style.color = "green"; loginMessage.textContent = data.message + " Redirecionando..."; }
                    
                    const redirectAfterLogin = localStorage.getItem('redirectAfterLogin');
                    const redirectUrl = redirectAfterLogin ? redirectAfterLogin : 'index.html'; 
                    localStorage.removeItem('redirectAfterLogin');
                    
                    setTimeout(() => { window.location.href = redirectUrl; }, 500);

                } else {
                    if (loginMessage) { loginMessage.style.color = "red"; loginMessage.textContent = data.message; }
                }
            } catch (error) {
                console.error("Erro no Login:", error);
                if (loginMessage) { loginMessage.style.color = "red"; loginMessage.textContent = "Erro de conexão. Verifique o servidor PHP (XAMPP/WAMP) e a URL."; }
            }
        });
    }

    // --- LÓGICA DE CADASTRO (Integração com PHP ou Simulação) ---
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = (document.getElementById('register-name') || document.getElementById('nome')).value;
            const email = (document.getElementById('register-email') || document.getElementById('email')).value;
            const password = (document.getElementById('register-password') || document.getElementById('senha')).value;
            const registerMessage = document.getElementById("register-message");

            try {
                const response = await fetch(REGISTER_API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nome: name, email, senha: password })
                });

                const data = await response.json();

                if (data.success) {
                    if (registerMessage) { registerMessage.textContent = "Registrado com sucesso! Redirecionando para o Login."; registerMessage.style.color = "green"; }
                    setTimeout(() => {
                        window.location.href = "login.html";
                    }, 1000);
                } else {
                    if (registerMessage) { registerMessage.textContent = data.message; registerMessage.style.color = "red"; }
                }

            } catch (error) {
                // Simulação de fallback em caso de falha da API
                console.warn("Erro no Registro da API, usando simulação:", error);
                setUserLoggedIn(true, name); 
                alert('Cadastro realizado com sucesso! (Simulação)');
                const redirectUrl = localStorage.getItem('redirectAfterLogin') || 'login.html';
                localStorage.removeItem('redirectAfterLogin'); 
                window.location.href = redirectUrl;
            }
        });
    }

    // --- LÓGICA DE LOGOUT ---
    if (logoutButton) {
        logoutButton.addEventListener("click", (e) => {
            e.preventDefault();
            setUserLoggedIn(false);
            localStorage.removeItem('redirectAfterLogin'); 
            alert("Você foi desconectado.");
            window.location.href = "index.html"; 
        });
    }

    // --- LÓGICA DE CHECKOUT ---
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
            if (cartItems.length > 0) {
                localStorage.removeItem('cart');
                alert('Pedido finalizado com sucesso! Em breve, entraremos em contato.');
                window.location.href = 'index.html';
            } else {
                alert('Seu carrinho está vazio.');
            }
        });
    }

    // --- CARROSSEL (BANNER) ---
    const banner = document.querySelector('.relative.w-full.overflow-hidden.rounded-xl.min-h-\\[400px\\]');
    if (banner) {
        const imagens = [ 'images/Sala.png', 'images/Cozinha.png', 'images/Escritorio.png', 'images/Banheiro.png', 'images/Quarto.png' ];
        let indiceAtual = 0;

        // Imagem padrão
        if (!banner.style.backgroundImage || banner.style.backgroundImage.includes('none')) { banner.style.backgroundImage = `url('images/lookbook-industrial.jpg')`; }
        
        function trocarImagem() {
            indiceAtual = (indiceAtual + 1) % imagens.length;
            banner.style.backgroundImage = `url('${imagens[indiceAtual]}')`;
        }
        setInterval(trocarImagem, 4000); 
    }
    
    // --- INICIALIZAÇÕES GERAIS ---
    updateAuthUI();
    
    if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckoutNavigation);
    
    // PÁGINA DE PRODUTOS:
    if (document.getElementById("products-container") || document.getElementById("products-grid")) {
        
        // 1. Configura Event Listeners para Filtros de Categoria
        document.querySelectorAll('.category-filter-btn').forEach(button => {
            button.addEventListener('click', (event) => {
                const category = event.target.getAttribute('data-category');
                
                // Atualiza o estilo do botão ativo
                document.querySelectorAll('.category-filter-btn').forEach(btn => {
                    // Remove o estilo ativo de todos
                    btn.classList.remove('bg-primary', 'text-white');
                    btn.classList.add('bg-gray-200', 'dark:bg-gray-700', 'text-[#221810]', 'dark:text-[#f8f7f6]');
                });
                // Adiciona o estilo ativo apenas ao botão clicado
                event.target.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'text-[#221810]', 'dark:text-[#f8f7f6]');
                event.target.classList.add('bg-primary', 'text-white');

                // Carrega os produtos filtrados
                loadAndRenderProducts(category); 
            });
        });

        // 2. Inicializa o carregamento dos produtos (com 'todos' como padrão)
        loadAndRenderProducts('todos'); 
        
        // 3. Configura o seletor de ordenação
        const sortBySelect = document.getElementById('sort-by');
        if (sortBySelect) {
            sortBySelect.addEventListener('change', (event) => {
                sortAndRenderProducts(currentProductsData, event.target.value); 
            });
        }
    }
    
    // PÁGINA DE CARRINHO:
    if (document.getElementById("cart-items-container")) {
        renderCart();
    }
    
    // PÁGINA DE DETALHES:
    if (window.location.pathname.includes('product-detail.html')) {
        setupProductDetailPage();
    }
    
    // PÁGINA DE PEDIDOS PERSONALIZADOS:
    if (window.location.pathname.includes('request-custom.html')) {
        setupCustomOrder();
    }
});