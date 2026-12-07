export interface Blobs {
  read(vault: string, hash: string): Promise<Uint8Array>;
  write(vault: string, data: Uint8Array): Promise<string>;
}
