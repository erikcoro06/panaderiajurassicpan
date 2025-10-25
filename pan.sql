-
CREATE DATABASE IF NOT EXISTS pan;
USE pan;


CREATE TABLE IF NOT EXISTS `clientes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `correo` varchar(100) DEFAULT NULL,
  `rfc` varchar(13) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `telefono` (`telefono`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `productos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `negocio` enum('Panaderia','Pizzeria') NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `precio` decimal(10,2) NOT NULL,
  `categoria` varchar(50) DEFAULT NULL,
  `imagen_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `pedidos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cliente_id` int(11) DEFAULT NULL,
  `fecha` timestamp NOT NULL DEFAULT current_timestamp(),
  `total` decimal(10,2) NOT NULL,
  `metodo_pago` enum('Efectivo','Tarjeta','Transferencia') NOT NULL,
  `tipo_envio` enum('Entrega a domicilio','Recoger en tienda','Consumo en local') NOT NULL,
  `direccion_entrega` varchar(255) DEFAULT NULL,
  `sucursal_recogida` varchar(100) DEFAULT NULL,
  `estado` varchar(50) DEFAULT 'Pendiente',
  PRIMARY KEY (`id`),
  KEY `cliente_id` (`cliente_id`),
  CONSTRAINT `pedidos_ibfk_1` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


CREATE TABLE IF NOT EXISTS `detalle_pedidos` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pedido_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `pedido_id` (`pedido_id`),
  KEY `producto_id` (`producto_id`),
  CONSTRAINT `detalle_pedidos_ibfk_1` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `detalle_pedidos_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



INSERT INTO `productos` (`negocio`, `nombre`, `descripcion`, `precio`, `categoria`, `imagen_url`) VALUES
('Panaderia', 'Concha de vainilla', NULL, 8.00, 'Biscocho', 'concha1.jpg'),
('Panaderia', 'Concha de chocolate', NULL, 8.00, 'Biscocho', 'concha2.jpg'),
('Panaderia', 'Cocha de fresa', NULL, 8.00, 'Biscocho', 'concha3.jpg'),
('Panaderia', 'Cuernito', NULL, 7.00, 'Biscocho', 'cuernito.jpg'),
('Panaderia', 'Mordida', NULL, 8.00, 'Biscocho', 'Mordida.jpg'),
('Panaderia', 'Chocolatin', NULL, 10.00, 'Biscocho', 'chocolatin.jpg'),
('Panaderia', 'Corbata', NULL, 12.00, 'Biscocho', 'corbata.jpg'),
('Panaderia', 'Caracol', NULL, 14.00, 'Biscocho', 'caracol.jpg'),
('Panaderia', 'Pan de zarzamora', NULL, 16.00, 'Biscocho', 'zarzamora.jpg'),
('Panaderia', 'Taco', NULL, 10.00, 'Feite', 'taco.jpg'),
('Panaderia', 'Oreja', NULL, 8.00, 'Feite', 'orejas.jpg'),
('Panaderia', 'Mariposa', NULL, 12.00, 'Feite', 'mariposa.jpg'),
('Panaderia', 'Abanico', NULL, 10.00, 'Feite', 'abanico.jpg'),
('Panaderia', 'Riel', NULL, 9.00, 'Feite', 'riel.jpg'),
('Panaderia', 'Broca', NULL, 11.00, 'Feite', 'broca.jpg'),
('Panaderia', 'Mil hojas', NULL, 15.00, 'Feite', 'milhojas.jpg'),
('Panaderia', 'Mantecada', NULL, 10.00, 'Panqué', 'manteca.jpg'),
('Panaderia', 'Nuez', NULL, 12.00, 'Panqué', 'nuez.png'),
('Panaderia', 'Vainilla', NULL, 10.00, 'Panqué', 'vainilla.jpg'),
('Panaderia', 'Chocolate', NULL, 12.00, 'Panqué', 'Choco.jpg'),
('Panaderia', 'Queso', NULL, 14.00, 'Panqué', 'queso.jpg'),
('Panaderia', 'Marmol', NULL, 11.00, 'Panqué', 'marmol.jpg'),
('Panaderia', 'Churros', NULL, 8.00, 'Fritos', 'churros.jpg'),
('Panaderia', 'Donas', NULL, 10.00, 'Fritos', 'donas.jpg'),
('Panaderia', 'Empanadas', NULL, 12.00, 'Fritos', 'empanada.jpg'),
('Panaderia', 'Bolas de Berlin', NULL, 15.00, 'Fritos', 'berlin.jpg'),
('Panaderia', 'Buñuelo', NULL, 9.00, 'Fritos', 'bunuelo.jpg'),
('Panaderia', 'Bolillo', NULL, 7.00, 'Salados', 'bolillo.jpg'),
('Panaderia', 'Baguette', NULL, 20.00, 'Salados', 'bagette.jpg'),
('Panaderia', 'Chapata', NULL, 18.00, 'Salados', 'chapata.jpg'),
('Panaderia', 'Pambazo', NULL, 10.00, 'Salados', 'pambazo.webp'),
('Panaderia', 'Pastel de Chocolate', 'Delicioso pastel de chocolate con relleno de crema', 350.00, 'Pasteles Clásicos', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'),
('Panaderia', 'Pastel de Vainilla', 'Esponjoso pastel de vainilla con buttercream', 320.00, 'Pasteles Clásicos', 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'),
('Panaderia', 'Pastel de Tres Leches', 'Clásico pastel remojado en mezcla de tres leches', 380.00, 'Pasteles Clásicos', 'https://images.unsplash.com/photo-1562440499-64c9a111f713?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'),
('Panaderia', 'Pastel de Zanahoria', 'Húmedo pastel de zanahoria con frosting de queso crema', 400.00, 'Pasteles Clásicos', 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'),
('Panaderia', 'Red Velvet', 'Exquisito pastel rojo con frosting de queso crema', 450.00, 'Pasteles Especiales', 'https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'),
('Panaderia', 'Pastel de Café', 'Delicioso pastel con sabor intenso a café', 420.00, 'Pasteles Especiales', 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'),
('Panaderia', 'Pastel de Frutas', 'Variedad de frutas frescas sobre crema chantilly', 480.00, 'Pasteles Especiales', 'fruta.jpg'),
('Panaderia', 'Cheesecake', 'Clásico cheesecake con base de galleta y topping de frutos rojos', 400.00, 'Pasteles Especiales', 'https://images.unsplash.com/photo-1578775887804-699de7086ff9?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'),
('Panaderia', 'Café de olla', NULL, 25.00, 'Bebidas Calientes', 'cafe.jpg'),
('Panaderia', 'Capuchino', NULL, 35.00, 'Bebidas Calientes', 'capuchino.jpg'),
('Panaderia', 'Té de manzanilla', NULL, 20.00, 'Bebidas Calientes', 'te.jpg'),
('Panaderia', 'Chocolate caliente', NULL, 30.00, 'Bebidas Calientes', 'chocolate.jpg'),
('Panaderia', 'Leche de chocolate', NULL, 28.00, 'Bebidas Frías', 'lechechoco.jpg'),
('Panaderia', 'Jugo de naranja', NULL, 22.00, 'Bebidas Frías', 'naranja.jpg'),
('Panaderia', 'Limonada', NULL, 18.00, 'Bebidas Frías', 'limonada.jpg'),
('Panaderia', 'Smoothie de fresa', NULL, 35.00, 'Bebidas Frías', 'fresa.jpg'),
('Panaderia', 'Jugo verde', NULL, 32.00, 'Jugos Saludables', 'verde.jpg'),
('Panaderia', 'Jugo de apio', NULL, 28.00, 'Jugos Saludables', 'apio.jpg'),
('Panaderia', 'Jugo de zanahoria', NULL, 25.00, 'Jugos Saludables', 'zanahoria.jpg'),
('Panaderia', 'Jugo detox', NULL, 38.00, 'Jugos Saludables', 'detox.jpg'),
('Pizzeria', 'Pizza Mexicana', NULL, 10.00, 'Pizzas', NULL),
('Pizzeria', 'Pizza Pepperoni', NULL, 12.00, 'Pizzas', NULL),
('Pizzeria', 'Pizza Hawaiana', NULL, 11.00, 'Pizzas', NULL),
('Pizzeria', 'Queso extra', NULL, 2.00, 'Complementos Pizza', NULL),
('Pizzeria', 'Orilla rellena', NULL, 3.00, 'Complementos Pizza', NULL),
('Pizzeria', 'Refresco', NULL, 1.50, 'Complementos Pizza', NULL),
('Pizzeria', 'Papas fritas', NULL, 2.50, 'Complementos Pizza', NULL);