const { createClient } = require('@supabase/supabase-js');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only image files
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Initialize Supabase client using ONLY environment variables
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing SUPABASE_URL and/or SUPABASE_ANON_KEY in environment');
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Generate unique filename
const generateUniqueFilename = (originalname) => {
  const timestamp = Date.now();
  const randomString = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalname);
  const name = path.basename(originalname, ext);
  return `${name}_${timestamp}_${randomString}${ext}`;
};

// Upload image to Supabase storage
const uploadImage = async (req, res) => {
  try {
    // Use multer to handle the file upload
    upload.single('file')(req, res, async (err) => {
      if (err) {
        console.error('Multer error:', err);
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload error'
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file provided'
        });
      }

      const { buffer, originalname, mimetype } = req.file;
      
      // Generate unique filename
      const filename = generateUniqueFilename(originalname);
      
      // Upload to Supabase storage
      const { data, error } = await supabase.storage
        .from('form-images') // Ensure this bucket exists in Supabase
        .upload(filename, buffer, {
          contentType: mimetype,
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Supabase upload error:', error);
        return res.status(500).json({
          success: false,
          message: 'Failed to upload image to storage',
          error: error.message
        });
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('form-images')
        .getPublicUrl(filename);

      res.json({
        success: true,
        message: 'Image uploaded successfully',
        data: {
          url: urlData.publicUrl,
          filename: filename,
          originalName: originalname,
          size: buffer.length,
          contentType: mimetype
        }
      });
    });
  } catch (error) {
    console.error('Upload controller error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete image from Supabase storage
const deleteImage = async (req, res) => {
  try {
    const { filename } = req.params;

    if (!filename) {
      return res.status(400).json({
        success: false,
        message: 'Filename is required'
      });
    }

    const { error } = await supabase.storage
      .from('form-images')
      .remove([filename]);

    if (error) {
      console.error('Supabase delete error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete image from storage',
        error: error.message
      });
    }

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    console.error('Delete controller error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get image info
const getImageInfo = async (req, res) => {
  try {
    const { filename } = req.params;

    if (!filename) {
      return res.status(400).json({
        success: false,
        message: 'Filename is required'
      });
    }

    const { data, error } = await supabase.storage
      .from('form-images')
      .list('', {
        search: filename
      });

    if (error) {
      console.error('Supabase list error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to get image info',
        error: error.message
      });
    }

    const imageInfo = data.find(file => file.name === filename);

    if (!imageInfo) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    const { data: urlData } = supabase.storage
      .from('form-images')
      .getPublicUrl(filename);

    res.json({
      success: true,
      data: {
        ...imageInfo,
        url: urlData.publicUrl
      }
    });
  } catch (error) {
    console.error('Get image info error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  uploadImage,
  deleteImage,
  getImageInfo
}; 