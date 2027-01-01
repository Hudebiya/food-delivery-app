function getOrdersStorageKey(accountId) {
  return `foodOrders:${encodeURIComponent(accountId || "guest")}`;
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
