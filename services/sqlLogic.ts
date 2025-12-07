import { Customer, Order, JoinedRow, JoinType } from '../types';

export const performJoin = (
  customers: Customer[],
  orders: Order[],
  type: JoinType
): JoinedRow[] => {
  const result: JoinedRow[] = [];

  // Helper to create a row
  const createRow = (c: Customer | null, o: Order | null): JoinedRow => ({
    c_id: c ? c.id : null,
    c_name: c ? c.name : null,
    c_segment: c ? c.segment : null,
    o_id: o ? o.id : null,
    o_amount: o ? o.amount : null,
  });

  // INNER JOIN: Match both
  if (type === JoinType.INNER) {
    customers.forEach(c => {
      orders.forEach(o => {
        if (c.id === o.customer_id) {
          result.push(createRow(c, o));
        }
      });
    });
  }
  // LEFT JOIN: All customers, match orders if exist
  else if (type === JoinType.LEFT) {
    customers.forEach(c => {
      const matches = orders.filter(o => o.customer_id === c.id);
      if (matches.length > 0) {
        matches.forEach(o => result.push(createRow(c, o)));
      } else {
        result.push(createRow(c, null));
      }
    });
  }
  // RIGHT JOIN: All orders, match customers if exist
  else if (type === JoinType.RIGHT) {
    orders.forEach(o => {
      const match = customers.find(c => c.id === o.customer_id);
      if (match) {
        result.push(createRow(match, o));
      } else {
        result.push(createRow(null, o));
      }
    });
  }
  // FULL OUTER JOIN: Everything
  else if (type === JoinType.FULL) {
    // 1. Do Left Join logic
    const leftSideIds = new Set<number>();
    customers.forEach(c => {
      const matches = orders.filter(o => o.customer_id === c.id);
      if (matches.length > 0) {
        matches.forEach(o => {
          result.push(createRow(c, o));
          leftSideIds.add(o.id);
        });
      } else {
        result.push(createRow(c, null));
      }
    });

    // 2. Add unmatched from Right
    orders.forEach(o => {
      if (!customers.some(c => c.id === o.customer_id)) {
        result.push(createRow(null, o));
      }
    });
  }
  // LEFT EXCLUSIVE (A - B): Customers WITHOUT orders
  else if (type === JoinType.LEFT_EXCLUSIVE) {
    customers.forEach(c => {
      const hasOrder = orders.some(o => o.customer_id === c.id);
      if (!hasOrder) {
        result.push(createRow(c, null));
      }
    });
  }

  return result.sort((a, b) => {
    // simple sort by customer id then order id for display consistency
    const aVal = a.c_id ?? 9999;
    const bVal = b.c_id ?? 9999;
    return aVal - bVal;
  });
};
