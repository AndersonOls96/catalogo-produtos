<script>
import { productStore } from '@/stores/productStore';

export default {
    name: 'Header',
    data(){
        return{
            cartCount: 0,
            favoriteCount: 0
        }
    },
    mounted(){
        this.updateCounts()
        window.addEventListener('cartUpdated', () => this.updateCounts())
        window.addEventListener('favoritesUpdated', () => this.updateCounts())
    },
    beforeMount(){
        window.removeEventListener('cartUpdated', ()=> this.updateCounts())
        window.removeEventListener('favoriteUpdated', () => this.updateCounts())
    },
    methods:{
        updateCounts(){
            this.cartCount = productStore.getCartCount()
            this.favoriteCount = productStore.getFavoritesCount()
        }
    }
}
</script>

<template>
    <header class="bg-white shadow-md sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 em:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                <div class="flex items-center">
                    <router-link to="/" class="text-2xl font-bold text-blue-600 hover:text-blue-700 transition">
                        CatalogoPro
                    </router-link>
                </div>

                <nav class="hidden md:flex space-x-8">
                    <router-link to="/" class="bg-gray-700 hover:text-blue-600 transition font-medium"
                    active-class="text-blue-600 border-b-2 border-blue-600">
                        Catálogo
                    </router-link>
                    <router-link to="/" class="text-gray-700 hover:text-blue-600 transition font-medium flex items-center gap-2"
                    active-class="text-blue-600 border-b-2 border-blue-600"
                    >
                        Favoritos
                        <span v-if="favoriteCount > 0" class="bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"></span>
                    </router-link>
                </nav>
            </div>
        </div>
    </header>
</template>