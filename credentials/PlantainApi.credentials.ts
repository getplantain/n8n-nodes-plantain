import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PlantainApi implements ICredentialType {
	name = 'plantainApi';

	displayName = 'Plantain API';

	icon: Icon = {
		light: 'file:../nodes/Plantain/plantain.svg',
		dark: 'file:../nodes/Plantain/plantain.dark.svg',
	};

	documentationUrl = 'https://getplantain.com/docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your Plantain bearer API key from https://getplantain.com/signin (includes 5 free credits)',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://getplantain.com',
			required: true,
			description: 'Base URL of the Plantain API',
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
			baseURL: '={{$credentials.baseUrl}}',
			url: '/v1/account',
		},
	};
}
