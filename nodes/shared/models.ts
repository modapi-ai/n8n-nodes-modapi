import type {
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeListSearchResult,
	INodeProperties,
} from 'n8n-workflow';

export const BASE_URL = 'https://modapi.ai/v1';

export const DEFAULT_MODEL = 'gpt-6.2-sol';

/** Chat models shown in the model list. Any other model ID can be entered by ID. */
export const LISTED_MODELS = [
	'claude-fable-5-2',
	'claude-haiku-5-5',
	'claude-opus-5-5',
	'claude-sonnet-4-6',
	'claude-sonnet-5-5',
	'deepseek-v4.1-flash-1017',
	'deepseek-v4.1-flash-1017-ultrafast',
	'gemini-4-carbon',
	'gemini-4-hydrogen',
	'gemini-4-neon',
	'glm-5.3-flash',
	'gpt-6.1-terra',
	'gpt-6.2-astra',
	'gpt-6.2-sol',
	'grok-4.7',
	'grok-4.7-fast',
	'kimi-k3.1-pro',
	'mimo-v2.6-flash',
	'mimo-v2.6-pro',
	'MiniMax-M4',
	'qwen4-max',
];

/** Returns the IDs of all models the API key can use. */
export async function fetchModelIds(
	this: IExecuteFunctions | ILoadOptionsFunctions,
): Promise<string[]> {
	const response = (await this.helpers.httpRequestWithAuthentication.call(this, 'modApiApi', {
		method: 'GET',
		url: `${BASE_URL}/models`,
		json: true,
	})) as { data?: Array<{ id: string }> };

	return (response.data ?? []).map((model) => model.id);
}

/** Fills the model list with the listed models that the API key can use. */
export async function searchModels(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const available = new Set(await fetchModelIds.call(this));
	const query = (filter ?? '').toLowerCase();

	return {
		results: LISTED_MODELS.filter(
			(id) => available.has(id) && id.toLowerCase().includes(query),
		).map((id) => ({ name: id, value: id })),
	};
}

export const modelProperty: INodeProperties = {
	displayName: 'Model',
	name: 'model',
	type: 'resourceLocator',
	default: { mode: 'list', value: DEFAULT_MODEL, cachedResultName: DEFAULT_MODEL },
	required: true,
	description: 'The model that generates the reply',
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			typeOptions: {
				searchListMethod: 'searchModels',
				searchable: true,
			},
		},
		{
			displayName: 'By ID',
			name: 'id',
			type: 'string',
			placeholder: 'e.g. gpt-6.2-sol',
		},
	],
};
