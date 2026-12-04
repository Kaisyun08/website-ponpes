import { NextResponse } from "next/server";
import path from "path";
import supabase from "../../../../lib/db";
import { verifyAdminToken } from "../../../../lib/auth";

async function uploadSupabase(file) {
    if(!file || typeof file === 'string' || file.size === 0) return null;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.jpg';
    const baseName = path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
    const filename = `${Date.now()}-${baseName}${ext}`;

    const { error } = await supabase.storage
        .from('berita-images')
        .upload(filename, buffer, {
            contentType: file.type || 'image/jpeg',
            upsert: false,
        });

    if (error) {
        throw new Error(`Gagal upload gambar ke supabase: ${error.message}`);
    }

    const { data: publicUrlData } = supabase.storage
        .from('berita-images')
        .getPublicUrl(filename);

    return publicUrlData.publicUrl;
}

async function hapusFileLamaSupabase(gambarUrl) {
    if(!gambarUrl || !gambarUrl.includes('/storage/v1/object/public/berita-images')) return;

    // Ambil nama file dari bagian akhir URL publik Supabase
    const fileName = gambarUrl.split('/berita-images')[1];
    if (!fileName) return;
    try {
        await supabase.storage
            .from('berita-images')
            .remove([decodeURIComponent(fileName)]);
    } catch {
        // Abaikan jika file fisik sudah tidak ada di disk
    }
}

// GET detail berita berdasarkan slug (Public)
export async function GET(request, context) {
    try {
        const { params } = await context.params;
        const {data: berita, error} = await supabase
            .from('berita')
            .select('*')
            .eq('slug', params)
            .single();

        if (error || !berita) {
            return NextResponse.json({ message: 'Berita tidak ditemukan.' }, {status: 404});
        }

        return NextResponse.json(berita);
    } catch (err) {
        console.error('PESAN ERROR GAGAL MENGAMBIL DATA BERITA:', err);
        return NextResponse.json(
            {message: 'Gagal mengambil data berita', err: err.message}
        );
    }
}

// PUT update berita berdasarkan id (Admin)
export async function PUT(request, context) {
    try{
        const admin = verifyAdminToken(request);
        if(!admin) {
            return NextResponse.json(
                {message: 'Akses ditolak. Token tidak valid atau kedaluarsa.'},
                {status: 401}
            );
        }

        const {params: id} = await context.params;
        const { data: existing, error: fetchError } = await supabase
            .from('berita')
            .select('*')
            .eq('id', id)
            .single();
            
        if(fetchError || !existing) {
            return NextResponse.json({message: 'Berita tidak ditemukan.'}, {status: 404});
        }

        const formData = await request.formData();
        const judul = formData.get('judul');
        const kategori = formData.get('kategori');
        const ringkasan = formData.get('ringkasan');
        const konten = formData.get('konten');
        const fileGambar = formData.get('gambar');

        let gambarBaru = existing.gambar;
        const uploadUrl = await uploadSupabase(fileGambar);

        if(uploadUrl) {
            gambarBaru = uploadUrl;
            await hapusFileLamaSupabase(existing.gambar);
        }

        const { error: updateError } = await supabase
            .from('berita')
            .update({
                judul,
                kategori: kategori.trim(),
                ringkasan,
                konten,
                gambar: gambarBaru,
            })
            .eq('id', id);

            if(updateError) throw updateError;

        return NextResponse.json(
            {message: 'Berita berhasil diperbarui', gambar: gambarBaru}
        );
    } catch (err) {
        console.error('PESAN GAGAL MEMPERBARUI BERITA:', err);
        return NextResponse.json(
            {message: 'Gagal memperbarui berita', err: err.message},
            {status: 500}
        );
    }
}

// DELETE hapus berita berdasarkan id (Admin)
export async function DELETE(request, context){
    try{
        const admin = verifyAdminToken(request);
        if(!admin) {
            return NextResponse(
                {message: 'Akses ditolak. Token tidak valid atau kedaluarsa.'},
                {status: 401}
            );
        }

        const {params: id} = await context.params;
        const {data: existing, error: fetchError} = await supabase
            .from('berita')
            .select('*')
            .eq('id', id)
            .single();
            
        if(fetchError || !existing){
            return NextResponse.json({message: 'Berita tidak ditemukan'}, {status: 404});
        }

        await hapusFileLamaSupabase(existing.gambar);
        
        const { error: deleteError } = await supabase
            .from('berita')
            .delete()
            .eq('id', id);

        if(deleteError) throw deleteError;

        return NextResponse.json({message: 'Berita berhasil dihapus'});
    } catch (err){
        console.error('PESAN GAGAL MENGHAPUS BERITA', err);
        return NextResponse.json(
            {message: 'Gagal meghapus berita'},
            {status: 500}
        );
    }
}