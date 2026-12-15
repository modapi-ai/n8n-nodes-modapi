import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class ModApiApi implements ICredentialType {
	name = 'modApiApi';

	displayName = 'ModAPI API';

	icon: Icon = { light: 'file:../icons/modapi.svg', dark: 'file:../icons/modapi.dark.svg' };

	documentationUrl = 'https://github.com/modapi-ai/n8n-nodes-modapi?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Create a key at https://modapi.ai/keys',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://modapi.ai/v1',
			url: '/models',
		},
	};
}
