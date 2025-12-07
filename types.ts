export enum JoinType {
  INNER = 'INNER JOIN',
  LEFT = 'LEFT JOIN',
  RIGHT = 'RIGHT JOIN',
  FULL = 'FULL OUTER JOIN',
  LEFT_EXCLUSIVE = 'LEFT EXCLUSIVE (A - B)',
}

export interface Customer {
  id: number;
  name: string;
  segment: string;
}

export interface Order {
  id: number;
  amount: number;
  customer_id: number;
}

export interface JoinedRow {
  c_id: number | null;
  c_name: string | null;
  c_segment: string | null;
  o_id: number | null;
  o_amount: number | null;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
