# n8n-nodes-ibanchecker

This is an n8n community node. It lets you use the [ibanchecker.cash](https://ibanchecker.cash) API in your n8n workflows.

ibanchecker.cash validates IBANs (country, length, national structure and MOD-97 check digits), names the bank behind an IBAN when it is in the directory, finds IBANs in free text, looks up BIC/SWIFT codes, and draws payment QR codes. Typical uses: checking a supplier's IBAN before it enters the accounting system, cleaning a customer list, or pulling the IBANs out of incoming invoices and emails.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Resources](#resources)
[Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `n8n-nodes-ibanchecker`.

## Operations

| Resource | Operation | What it does | API endpoint |
|---|---|---|---|
| IBAN | Validate | Validates one IBAN and returns its country, bank, BIC, bank code, account number and SEPA flag when available | `POST /validate` |
| IBAN | Validate Bulk | Validates a list of IBANs in one request, up to 10,000 depending on the plan | `POST /validate/bulk` |
| IBAN | Extract From Text | Finds every IBAN in a block of text (up to 50,000 characters) and validates each one | `POST /extract` |
| IBAN | Create Payment QR Code | Draws the EPC payment QR code (GiroCode) for a SEPA account and returns it as a PNG or SVG file | `POST /qr` |
| IBAN | Get Format | Returns a country's IBAN format: length, structure, BBAN fields and an example | `GET /formats/{country}` |
| BIC | Look Up | Returns the bank behind an 8 or 11 character BIC/SWIFT code | `GET /swift/{bic}` |

Validate Bulk and Extract From Text return one item per IBAN by default. Turn off **Split Results Into Items** to get a single item with `count`, `valid_count`, `invalid_count` and the `results` array instead.

On a valid IBAN, `payment_check` holds the bank's status and the warnings to read before paying it (the bank has merged or closed, its code has been withdrawn, the national check digit does not match), and `schemes` says whether the bank takes part in SEPA Credit Transfer, SEPA Instant, the two direct debit schemes and Verification of Payee. `payment_check` comes with the Basic plan and above, `schemes` with the Starter plan and above; otherwise they are `null`. Neither changes `valid`, and neither says whether the account exists or whose it is.

An IBAN that fails validation is not an error: the node returns `valid: false` with an `error` and an `error_code`, so a workflow can branch on it with an If node.

The node can also be used as a tool by n8n's AI Agent node.

## Credentials

The node needs an ibanchecker.cash API key.

1. Get a free key at [ibanchecker.cash/api-docs](https://ibanchecker.cash/api-docs). It arrives by email.
2. In n8n, create a new **IBAN Checker API** credential and paste the key (it starts with `iban_`).

The key is sent as `Authorization: Bearer <key>`. Testing the credential in n8n validates one sample IBAN, which counts as one request.

What a key can call follows its plan:

| Operation | Free key | Free key with a verified account | Basic / Starter | Growth / Enterprise |
|---|---|---|---|---|
| Validate | yes | yes | yes | yes |
| Validate Bulk | no | up to 10 IBANs a call | up to 500 on Basic, 2,500 on Starter | up to 10,000 |
| Create Payment QR Code | no | yes | yes | yes |
| Look Up (BIC) | no | yes | yes | yes |
| Extract From Text | no | up to 5,000 characters a call | trial with a verified account | up to 50,000 |
| Get Format | yes | yes | yes | yes |

A free key covers 100 requests a month. A free account on the same address, at [ibanchecker.cash/dashboard](https://ibanchecker.cash/dashboard), opens the trials. Validate Bulk counts one request per IBAN, Extract From Text one per IBAN found (at least one per call), and Create Payment QR Code one per code. The monthly quota is shared by all keys of the same email address. Plans for higher volumes are on [ibanchecker.cash/pricing](https://ibanchecker.cash/pricing).

## Compatibility

Tested with n8n 2.47.3. The node is declarative and has no runtime dependencies.

## Usage

- **Validate an IBAN from a form or a spreadsheet row:** add the node after your trigger, choose IBAN > Validate, and map the IBAN field. Follow it with an If node on `{{ $json.valid }}`.
- **Check a whole column:** collect the IBANs into one list (for example with an Aggregate node), choose IBAN > Validate Bulk, and pass the list as an expression. The field also accepts IBANs separated by commas, semicolons or new lines. If the step may be retried, add **Options > Idempotency Key** with a value that stays the same for the same list: the API answers a repeat within 24 hours without using more requests.
- **Stop a payment to a bank that has merged:** after IBAN > Validate, add an If node on `{{ $json.payment_check?.warnings?.length > 0 }}` and send those rows to a person.
- **Put a payment QR code on an invoice:** choose IBAN > Create Payment QR Code, map the IBAN, the beneficiary's name and, under Additional Fields, the amount and the reference. The image arrives as a file in the `data` field, ready for an email attachment or a document node.
- **Read IBANs out of an email:** choose IBAN > Extract From Text and map the message body.

When the API refuses a call, the node fails with the API's own message and error code: `400` for a missing, refused or oversized input, `401` for a missing or wrong key, `403` for an operation outside the key's plan, `404` for an unknown country or BIC, and `429` when the monthly quota is used up, when a call costs more requests than are left, or when Get Format passes 100 requests an hour per IP, with or without a key. With **Split Results Into Items** on, a text with no IBAN in it returns no items.

No IBAN is logged or stored by the API; validation runs in memory. See the [security page](https://ibanchecker.cash/security).

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
* [ibanchecker.cash API documentation](https://ibanchecker.cash/api-docs)
* [OpenAPI specification](https://ibanchecker.cash/openapi.json)

## Version history

See [CHANGELOG.md](./CHANGELOG.md).

## License

MIT. See [LICENSE](./LICENSE).
