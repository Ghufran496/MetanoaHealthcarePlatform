# Supabase Storage Setup for Image Uploads

## Overview
This guide explains how to set up Supabase storage for handling image uploads in the form editor.

## Prerequisites
- Supabase project set up
- Supabase CLI installed (optional but recommended)

## Step 1: Create Storage Bucket

### Using Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to **Storage** in the left sidebar
3. Click **Create a new bucket**
4. Enter the following details:
   - **Name**: `form-images`
   - **Public bucket**: ✅ Check this option
   - **File size limit**: `10MB` (or your preferred limit)
   - **Allowed MIME types**: `image/*`

### Using Supabase CLI
```bash
# Create the bucket
supabase storage create form-images --public

# Set bucket policies (optional - for more control)
supabase storage policy create form-images "Public Access" --bucket form-images --operation select --policy "true"
supabase storage policy create form-images "Authenticated Upload" --bucket form-images --operation insert --policy "auth.role() = 'authenticated'"
```

## Step 2: Configure Storage Policies

### Public Read Access (Recommended for form images)
```sql
-- Allow public read access to all images
CREATE POLICY "Public Access" ON storage.objects
FOR SELECT USING (bucket_id = 'form-images');
```

### Authenticated Upload (Optional - for security)
```sql
-- Allow authenticated users to upload images
CREATE POLICY "Authenticated Upload" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'form-images' AND auth.role() = 'authenticated');
```

## Step 3: Environment Variables

Make sure your `.env` file contains the necessary Supabase credentials:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

## Step 4: Install Dependencies

Run the following command to install the required dependencies:

```bash
npm install multer
```

## Step 5: Test the Upload Endpoint

### Using curl
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@/path/to/your/image.png" \
  -H "Content-Type: multipart/form-data"
```

### Expected Response
```json
{
  "success": true,
  "message": "Image uploaded successfully",
  "data": {
    "url": "https://your-project.supabase.co/storage/v1/object/public/form-images/image_1234567890_abc123.png",
    "filename": "image_1234567890_abc123.png",
    "originalName": "image.png",
    "size": 12345,
    "contentType": "image/png"
  }
}
```

## API Endpoints

### POST /api/upload
Upload an image file to Supabase storage.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: Form data with `file` field containing the image

**Response:**
- Success: Returns image URL and metadata
- Error: Returns error message

### GET /api/upload/:filename
Get information about a specific image.

**Request:**
- Method: `GET`
- URL: `/api/upload/filename.png`

**Response:**
- Success: Returns image metadata and URL
- Error: Returns 404 if image not found

### DELETE /api/upload/:filename
Delete an image from storage.

**Request:**
- Method: `DELETE`
- URL: `/api/upload/filename.png`

**Response:**
- Success: Confirmation message
- Error: Returns error message

## Security Considerations

1. **File Type Validation**: Only image files (jpeg, jpg, png, gif, webp) are allowed
2. **File Size Limit**: 10MB maximum file size
3. **Unique Filenames**: Generated using timestamp and random string to prevent conflicts
4. **Public Access**: Images are publicly accessible (consider authentication if needed)

## Troubleshooting

### Common Issues

1. **"Bucket not found" error**
   - Ensure the bucket name is exactly `form-images`
   - Check that the bucket exists in your Supabase project

2. **"Permission denied" error**
   - Verify your Supabase API keys are correct
   - Check storage policies are properly configured

3. **"File too large" error**
   - Check the file size limit in your bucket settings
   - Verify the multer configuration in the controller

4. **"Invalid file type" error**
   - Ensure the file is an image (jpeg, jpg, png, gif, webp)
   - Check the file extension and MIME type

### Debug Mode
Enable debug logging by setting the environment variable:
```env
DEBUG=supabase:*
```

## Integration with Frontend

The frontend should send image uploads to `http://localhost:3000/api/upload` (or your backend URL) using multipart/form-data format. The response will contain the public URL that can be used in the form editor. 