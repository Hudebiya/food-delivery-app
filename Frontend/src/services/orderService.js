const ORDERS_STORAGE_PREFIX = "foodOrders:";
const ORDERS_UPDATED_EVENT = "food-orders:updated";

function getOrdersStorageKey(accountId) {
  return `${ORDERS_STORAGE_PREFIX}${encodeURIComponent(accountId || "guest")}`;
}

function readOrders(accountId) {
  const storedOrders = localStorage.getItem(getOrdersStorageKey(accountId));
  if (storedOrders === null) return [];

  let orders;
  try {
    orders = JSON.parse(storedOrders);
  } catch {
    throw new Error("Saved orders could not be read.");
  }

  if (!Array.isArray(orders)) {
    throw new Error("Saved orders have an invalid format.");
  }

  return orders;
}

function createOrderId() {
  return globalThis.crypto?.randomUUID?.() || `order-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function createOrder({ accountId, customer, items, subtotal, shipping, total }) {
  if (!items.length) {
    throw new Error("Add items to your cart before placing an order.");
  }

  const order = {
    _id: createOrderId(),
    status: "pending",
    createdAt: new Date().toISOString(),
    shippingAddress: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
    },
    customerEmail: customer.email || "",
    paymentMethod: "Cash on Delivery",
    items: items.map((item) => ({
      product: item._id,
      name: item.name,
      image: item.image,
      price: item.price,
      quantity: item.qty,
    })),
    subtotal,
    shipping,
    totalAmount: total,
  };

  localStorage.setItem(
    getOrdersStorageKey(accountId),
    JSON.stringify([order, ...readOrders(accountId)])
  );
  window.dispatchEvent(new Event(ORDERS_UPDATED_EVENT));
  return order;
}

export function getOrders(accountId) {
  return readOrders(accountId).sort(
    (first, second) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
  );
}

export function getOrderById(orderId, accountId) {
  return getOrders(accountId).find((order) => order._id === orderId) || null;
}

export function getAllOrders() {
  const orders = [];

  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(ORDERS_STORAGE_PREFIX)) continue;
    const accountId = decodeURIComponent(key.slice(ORDERS_STORAGE_PREFIX.length));
    orders.push(
      ...readOrders(accountId).map((order) => ({ ...order, accountId }))
    );
  }

  return orders.sort(
    (first, second) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
  );
}

export function updateOrderStatus(orderId, status) {
  const validStatuses = ["pending", "preparing", "out for delivery", "delivered"];
  if (!validStatuses.includes(status)) {
    throw new Error("Choose a valid order status.");
  }

  let updatedOrder = null;
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(ORDERS_STORAGE_PREFIX)) continue;
    const accountId = decodeURIComponent(key.slice(ORDERS_STORAGE_PREFIX.length));
    const orders = readOrders(accountId);
    const orderIndex = orders.findIndex((order) => order._id === orderId);
    if (orderIndex === -1) continue;

    orders[orderIndex] = { ...orders[orderIndex], status };
    localStorage.setItem(key, JSON.stringify(orders));
    updatedOrder = { ...orders[orderIndex], accountId };
  }

  if (!updatedOrder) throw new Error("The order could not be found.");
  window.dispatchEvent(new Event(ORDERS_UPDATED_EVENT));
  return updatedOrder;
}
