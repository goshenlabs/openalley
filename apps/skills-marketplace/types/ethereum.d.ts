type EthereumRequestArguments = {
  method: string;
  params?: unknown[] | Record<string, unknown>;
};

type EthereumProvider = {
  request<T = unknown>(args: EthereumRequestArguments): Promise<T>;
  on?(event: "accountsChanged" | "chainChanged", handler: (...args: unknown[]) => void): void;
  removeListener?(event: "accountsChanged" | "chainChanged", handler: (...args: unknown[]) => void): void;
};

interface Window {
  ethereum?: EthereumProvider;
}
