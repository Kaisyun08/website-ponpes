import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import supabase from "../../../../lib/db";

export async function POST(request) {
    try {
        const { username, password } = await request.json();

        if (!username || !password ) {
            return NextResponse.json(
                { message: 'Username dan password wajib diisi.' },
                { status: 400 }
            );
        }

        const { data: admin, error } = await supabase
            .from('admins')
            .select('*')
            .eq('username', username)
            .single();

        if (error || !admin) {
            return NextResponse.json(
                { message: 'Username atau Password salah.'},
                { status: 400 }
            );
        }

        const isMacth = await bcrypt.compare(password, admin.password);

        if(!isMacth) {
            return NextResponse.json(
                { message: 'Username dan Password salah' },
                { status: 400 }
            );
        }

        const token = jwt.sign(
            { id: admin.id, username: admin.username, nama: admin.nama_lengkap, },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return NextResponse.json({
            message: 'Login berhasil',
            token,
            admin: {
                id: admin.id,
                username: admin.username,
                nama_lengkap: admin.nama_lengkap,
            },
        });
    } catch (err) {
        console.error('DETAIL ERROR LOGIN:', err);
        return NextResponse.json(
            { message: 'Terjadi kesalahan server', err: err.message },
            { status: 500 }
        );
    }
}