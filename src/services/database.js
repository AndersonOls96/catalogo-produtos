import initSqlJs from 'sql.js'

let db = null
let SQL = null

/**
 * Inicializa o banco de dados SQLite
 * @returns {Promise<Database>} Instância do banco de dados
 */
export async function initDatabase() {
  if (SQL) return db

  try {
    SQL = await initSqlJs()

    // Tentar carregar banco de dados existente do localStorage
    const savedData = localStorage.getItem('catalogoDB')

    if (savedData) {
      const buffer = new Uint8Array(JSON.parse(savedData))
      db = new SQL.Database(buffer)
      console.log('Banco de dados carregado do localStorage')
    } else {
      db = new SQL.Database()
      createTables()
      console.log('Novo banco de dados criado')
    }

    return db
  } catch (error) {
    console.error('Erro ao inicializar banco de dados:', error)
    throw error
  }
}

/**
 * Cria as tabelas do banco de dados
 */
function createTables() {
  // Tabela de produtos
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT,
      category TEXT,
      description TEXT,
      stock INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Tabela de carrinho
  db.run(`
    CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `)

  // Tabela de favoritos
  db.run(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL UNIQUE,
      added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `)

  // Criar índices para melhor performance
  db.run('CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)')
  db.run('CREATE INDEX IF NOT EXISTS idx_cart_product_id ON cart(product_id)')
  db.run('CREATE INDEX IF NOT EXISTS idx_favorites_product_id ON favorites(product_id)')

  // Inserir produtos padrão
  insertDefaultProducts()

  // Salvar banco de dados
  saveDatabase()
}

/**
 * Insere os produtos padrão no banco de dados
 */
function insertDefaultProducts() {
  const products = [
    {
      name: 'Notebook Dell',
      price: 3500.00,
      image: '<https://images.unsplash.com/photo-1588872657840-790ff3bde08c?w=400&h=300&fit=crop>',
      category: 'Eletrônicos',
      description: 'Notebook Dell com processador Intel i7, 16GB RAM e 512GB SSD. Perfeito para trabalho e desenvolvimento.',
      stock: 5
    },
    {
      name: 'Smartphone Samsung',
      price: 2500.00,
      image: '<https://images.unsplash.com/photo-1511707267537-b85faf00021e?w=400&h=300&fit=crop>',
      category: 'Eletrônicos',
      description: 'Smartphone Samsung Galaxy S21 com câmera 64MP e processador Snapdragon 888.',
      stock: 10
    },
    {
      name: 'Fone Bluetooth',
      price: 450.00,
      image: '<https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop>',
      category: 'Acessórios',
      description: 'Fone Bluetooth com cancelamento de ruído ativo e bateria de até 30 horas.',
      stock: 15
    },
    {
      name: 'Teclado Mecânico',
      price: 350.00,
      image: '<https://images.unsplash.com/photo-1587829191301-4e8dbb507f2d?w=400&h=300&fit=crop>',
      category: 'Periféricos',
      description: 'Teclado mecânico RGB com switches Cherry MX e iluminação personalizável.',
      stock: 8
    },
    {
      name: 'Mouse Gamer',
      price: 250.00,
      image: '<https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=300&fit=crop>',
      category: 'Periféricos',
      description: 'Mouse gamer com sensor óptico 16000 DPI e 8 botões programáveis.',
      stock: 12
    },
    {
      name: 'Monitor 4K',
      price: 1800.00,
      image: '<https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop>',
      category: 'Monitores',
      description: 'Monitor 4K 27 polegadas com taxa de atualização 60Hz e cores vibrantes.',
      stock: 4
    },
    {
      name: 'Webcam Full HD',
      price: 350.00,
      image: '<https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=300&fit=crop>',
      category: 'Acessórios',
      description: 'Webcam Full HD 1080p com microfone integrado e visão grande angular.',
      stock: 9
    },
    {
      name: 'Headset Gamer',
      price: 600.00,
      image: '<https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=300&fit=crop>',
      category: 'Acessórios',
      description: 'Headset gamer com som surround 7.1 e microfone com cancelamento de ruído.',
      stock: 6
    }
  ]

  products.forEach(product => {
    db.run(
      `INSERT INTO products (name, price, image, category, description, stock)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [product.name, product.price, product.image, product.category, product.description, product.stock]
    )
  })
}

/**
 * Salva o banco de dados no localStorage
 */
export function saveDatabase() {
  if (!db) return
  try {
    const data = db.export()
    const buffer = Array.from(data)
    localStorage.setItem('catalogoDB', JSON.stringify(buffer))
  } catch (error) {
    console.error('Erro ao salvar banco de dados:', error)
  }
}

/**
 * Obtém a instância do banco de dados
 * @returns {Database} Instância do banco de dados
 */
export function getDatabase() {
  return db
}

// ============================================
// OPERAÇÕES COM PRODUTOS
// ============================================

/**
 * Obtém todos os produtos
 * @returns {Array} Lista de produtos
 */
export function getAllProducts() {
  const result = db.exec('SELECT * FROM products ORDER BY id')
  if (result.length === 0) return []

  return result[0].values.map(row => ({
    id: row[0],
    name: row[1],
    price: row[2],
    image: row[3],
    category: row[4],
    description: row[5],
    stock: row[6],
    created_at: row[7]
  }))
}

/**
 * Obtém um produto pelo ID
 * @param {number} id - ID do produto
 * @returns {Object|null} Produto ou null
 */
export function getProductById(id) {
  const result = db.exec('SELECT * FROM products WHERE id = ?', [id])
  if (result.length === 0 || result[0].values.length === 0) return null

  const row = result[0].values[0]
  return {
    id: row[0],
    name: row[1],
    price: row[2],
    image: row[3],
    category: row[4],
    description: row[5],
    stock: row[6],
    created_at: row[7]
  }
}

/**
 * Obtém todas as categorias únicas
 * @returns {Array} Lista de categorias
 */
export function getCategories() {
  const result = db.exec('SELECT DISTINCT category FROM products ORDER BY category')
  if (result.length === 0) return []

  return result[0].values.map(row => row[0])
}

/**
 * Obtém produtos por categoria
 * @param {string} category - Nome da categoria
 * @returns {Array} Lista de produtos da categoria
 */
export function getProductsByCategory(category) {
  const result = db.exec('SELECT * FROM products WHERE category = ? ORDER BY name', [category])
  if (result.length === 0) return []

  return result[0].values.map(row => ({
    id: row[0],
    name: row[1],
    price: row[2],
    image: row[3],
    category: row[4],
    description: row[5],
    stock: row[6],
    created_at: row[7]
  }))
}

// ============================================
// OPERAÇÕES COM CARRINHO
// ============================================

/**
 * Adiciona um produto ao carrinho
 * @param {number} productId - ID do produto
 * @param {number} quantity - Quantidade (padrão: 1)
 */
export function addToCart(productId, quantity = 1) {
  const result = db.exec('SELECT id FROM cart WHERE product_id = ?', [productId])

  if (result.length > 0 && result[0].values.length > 0) {
    // Atualizar quantidade
    db.run('UPDATE cart SET quantity = quantity + ? WHERE product_id = ?', [quantity, productId])
  } else {
    // Inserir novo item
    db.run('INSERT INTO cart (product_id, quantity) VALUES (?, ?)', [productId, quantity])
  }

  saveDatabase()
}

/**
 * Remove um produto do carrinho
 * @param {number} productId - ID do produto
 */
export function removeFromCart(productId) {
  db.run('DELETE FROM cart WHERE product_id = ?', [productId])
  saveDatabase()
}

/**
 * Atualiza a quantidade de um produto no carrinho
 * @param {number} productId - ID do produto
 * @param {number} quantity - Nova quantidade
 */
export function updateCartQuantity(productId, quantity) {
  if (quantity <= 0) {
    removeFromCart(productId)
  } else {
    db.run('UPDATE cart SET quantity = ? WHERE product_id = ?', [quantity, productId])
    saveDatabase()
  }
}

/**
 * Obtém todos os itens do carrinho com detalhes do produto
 * @returns {Array} Lista de itens do carrinho
 */
export function getCartItems() {
  const result = db.exec(`
    SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.image, p.category, p.description, p.stock
    FROM cart c
    JOIN products p ON c.product_id = p.id
    ORDER BY c.added_at DESC
  `)

  if (result.length === 0) return []

  return result[0].values.map(row => ({
    cartId: row[0],
    id: row[1],
    quantity: row[2],
    name: row[3],
    price: row[4],
    image: row[5],
    category: row[6],
    description: row[7],
    stock: row[8]
  }))
}

/**
 * Limpa o carrinho completamente
 */
export function clearCart() {
  db.run('DELETE FROM cart')
  saveDatabase()
}

/**
 * Calcula o total do carrinho
 * @returns {number} Total em reais
 */
export function getCartTotal() {
  const result = db.exec('SELECT SUM(c.quantity * p.price) FROM cart c JOIN products p ON c.product_id = p.id')

  if (result.length === 0 || result[0].values[0][0] === null) return 0
  return result[0].values[0][0]
}

/**
 * Obtém a quantidade total de itens no carrinho
 * @returns {number} Quantidade total
 */
export function getCartCount() {
  const result = db.exec('SELECT SUM(quantity) FROM cart')

  if (result.length === 0 || result[0].values[0][0] === null) return 0
  return result[0].values[0][0]
}

// ============================================
// OPERAÇÕES COM FAVORITOS
// ============================================

/**
 * Adiciona um produto aos favoritos
 * @param {number} productId - ID do produto
 * @returns {boolean} true se adicionado, false se já existe
 */
export function addToFavorites(productId) {
  try {
    db.run('INSERT INTO favorites (product_id) VALUES (?)', [productId])
    saveDatabase()
    return true
  } catch (error) {
    console.warn('Produto já está nos favoritos')
    return false
  }
}

/**
 * Remove um produto dos favoritos
 * @param {number} productId - ID do produto
 */
export function removeFromFavorites(productId) {
  db.run('DELETE FROM favorites WHERE product_id = ?', [productId])
  saveDatabase()
}

/**
 * Verifica se um produto está nos favoritos
 * @param {number} productId - ID do produto
 * @returns {boolean} true se está nos favoritos
 */
export function isFavorite(productId) {
  const result = db.exec('SELECT id FROM favorites WHERE product_id = ?', [productId])
  return result.length > 0 && result[0].values.length > 0
}

/**
 * Obtém todos os produtos favoritos
 * @returns {Array} Lista de produtos favoritos
 */
export function getFavorites() {
  const result = db.exec(`
    SELECT p.id, p.name, p.price, p.image, p.category, p.description, p.stock, p.created_at
    FROM favorites f
    JOIN products p ON f.product_id = p.id
    ORDER BY f.added_at DESC
  `)

  if (result.length === 0) return []

  return result[0].values.map(row => ({
    id: row[0],
    name: row[1],
    price: row[2],
    image: row[3],
    category: row[4],
    description: row[5],
    stock: row[6],
    created_at: row[7]
  }))
}

/**
 * Obtém a quantidade de produtos favoritos
 * @returns {number} Quantidade de favoritos
 */
export function getFavoritesCount() {
  const result = db.exec('SELECT COUNT(*) FROM favorites')

  if (result.length === 0) return 0
  return result[0].values[0][0]
}

// ============================================
// FUNÇÕES UTILITÁRIAS
// ============================================

/**
 * Exporta o banco de dados como JSON
 * @returns {string} JSON do banco de dados
 */
export function exportDatabase() {
  const data = db.export()
  const buffer = Array.from(data)
  return JSON.stringify(buffer)
}

/**
 * Importa um banco de dados de um JSON
 * @param {string} jsonData - JSON do banco de dados
 */
export function importDatabase(jsonData) {
  try {
    const buffer = new Uint8Array(JSON.parse(jsonData))
    db = new SQL.Database(buffer)
    saveDatabase()
    console.log('Banco de dados importado com sucesso')
  } catch (error) {
    console.error('Erro ao importar banco de dados:', error)
    throw error
  }
}

/**
 * Limpa completamente o banco de dados
 */
export function clearDatabase() {
  db.run('DELETE FROM cart')
  db.run('DELETE FROM favorites')
  db.run('DELETE FROM products')
  saveDatabase()
  console.log('Banco de dados limpo')
}

/**
 * Reseta o banco de dados para o estado inicial
 */
export function resetDatabase() {
  localStorage.removeItem('catalogoDB')
  location.reload()
}