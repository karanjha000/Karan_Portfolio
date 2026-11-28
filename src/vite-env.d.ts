/// <reference types="vite/client" />

declare module "https://esm.sh/@webcontainer/api@1.3.0" {
  export const WebContainer: {
    boot(): Promise<{
      mount(tree: unknown): Promise<void>;
      spawn(cmd: string, args: string[]): Promise<{ exit: Promise<number> }>;
      on(event: "server-ready", cb: (port: number, url: string) => void): () => void;
    }>;
  };
}
