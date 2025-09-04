import { GalleryVerticalEnd } from "lucide-react";
import { LoginForm } from "@/components/login";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

// LoginPage component matching the shadcn demo, with logo top-left and image placeholder
export default function LoginPage() {
  // All hooks must be called at the top level, before any conditional logic
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [isLargeScreen, setIsLargeScreen] = useState(false);

  // Check if user is already logged in
  useEffect(() => {
    if (!loading && user) {
      setShouldRedirect(true);
    }
  }, [user, loading]);

  // Check screen size on mount and window resize
  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 1024);
    };
    
    // Check initial size
    checkScreenSize();
    
    // Add resize listener
    window.addEventListener('resize', checkScreenSize);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  // Redirect if user is already logged in
  if (shouldRedirect) {
    return <Navigate to="/" replace />;
  }

  return (
    <div 
      className="min-h-screen w-full"
      style={{
        display: 'grid',
        gridTemplateColumns: isLargeScreen ? '1fr 1fr' : '1fr'
      }}
    >
      {/* Left: Logo at top left, then login form centered below */}
      <div className="flex flex-col gap-4 p-6 md:p-10 bg-background">
        <div className="flex gap-2 justify-start">
          <a href="#" className="flex items-center">
            <img 
              src="/logo.png" 
              alt="Company Logo" 
              className="h-8 w-auto object-contain"
            />
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>
      {/* Right: Illustration or image - ONLY visible on screens ≥1024px */}
      {isLargeScreen && (
        <div className="relative flex h-screen bg-muted items-center justify-center overflow-hidden">
          <img
            src="/login-branding.png"
            alt="Login Branding"
            className="w-full h-full object-cover object-center"
          />
        </div>
      )}
    </div>
  );
}
