import { randomUUID } from "node:crypto";
import { expect, type APIRequestContext } from "@playwright/test";

export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

// The public demo login from the Restful Booker documentation.
export const demoLogin = { username: "admin", password: "password123" };

// Every booking gets its own last name, so tests can run at the same time.
export function newBooking(changes: Partial<Booking> = {}): Booking {
  return {
    firstname: "Test",
    lastname: `Guest-${randomUUID()}`,
    totalprice: 100,
    depositpaid: false,
    bookingdates: { checkin: "2030-05-10", checkout: "2030-05-15" },
    additionalneeds: "Breakfast",
    ...changes,
  };
}

export async function createBooking(request: APIRequestContext, booking = newBooking()) {
  const response = await request.post("/booking", { data: booking });
  expect(response.status(), "the booking should be created").toBe(200);
  const { bookingid } = await response.json();
  return { id: bookingid as number, booking };
}

export async function logIn(request: APIRequestContext) {
  const response = await request.post("/auth", { data: demoLogin });
  const { token } = await response.json();
  expect(token, "login should return a token").toBeTruthy();
  return { Cookie: `token=${token}` };
}

export async function findIds(request: APIRequestContext, filter: Record<string, string>) {
  const response = await request.get("/booking", { params: filter });
  expect(response.status(), "the search should work").toBe(200);
  const found: { bookingid: number }[] = await response.json();
  return found.map((item) => item.bookingid);
}
