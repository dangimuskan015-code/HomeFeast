
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react'

import { supabase } from './supabase'

const CartContext = createContext()

export function CartProvider({ children }) {

  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem('homefeast_cart')) || []
  })

  const [orders, setOrders] = useState([])

  // Save cart in localStorage
  useEffect(() => {
    localStorage.setItem(
      'homefeast_cart',
      JSON.stringify(cart)
    )
  }, [cart])

  // Fetch orders of a particular user
  const fetchOrders = useCallback(async (user) => {

    if (!user) {
      setOrders([])
      return
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Orders fetch error:', error.message)
      return
    }

    const formattedOrders = data.map((order) => ({
      orderId: order.order_id,
      items: order.items,
      customer: order.customer,
      total: order.total,
      orderDate: order.order_date
        ? new Date(order.order_date).toLocaleString()
        : new Date(order.created_at).toLocaleString(),
      status: order.status,
      cancellationReason: order.cancellation_reason
    }))

    setOrders(formattedOrders)

  }, [])

  // Manually refresh logged-in user's orders
  const refreshOrders = useCallback(async () => {

    const {
      data: { user },
      error
    } = await supabase.auth.getUser()

    if (error || !user) {
      setOrders([])
      return
    }

    await fetchOrders(user)

  }, [fetchOrders])

  // Load orders and listen for login/logout
  useEffect(() => {

    const loadUser = async () => {

      const {
        data: { session }
      } = await supabase.auth.getSession()

      await fetchOrders(session?.user ?? null)
    }

    loadUser()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {

      setTimeout(() => {
        fetchOrders(session?.user ?? null)
      }, 0)

    })

    return () => {
      subscription.unsubscribe()
    }

  }, [fetchOrders])

  // Add meal to cart
  const addToCart = (meal) => {

    setCart((previousCart) => {

      const existingMeal = previousCart.find(
        (item) => item.id === meal.id
      )

      if (existingMeal) {
        return previousCart.map((item) =>
          item.id === meal.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [
        ...previousCart,
        { ...meal, quantity: 1 }
      ]
    })
  }

  // Remove meal from cart
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    )
  }

  // Update meal quantity
  const updateQuantity = (id, quantity) => {

    if (quantity < 1) return

    setCart((previousCart) =>
      previousCart.map((item) =>
        item.id === id
          ? { ...item, quantity }
          : item
      )
    )
  }

  // Place order and save individual cook order items
  const placeOrder = async (customerDetails) => {

    if (cart.length === 0) return null

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('Please login before placing an order.')
    }

    // Validate cart items and prepare cook order details
    const cookOrderItems = cart.map((item) => {

      const mealId = Number(
        String(item.id).replace(/^cook-/, '')
      )

      const cookId = Number(item.cookId)

      if (
        !String(item.id).startsWith('cook-') ||
        !Number.isInteger(mealId) ||
        mealId <= 0 ||
        !Number.isInteger(cookId) ||
        cookId <= 0
      ) {
        throw new Error(
          `Invalid cook or meal details for ${item.name}. Please remove this meal and add it again.`
        )
      }

      return {
        cook_id: cookId,
        meal_id: mealId,
        meal_name: item.name,
        quantity: item.quantity,
        price: Number(item.price),
        status: 'Order Placed'
      }
    })

    const newOrder = {
      orderId: 'HF' + Date.now(),
      items: [...cart],
      customer: { ...customerDetails },
      total: cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
      orderDate: new Date().toLocaleString(),
      status: 'Order Placed'
    }

    // Step 1: Save main order
    const { error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        order_id: newOrder.orderId,
        items: newOrder.items,
        customer: newOrder.customer,
        total: newOrder.total,
        status: newOrder.status
      })

    if (orderError) {
      throw orderError
    }

    // Step 2: Save separate items for each cook
    const itemsToInsert = cookOrderItems.map((item) => ({
      ...item,
      order_id: newOrder.orderId
    }))

    const { error: itemsError } = await supabase
      .from('cook_order_items')
      .insert(itemsToInsert)

    if (itemsError) {
      console.error(
        'Cook order items error:',
        itemsError.message
      )

      throw new Error(
        'Your main order was saved, but cook order details could not be saved. Please contact support.'
      )
    }

    // Step 3: Update local orders and clear cart
    setOrders((previousOrders) => [
      newOrder,
      ...previousOrders
    ])

    setCart([])

    return newOrder
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        orders,
        addToCart,
        removeFromCart,
        updateQuantity,
        placeOrder,
        refreshOrders
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
