import { expect, test } from "@playwright/test";
import { createBooking, findIds, logIn, newBooking } from "./booking";

// Each test describes the correct behaviour, which the API does not have yet.
// test.fail() comes after the setup, so only the last check is expected to fail.
// If the API is fixed, the test reports it and this file must be updated.

test("BUG-01 editing a booking must not change its id", async ({ request }) => {
  const { id } = await createBooking(request);
  const { id: otherId } = await createBooking(request);
  const headers = await logIn(request);
  await request.delete(`/booking/${otherId}`, { headers });

  await request.patch(`/booking/${id}`, { headers, data: { bookingid: otherId } });

  const response = await request.get(`/booking/${id}`);
  test.fail();
  expect(response.status()).toBe(200);
});

test("BUG-02 an unpaid deposit sent as a form stays unpaid", async ({ request }) => {
  const response = await request.post("/booking", {
    form: {
      firstname: "Test",
      lastname: "Form",
      totalprice: 100,
      depositpaid: "false",
      "bookingdates[checkin]": "2030-05-10",
      "bookingdates[checkout]": "2030-05-15",
    },
  });
  expect(response.status()).toBe(200);
  const { booking } = await response.json();
  expect(booking.lastname).toBe("Form");

  test.fail();
  expect(booking.depositpaid).toBe(false);
});

test("BUG-03 the checkout filter returns bookings on or after the date", async ({ request }) => {
  const { id, booking } = await createBooking(request);
  const found = await findIds(request, { lastname: booking.lastname, checkout: "2030-05-14" });

  test.fail();
  expect(found).toEqual([id]);
});

test("BUG-04 the checkin filter includes the date itself", async ({ request }) => {
  const { id, booking } = await createBooking(request);
  const dayBefore = await findIds(request, { lastname: booking.lastname, checkin: "2030-05-09" });
  expect(dayBefore, "the day before should work").toEqual([id]);
  const sameDay = await findIds(request, { lastname: booking.lastname, checkin: "2030-05-10" });

  test.fail();
  expect(sameDay).toEqual([id]);
});

test("BUG-05 changing the check-in date keeps the check-out date", async ({ request }) => {
  const { id } = await createBooking(request);
  const update = await request.patch(`/booking/${id}`, {
    headers: await logIn(request),
    data: { bookingdates: { checkin: "2030-05-11" } },
  });
  expect(update.status()).toBe(200);
  const { bookingdates } = await update.json();
  expect(bookingdates.checkin).toBe("2030-05-11");

  test.fail();
  expect(bookingdates.checkout).toBe("2030-05-15");
});

test("BUG-06 a price with decimals is kept", async ({ request }) => {
  const { id } = await createBooking(request, newBooking({ totalprice: 99.99 }));
  const saved = await (await request.get(`/booking/${id}`)).json();

  test.fail();
  expect(saved.totalprice).toBe(99.99);
});

test("BUG-07 a price that is not a number is refused", async ({ request }) => {
  const response = await request.post("/booking", { data: { ...newBooking(), totalprice: "abc" } });

  test.fail();
  expect(response.status()).toBe(400);
});

test("BUG-08 a missing name is refused with 400, not a server error", async ({ request }) => {
  const { firstname, ...withoutName } = newBooking();
  const response = await request.post("/booking", { data: withoutName });
  expect(response.ok(), "the booking should be refused").toBe(false);

  test.fail();
  expect(response.status()).toBe(400);
});
