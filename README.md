# API testing case study: bookings

[![API tests](https://github.com/RosanAbuKwaik/booking-api-testing/actions/workflows/api-tests.yml/badge.svg)](https://github.com/RosanAbuKwaik/booking-api-testing/actions/workflows/api-tests.yml)

**Can a guest trust what the API saved?** I tested [Restful Booker](https://github.com/mwinteringham/restful-booker), a hotel booking API made for practising testing, and documented 8 bugs.

The three that would hurt a guest or a hotel most:

- **A booking can disappear.** An edit can change its id, and its link then returns 404.
- **An unpaid deposit is saved as paid** when the booking is sent as a form.
- **Changing the check-in date destroys the check-out date.**

[Read all 8 bug reports](docs/bugs.md), with what to send, what I expected and what happened.

## Run it

You need Node.js 22 or newer and Git. No browser and no account.

```bash
npm install
npm test
```

The first run downloads a fixed version of the API and starts it on your computer. Nothing is sent to the public demo site.

## What is tested

| Cases | What they check |
|---|---|
| API-01 to API-04 | Create, replace, edit and delete a booking, then read it again to confirm |
| API-05 to API-07 | Search by name, a missing booking, broken JSON |
| API-08 | A wrong password gives no token |
| API-09 | Nobody can replace, edit or delete a booking without logging in, or with a made-up token (6 cases) |
| BUG-01 to BUG-08 | One check for each bug |

That is 22 checks: 14 for behaviour that works and 8 for known bugs.

## How the known bugs work

Each bug test describes the **correct** behaviour and is marked as expected to fail. Playwright shows it with an `x`, and the run stays green. If the API is fixed, the run turns red to say the bug is gone and the test needs an update.

## Choices I made

- **Read it again.** After a change, the test asks the API for the booking instead of trusting the first reply.
- **Separate data.** Every test creates its own booking, so tests can run at the same time.
- **A bug needs a rule.** Where the documentation gives no rule, I wrote [a question](docs/bugs.md#questions-for-the-team), not a bug.

## What it does not cover

- Performance, load and security beyond the access checks.
- The public demo site, which may behave differently.
- XML: I checked BUG-02 by hand in XML, but there is no automated XML test.

Built with Playwright and TypeScript. I used Claude Code to help write the tests and reports.
