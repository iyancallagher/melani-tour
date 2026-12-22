/**
 * Kompres & konversi file gambar unggahan admin ke WebP agar ringan dimuat.
 * Mengembalikan data URL WebP.
 */
export function compressImageToWebP(file, { maxWidth = 1000, quality = 0.78 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File yang dipilih harus berupa gambar (JPG, PNG, atau WebP).'))
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('Ukuran gambar maksimal 8 MB.'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('File gambar tidak valid.'))
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const targetW = Math.round(img.width * scale)
        const targetH = Math.round(img.height * scale)

        const canvas = document.createElement('canvas')
        canvas.width = targetW
        canvas.height = targetH
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, targetW, targetH)

        const dataUrl = canvas.toDataURL('image/webp', quality)
        resolve(dataUrl)
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
