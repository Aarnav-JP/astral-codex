'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

export default function ImageUpload({ images = [], onChange }) {
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    setUploading(true);

    try {
      const uploadPromises = acceptedFiles.map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!res.ok) throw new Error('Upload failed');
        return res.json();
      });

      const results = await Promise.all(uploadPromises);
      onChange([...images, ...results]);
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  }, [images, onChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true,
  });

  const removeImage = (index) => {
    const updated = [...images];
    updated.splice(index, 1);
    onChange(updated);
  };

  return (
    <div>
      <div
        {...getRootProps()}
        className={`image-upload-zone ${isDragActive ? 'drag-active' : ''}`}
      >
        <input {...getInputProps()} />
        <div style={{ fontSize: '2rem', opacity: 0.4 }}>📸</div>
        {uploading ? (
          <p>Uploading... <span className="loading-spinner" style={{ width: 16, height: 16, verticalAlign: 'middle' }} /></p>
        ) : isDragActive ? (
          <p>Drop images here...</p>
        ) : (
          <p>Drag & drop images, or click to select</p>
        )}
      </div>

      {images.length > 0 && (
        <div className="image-preview-grid">
          {images.map((img, i) => (
            <div key={img.publicId || i} className="image-preview">
              <img src={img.url} alt="" />
              <button
                type="button"
                className="image-preview-remove"
                onClick={() => removeImage(i)}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
