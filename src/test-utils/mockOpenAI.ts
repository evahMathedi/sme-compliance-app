import { vi } from "vitest";
import { MockError } from "./types";

export const createOpenAIMock = () => {
  let mockResponse: unknown = null;
  let mockError: unknown = null;

  const openAIMock = {
    chat: {
      completions: {
        create: vi.fn().mockImplementation(() => {
          if (mockError) {
            throw mockError;
          }
          return mockResponse;
        }),
      },
    },
    __setMockResponse: (response: unknown) => {
      mockResponse = response;
    },
    __setMockError: (error: MockError) => {
      mockError = error;
    },
    __reset: () => {
      mockResponse = null;
      mockError = null;
    },
  };

  return openAIMock;
};
