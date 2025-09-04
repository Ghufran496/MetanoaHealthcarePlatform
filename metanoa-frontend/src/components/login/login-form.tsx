import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useTranslation } from "react-i18next"
import { useAuth } from '../../contexts/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  // Add translation hook
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent form submission
    setIsLoading(true);
    setError('');
    
    try {
      console.log('Login form: Starting authentication...');
      const result = await login(email, password);
      
      console.log('Login form: Authentication result:', result);
      
      if (result.success) {
        console.log('Login form: Authentication successful, redirecting...');
        // Redirect to the page they were trying to access, or home
        const from = location.state?.from?.pathname || '/';
        console.log('Login form: Redirecting to:', from);
        navigate(from, { replace: true });
      } else {
        console.log('Login form: Authentication failed:', result.error);
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      console.error('Login form: Unexpected error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={handleAuth} {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        {/* Internationalized form title */}
        <h1 className="text-2xl font-bold">{t("login.title")}</h1>
      </div>
      <div className="grid gap-6">
        <div className="grid gap-3">
          {/* Internationalized label */}
          <Label htmlFor="email">{t("login.email")}</Label>
          {/* Internationalized placeholder */}
          <Input 
            id="email" 
            type="email" 
            placeholder={t("login.email_placeholder")} 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
            disabled={isLoading}
          />
        </div>
        <div className="grid gap-3">
          <div className="flex items-center">
            {/* Internationalized label */}
            <Label htmlFor="password">{t("login.password")}</Label>
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              {/* Internationalized forgot password link */}
              {t("login.forgot_password")}
            </a>
          </div>
          <Input 
            id="password" 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
            disabled={isLoading}
          />
        </div>
        
        {/* Error message */}
        {error && (
          <div className="text-sm text-red-500 text-center">
            {error}
          </div>
        )}
        
        {/* Internationalized login button */}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? t("login.logging_in") : t("login.login_button")}
        </Button>
      </div>
      <div className="text-center text-sm">
        {/* Internationalized sign up prompt */}
        {t("login.no_account")} {" "}
        <a href="#" className="underline underline-offset-4">
          {t("login.sign_up")}
        </a>
      </div>
    </form>
  )
}
