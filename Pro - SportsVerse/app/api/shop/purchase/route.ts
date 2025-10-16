import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { z } from 'zod'
import { APIResponse } from '@/types'

const purchaseSchema = z.object({
  item_id: z.string().uuid('Invalid item ID'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  shipping_address: z.string().optional()
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = purchaseSchema.parse(body)

    // For demo purposes, use default user ID
    // In production, this would come from authenticated user
    const userId = '123e4567-e89b-12d3-a456-426614174011'

    // Check if item exists and is in stock
    const { data: item, error: itemError } = await supabaseAdmin
      .from('shop_items')
      .select('*')
      .eq('id', validatedData.item_id)
      .single()

    if (itemError) {
      if (itemError.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Item not found' },
          { status: 404 }
        )
      }
      
      console.error('Item check error:', itemError)
      return NextResponse.json(
        { success: false, error: 'Failed to check item availability' },
        { status: 500 }
      )
    }

    if (!item.in_stock) {
      return NextResponse.json(
        { success: false, error: 'Item is out of stock' },
        { status: 400 }
      )
    }

    // Calculate total price
    const totalPrice = item.price * validatedData.quantity

    // Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('shop_orders')
      .insert({
        user_id: userId,
        item_id: validatedData.item_id,
        quantity: validatedData.quantity,
        total_price: totalPrice,
        status: 'pending',
        shipping_address: validatedData.shipping_address
      })
      .select(`
        *,
        item:item_id (
          id,
          name,
          price,
          category
        )
      `)
      .single()

    if (orderError) {
      console.error('Order creation error:', orderError)
      return NextResponse.json(
        { success: false, error: 'Failed to create order' },
        { status: 500 }
      )
    }

    // Simulate order processing (in real app, integrate with payment processor)
    setTimeout(async () => {
      try {
        await supabaseAdmin
          .from('shop_orders')
          .update({ status: 'completed' })
          .eq('id', order.id)
      } catch (error) {
        console.error('Order update error:', error)
      }
    }, 5000) // Complete order after 5 seconds

    const response: APIResponse = {
      success: true,
      data: order,
      message: 'Order placed successfully'
    }

    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid purchase data', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Purchase API error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}