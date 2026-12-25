import { expect, test } from "@playwright/test";
import { createBooking, findIds, logIn, newBooking } from "./booking";

test("API-01 a new booking is saved exactly as sent", async ({ request }) => {
  const { id, booking } = await createBooking(request);

  const saved = await request.get(`/booking/${id}`);
  expect(saved.status()).toBe(200);
  expect(await saved.json()).toEqual(booking);
});

test("API-02 a full update replaces every field", async ({ request }) => {
  const { id } = await createBooking(request);
  const changed = newBooking({
    firstname: "Changed",
    totalprice: 250,
    depositpaid: true,
    bookingdates: { checkin: "2031-01-01", checkout: "2031-01-03" },
    additionalneeds: "Lunch",
  });

  const update = await request.put(`/booking/${id}`, { headers: await logIn(request), data: changed });
  expect(update.status()).toBe(200);
  expect(await (await request.get(`/booking/${id}`)).json()).toEqual(changed);
});

test("API-03 a partial update changes only the field sent", async ({ request }) => {
  const { id, booking } = await createBooking(request);

  const update = await request.patch(`/booking/${id}`, {
    headers: await logIn(request),
    data: { firstname: "Changed" },
  });
  expect(update.status()).toBe(200);
  expect(await (await request.get(`/booking/${id}`)).json()).toEqual({ ...booking, firstname: "Changed" });
});

test("API-04 a deleted booking can no longer be opened", async ({ request }) => {
  const { id } = await createBooking(request);

  const deletion = await request.delete(`/booking/${id}`, { headers: await logIn(request) });
  expect(deletion.ok()).toBe(true);
  expect((await request.get(`/booking/${id}`)).status()).toBe(404);
});

test("API-05 search by name returns only the matching booking", async ({ request }) => {
  const { id, booking } = await createBooking(request);
  await createBooking(request);

  expect(await findIds(request, { lastname: booking.lastname })).toEqual([id]);
});

test("API-06 a booking that does not exist returns 404", async ({ request }) => {
  expect((await request.get("/booking/99999999")).status()).toBe(404);
});

test("API-07 broken JSON is refused with 400", async ({ request }) => {
  const response = await request.post("/booking", {
    headers: { "Content-Type": "application/json" },
    data: Buffer.from('{"firstname":'),
  });
  expect(response.status()).toBe(400);
});
