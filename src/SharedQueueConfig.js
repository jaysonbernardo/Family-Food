// A shared key for localStorage that both Kitchen and Customer View will use.
export const SHARED_STORAGE_KEY = 'familyfood_order_queue_v1';

// A special status that tells the kitchen an order is finished,
// and tells the customer view to display it.
export const SERVED_STATUS = 'customer_view_served';

// Define how long an order should stay on the customer screen (e.g., 5 minutes)
export const SERVED_TTL_MINUTES = 5;