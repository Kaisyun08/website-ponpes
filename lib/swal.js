import Swal from 'sweetalert2';

// 1. Notifikasi Toast (muncul di pojok kanan atas & hilang otomatis)
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: '#ffffff',
  color: '#064e3b', // Emerald-900 sesuai tema pesantren
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

export const notifySuccess = (title, text = '') => {
  return Toast.fire({
    icon: 'success',
    iconColor: '#047857', // Emerald-700
    title,
    text,
  });
};

export const notifyError = (title, text = '') => {
  return Toast.fire({
    icon: 'error',
    iconColor: '#dc2626', // Red-600
    title,
    text,
  });
};

export const notifyWarning = (title, text = '') => {
  return Toast.fire({
    icon: 'warning',
    iconColor: '#d97706', // Amber-600
    title,
    text,
  });
};

// 2. Popup Modal Utama (untuk pesan penting seperti Pendaftaran Berhasil)
export const showModalSuccess = (title, htmlContent) => {
  return Swal.fire({
    icon: 'success',
    iconColor: '#047857',
    title,
    html: htmlContent,
    confirmButtonText: 'Alhamdulillah, Mengerti',
    confirmButtonColor: '#065f46', // Emerald-800
    background: '#ffffff',
    color: '#1f2937',
  });
};

// 3. Konfirmasi Aksi Berbahaya / Hapus Data (pengganti window.confirm)
export const confirmAction = async ({
  title = 'Apakah Anda yakin?',
  text = 'Tindakan ini tidak dapat dibatalkan.',
  confirmText = 'Ya, Lanjutkan',
  cancelText = 'Batal',
  isDanger = true,
} = {}) => {
  const result = await Swal.fire({
    title,
    text,
    icon: 'warning',
    iconColor: isDanger ? '#dc2626' : '#d97706',
    showCancelButton: true,
    confirmButtonColor: isDanger ? '#dc2626' : '#065f46',
    cancelButtonColor: '#6b7280',
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
  });

  return result.isConfirmed;
};