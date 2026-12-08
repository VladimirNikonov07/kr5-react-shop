export async function prepareOrder(order, signal) {
  await new Promise(resolve => setTimeout(resolve, 450));
  signal.throwIfAborted();

  return {
    name: order.name,
    subject: order.subject,
    quantity: order.items.reduce((sum, item) => sum + item.quantity, 0),
    total: order.total,
  };
}
