export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || '/api';

export const UPLOADS_BASE_URL =
    process.env.NEXT_PUBLIC_UPLOADS_URL || '';

// Helper untuk menyusun URL gambar (baik dari folder uploads backend maupun URL eksternal)
export const getImageURL = (gambarPath) => {
    if (!gambarPath) {
        return 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=900&q=80';
    }
    if (gambarPath.startsWith('http')) {
        return gambarPath;
    }
    const cleanPath = gambarPath.startsWith('/') ? gambarPath : `/${gambarPath}`;
    return `${UPLOADS_BASE_URL}${cleanPath}`;
};