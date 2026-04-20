'use client';

import * as React from 'react';
import { Upload, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface ImageUploadProps {
    value?: string;
    onChange: (value: string) => void;
    onRemove?: () => void;
    disabled?: boolean;
    className?: string;
}

export function ImageUpload({
    value,
    onChange,
    onRemove,
    disabled,
    className,
}: ImageUploadProps) {
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const [preview, setPreview] = React.useState<string | null>(value || null);
    const [uploading, setUploading] = React.useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);

        // Upload file
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);

            // For now, we'll use the base64 preview as the value
            // In production, you'd upload to a server/cloud storage
            reader.onloadend = () => {
                onChange(reader.result as string);
                setUploading(false);
            };
        } catch (error) {
            console.error('Upload failed:', error);
            setUploading(false);
        }
    };

    const handleRemove = () => {
        setPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        onRemove?.();
    };

    return (
        <div className={cn('w-full', className)}>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={disabled || uploading}
                className="hidden"
            />

            {preview ? (
                <div className="relative w-full h-48 rounded-lg border-2 border-slate-200 overflow-hidden group">
                    <Image
                        src={preview}
                        alt="Preview"
                        fill
                        className="object-cover"
                    />
                    {!disabled && (
                        <button
                            type="button"
                            onClick={handleRemove}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={disabled || uploading}
                    className="w-full h-48 rounded-lg border-2 border-dashed border-slate-300 hover:border-slate-400 transition-colors flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Upload className="h-8 w-8" />
                    <span className="text-sm font-medium">
                        {uploading ? 'Uploading...' : 'Click to upload image'}
                    </span>
                    <span className="text-xs">PNG, JPG up to 5MB</span>
                </button>
            )}
        </div>
    );
}
