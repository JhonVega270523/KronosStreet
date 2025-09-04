// Script para la interactividad del carrito y navegación
document.addEventListener('DOMContentLoaded', function() {
    // Forzar scroll al top absoluto inmediatamente
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    
    // Variables del carrito
    let cart = [];
    const cartModal = document.getElementById('cart-modal');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const cartIcon = document.getElementById('cart-icon');
    const closeCart = document.querySelector('.close-cart');
    const checkoutBtn = document.getElementById('checkout-btn');

    // Función para abrir el modal del carrito
    function openCart() {
        cartModal.style.display = 'block';
        updateCartDisplay();
    }

    // Función para cerrar el modal del carrito
    function closeCartModal() {
        cartModal.style.display = 'none';
    }

    // Función para agregar producto al carrito
    function addToCart(productName, price, image = '') {
        const existingItem = cart.find(item => item.name === productName);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                name: productName,
                price: price,
                quantity: 1,
                image: image
            });
        }
        
        updateCartDisplay();
    }

    // Función para remover producto del carrito
    function removeFromCart(productName) {
        cart = cart.filter(item => item.name !== productName);
        updateCartDisplay();
    }

    // Función para actualizar cantidad de productos
    function updateQuantity(productName, change) {
        const item = cart.find(item => item.name === productName);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(productName);
            } else {
                updateCartDisplay();
            }
        }
    }

    // Función para limpiar el carrito
    function clearCart() {
        cart = [];
        updateCartDisplay();
    }

    // Función para actualizar la visualización del carrito
    function updateCartDisplay() {
        const cartCount = document.getElementById('cart-count');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Tu carrito está vacío</p>
                </div>
            `;
            cartTotal.textContent = '0';
            document.getElementById('checkout-btn').style.display = 'none';
            document.getElementById('clear-cart-btn').style.display = 'none';
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-image" style="background-image: url('${item.image}')"></div>
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">${item.price}</div>
                        <div class="cart-item-controls">
                            <div class="quantity-controls">
                                <button class="quantity-btn" onclick="updateQuantity('${item.name}', -1)">-</button>
                                <span class="quantity-display">${item.quantity}</span>
                                <button class="quantity-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
                            </div>
                            <button class="cart-item-remove" onclick="removeFromCart('${item.name}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
            
            const total = cart.reduce((sum, item) => {
                const price = parseFloat(item.price.replace(/[,$]/g, ''));
                return sum + (price * item.quantity);
            }, 0);
            cartTotal.textContent = total.toLocaleString('es-CO').replace(/,/g, '.') + '.000';
            document.getElementById('checkout-btn').style.display = 'block';
            document.getElementById('clear-cart-btn').style.display = 'block';
        }
    }

    // Función para mostrar notificaciones
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 1001;
            font-weight: bold;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Función para mostrar el formulario de checkout
    function showCheckoutForm() {
        if (cart.length === 0) {
            alert('Tu carrito está vacío');
            return;
        }
        
        // Ocultar footer del carrito y mostrar formulario
        document.querySelector('.cart-footer').style.display = 'none';
        document.getElementById('checkout-form').style.display = 'block';
    }
    
    // Función para ocultar el formulario de checkout
    function hideCheckoutForm() {
        document.querySelector('.cart-footer').style.display = 'block';
        document.getElementById('checkout-form').style.display = 'none';
        document.getElementById('customer-form').reset();
    }
    
    // Función para finalizar compra con datos del cliente
    function checkoutWithCustomerData(customerData) {
        if (cart.length === 0) {
            alert('Tu carrito está vacío');
            return;
        }
        
        // Crear mensaje para WhatsApp con datos del cliente
        let message = '🛍️ *NUEVO PEDIDO - KRONOS STREET*\n\n';
        
        // Datos del cliente
        message += '👤 *DATOS DEL CLIENTE:*\n';
        message += `• Nombre: ${customerData.name}\n`;
        message += `• Dirección: ${customerData.address}\n`;
        message += `• Barrio/Ciudad: ${customerData.neighborhood}\n`;
        if (customerData.reference) {
            message += `• Punto de Referencia: ${customerData.reference}\n`;
        }
        message += `• Teléfono: ${customerData.phone}\n\n`;
        
        // Productos con imágenes
        message += '📋 *PRODUCTOS SOLICITADOS:*\n';
        cart.forEach((item, index) => {
            message += `${index + 1}. ${item.name}\n`;
            message += `   Cantidad: ${item.quantity}\n`;
            message += `   Precio unitario: $${item.price}\n`;
            message += `   Subtotal: $${(parseFloat(item.price.replace(/[^\d]/g, '')) * item.quantity).toLocaleString('es-CO').replace(/,/g, '.') + '.000'}\n`;
            if (item.image) {
                message += `   Imagen: ${item.image}\n`;
            }
            message += '\n';
        });
        
        message += `💰 *TOTAL DEL PEDIDO: $${cartTotal.textContent}*\n\n`;
        message += '📞 *Contacto Tienda:* 300 302 4889\n';
        message += '📍 *Dirección Tienda:* Itagui Antioquia\n';
        message += '✉️ *Email:* jhon020999@gmail.com\n\n';
        message += '¡Gracias por tu compra! 🎉';
        
        // Número de WhatsApp
        const whatsappNumber = '573003024889';
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
        
        window.open(whatsappUrl, '_blank');
        
        // Limpiar carrito después del envío
        cart = [];
        updateCartDisplay();
        closeCartModal();
        hideCheckoutForm();
    }

    // Event listeners
    cartIcon.addEventListener('click', openCart);
    closeCart.addEventListener('click', closeCartModal);
    checkoutBtn.addEventListener('click', showCheckoutForm);
    
    // Manejar envío del formulario de datos del cliente
    document.getElementById('customer-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const customerData = {
            name: formData.get('name'),
            address: formData.get('address'),
            neighborhood: formData.get('neighborhood'),
            reference: formData.get('reference'),
            phone: formData.get('phone')
        };
        
        // Validar que el teléfono solo contenga números
        if (!/^[0-9]+$/.test(customerData.phone)) {
            alert('El teléfono debe contener solo números');
            return;
        }
        
        checkoutWithCustomerData(customerData);
    });
    document.getElementById('clear-cart-btn').addEventListener('click', clearCart);

    // Cerrar modal al hacer clic fuera de él
    window.addEventListener('click', function(event) {
        if (event.target === cartModal) {
            closeCartModal();
        }
    });

    // Event listeners para botones "Agregar al Carrito"
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('.product-title').textContent;
            const productPrice = productCard.querySelector('.product-price').textContent;
            const productImageStyle = productCard.querySelector('.product-img').style.backgroundImage;
            const productImage = productImageStyle.replace(/url\(['"]?(.+?)['"]?\)/, '$1');
            
            addToCart(productName, productPrice, productImage);
        });
    });

    // Event listeners para botones "Ver Detalles"
    document.querySelectorAll('.product-actions button:not(.add-to-cart)').forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('.product-title').textContent;
            const productPrice = productCard.querySelector('.product-price').textContent;
            const productImage = productCard.querySelector('.product-img').style.backgroundImage;
            
            openProductModal(productName, productPrice, productImage);
        });
    });

    // Función para hacer scroll a una sección
    function scrollToSection(targetId) {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            // Calcular la posición del header para ajustar el scroll
            const headerHeight = document.querySelector('header').offsetHeight;
            const elementPosition = targetElement.offsetTop - headerHeight - 20;
            
            window.scrollTo({
                top: elementPosition,
                behavior: 'smooth'
            });
        }
    }

    // Navegación suave para los enlaces del nav
    document.querySelectorAll('nav a[href^="#"]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });

    // Manejar hash en la URL cuando se carga la página
    function handleHashOnLoad() {
        // Siempre ir al top al cargar, excepto si se detecta navegación desde sub-página
        const isFromSubPage = document.referrer && document.referrer.includes('sub-paginas');
        
        if (window.location.hash && isFromSubPage) {
            const targetId = window.location.hash.substring(1);
            // Solo hacer scroll a sección si viene de sub-página
            setTimeout(() => {
                scrollToSection(targetId);
            }, 100);
        } else {
            // En todos los demás casos, ir al top absoluto
            window.scrollTo(0, 0);
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;
        }
    }

    // Ejecutar cuando se carga la página
    handleHashOnLoad();

    // También asegurar que al recargar siempre vaya al top (excepto con hash)
    window.addEventListener('beforeunload', function() {
        // Limpiar el hash si existe para evitar scroll automático
        if (window.location.hash && !window.location.hash.includes('#')) {
            window.location.hash = '';
        }
    });

    // Forzar scroll al top al cargar la página
    window.addEventListener('load', function() {
        // Siempre ir al top al cargar, excepto si viene de sub-página
        const isFromSubPage = document.referrer && document.referrer.includes('sub-paginas');
        
        if (!isFromSubPage) {
            window.scrollTo(0, 0);
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;
        }
    });

    // Manejar recargas de página (más efectivo que load)
    window.addEventListener('pageshow', function(event) {
        // Si es una recarga (no navegación desde cache)
        if (event.persisted) {
            // Limpiar cualquier hash y ir al top
            window.location.hash = '';
            window.scrollTo(0, 0);
            document.documentElement.scrollTop = 0;
            document.body.scrollTop = 0;
        } else {
            // Para navegación normal, verificar si viene de sub-página
            const isFromSubPage = document.referrer && document.referrer.includes('sub-paginas');
            
            if (!isFromSubPage) {
                window.scrollTo(0, 0);
                document.documentElement.scrollTop = 0;
                document.body.scrollTop = 0;
            }
        }
    });

    // Función para abrir el modal de detalles del producto
    function openProductModal(productName, productPrice, productImage) {
        const modal = document.getElementById('product-modal');
        const modalTitle = document.getElementById('modal-product-title');
        const modalPrice = document.getElementById('modal-product-price');
        const modalImage = document.getElementById('modal-product-image');
        const modalDescription = document.getElementById('modal-product-description');
        const modalFeatures = document.getElementById('modal-product-features');
        
        // Datos de productos (simulados)
        const productData = {
            'Rolex Submariner Date': {
                description: 'El Rolex Submariner Date es el reloj de buceo por excelencia, símbolo de la exploración submarina. Con su caja Oyster de 41 mm, es resistente al agua hasta 300 metros.',
                features: ['Resistente al agua 300m', 'Movimiento automático', 'Cristal de zafiro', 'Bisel giratorio', 'Garantía 5 años']
            },
            'Omega Seamaster Professional': {
                description: 'El Omega Seamaster Professional combina elegancia y funcionalidad. Diseñado para profesionales del mar, ofrece precisión y resistencia excepcionales.',
                features: ['Resistente al agua 300m', 'Movimiento Co-Axial', 'Cristal de zafiro', 'Bisel unidireccional', 'Garantía 4 años']
            },
            'Tag Heuer Carrera': {
                description: 'El Tag Heuer Carrera es un icono del automovilismo. Con su diseño atemporal y precisión suiza, es perfecto para los amantes de la velocidad.',
                features: ['Cronógrafo automático', 'Cristal de zafiro', 'Caja de acero inoxidable', 'Brazalete de cuero', 'Garantía 2 años']
            },
            'Seiko Presage': {
                description: 'El Seiko Presage combina la tradición japonesa con la innovación moderna. Un reloj elegante para ocasiones especiales.',
                features: ['Movimiento automático japonés', 'Cristal Hardlex', 'Caja de acero inoxidable', 'Brazalete de cuero genuino', 'Garantía 3 años']
            },
            'Cartier Tank Solo': {
                description: 'El Cartier Tank Solo es un clásico atemporal que define la elegancia femenina. Su diseño rectangular es reconocido mundialmente.',
                features: ['Diseño rectangular icónico', 'Movimiento de cuarzo', 'Cristal de zafiro', 'Caja de acero inoxidable', 'Garantía 2 años']
            },
            'Chanel J12': {
                description: 'El Chanel J12 es un símbolo de modernidad y elegancia. Su diseño en cerámica negra o blanca es único en el mundo de la relojería.',
                features: ['Caja de cerámica', 'Movimiento automático', 'Cristal de zafiro', 'Resistente al agua 200m', 'Garantía 2 años']
            },
            'Tissot T-Lady': {
                description: 'El Tissot T-Lady combina funcionalidad y estilo. Perfecto para la mujer moderna que valora la precisión y la elegancia.',
                features: ['Movimiento de cuarzo suizo', 'Cristal de zafiro', 'Caja de acero inoxidable', 'Brazalete de acero', 'Garantía 2 años']
            },
            'Michael Kors Runway': {
                description: 'El Michael Kors Runway es sinónimo de glamour y sofisticación. Un reloj que complementa cualquier outfit elegante.',
                features: ['Diseño glamuroso', 'Movimiento de cuarzo', 'Cristal mineral', 'Caja de acero inoxidable', 'Garantía 2 años']
            },
            'Casio G-Shock Premium': {
                description: 'El Casio G-Shock Premium es la máxima expresión de resistencia y funcionalidad. Diseñado para soportar las condiciones más extremas.',
                features: ['Resistente a golpes', 'Resistente al agua 200m', 'Cronógrafo', 'Alarma y temporizador', 'Garantía 1 año']
            },
            'Suunto 9 Baro': {
                description: 'El Suunto 9 Baro es el compañero perfecto para deportistas y aventureros. Con GPS y monitoreo de altitud.',
                features: ['GPS integrado', 'Barómetro', 'Resistente al agua 100m', 'Batería de larga duración', 'Garantía 2 años']
            },
            'Garmin Fenix 7': {
                description: 'El Garmin Fenix 7 es un reloj deportivo de alta gama con todas las funciones necesarias para el atleta moderno.',
                features: ['GPS y GLONASS', 'Monitoreo cardíaco', 'Resistente al agua 100m', 'Batería de 18 días', 'Garantía 1 año']
            },
            'Polar Vantage V3': {
                description: 'El Polar Vantage V3 es un reloj deportivo profesional con análisis avanzado de rendimiento y recuperación.',
                features: ['Análisis de rendimiento', 'Monitoreo de sueño', 'Resistente al agua 100m', 'Batería de 7 días', 'Garantía 2 años']
            },
            'Patek Philippe Calatrava': {
                description: 'El Patek Philippe Calatrava es la máxima expresión de la relojería suiza. Un reloj de colección que se transmite de generación en generación.',
                features: ['Movimiento mecánico manual', 'Cristal de zafiro', 'Caja de oro 18k', 'Acabados artesanales', 'Garantía de por vida']
            },
            'Audemars Piguet Royal Oak': {
                description: 'El Audemars Piguet Royal Oak revolucionó la relojería con su diseño de acero inoxidable. Un icono del lujo contemporáneo.',
                features: ['Diseño octogonal icónico', 'Movimiento automático', 'Cristal de zafiro', 'Caja de acero inoxidable', 'Garantía 5 años']
            },
            'Vacheron Constantin Patrimony': {
                description: 'El Vacheron Constantin Patrimony representa la tradición y excelencia de la relojería ginebrina. Elegancia atemporal.',
                features: ['Movimiento mecánico manual', 'Cristal de zafiro', 'Caja de oro 18k', 'Acabados tradicionales', 'Garantía 3 años']
            },
            'Jaeger-LeCoultre Reverso': {
                description: 'El Jaeger-LeCoultre Reverso es único con su caja reversible. Un reloj que combina funcionalidad y elegancia de manera excepcional.',
                features: ['Caja reversible', 'Movimiento mecánico manual', 'Cristal de zafiro', 'Caja de acero inoxidable', 'Garantía 2 años']
            }
        };
        
        const data = productData[productName] || {
            description: 'Un reloj de alta calidad con diseño excepcional y funcionalidad superior.',
            features: ['Alta calidad', 'Diseño elegante', 'Funcionalidad superior', 'Garantía oficial', 'Servicio técnico']
        };
        
        modalTitle.textContent = productName;
        modalPrice.textContent = productPrice;
        modalImage.style.backgroundImage = productImage;
        modalDescription.textContent = data.description;
        
        modalFeatures.innerHTML = '';
        data.features.forEach(feature => {
            const li = document.createElement('li');
            li.textContent = feature;
            modalFeatures.appendChild(li);
        });
        
        modal.style.display = 'block';
    }

    // Función para cerrar el modal de detalles del producto
    function closeProductModal() {
        document.getElementById('product-modal').style.display = 'none';
    }

    // Event listeners para el modal de detalles del producto
    document.querySelector('.close-product-modal').addEventListener('click', closeProductModal);
    document.getElementById('modal-close').addEventListener('click', closeProductModal);
    document.getElementById('modal-add-to-cart').addEventListener('click', function() {
        const productName = document.getElementById('modal-product-title').textContent;
        const productPrice = document.getElementById('modal-product-price').textContent;
        const productImageStyle = document.getElementById('modal-product-image').style.backgroundImage;
        const productImage = productImageStyle.replace(/url\(['"]?(.+?)['"]?\)/, '$1');
        addToCart(productName, productPrice, productImage);
        closeProductModal();
    });

    // Cerrar modal al hacer clic fuera de él
    window.addEventListener('click', function(event) {
        const productModal = document.getElementById('product-modal');
        if (event.target === productModal) {
            closeProductModal();
        }
    });

    // Banner automático con cambio de imágenes
    function initBannerSlider() {
        const banner = document.querySelector('.main-banner');
        if (!banner) return; // No ejecutar si no hay banner
        
        // Detectar si estamos en una sub-página
        const isSubPage = window.location.pathname.includes('sub-paginas');
        const imagePath = isSubPage ? '../images/' : 'images/';
        
        const images = [
            imagePath + 'banner1.jpeg',
            imagePath + 'banner2.jpeg',
            imagePath + 'banner3.jpeg',
            imagePath + 'banner4.jpeg',
            imagePath + 'banner5.jpg'
        ];
        
        let currentImageIndex = 0;
        let sliderInterval;
        
        // Función para cambiar imagen con verificación de carga
        function changeBannerImage() {
            const newImageUrl = images[currentImageIndex];
            
            // Crear una nueva imagen para verificar que se carga correctamente
            const img = new Image();
            
            // Timeout para imágenes que tardan mucho en cargar
            const loadTimeout = setTimeout(() => {
                console.warn(`Timeout cargando imagen: ${newImageUrl}`);
                currentImageIndex = (currentImageIndex + 1) % images.length;
                changeBannerImage();
            }, 10000); // 10 segundos de timeout
            
            img.onload = function() {
                clearTimeout(loadTimeout);
                banner.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('${newImageUrl}')`;
                console.log(`Imagen cargada correctamente: ${newImageUrl}`);
            };
            img.onerror = function() {
                clearTimeout(loadTimeout);
                console.warn(`Error cargando imagen: ${newImageUrl}`);
                // Si hay error, intentar con la siguiente imagen
                currentImageIndex = (currentImageIndex + 1) % images.length;
                changeBannerImage();
            };
            img.src = newImageUrl;
        }
        
        // Función para avanzar al siguiente índice
        function nextImage() {
            currentImageIndex = (currentImageIndex + 1) % images.length;
            changeBannerImage();
        }
        
        // Función para inicializar el slider
        function startSlider() {
            // Cargar la primera imagen inmediatamente
            changeBannerImage();
            
            // Cambiar imagen cada 5 segundos
            sliderInterval = setInterval(nextImage, 5000);
        }
        
        // Iniciar el slider después de un breve delay para asegurar que la página esté cargada
        setTimeout(startSlider, 500);
    }

    // Inicializar el banner automático
    initBannerSlider();

    // Funcionalidad del botón scroll to top
    function initScrollToTop() {
        const scrollToTopBtn = document.getElementById('scroll-to-top');
        
        // Mostrar/ocultar botón según el scroll
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                scrollToTopBtn.classList.add('show');
            } else {
                scrollToTopBtn.classList.remove('show');
            }
        });
        
        // Funcionalidad del botón
        scrollToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Inicializar scroll to top
    initScrollToTop();

    // Navegación suave para las tarjetas de categorías
    document.querySelectorAll('.category-card[href^="#"]').forEach(card => {
        card.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
    
    // Función para mostrar más productos
    function showMoreProducts(category) {
        // Redirigir a la página de la categoría correspondiente
        const categoryPages = {
            'masculinos': 'sub-paginas/masculinos.html',
            'femeninos': 'sub-paginas/femeninos.html'
        };
        
        const page = categoryPages[category];
        if (page) {
            window.location.href = page;
        }
    }

    // Función para mejorar la carga de imágenes
    function preloadImages() {
        // Detectar si estamos en una sub-página
        const isSubPage = window.location.pathname.includes('sub-paginas');
        const imagePath = isSubPage ? '../images/' : 'images/';
        
        // Precargar imágenes del banner
        const bannerImages = [
            imagePath + 'banner1.jpeg',
            imagePath + 'banner2.jpeg',
            imagePath + 'banner3.jpeg',
            imagePath + 'banner4.jpeg',
            imagePath + 'banner5.jpg'
        ];
        
        // Precargar imágenes de productos
        const productImages = [
            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
            'https://images.unsplash.com/photo-1585123334904-845d60e97b29?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
            'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
            'https://images.unsplash.com/photo-1551817955-df9b46e1badb?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
            'https://images.unsplash.com/photo-1524592094714-0f0654e20314?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
            'https://images.unsplash.com/photo-1539874754764-5a96559165b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
            'https://images.unsplash.com/photo-1547996160-81dfc11a9029?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
            'https://images.unsplash.com/photo-1526045431048-f2f24672111e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
            'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80'
        ];
        
        // Precargar todas las imágenes
        [...bannerImages, ...productImages].forEach(url => {
            const img = new Image();
            img.src = url;
        });
    }

    // Precargar imágenes al cargar la página
    preloadImages();

    // Funciones globales para el HTML
    window.removeFromCart = removeFromCart;
    window.updateQuantity = updateQuantity;
    window.clearCart = clearCart;
    window.showMoreProducts = showMoreProducts;
    window.showCheckoutForm = showCheckoutForm;
    window.hideCheckoutForm = hideCheckoutForm;
});