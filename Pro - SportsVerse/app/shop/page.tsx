'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  Star, 
  ShoppingCart, 
  Cpu, 
  Zap,
  Shield,
  Wifi,
  CheckCircle,
  Package
} from 'lucide-react'
import { ShopItem, Order } from '@/types'
import { formatCurrency } from '@/lib/utils'

export default function ShopPage() {
  const [items, setItems] = useState<ShopItem[]>([])
  const [cart, setCart] = useState<{[key: string]: number}>({})
  const [orders, setOrders] = useState<Order[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState<string | null>(null)

  useEffect(() => {
    loadShopData()
  }, [])

  const loadShopData = async () => {
    try {
      setLoading(true)
      
      // Load shop items
      const itemsResponse = await fetch('/api/shop/items')
      const itemsData = await itemsResponse.json()
      setItems(itemsData.data || [])
      
      // Load user orders
      const ordersResponse = await fetch('/api/shop/orders')
      const ordersData = await ordersResponse.json()
      setOrders(ordersData.data || [])
      
    } catch (error) {
      console.error('Failed to load shop data:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = (itemId: string) => {
    setCart(prev => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1
    }))
  }

  const removeFromCart = (itemId: string) => {
    setCart(prev => {
      const newCart = { ...prev }
      if (newCart[itemId] > 1) {
        newCart[itemId]--
      } else {
        delete newCart[itemId]
      }
      return newCart
    })
  }

  const purchaseItem = async (item: ShopItem) => {
    try {
      setPurchasing(item.id)
      
      const response = await fetch('/api/shop/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_id: item.id,
          quantity: cart[item.id] || 1,
          shipping_address: '123 Sports Ave, Athletic City, AC 12345'
        })
      })
      
      if (response.ok) {
        const result = await response.json()
        alert('Purchase successful! Order ID: ' + result.data.id)
        setCart(prev => {
          const newCart = { ...prev }
          delete newCart[item.id]
          return newCart
        })
        loadShopData() // Reload to get updated orders
      } else {
        throw new Error('Purchase failed')
      }
    } catch (error) {
      console.error('Purchase error:', error)
      alert('Purchase failed. Please try again.')
    } finally {
      setPurchasing(null)
    }
  }

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const cartTotal = Object.entries(cart).reduce((sum, [itemId, quantity]) => {
    const item = items.find(i => i.id === itemId)
    return sum + (item ? item.price * quantity : 0)
  }, 0)

  const cartItemCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[600px]">
          <div className="text-center space-y-4">
            <ShoppingBag className="w-16 h-16 text-sports-blue mx-auto animate-pulse" />
            <p className="text-xl text-gray-300">Loading shop...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">SmartSticker™ Shop</h1>
          <p className="text-lg text-gray-300">
            Professional sports performance sensors and equipment
          </p>
        </div>
        
        {cartItemCount > 0 && (
          <Card className="glass-card">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <ShoppingCart className="w-6 h-6 text-sports-green" />
                  <Badge className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center text-xs">
                    {cartItemCount}
                  </Badge>
                </div>
                <div>
                  <div className="font-semibold text-white">{formatCurrency(cartTotal)}</div>
                  <div className="text-sm text-gray-400">{cartItemCount} items</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Filters */}
      <Card className="glass-card">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectValue placeholder="Category" />
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="sticker">Sensors</SelectItem>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="access">Access</SelectItem>
                    <SelectItem value="nft">NFTs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <Card key={item.id} className="glass-card hover:shadow-xl transition-all duration-300 group">
            <CardHeader className="pb-3">
              <div className="aspect-square bg-gradient-to-br from-sports-blue/20 to-sports-green/20 rounded-lg mb-4 flex items-center justify-center relative overflow-hidden">
                {item.image_url ? (
                  <img 
                    src={item.image_url} 
                    alt={item.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center">
                    {item.category === 'sticker' && <Cpu className="w-16 h-16 text-sports-blue mx-auto mb-2" />}
                    {item.category === 'equipment' && <Package className="w-16 h-16 text-sports-green mx-auto mb-2" />}
                    {item.category === 'access' && <Shield className="w-16 h-16 text-sports-orange mx-auto mb-2" />}
                    {item.category === 'nft' && <Star className="w-16 h-16 text-yellow-500 mx-auto mb-2" />}
                  </div>
                )}
                
                {!item.in_stock && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <Badge variant="destructive" className="text-sm">
                      Out of Stock
                    </Badge>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs capitalize">
                    {item.category}
                  </Badge>
                  {item.category === 'sticker' && (
                    <div className="flex items-center space-x-1 text-xs text-sports-green">
                      <Wifi className="w-3 h-3" />
                      <span>IoT</span>
                    </div>
                  )}
                </div>
                
                <CardTitle className="text-lg text-white group-hover:text-sports-blue transition-colors">
                  {item.name}
                </CardTitle>
                
                <div className="text-2xl font-bold text-sports-green">
                  {item.category === 'nft' ? `${item.price} ETH` : formatCurrency(item.price)}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <CardDescription className="text-gray-300 text-sm">
                {item.description}
              </CardDescription>
              
              {item.features && Array.isArray(item.features) && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-white">Features:</h4>
                  <ul className="space-y-1">
                    {(item.features as string[]).slice(0, 3).map((feature, index) => (
                      <li key={index} className="flex items-center space-x-2 text-xs text-gray-300">
                        <CheckCircle className="w-3 h-3 text-sports-green" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                {cart[item.id] > 0 ? (
                  <div className="flex items-center space-x-2 flex-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 p-0"
                    >
                      -
                    </Button>
                    <span className="text-white font-semibold">{cart[item.id]}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addToCart(item.id)}
                      className="w-8 h-8 p-0"
                    >
                      +
                    </Button>
                    <Button
                      size="sm"
                      variant="sports"
                      onClick={() => purchaseItem(item)}
                      disabled={!item.in_stock || purchasing === item.id}
                      className="flex-1"
                    >
                      {purchasing === item.id ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        'Buy Now'
                      )}
                    </Button>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="sports"
                    onClick={() => addToCart(item.id)}
                    disabled={!item.in_stock}
                    className="flex-1"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Add to Cart
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <Card className="glass-card">
          <CardContent className="p-8 text-center">
            <ShoppingBag className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Products Found</h3>
            <p className="text-gray-400">Try adjusting your search or filter criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* Recent Orders */}
      {orders.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <Package className="w-5 h-5" />
              <span>Recent Orders</span>
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-3">
              {orders.slice(0, 3).map((order) => {
                const item = items.find(i => i.id === order.item_id)
                return (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-sports-gradient rounded-lg flex items-center justify-center">
                        <Package className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="font-medium text-white">
                          {item?.name || 'Unknown Item'}
                        </div>
                        <div className="text-sm text-gray-400">
                          Quantity: {order.quantity} • {formatCurrency(order.total_price)}
                        </div>
                      </div>
                    </div>
                    <Badge 
                      variant={
                        order.status === 'completed' ? 'success' : 
                        order.status === 'pending' ? 'warning' : 'destructive'
                      }
                    >
                      {order.status}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}