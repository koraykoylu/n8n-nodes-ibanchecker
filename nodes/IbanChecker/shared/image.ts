import type { IExecuteSingleFunctions, IN8nHttpFullResponse, INodeExecutionData } from 'n8n-workflow';

export async function imageToBinary(
	this: IExecuteSingleFunctions,
	_items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const format = this.getNodeParameter('format', 'svg') as string;
	const property = this.getNodeParameter('binaryProperty', 'data') as string;
	const image = await this.helpers.prepareBinaryData(
		response.body as Buffer,
		`payment-qr.${format}`,
		format === 'png' ? 'image/png' : 'image/svg+xml',
	);
	return [{ json: {}, binary: { [property]: image } }];
}
