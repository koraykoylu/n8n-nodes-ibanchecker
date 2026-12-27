import type { INodeProperties } from 'n8n-workflow';
import { raiseApiError } from '../shared/errors';
import { imageToBinary } from '../shared/image';

const toIbanList =
	'={{ (Array.isArray($value) ? $value : String($value).split(/[\\n,;]+/)).map((v) => String(v).trim()).filter((v) => v) }}';

export const ibanDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: { resource: ['iban'] },
		},
		options: [
			{
				name: 'Create Payment QR Code',
				value: 'createPaymentQr',
				action: 'Create payment QR code',
				description: 'Create the EPC payment QR code (GiroCode) for a SEPA account, as an image',
				routing: {
					request: {
						method: 'POST',
						url: '/qr',
						encoding: 'arraybuffer',
						json: false,
						headers: {
							Accept: 'image/png, image/svg+xml, application/json',
						},
					},
					output: {
						postReceive: [raiseApiError, imageToBinary],
					},
				},
			},
			{
				name: 'Extract From Text',
				value: 'extract',
				action: 'Extract every IBAN from text',
				description: 'Find every IBAN in a block of text and validate each one',
				routing: {
					request: {
						method: 'POST',
						url: '/extract',
					},
					output: {
						postReceive: [raiseApiError],
					},
				},
			},
			{
				name: 'Get Format',
				value: 'getFormat',
				action: 'Get IBAN format of a country',
				description: 'Get the IBAN format of a country: length, structure, BBAN fields and an example',
				routing: {
					request: {
						method: 'GET',
						url: '=/formats/{{ String($parameter.country).trim().toLowerCase() }}',
					},
					output: {
						postReceive: [raiseApiError],
					},
				},
			},
			{
				name: 'Validate',
				value: 'validate',
				action: 'Validate IBAN',
				description:
					'Check the country, length, national structure and MOD-97 check digits of one IBAN, with bank details when available',
				routing: {
					request: {
						method: 'POST',
						url: '/validate',
					},
					output: {
						postReceive: [raiseApiError],
					},
				},
			},
			{
				name: 'Validate Bulk',
				value: 'validateBulk',
				action: 'Validate IBAN list in bulk',
				description: 'Validate a list of IBANs in one request',
				routing: {
					request: {
						method: 'POST',
						url: '/validate/bulk',
					},
					output: {
						postReceive: [raiseApiError],
					},
				},
			},
		],
		default: 'validate',
	},
	{
		displayName: 'IBAN',
		name: 'iban',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. DE89 3704 0044 0532 0130 00',
		displayOptions: {
			show: { resource: ['iban'], operation: ['validate'] },
		},
		description: 'The IBAN to validate, with or without spaces',
		routing: {
			send: {
				type: 'body',
				property: 'iban',
			},
		},
	},
	{
		displayName: 'Country Code',
		name: 'country',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. DE',
		displayOptions: {
			show: { resource: ['iban'], operation: ['getFormat'] },
		},
		description: 'Two-letter ISO 3166-1 country code',
	},
	{
		displayName: 'IBANs',
		name: 'ibans',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		required: true,
		placeholder: 'e.g. DE89370400440532013000, GB29NWBK60161331926819',
		displayOptions: {
			show: { resource: ['iban'], operation: ['validateBulk'] },
		},
		description:
			'IBANs separated by commas, semicolons or new lines, or an expression that returns an array of strings. One call takes 500 on the Basic plan, 2,500 on Starter, 10,000 on Growth and Enterprise, and 10 on a trial. Each IBAN counts as one request.',
		routing: {
			send: {
				type: 'body',
				property: 'ibans',
				value: toIbanList,
			},
		},
	},
	{
		displayName: 'Account IBAN',
		name: 'qrIban',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. DE89 3704 0044 0532 0130 00',
		displayOptions: {
			show: { resource: ['iban'], operation: ['createPaymentQr'] },
		},
		description: 'The IBAN to be paid, a SEPA account',
		routing: {
			send: {
				type: 'body',
				property: 'iban',
			},
		},
	},
	{
		displayName: 'Beneficiary Name',
		name: 'beneficiaryName',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. Example GmbH',
		displayOptions: {
			show: { resource: ['iban'], operation: ['createPaymentQr'] },
		},
		description: 'The name of the account holder, up to 70 characters',
		routing: {
			send: {
				type: 'body',
				property: 'name',
			},
		},
	},
	{
		displayName: 'Image Format',
		name: 'format',
		type: 'options',
		options: [
			{
				name: 'PNG',
				value: 'png',
			},
			{
				name: 'SVG',
				value: 'svg',
			},
		],
		default: 'png',
		displayOptions: {
			show: { resource: ['iban'], operation: ['createPaymentQr'] },
		},
		routing: {
			send: {
				type: 'body',
				property: 'format',
			},
		},
	},
	{
		displayName: 'Put Output File in Field',
		name: 'binaryProperty',
		type: 'string',
		default: 'data',
		required: true,
		displayOptions: {
			show: { resource: ['iban'], operation: ['createPaymentQr'] },
		},
		hint: 'The name of the output binary field to put the image in',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: { resource: ['iban'], operation: ['createPaymentQr'] },
		},
		options: [
			{
				displayName: 'Amount',
				name: 'amount',
				type: 'string',
				default: '',
				placeholder: 'e.g. 49.90',
				description:
					'Amount in euros, 0.01 to 999999999.99. Without it the payer enters the amount.',
				routing: {
					send: {
						type: 'body',
						property: 'amount',
					},
				},
			},
			{
				displayName: 'BIC',
				name: 'bic',
				type: 'string',
				default: '',
				placeholder: 'e.g. DEUTDEFF',
				description:
					'Needed only for an account outside the EEA whose bank is not in the directory',
				routing: {
					send: {
						type: 'body',
						property: 'bic',
					},
				},
			},
			{
				displayName: 'Note to Payer',
				name: 'info',
				type: 'string',
				default: '',
				description:
					'Up to 70 characters',
				routing: {
					send: {
						type: 'body',
						property: 'info',
					},
				},
			},
			{
				displayName: 'Purpose Code',
				name: 'purpose',
				type: 'string',
				default: '',
				placeholder: 'e.g. SUPP',
				description:
					'Up to four characters',
				routing: {
					send: {
						type: 'body',
						property: 'purpose',
					},
				},
			},
			{
				displayName: 'Reference',
				name: 'reference',
				type: 'string',
				default: '',
				placeholder: 'e.g. Invoice 2026-118',
				description:
					'Free text, up to 140 characters. A code carries this or a structured reference, not both.',
				routing: {
					send: {
						type: 'body',
						property: 'reference',
					},
				},
			},
			{
				displayName: 'Size',
				name: 'size',
				type: 'number',
				typeOptions: { minValue: 128, maxValue: 2048 },
				default: 512,
				description: 'Width of the image in pixels',
				routing: {
					send: {
						type: 'body',
						property: 'size',
					},
				},
			},
			{
				displayName: 'Structured Reference',
				name: 'structuredReference',
				type: 'string',
				default: '',
				placeholder: 'e.g. RF18539007547034',
				description:
					'ISO 11649 creditor reference, used in place of a free-text reference',
				routing: {
					send: {
						type: 'body',
						property: 'structured_reference',
					},
				},
			},
		],
	},
	{
		displayName: 'Text',
		name: 'text',
		type: 'string',
		typeOptions: { rows: 6 },
		default: '',
		required: true,
		displayOptions: {
			show: { resource: ['iban'], operation: ['extract'] },
		},
		description:
			'Free text to scan for IBANs, such as an email or an invoice, up to 50,000 characters. Each IBAN found counts as one request, and a call that finds none counts as one.',
		routing: {
			send: {
				type: 'body',
				property: 'text',
			},
		},
	},
	{
		displayName: 'Split Results Into Items',
		name: 'splitResults',
		type: 'boolean',
		default: true,
		displayOptions: {
			show: { resource: ['iban'], operation: ['validateBulk', 'extract'] },
		},
		description:
			'Whether to return one item per IBAN. When turned off, the node returns a single item with the counts and the results array.',
		routing: {
			output: {
				postReceive: [
					{
						type: 'rootProperty',
						enabled: '={{$value}}',
						properties: {
							property: 'results',
						},
					},
				],
			},
		},
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: { resource: ['iban'], operation: ['validateBulk'] },
		},
		options: [
			{
				displayName: 'Idempotency Key',
				name: 'idempotencyKey',
				type: 'string',
				default: '',
				placeholder: 'e.g. supplier-list-2026-12-27',
				description:
					'16 to 128 visible ASCII characters. The same key with the same list is answered again within 24 hours without using more requests, so a retried step is not charged twice.',
				routing: {
					request: {
						headers: {
							'Idempotency-Key': '={{ $value }}',
						},
					},
				},
			},
		],
	},
];
