import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generateSlug } from '@/lib/slug';
import { postUpdateSchema, formatZodErrors } from '@/lib/validation';
import { CACHE_TAGS, revalidatePublicContent } from '@/lib/cache-revalidate';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(post);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();

  const parsed = postUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: formatZodErrors(parsed.error) }, { status: 400 });
  }

  const data: any = {};
  if (parsed.data.title !== undefined) {
    data.title = parsed.data.title;
    data.slug = parsed.data.slug || generateSlug(parsed.data.title);
  }
  if (parsed.data.slug !== undefined) data.slug = parsed.data.slug;
  if (parsed.data.excerpt !== undefined) data.excerpt = parsed.data.excerpt;
  if (parsed.data.content !== undefined) data.content = parsed.data.content;
  if (parsed.data.imageUrl !== undefined) data.imageUrl = parsed.data.imageUrl;
  if (parsed.data.category !== undefined) data.category = parsed.data.category;
  if (parsed.data.tags !== undefined) data.tags = JSON.stringify(parsed.data.tags);
  if (parsed.data.author !== undefined) data.author = parsed.data.author;
  if (parsed.data.published !== undefined) data.published = parsed.data.published;

  const post = await prisma.post.update({ where: { id: params.id }, data });
  revalidatePublicContent(CACHE_TAGS.posts, [
    '/',
    '/blog',
    `/blog/${post.slug}`,
    '/sitemap.xml',
  ]);
  return NextResponse.json(post);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const deleted = await prisma.post.delete({ where: { id: params.id } });
  revalidatePublicContent(CACHE_TAGS.posts, [
    '/',
    '/blog',
    `/blog/${deleted.slug}`,
    '/sitemap.xml',
  ]);
  return NextResponse.json({ success: true });
}
