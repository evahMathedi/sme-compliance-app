import { vi } from "vitest";

export const createOpenAIMock = () => {
  let mockResponse: any = null;
  let mockError: any = null;

  const openAIMock = {
    chat: {
      completions: {
        create: vi.fn().mockImplementation(() => {
          if (mockError) {
            throw mockError;
          }
          return Promise.resolve(mockResponse);
        }),
      },
    },
    __setMockResponse: (response: any) => {
      mockResponse = response;
    },
    __setMockError: (error: any) => {
      mockError = error;
    },
    __reset: () => {
      mockResponse = null;
      mockError = null;
    },
  };

  return openAIMock;
};
