export const formatMegabytes = (bytes) => `${Number((bytes / (1024 * 1024)).toFixed(1))} MB`;

export const fileTooLargeMessage = (file, maxBytes) =>
    `"${file.name}" is ${formatMegabytes(file.size)}. The limit is ${formatMegabytes(maxBytes)}. Please choose a smaller file.`;
