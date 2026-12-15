import type { IDataObject } from 'n8n-workflow';

type StreamChunk = {
	id?: string;
	model?: string;
	choices?: Array<{ delta?: { content?: string | null }; finish_reason?: string | null }>;
	usage?: IDataObject | null;
	error?: { message?: string };
};

export type ChatResult = {
	id: string;
	model: string;
	content: string;
	finishReason: string | null;
	usage: IDataObject | null;
};

/** Joins the events of a finished chat completion stream into one reply. */
export function readChatStream(body: string): ChatResult {
	const result: ChatResult = { id: '', model: '', content: '', finishReason: null, usage: null };
	let chunks = 0;

	for (const line of body.split(/\r?\n/)) {
		if (!line.startsWith('data:')) continue;
		const data = line.slice('data:'.length).trim();
		if (data === '' || data === '[DONE]') continue;

		const chunk = JSON.parse(data) as StreamChunk;
		if (chunk.error) throw new Error(chunk.error.message ?? 'The model returned an error');

		chunks++;
		const choice = chunk.choices?.[0];
		result.id ||= chunk.id ?? '';
		result.model ||= chunk.model ?? '';
		result.content += choice?.delta?.content ?? '';
		result.finishReason = choice?.finish_reason ?? result.finishReason;
		result.usage = chunk.usage ?? result.usage;
	}

	if (chunks === 0) throw new Error('The response contained no reply');
	if (result.finishReason === null) throw new Error('The reply ended before it was complete');
	return result;
}
