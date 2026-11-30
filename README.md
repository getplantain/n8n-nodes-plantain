# n8n-nodes-plantain

Official n8n community node for **[Plantain](https://getplantain.com)** — generate **Nano Banana 2.1** 1K PNG images (€0.02 each, less in bulk) and **4–8 second MP4 video clips with sound** (€0.16 each, 720p or 1080p) directly in your n8n workflows.

- Handles submit, polling, and binary file download automatically
- Works as a regular workflow node **and** as an n8n AI Agent tool (`usableAsTool: true`)
- No Google Cloud account or billing setup required
- Pay-as-you-go in euros, no monthly subscription
- New accounts get **5 free credits** at [getplantain.com/signin](https://getplantain.com/signin)
- Failed or refused generations are automatically refunded

*Plantain is an independent service and is not affiliated with or endorsed by Google.*

## Operations

- **Image → Generate** (1 credit): Generates a 1K PNG in `1:1`, `16:9`, `4:3`, `3:4`, or `9:16` and outputs it as binary data.
- **Video → Generate** (8 credits): Generates a 4, 6, or 8 second MP4 clip with sound in `16:9` or `9:16` at `720p` or `1080p` and outputs it as binary data.
- **Account → Get Balance** (0 credits): Returns remaining credits and expiry date.

## Installation

In your self-hosted n8n instance:

1. Go to **Settings → Community Nodes**.
2. Select **Install**.
3. Enter `n8n-nodes-plantain` and confirm.

## Credentials

1. Sign in at [getplantain.com/signin](https://getplantain.com/signin) to get your bearer API key (includes 5 free credits).
2. In n8n, create a **Plantain API** credential and paste your API key (Base URL defaults to `https://getplantain.com`).

## Development

```bash
npm install
npm run build
npm run lint
```

## Support

Questions or feedback: [hello@getplantain.com](mailto:hello@getplantain.com) · [getplantain.com/docs](https://getplantain.com/docs)
