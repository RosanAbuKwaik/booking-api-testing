# Bug reports

Found in [Restful Booker](https://github.com/mwinteringham/restful-booker) at commit `619d031`, running locally. Restful Booker is a practice API that contains bugs on purpose. The severity is my own judgement.

Every report has an automated check with the same number in [`tests/known-bugs.spec.ts`](../tests/known-bugs.spec.ts).

| Bug | Severity | Send this | Expected | What happens |
|---|---|---|---|---|
| **BUG-01** Editing can change the booking's id | High | `PATCH /booking/{id}` with `{"bookingid": 1}` | The id stays the same | The booking moves to id 1 and its own link returns 404. Two bookings can end up with the same id |
| **BUG-02** An unpaid deposit is saved as paid | High | `POST /booking` as a form with `depositpaid=false` | `false` | `true`. The same happens with XML. JSON is correct |
| **BUG-03** The checkout filter works backwards | High | A booking that ends on 15 May, then `GET /booking?checkout=2030-05-14` | The booking is found: the docs say "greater than or equal to" | It is not found. Searching for 16 May finds it |
| **BUG-04** The checkin filter skips the date itself | Medium | A booking that starts on 10 May, then `GET /booking?checkin=2030-05-10` | The booking is found: the docs say "greater than or equal to" | It is not found. Searching for 9 May finds it |
| **BUG-05** Changing one date destroys the other | High | `PATCH /booking/{id}` with only a new `checkin` | `checkout` stays the same | `checkout` becomes `0NaN-aN-aN` |
| **BUG-06** Decimals are cut from the price | Medium | `POST /booking` with `totalprice: 99.99` | `99.99` | `99` |
| **BUG-07** Text is accepted as a price | Medium | `POST /booking` with `totalprice: "abc"` | 400 | 200, and the price is saved as `null` |
| **BUG-08** A missing name causes a server error | Low | `POST /booking` without `firstname` | 400, as `PUT` already does | 500 |

## Questions for the team

The documentation does not give a rule for these, so I did not report them as bugs.

- Should a booking be refused when check-out is before check-in? It is accepted today.
- Should a negative price be refused? It is accepted today.
- Should a wrong password return 401? Today it returns 200 with "Bad credentials".
- Should updating or deleting a missing booking return 404? Today it returns 405.
