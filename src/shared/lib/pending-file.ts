let pending: File | null = null;
let pendingMany: File[] = [];

export function setPendingFile(file: File) {
  pending = file;
}

export function takePendingFile(): File | null {
  const file = pending;
  pending = null;
  return file;
}

export function setPendingFiles(files: File[]) {
  pendingMany = files;
}

export function takePendingFiles(): File[] {
  const files = pendingMany;
  pendingMany = [];
  return files;
}
