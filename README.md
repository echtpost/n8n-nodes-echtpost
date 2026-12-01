# n8n-nodes-echtpost

An [n8n](https://n8n.io) community node for [EchtPost](https://echtpost.de). It sends real,
printed postcards from your workflows and manages the contacts and groups you send them to.

The **EchtPost** node has these resources and operations:

| Resource | Operations |
|---|---|
| Card | Create (motive and your own text), Create From Template, Check Text Fit, Get, Cancel |
| Contact | Create, Get, Update, Delete, Get Many |
| Group | Create, Get, Update, Delete, Get Many |
| Account | Get Credit Balance |

A card goes to one address typed in or mapped from a previous node, to saved contacts, or to all
contacts in one or more groups. The node can also be used as a tool by an n8n AI agent.

## Installation

The node needs n8n 2.47 or later.

In n8n, open **Settings → Community Nodes → Install** and enter `n8n-nodes-echtpost`.

On a self-hosted n8n you can also install it by hand:

```bash
cd ~/.n8n/nodes
npm install n8n-nodes-echtpost
```

Restart n8n afterwards.

## Credentials

Create an **EchtPost API** credential:

1. Create an API key at <https://my.echtpost.de/account_settings/api_keys>.
2. Paste it into **API Key**.
3. Leave **Base URL** at `https://api.echtpost.de/v2`. Change it only to test against a
   non-production EchtPost instance. It has to start with `https://`; plain `http://` only works
   for a local host such as `localhost`.

The key decides the mode. A sandbox key (it starts with `ep_test_`) sends no real cards; a live
key does. n8n tests the credential with `GET /v2/me`.

## Examples

**Card: send a card to an address from a previous node.** Add the EchtPost node after a node
that delivers names and addresses (a CRM trigger, a Google Sheets row). Choose Resource *Card*,
Operation *Create*, pick a **Motive**, write the **Text** (`{anrede}` becomes the salutation of
each recipient), keep **Send To** at *Address* and map First Name, Last Name, Street, ZIP, City and
Country Code from the previous node. Each input item sends one card.

**Contact: create a contact.** Resource *Contact*, Operation *Create*. Map Street, ZIP, City and
Country Code; add First Name, Last Name, Company or Group IDs if you have them. A company without a
contact person needs no last name.

**Group: list groups.** Resource *Group*, Operation *Get Many*, switch on **Return All**. Each group
becomes one output item, with its `id` for **Send To → Groups**.

**Account: read the credit balance.** Resource *Account*, Operation *Get Credit Balance*. The
output holds `credits_eur`, `cards_regular`, `cards_foreign` and the card prices.

Errors from the EchtPost API show the API's own explanation, for example which field is invalid
or why a card cannot be canceled. With **Settings → On Error → Continue** a failing item yields
`{ "error": "<message>" }` and the next item still runs.

The API reference is at <https://api.echtpost.de/v2/docs>.

## Development

```bash
npm ci
npm run lint
npm test
npm run build
npm run scan   # n8n's community package scan, local mode
npm run dev    # starts n8n with this node at http://localhost:5678
```

The tests stub the API; nothing calls the real EchtPost API.

## Releases

`npm run release` bumps the version, updates the changelog, tags the commit and pushes it. The
tag starts the **Publish** workflow in GitHub Actions, which publishes the package to npm with a
provenance statement. n8n requires that for community nodes, so there is no publish from a local
machine.

## License

[MIT](LICENSE.md)
