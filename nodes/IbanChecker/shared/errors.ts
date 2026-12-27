import {
	NodeApiError,
	type IExecuteSingleFunctions,
	type IN8nHttpFullResponse,
	type INodeExecutionData,
	type JsonObject,
} from 'n8n-workflow';

// The payment QR code is asked for as bytes, so a refusal arrives as bytes too.
function readBody(body: unknown): JsonObject {
	if (!Buffer.isBuffer(body)) return (body ?? {}) as JsonObject;
	try {
		return JSON.parse(body.toString('utf8')) as JsonObject;
	} catch {
		return {};
	}
}

// The API explains every refusal in its body (which plan an operation needs, when the quota
// resets); n8n's default error for a 4xx drops that text, so it is raised here instead.
export async function raiseApiError(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	if (response.statusCode < 400) return items;

	const body = readBody(response.body);
	const message =
		typeof body.error === 'string' ? body.error : `Request failed with status code ${response.statusCode}`;

	throw new NodeApiError(this.getNode(), body, {
		message,
		description: typeof body.error_code === 'string' ? body.error_code : undefined,
		httpCode: String(response.statusCode),
	});
}
