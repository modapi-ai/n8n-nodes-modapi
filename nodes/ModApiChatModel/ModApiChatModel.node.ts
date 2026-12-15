import { supplyModel } from '@n8n/ai-node-sdk';
import type { INodeType, INodeTypeDescription, ISupplyDataFunctions } from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { BASE_URL, modelProperty, searchModels } from '../shared/models';

type ModelOptions = {
	maxTokens?: number;
	temperature?: number;
};

export class ModApiChatModel implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'ModAPI Chat Model',
		name: 'modApiChatModel',
		subtitle: '={{$parameter["model"]["value"]}}',
		icon: { light: 'file:../../icons/modapi.svg', dark: 'file:../../icons/modapi.dark.svg' },
		group: ['transform'],
		version: [1],
		description: 'Use a ModAPI model with AI Agents and chains',
		defaults: {
			name: 'ModAPI Chat Model',
		},
		codex: {
			categories: ['AI'],
			subcategories: {
				AI: ['Language Models'],
				'Language Models': ['Chat Models (Recommended)'],
			},
			resources: {
				primaryDocumentation: [{ url: 'https://modapi.ai/docs/integrations/n8n' }],
			},
		},
		inputs: [],
		outputs: [NodeConnectionTypes.AiLanguageModel],
		outputNames: ['Model'],
		credentials: [
			{
				name: 'modApiApi',
				required: true,
			},
		],
		properties: [
			modelProperty,
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Maximum Number of Tokens',
						name: 'maxTokens',
						type: 'number',
						typeOptions: { minValue: 1 },
						default: 4096,
						description: 'The maximum number of tokens to generate in the reply',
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
		],
	};

	methods = { listSearch: { searchModels } };

	async supplyData(this: ISupplyDataFunctions, itemIndex: number) {
		const credentials = await this.getCredentials('modApiApi');
		const model = this.getNodeParameter('model', itemIndex, '', { extractValue: true }) as string;
		const options = this.getNodeParameter('options', itemIndex, {}) as ModelOptions;

		return supplyModel(this, {
			type: 'openai',
			baseUrl: BASE_URL,
			apiKey: credentials.apiKey as string,
			model,
			maxTokens: options.maxTokens,
			temperature: options.temperature,
			// Some models only support streaming, so every request streams.
			streaming: true,
			useResponsesApi: false,
		});
	}
}
