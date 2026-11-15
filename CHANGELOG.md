# Changelog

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
