import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import supabase from "../../../../lib/db";

async function handleSeed() {
    try{
        const { data: existing, error: selectError } = await supabase
            .from('admins')
            .select('id')
            .eq('username', 'admin');

        if (selectError) throw selectError;

        if (existing && existing.length > 0) {
            return NextResponse.json(
                { message: 'Akun admin default sudah ada.' },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash('admin123', 10);
        const { error: insertError } = await supabase
            .from('admins')
            .insert([
                {
                    username: 'admin',
                    password: hashedPassword,
                    nama_lengkap: 'Admin Pondok Al-Hikam',
                },
            ]);

            if(insertError) throw insertError;

        return NextResponse.json(
            {message: 'Akun admin berhasil dibuat (user: admin, password: admin123)'},
            {status: 201}
        );
    } catch (err){
        return NextResponse.json(
            {message: 'Gagal membuat akun admin', err: err.message},
            {status: 500}
        );
    }
}

export async function GET(){
    return handleSeed();
}

export async function POST(){
    return handleSeed();
}