import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

interface AddClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: () => void;
}

interface ClientFormData {
  mrn: string;
  name: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
}

export function AddClientDialog({ open, onOpenChange, onSubmit }: AddClientDialogProps) {
  // Add translation hook
  const { t } = useTranslation();
  
  // Form state
  const [formData, setFormData] = useState<ClientFormData>({
    mrn: '',
    name: '',
    dob: '',
    gender: '',
    phone: '',
    email: ''
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Handle form input changes
  const handleInputChange = (field: keyof ClientFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Validate required fields
    if (!formData.mrn.trim() || !formData.name.trim()) {
      setError('MRN and Name are required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const token = sessionStorage.getItem('access_token');
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/patient/clients`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          mrn: formData.mrn.trim(),
          name: formData.name.trim(),
          dob: formData.dob || null,
          gender: formData.gender || null,
          phone: formData.phone || null,
          email: formData.email || null,
          metadata: null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create client');
      }

      if (data.success) {
        setSuccess(true);
        // Reset form
        setFormData({
          mrn: '',
          name: '',
          dob: '',
          gender: '',
          phone: '',
          email: ''
        });
        
        // Call onSubmit callback if provided
        if (onSubmit) {
          onSubmit();
        }
        
        // Close dialog after a short delay
        setTimeout(() => {
          onOpenChange(false);
          setSuccess(false);
        }, 1500);
      } else {
        throw new Error(data.message || 'Failed to create client');
      }
    } catch (error) {
      console.error('Error creating client:', error);
      setError(error instanceof Error ? error.message : 'Failed to create client');
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (!loading) {
      setFormData({
        mrn: '',
        name: '',
        dob: '',
        gender: '',
        phone: '',
        email: ''
      });
      setError(null);
      setSuccess(false);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[600px] max-h-[85vh] sm:max-h-[90vh] flex flex-col">
        {/* Fixed Header */}
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl font-semibold text-left">
            {t("clients.add_client")}
          </DialogTitle>
        </DialogHeader>
        
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar min-h-[200px] sm:min-h-[300px] p-6">
          {success ? (
            <div className="text-center">
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-800">
                  {t("clients.create_success")}
                </AlertDescription>
              </Alert>
            </div>
          ) : (
            <div className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mrn">MRN *</Label>
                  <Input
                    id="mrn"
                    placeholder="Medical Record Number"
                    value={formData.mrn}
                    onChange={(e) => handleInputChange('mrn', e.target.value)}
                    disabled={loading}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    placeholder={t("clients.placeholders.full_name")}
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    disabled={loading}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={formData.dob}
                    onChange={(e) => handleInputChange('dob', e.target.value)}
                    disabled={loading}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <select
                    id="gender"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    disabled={loading}
                  >
                    <option value="">{t("clients.select_gender")}</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder={t("clients.placeholders.phone_number")}
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    disabled={loading}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t("clients.placeholders.email_address")}
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    disabled={loading}
                  />
                </div>
              </div>
              
              <div className="text-sm text-muted-foreground">
                * Required fields
              </div>
            </div>
          )}
        </div>
        
        {/* Fixed Footer */}
        <DialogFooter className="flex-shrink-0">
          <div className="flex items-center gap-3 w-full justify-end">
            <Button variant="outline" onClick={handleCancel} disabled={loading}>
              {t("common.cancel")}
            </Button>
            {!success && (
              <Button onClick={handleSubmit} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("clients.creating")}
                  </>
                ) : (
                  t("clients.dialog.add_client")
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 