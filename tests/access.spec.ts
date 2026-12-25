import { expect, test } from "@playwright/test";
import { createBooking, demoLogin, newBooking } from "./booking";

test("API-08 a wrong password gives no token", async ({ request }) => {
  const response = await request.post("/auth", { data: { ...demoLogin, password: "wrong" } });
  expect(await response.json()).toEqual({ reason: "Bad credentials" });
});

const visitors: { who: string; headers: Record<string, string> }[] = [
  { who: "without logging in", headers: {} },
  { who: "with a made-up token", headers: { Cookie: "token=made-up" } },
];
const actions = [
  { name: "replace", method: "PUT", data: newBooking() },
  { name: "edit", method: "PATCH", data: { firstname: "Changed" } },
  { name: "delete", method: "DELETE", data: undefined },
];

for (const { who, headers } of visitors) {
  for (const { name, method, data } of actions) {
    test(`API-09 nobody can ${name} a booking ${who}`, async ({ request }) => {
      const { id, booking } = await createBooking(request);

      const response = await request.fetch(`/booking/${id}`, { method, headers, data });
      expect(response.status()).toBe(403);
      expect(await (await request.get(`/booking/${id}`)).json()).toEqual(booking);
    });
  }
}
