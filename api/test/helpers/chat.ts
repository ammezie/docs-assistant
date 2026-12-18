import { simulateReadableStream, type LanguageModel } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';

type GenerateResult = Awaited<ReturnType<MockLanguageModelV4['doGenerate']>>;
type StreamResult = Awaited<ReturnType<MockLanguageModelV4['doStream']>>;
type StreamPart = StreamResult['stream'] extends ReadableStream<infer P> ? P : never;

const usage = {
  inputTokens: { total: 200, noCache: 200, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 40, text: 40, reasoning: 0 },
};

export function text(value: unknown): GenerateResult {
  return {
    content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }],
    finishReason: { unified: 'stop', raw: 'stop' },
    usage,
    warnings: [],
  };
}

export function streamed(value: string, delayMs = 0): StreamResult {
  return {
    stream: simulateReadableStream<StreamPart>({
      initialDelayInMs: delayMs,
      chunkDelayInMs: delayMs,
      chunks: [
        { type: 'stream-start', warnings: [] },
        { type: 'text-start', id: 't' },
        ...value.split(/(?<= )/).map((delta) => ({ type: 'text-delta' as const, id: 't', delta })),
        { type: 'text-end', id: 't' },
        { type: 'finish', finishReason: { unified: 'stop', raw: 'stop' }, usage },
      ],
    }),
  };
}

let chatModel: MockLanguageModelV4 | null = null;

export function useChatModel(
  options: ConstructorParameters<typeof MockLanguageModelV4>[0],
): MockLanguageModelV4 {
  chatModel = new MockLanguageModelV4(options);
  return chatModel;
}

/** A chat model that fails the test if anything calls it. */
export function forbidChatModel(): MockLanguageModelV4 {
  return useChatModel({
    doGenerate: async () => {
      throw new Error('The chat model must not be called here');
    },
    doStream: async () => {
      throw new Error('The chat model must not be called here');
    },
  });
}

export function currentChatModel(): LanguageModel {
  if (!chatModel) throw new Error('This test configured no chat model');
  return chatModel;
}

export function resetChatModel() {
  chatModel = null;
}
