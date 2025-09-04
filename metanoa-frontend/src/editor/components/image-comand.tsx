import { createImageUpload } from "novel";
import { toast } from "sonner";
import { getAuthToken } from "@/lib/auth";

// Get the API base URL from environment or use fallback
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
 
const onUpload = (file: File) => {
  // Create FormData for multipart/form-data upload
  const formData = new FormData();
  formData.append('file', file);

  const token = getAuthToken();
  const headers: Record<string, string> = {};
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const promise = fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    headers,
    body: formData,
  });
 
  return new Promise((resolve) => {
    toast.promise(
      promise.then(async (res) => {
        // Successfully uploaded image
        if (res.status === 200) {
          const response = await res.json();
          
          if (response.success && response.data?.url) {
            const { url } = response.data;
            
            // preload the image
            let image = new Image();
            image.src = url;
            image.onload = () => {
              resolve(url);
            };
            image.onerror = () => {
              throw new Error("Failed to load uploaded image.");
            };
          } else {
            throw new Error(response.message || "Upload failed - no URL returned.");
          }
        } else if (res.status === 401) {
          resolve(file);
          throw new Error(
            "Upload authentication failed. Please check your credentials."
          );
        } else if (res.status === 413) {
          throw new Error("File too large. Maximum size is 10MB.");
        } else if (res.status === 400) {
          const errorData = await res.json();
          throw new Error(errorData.message || "Invalid file type. Only images are allowed.");
        } else {
          throw new Error(`Error uploading image (${res.status}). Please try again.`);
        }
      }),
      {
        loading: "Uploading image...",
        success: "Image uploaded successfully.",
        error: (e: any) => e.message,
      }
    );
  });
};
 
export const uploadFn = createImageUpload({
  onUpload,
  validateFn: (file) => {
    if (!file.type.includes("image/")) {
      toast.error("File type not supported. Only images are allowed.");
      return false;
    } else if (file.size / 1024 / 1024 > 10) {
      toast.error("File size too big (max 10MB).");
      return false;
    }
    return true;
  },
});
