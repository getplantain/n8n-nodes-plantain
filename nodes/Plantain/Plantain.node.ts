import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError, sleep } from 'n8n-workflow';

interface JobResponse extends IDataObject {
	id: string;
	status: 'queued' | 'running' | 'succeeded' | 'failed';
	error?: string;
	credits_left?: number;
}

export class Plantain implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Plantain',
		name: 'plantain',
		icon: {
			light: 'file:plantain.svg',
			dark: 'file:plantain.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Generate Nano Banana 2.1 images and short video clips with sound via Plantain',
		defaults: {
			name: 'Plantain',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'plantainApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
					},
					{
						name: 'Image',
						value: 'image',
					},
					{
						name: 'Video',
						value: 'video',
					},
				],
				default: 'image',
			},
			// Account operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['account'],
					},
				},
				options: [
					{
						name: 'Get Balance',
						value: 'getBalance',
						description: 'Get remaining credit balance and account details',
						action: 'Get account balance',
					},
				],
				default: 'getBalance',
			},
			// Image operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['image'],
					},
				},
				options: [
					{
						name: 'Generate',
						value: 'generate',
						description: 'Generate a 1K PNG image from a text prompt (1 credit)',
						action: 'Generate an image',
					},
				],
				default: 'generate',
			},
			// Video operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['video'],
					},
				},
				options: [
					{
						name: 'Generate',
						value: 'generate',
						description: 'Generate a 4, 6, or 8 second MP4 video clip with sound (8 credits)',
						action: 'Generate a video',
					},
				],
				default: 'generate',
			},
			// Shared Prompt field
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				required: true,
				default: '',
				placeholder: 'A sunlit ceramic bowl of ripe plantains on a wooden table, editorial photo',
				description: 'Text description of the image or video to generate (max 2,000 characters)',
				displayOptions: {
					show: {
						resource: ['image', 'video'],
						operation: ['generate'],
					},
				},
			},
			// Image Aspect Ratio
			{
				displayName: 'Aspect Ratio',
				name: 'aspectRatio',
				type: 'options',
				options: [
					{
						name: '1:1 (1024x1024)',
						value: '1:1',
					},
					{
						name: '16:9 (Landscape)',
						value: '16:9',
					},
					{
						name: '3:4 (Portrait)',
						value: '3:4',
					},
					{
						name: '4:3 (Standard)',
						value: '4:3',
					},
					{
						name: '9:16 (Vertical)',
						value: '9:16',
					},
				],
				default: '1:1',
				description: 'Output aspect ratio for the generated image',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
					},
				},
			},
			// Video Aspect Ratio
			{
				displayName: 'Aspect Ratio',
				name: 'videoAspectRatio',
				type: 'options',
				options: [
					{
						name: '16:9 (Landscape)',
						value: '16:9',
					},
					{
						name: '9:16 (Vertical)',
						value: '9:16',
					},
				],
				default: '16:9',
				description: 'Output aspect ratio for the generated video',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
			},
			// Video Duration
			{
				displayName: 'Duration (Seconds)',
				name: 'duration',
				type: 'options',
				options: [
					{
						name: '4 Seconds',
						value: 4,
					},
					{
						name: '6 Seconds',
						value: 6,
					},
					{
						name: '8 Seconds',
						value: 8,
					},
				],
				default: 8,
				description: 'Length of the video clip in seconds (same 8-credit price for all lengths)',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
			},
			// Video Resolution
			{
				displayName: 'Resolution',
				name: 'resolution',
				type: 'options',
				options: [
					{
						name: '1080p',
						value: '1080p',
					},
					{
						name: '720p',
						value: '720p',
					},
				],
				default: '720p',
				description: 'Output resolution of the video clip (same 8-credit price for both)',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
			},
			// Binary property name
			{
				displayName: 'Output Binary Property',
				name: 'binaryPropertyName',
				type: 'string',
				default: 'data',
				required: true,
				description: 'Name of the binary property where the generated PNG or MP4 file will be stored',
				displayOptions: {
					show: {
						resource: ['image', 'video'],
						operation: ['generate'],
					},
				},
			},
			// Additional Options
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['image', 'video'],
						operation: ['generate'],
					},
				},
				options: [
					{
						displayName: 'Poll Interval (Seconds)',
						name: 'pollIntervalSeconds',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 30,
						},
						default: 2,
						description: 'How often to check job status while waiting for generation to finish',
					},
					{
						displayName: 'Timeout (Minutes)',
						name: 'timeoutMinutes',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 60,
						},
						default: 10,
						description: 'Maximum time to wait for the generation job before failing',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('plantainApi');
		const baseUrl = String(credentials.baseUrl || 'https://getplantain.com').replace(/\/+$/, '');

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

				if (resource === 'account' && operation === 'getBalance') {
					const account = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'plantainApi',
						{
							method: 'GET',
							url: `${baseUrl}/v1/account`,
							json: true,
						},
					)) as IDataObject;

					returnData.push({
						json: account,
						pairedItem: { item: i },
					});
					continue;
				}

				if ((resource === 'image' || resource === 'video') && operation === 'generate') {
					const prompt = this.getNodeParameter('prompt', i) as string;
					const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i) as string;
					const options = this.getNodeParameter('options', i, {}) as {
						pollIntervalSeconds?: number;
						timeoutMinutes?: number;
					};

					const pollIntervalMs = (options.pollIntervalSeconds ?? 2) * 1000;
					const timeoutMs = (options.timeoutMinutes ?? 10) * 60 * 1000;
					const isVideo = resource === 'video';
					const endpoint = isVideo ? '/v1/videos' : '/v1/images';

					const body: IDataObject = isVideo
						? {
								prompt,
								duration_s: this.getNodeParameter('duration', i) as number,
								aspect_ratio: this.getNodeParameter('videoAspectRatio', i) as string,
								resolution: this.getNodeParameter('resolution', i) as string,
							}
						: {
								prompt,
								aspect_ratio: this.getNodeParameter('aspectRatio', i) as string,
								tier: 'standard',
							};

					const submitted = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'plantainApi',
						{
							method: 'POST',
							url: `${baseUrl}${endpoint}`,
							body,
							json: true,
						},
					)) as JobResponse;

					const deadline = Date.now() + timeoutMs;
					let finished: JobResponse = submitted;

					while (finished.status !== 'succeeded') {
						if (finished.status === 'failed') {
							throw new NodeOperationError(
								this.getNode(),
								`Plantain generation failed (credits refunded): ${finished.error || 'unknown error'}`,
								{ itemIndex: i },
							);
						}
						if (Date.now() >= deadline) {
							throw new NodeOperationError(
								this.getNode(),
								`Timed out waiting for Plantain job ${finished.id} (last status: ${finished.status})`,
								{ itemIndex: i },
							);
						}

						await sleep(pollIntervalMs);

						finished = (await this.helpers.httpRequestWithAuthentication.call(
							this,
							'plantainApi',
							{
								method: 'GET',
								url: `${baseUrl}${endpoint}/${encodeURIComponent(submitted.id)}`,
								json: true,
							},
						)) as JobResponse;
					}

					const contentBuffer = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'plantainApi',
						{
							method: 'GET',
							url: `${baseUrl}${endpoint}/${encodeURIComponent(finished.id)}/content`,
							encoding: 'arraybuffer',
						},
					)) as Buffer;

					const mimeType = isVideo ? 'video/mp4' : 'image/png';
					const ext = isVideo ? 'mp4' : 'png';
					const binaryData = await this.helpers.prepareBinaryData(
						Buffer.from(contentBuffer),
						`plantain-${finished.id}.${ext}`,
						mimeType,
					);

					returnData.push({
						json: {
							...finished,
							credits_left: submitted.credits_left,
						},
						binary: {
							[binaryPropertyName]: binaryData,
						},
						pairedItem: { item: i },
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error instanceof Error ? error.message : String(error),
						},
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
