import {
  initDatabase,
  getAllProducts,
  getProductById,
  getCategories,
  getProductsByCategory,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  getCartItems,
  clearCart,
  getCartTotal,
  getCartCount,
  addToFavorites,
  removeFromFavorites,
  isFavorite,
  getFavorites,
  getFavoritesCount,
  saveDatabase,
  exportDatabase,
  importDatabase,
  clearDatabase,
  resetDatabase
} from '../services/database'

export const productStore = {
  initialized: false,

  /**
   * Inicializa o store e o banco de dados
   */
  async init() {
    if (this.initialized) return

    try {
      await initDatabase()
      this.initialized = true
      console.log('Store inicializado com sucesso')
    } catch (error) {
      console.error('Erro ao inicializar store:', error)
      throw error
    }
  },

  // ============================================
  // MÉTODOS DE PRODUTOS
  // ============================================

  getAllProducts() {
    return getAllProducts()
  },

  getProductById(id) {
    return getProductById(id)
  },

  getCategories() {
    return getCategories()
  },

  getProductsByCategory(category) {
    return getProductsByCategory(category)
  },

  // ============================================
  // MÉTODOS DE CARRINHO
  // ============================================

  addToCart(product) {
    addToCart(product.id, 1)
    this.notifyUpdate('cartUpdated')
  },

  removeFromCart(productId) {
    removeFromCart(productId)
    this.notifyUpdate('cartUpdated')
  },

  updateQuantity(productId, quantity) {
    updateCartQuantity(productId, quantity)
    this.notifyUpdate('cartUpdated')
  },

  getCartItems() {
    return getCartItems()
  },

  clearCart() {
    clearCart()
    this.notifyUpdate('cartUpdated')
  },

  getCartTotal() {
    return getCartTotal()
  },

  getCartCount() {
    return getCartCount()
  },

  // ============================================
  // MÉTODOS DE FAVORITOS
  // ============================================

  addToFavorites(product) {
    const success = addToFavorites(product.id)
    if (success) {
      this.notifyUpdate('favoritesUpdated')
    }
  },

  removeFromFavorites(productId) {
    removeFromFavorites(productId)
    this.notifyUpdate('favoritesUpdated')
  },

  isFavorite(productId) {
    return isFavorite(productId)
  },

  getFavorites() {
    return getFavorites()
  },

  getFavoritesCount() {
    return getFavoritesCount()
  },

  // ============================================
  // MÉTODOS UTILITÁRIOS
  // ============================================

  notifyUpdate(eventName) {
    window.dispatchEvent(new Event(eventName))
  },

  exportDatabase() {
    return exportDatabase()
  },

  importDatabase(jsonData) {
    importDatabase(jsonData)
    this.notifyUpdate('databaseUpdated')
  },

  clearDatabase() {
    clearDatabase()
    this.notifyUpdate('databaseUpdated')
  },

  resetDatabase() {
    resetDatabase()
  }
}