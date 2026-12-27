# Changelog

## 0.3.0

- New operation: **IBAN > Create Payment QR Code**, the EPC payment QR code (GiroCode) for a SEPA account as a PNG or SVG file
- Validate Bulk: an **Idempotency Key** option, so a retried step is not charged twice
- Validate and Validate Bulk return `payment_check` on the Basic plan and above and `schemes` on the Starter plan and above. The fields come from the API, so earlier versions return them too
- One Validate Bulk call takes 500 IBANs on the Basic plan, 2,500 on Starter and 10,000 on Growth and Enterprise. The limit is the API's, so earlier versions have it too

## 0.2.0

Changes asked for in n8n's verification review.

- IBAN Format is now an operation of the IBAN resource: **IBAN > Get Format**. The separate IBAN Format resource is removed; a workflow that used it needs the step reselected
- Node codex: the `node` field is `n8n-nodes-ibanchecker.ibanChecker`

## 0.1.1

No change to the node.

- Releases are now published over npm trusted publishing (OIDC); the publish workflow no longer reads a token
- README: the n8n version the node was tested on

## 0.1.0

First release.

- IBAN: Validate, Validate Bulk, Extract From Text
- IBAN Format: Get
- BIC: Look Up
- API key credential, sent as a Bearer token
