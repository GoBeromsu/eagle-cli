export type JsonPrimitive = boolean | number | string | null;
export type JsonValue =
  | JsonPrimitive
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface EagleConfig {
  baseUrl: string;
}

export interface ItemListOptions {
  limit?: number;
  offset?: number;
  orderBy?: string;
  keyword?: string;
  ext?: string;
  tags?: string[];
  folders?: string[];
}

export interface AddFromUrlOptions {
  website?: string;
  tags?: string[];
  folderId?: string;
  annotation?: string;
  headers?: Record<string, string>;
}

export interface AddFromUrlItem {
  url: string;
  name: string;
  website?: string;
  tags?: string[];
  folderId?: string;
  annotation?: string;
  headers?: Record<string, string>;
}

export interface AddFromPathOptions {
  website?: string;
  tags?: string[];
  folderId?: string;
  annotation?: string;
}

export interface AddFromPathItem {
  path: string;
  name: string;
  website?: string;
  tags?: string[];
  folderId?: string;
  annotation?: string;
}

export interface AddBookmarkOptions {
  base64?: string;
  tags?: string[];
  folderId?: string;
}
