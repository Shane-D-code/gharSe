import type { IntegrationAdapter } from '../../types'

/**
 * INTEGRATION ADAPTERS
 * --------------------
 * These adapters are the only place the product would talk to external
 * services. Everything below is SIMULATED / NOT CONNECTED in this prototype.
 * No Swiggy MCP tool is claimed to be live, and no payment is processed.
 */

export const deliveryAdapter = {
  id: 'gharse-delivery',
  label: 'GharSe home delivery',
  mode: 'simulated' as const,
  isConnected: false,
  async getQuote(distanceKm: number) {
    await new Promise((resolve) => setTimeout(resolve, 350))
    return {
      etaMinutes: Math.max(18, Math.round(distanceKm * 9 + 12)),
      fee: 0,
      note: 'Intro-period delivery, simulated for the demo.',
    }
  },
  async track(orderCode: string) {
    return {
      orderCode,
      partner: 'GharSe rider (simulated)',
      status: 'Updates come from Seller Studio in this demo.',
    }
  },
}

export const locationAdapter = {
  id: 'gharse-location',
  label: 'Neighbourhood location service',
  mode: 'simulated' as const,
  isConnected: false,
  areas: ['Indiranagar', 'Koramangala', 'HSR Layout', 'Jayanagar'] as const,
  async resolveArea() {
    return 'Indiranagar' as const
  },
}

export const paymentAdapter = {
  id: 'gharse-payments',
  label: 'Payment gateway',
  mode: 'not_connected' as const,
  isConnected: false,
  async authorize() {
    return {
      ok: true,
      transactionId: null,
      note: 'Demo checkout only — no money is charged and no payment is processed.',
    }
  },
}

export const orderStatusAdapter = {
  id: 'gharse-order-status',
  label: 'Order status sync',
  mode: 'simulated' as const,
  isConnected: false,
  async getStatus(orderCode: string) {
    return { orderCode, source: 'local-demo-state' }
  },
}

export const swiggyMcpAdapter = {
  id: 'swiggy-mcp',
  label: 'Swiggy MCP',
  mode: 'not_connected' as const,
  isConnected: false,
  capabilities: [
    'Delivery partner tracking',
    'Restaurant & merchant discovery',
    'Payments (future consumer flow)',
  ],
  note: 'No Swiggy MCP tool is connected in this build. Buttons are disabled and labelled simulated until credentials and tools are available.',
}

export const integrations: IntegrationAdapter[] = [
  {
    id: deliveryAdapter.id,
    label: deliveryAdapter.label,
    description: 'Delivery fee, ETA and rider hand-off for home-chef orders.',
    status: deliveryAdapter.mode,
    capabilities: ['Fee quote', 'ETA', 'Pickup hand-off'],
    note: 'Simulated locally. Adapter ready for a real courier API.',
  },
  {
    id: locationAdapter.id,
    label: locationAdapter.label,
    description: 'Neighbourhood resolution used for demand circles and radius.',
    status: locationAdapter.mode,
    capabilities: ['Area lookup', 'Radius', 'Demand grouping'],
    note: 'Four demo neighbourhoods are hard-coded; no GPS permission requested.',
  },
  {
    id: paymentAdapter.id,
    label: paymentAdapter.label,
    description: 'Reservation checkout and future UPI / card capture.',
    status: paymentAdapter.mode,
    capabilities: ['Authorisation', 'Refunds'],
    note: 'Checkout is simulated. No payment is processed in this prototype.',
  },
  {
    id: orderStatusAdapter.id,
    label: orderStatusAdapter.label,
    description: 'Keeps customer tracking in sync with kitchen status.',
    status: orderStatusAdapter.mode,
    capabilities: ['Status events', 'Timeline'],
    note: 'Shared app state is the source of truth for this demo.',
  },
  {
    id: swiggyMcpAdapter.id,
    label: swiggyMcpAdapter.label,
    description: 'Future delivery tracking and merchant discovery via Swiggy MCP.',
    status: swiggyMcpAdapter.mode,
    capabilities: swiggyMcpAdapter.capabilities,
    note: swiggyMcpAdapter.note,
  },
]

export const simulatedTrackingNote =
  'Tracking is simulated from Seller Studio updates. Swiggy tracking is not connected in this build.'
