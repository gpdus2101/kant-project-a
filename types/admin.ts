import type { Order, OrderStatus } from "./order";

export type Admin = {
  id: number;
  email: string;
  name: string;
  created_at: Date;
};

export type Members = {
  id: number;
  email: string;
  name: string;
  phone: string;
  created_at: Date;
  address: string | null;
};

export type MemberOrder = {
  id: number;
  status: OrderStatus;
  total_price: number;
  created_at: Date;
};
