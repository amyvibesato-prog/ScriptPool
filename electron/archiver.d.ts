declare module 'archiver' {
  interface ZipArchive {
    once(event: 'error', listener: (error: Error) => void): this;
    pipe(destination: NodeJS.WritableStream): void;
    append(source: string, options: { name: string }): void;
    file(source: string, options: { name: string }): void;
    finalize(): Promise<void> | void;
  }

  function archiver(format: 'zip', options?: { zlib?: { level?: number } }): ZipArchive;
  export default archiver;
}
