import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes } from 'n8n-workflow';

import { BASE_URL, fetchModelIds, modelProperty, searchModels } from '../shared/models';
import { readChatStream } from '../shared/stream';

export class ModApi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'ModAPI',
		name: 'modApi',
		icon: { light: 'file:../../icons/modapi.svg', dark: 'file:../../icons/modapi.dark.svg' },
		group: ['transform'],
		version: [1],
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Send prompts to LLMs through ModAPI',
		defaults: {
			name: 'ModAPI',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'modApiApi',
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
					{ name: 'Chat', value: 'chat' },
					{ name: 'Model', value: 'model' },
				],
				default: 'chat',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['chat'] } },
				options: [
					{
						name: 'Send Message',
						value: 'sendMessage',
						description: 'Send a prompt to a model and get its reply',
						action: 'Send a message',
					},
				],
				default: 'sendMessage',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['model'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						description: 'Get the models your API key can use',
						action: 'Get many models',
					},
				],
				default: 'getAll',
			},
			{
				...modelProperty,
				displayOptions: { show: { resource: ['chat'], operation: ['sendMessage'] } },
			},
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				placeholder: 'e.g. Summarize this support ticket',
				description: 'The message to send to the model',
				displayOptions: { show: { resource: ['chat'], operation: ['sendMessage'] } },
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { resource: ['chat'], operation: ['sendMessage'] } },
				options: [
					{
						displayName: 'Maximum Number of Tokens',
						name: 'max_tokens',
						type: 'number',
						typeOptions: { minValue: 1 },
						default: 4096,
						description: 'The maximum number of tokens to generate in the reply',
					},
					{
						displayName: 'System Message',
						name: 'system',
						type: 'string',
						typeOptions: { rows: 2 },
						default: '',
						description: 'Instructions that set how the model behaves',
					},
					{
						displayName: 'Temperature',
						name: 'temperature',
						type: 'number',
						typeOptions: { maxValue: 2, minValue: 0, numberPrecision: 1 },
						default: 1,
						description:
							'Lower values give more predictable replies. Some models only accept their default value.',
					},
				],
			},
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				default: false,
				description: 'Whether to return all results or only up to a given limit',
				displayOptions: { show: { resource: ['model'], operation: ['getAll'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 50,
				description: 'Max number of results to return',
				displayOptions: {
					show: { resource: ['model'], operation: ['getAll'], returnAll: [false] },
				},
			},
		],
	};

	methods = { listSearch: { searchModels } };

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const output: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				if (this.getNodeParameter('resource', i) === 'model') {
					const ids = await fetchModelIds.call(this);
					const limit = this.getNodeParameter('returnAll', i)
						? ids.length
						: (this.getNodeParameter('limit', i) as number);
					for (const id of ids.slice(0, limit)) {
						output.push({ json: { id }, pairedItem: { item: i } });
					}
					continue;
				}

				const { system, ...options } = this.getNodeParameter('options', i, {}) as IDataObject;
				const messages: IDataObject[] = [
					{ role: 'user', content: this.getNodeParameter('prompt', i) as string },
				];
				if (system) messages.unshift({ role: 'system', content: system });

				const body = (await this.helpers.httpRequestWithAuthentication.call(this, 'modApiApi', {
					method: 'POST',
					url: `${BASE_URL}/chat/completions`,
					headers: { 'Content-Type': 'application/json' },
					body: {
						model: this.getNodeParameter('model', i, '', { extractValue: true }) as string,
						messages,
						...options,
						// Some models only support streaming, so every request streams.
						stream: true,
						stream_options: { include_usage: true },
					},
					encoding: 'text',
				})) as string;

				output.push({ json: { ...readChatStream(body) }, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					output.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [output];
	}
}
