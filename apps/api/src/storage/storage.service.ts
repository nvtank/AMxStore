import { Injectable } from '@nestjs/common';
import { supabaseAdmin } from '@amstore/database';

@Injectable()
export class StorageService {
  private bucket = 'product-images';

  async uploadImage(file: Buffer, fileName: string, contentType: string) {
    const { data, error } = await supabaseAdmin.storage
      .from(this.bucket)
      .upload(fileName, file, {
        contentType,
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw new Error(error.message);

    // Get public URL
    const { data: urlData } = supabaseAdmin.storage
      .from(this.bucket)
      .getPublicUrl(fileName);

    return {
      path: data.path,
      url: urlData.publicUrl,
    };
  }

  async deleteImage(fileName: string) {
    const { error } = await supabaseAdmin.storage
      .from(this.bucket)
      .remove([fileName]);

    if (error) throw new Error(error.message);
    return { success: true };
  }
}