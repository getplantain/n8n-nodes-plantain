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

## Usage

### Example: Generate an image and pass it to a downstream node

1. Add a **Plantain** node to your workflow and select your **Plantain API** credential.
2. Configure the node parameters:
   - **Resource**: `Image`
   - **Operation**: `Generate`
   - **Prompt**: `A sunlit ceramic bowl of ripe plantains on a wooden table, editorial photo`
   - **Aspect Ratio**: `16:9 (Landscape)`
   - **Output Binary Property**: `data` *(default; change if you want a custom property name)*
3. Run the node. It submits the job, polls until completion, and outputs one item containing both JSON metadata and the PNG file in binary data.

**JSON output fields (`$json`):**

```json
{
  "id": "8f3c2a1b-4d5e-6789-abcd-0123456789ef",
  "status": "succeeded",
  "aspect_ratio": "16:9",
  "tier": "standard",
  "created_at": 1764500000.123,
  "finished_at": 1764500018.456,
  "image_url": "https://getplantain.com/v1/images/8f3c2a1b-4d5e-6789-abcd-0123456789ef/content",
  "credits_left": 4
}
```

- `id`: Unique job ID.
- `status`: Terminal job status (`"succeeded"`).
- `aspect_ratio`: Aspect ratio of the generated image (`"1:1"`, `"16:9"`, `"4:3"`, `"3:4"`, or `"9:16"`).
- `tier`: Generation tier (`"standard"`).
- `created_at` / `finished_at`: Unix timestamps (seconds) when the job was created and completed.
- `image_url`: Authenticated download URL for the generated PNG.
- `credits_left`: Remaining account credits after submitting the job.

**Binary output (`$binary`):**

The generated PNG (`image/png`) is attached under the configured **Output Binary Property** (`data` by default), with filename `plantain-<id>.png`.

**Passing the binary PNG to a downstream node:**

Connect a file or messaging node (for example **Google Drive → Upload File**, **Slack → Upload a File**, **Send Email**, or **Read/Write Files from Disk**) after the **Plantain** node:

- Set the downstream node's **Input Binary Field** / **Input Data Field Name** to `data` (matching **Output Binary Property**).
- Reference the file or metadata in expressions using `{{ $binary.data.fileName }}`, `{{ $binary.data.mimeType }}`, or `{{ $json.id }}` (replace `data` if you chose a custom binary property name).

## Development

```bash
npm install
npm run build
npm run lint
```

## Support

Questions or feedback: [hello@getplantain.com](mailto:hello@getplantain.com) · [getplantain.com/docs](https://getplantain.com/docs)
