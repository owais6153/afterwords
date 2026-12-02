import { notFound } from 'next/navigation';
import { getBookBySlug } from '@/lib/books';
import { Reader } from '@/components/reader';
export const revalidate = 300;
export default async function ReadPage({params}:{params:Promise<{id:string}>}){const {id}=await params;const book=await getBookBySlug(id);if(!book)notFound();return <Reader slug={book.slug} title={book.title} author={book.author} />;}
