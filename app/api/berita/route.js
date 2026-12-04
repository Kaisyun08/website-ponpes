import { NextResponse } from "next/server";
import path from "path";
import supabase from "../../../lib/db";
import { verifyAdminToken } from "../../../lib/auth";

const buatSlug = (judul) => {
    return (
        judul
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now().toString().slice(-4)
    );
};

async function uploadKeSupabase(file) {
    if (!file || typeof file === 'string' || file.size === 0) return null;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.jpg';
    const baseName = path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
    const fileName = `${Date.now()}-${baseName}${ext}`;

    const { error } = await supabase.storage
        .from('berita-images')
        .upload(fileName, buffer, {
            contentType: file.type || 'image/jpeg',
            upsert: false,
        });

    if (error) {
        throw new Error(`Gagal upload gambar ke supabase: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
        .from('berita-images')
        .getPublicUrl(fileName);

    return publicUrlData.publicUrl;
}

// GET semua berita (Public)
export async function GET() {
    try{
        const {data: rows, error} = await supabase
            .from('berita')
            .select('*')
            .order('created_at', {ascending: false});

        if(error) throw error;

        return NextResponse.json(rows);
    } catch (err) {
        return NextResponse.json(
            {message: 'Gagal mengambil data berita', err: err.message},
            {status: 500}
        );
    }
}

// POST tambah berita baru (Admin)
export async function POST(request) {
    try{
        const admin = verifyAdminToken(request);
        if(!admin) {
            return NextResponse.json(
                {message: 'Akses ditolak. Token tidak valid atau kedaluarsa.'},
                {status: 401}
            );
        }

        const formData = await request.formData();
        const judul = formData.get('judul');
        const kategori = formData.get('kategori');
        const ringkasan = formData.get('ringkasan');
        const konten = formData.get('konten');
        const fileGambar = formData.get('gambar');

        if(!judul || !kategori) {
            return NextResponse.json(
                {message: 'Judul dan Kategori wajib diisi.'},
                {status: 400}
            );
        }

        const slug = buatSlug(judul);
        const gambar = await uploadKeSupabase(fileGambar);
        const penulis = admin?.nama || 'Admin Pondok';

        const {data, error} = await supabase
            .from('berita')
            .insert([
                {
                    slug,
                    judul,
                    kategori: kategori.trim(),
                    ringkasan,
                    konten,
                    gambar,
                    penulis,
                },
            ])
            .select()
            .single();

        return NextResponse.json(
            {
                message: 'Berita berhasil ditambahkan',
                id: data.id,
                gambar,
            },
            {status: 201}
        );
    } catch(err) {
        console.error('DETAIL ERROR MENAMBAHKAN BERITA:', err);
        return NextResponse.json(
            {message: 'Gagal menambahkan berita', err: err.message},
            {status: 500}
        );
    }
}