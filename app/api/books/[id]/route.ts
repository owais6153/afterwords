import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params; const url=process.env.NEXT_PUBLIC_SUPABASE_URL; const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!serviceKey)return NextResponse.json({error:'Server-side Supabase storage access is not configured.'},{status:503});
 const supabase=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:book,error}=await supabase.from('books').select('id,slug,epub_path,is_published').eq('slug',id).eq('is_published',true).single();
 if(error||!book?.epub_path)return NextResponse.json({error:'Approved EPUB not found.'},{status:404});
 const {data:rights}=await supabase.from('rights_records').select('id').eq('book_id',book.id).eq('text_rights_verified',true).eq('commercial_redistribution_allowed',true).limit(1).maybeSingle();
 if(!rights)return NextResponse.json({error:'This edition has no approved commercial redistribution rights record.'},{status:403});
 // Keep ebook bytes on Supabase Storage/CDN instead of proxying large files through Vercel Functions.
 const {data:signed,error:signedError}=await supabase.storage.from('book-files').createSignedUrl(book.epub_path,300,{download:`${book.slug}.epub`});
 if(signedError||!signed?.signedUrl)return NextResponse.json({error:'Book file unavailable.'},{status:404});
 return NextResponse.redirect(signed.signedUrl,302);
}
