// A project's card image: its `cover` field, else the first local image in its body.
export const coverOf = (entry: { data?: { cover?: string }; body?: string }) =>
  entry.data?.cover ??
  entry.body?.match(/(\/(?:media|images)\/[^\s)"']+\.(?:png|jpe?g|webp|gif))/i)?.[1];
