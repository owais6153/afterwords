export type Book = {
  id: string; slug: string; title: string; author: string; year: number | null;
  genre: string; description: string; cover_url: string | null; accent: string;
  epub_path: string | null; source_name: string | null;
  source_url: string | null; epub_source_url?: string | null; external_read_url?: string | null; access_status?: string;
  download_count?: number; rights_review_status?: string; is_published: boolean;
};
