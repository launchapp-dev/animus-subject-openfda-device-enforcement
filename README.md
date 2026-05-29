# animus-subject-openfda-device-enforcement

Animus subject backend for openFDA device enforcement report records.

The plugin queries the openFDA device enforcement endpoint, maps recall enforcement records into Animus subjects, and supports local filtering by status, assignee, labels, and update time.

## Configuration

All settings are optional.

| Environment variable | Description |
| --- | --- |
| `OPENFDA_DEVICE_ENFORCEMENT_SEARCH` | openFDA device enforcement search expression. Defaults to `product_description:catheter`. |
| `OPENFDA_DEVICE_ENFORCEMENT_CLASSIFICATION` | Local recall classification filter applied after fetch. |
| `OPENFDA_DEVICE_ENFORCEMENT_STATUS` | Local recall status filter applied after fetch. |
| `OPENFDA_DEVICE_ENFORCEMENT_API_URL` | API base URL. Defaults to `https://api.fda.gov`. |
| `OPENFDA_DEVICE_ENFORCEMENT_LOCAL_QUERY` | Local text query applied after fetch. |
| `OPENFDA_DEVICE_ENFORCEMENT_LIMIT` | Maximum records to fetch, 1-1000. Defaults to `50`. |

## Development

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run manifest
```

## Install

```bash
animus plugin install launchapp-dev/animus-subject-openfda-device-enforcement
```
